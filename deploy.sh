#!/data/data/com.termux/files/usr/bin/bash
# ================================================================
# CredVault Pro — Complete Termux Setup + GitHub Push + Vercel Deploy
# Run from the directory containing this script (the project root)
# ================================================================
set -e

REPO_OWNER="HMaynul1"
REPO_NAME="CrdxCube"

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
step() { echo -e "\n${GREEN}[$1/10] $2${NC}"; }
warn() { echo -e "${YELLOW}⚠  $*${NC}"; }
die()  { echo -e "${RED}✗ $*${NC}"; exit 1; }

# ── 0. Tokens ─────────────────────────────────────────────────────
echo -e "${GREEN}=== CredVault Pro — Full Deploy ===${NC}"

if [ -z "$GITHUB_TOKEN" ]; then
  read -rp "GitHub PAT (repo scope): " GITHUB_TOKEN
fi
if [ -z "$VERCEL_TOKEN" ]; then
  read -rp "Vercel token (vercel.com/account/tokens): " VERCEL_TOKEN
fi

# ── 1. npm config — fix Termux network timeouts ───────────────────
step 1 "Configuring npm for Termux network"
npm config set fetch-timeout 600000
npm config set fetch-retry-mintimeout 20000
npm config set fetch-retry-maxtimeout 120000
npm config set fetch-retries 5
export NEXT_TELEMETRY_DISABLED=1

# ── 2. Environment variables ──────────────────────────────────────
step 2 "Generating .env.local"

NEXTAUTH_SECRET=$(openssl rand -base64 32)
ENCRYPTION_KEY=$(openssl rand -hex 32)

read -rp "Neon/Postgres DATABASE_URL: " DB_URL
read -rp "Production domain (e.g. crdxcube.vercel.app): " PROD_DOMAIN
PROD_DOMAIN=${PROD_DOMAIN:-crdxcube.vercel.app}
read -rp "Creator/admin email: " CREATOR_EMAIL

cat > .env.local << ENV
DATABASE_URL="${DB_URL}"
NEXTAUTH_SECRET="${NEXTAUTH_SECRET}"
NEXTAUTH_URL="https://${PROD_DOMAIN}"
ENCRYPTION_MASTER_KEY="${ENCRYPTION_KEY}"
NEXT_PUBLIC_APP_URL="https://${PROD_DOMAIN}"
NEXT_TELEMETRY_DISABLED=1
ENV

echo "✓ .env.local written (NEXTAUTH_SECRET and ENCRYPTION_KEY auto-generated)"

# ── 3. Install dependencies ───────────────────────────────────────
step 3 "Installing dependencies (no native addons — pure JS only)"

rm -rf node_modules package-lock.json 2>/dev/null || true

install_ok=false
for attempt in 1 2 3 4; do
  echo "  Install attempt $attempt/4…"
  if npm install --legacy-peer-deps; then
    install_ok=true; break
  fi
  warn "Attempt $attempt failed. Waiting 15s before retry…"
  sleep 15
done
$install_ok || die "npm install failed after 4 attempts. Check your network."

# ── 4. Prisma generate (pinned v5.16.0) ──────────────────────────
step 4 "Generating Prisma client (v5.16.0)"
npx --yes prisma@5.16.0 generate

# ── 5. Prisma db push (create tables now, locally) ───────────────
step 5 "Pushing schema to database"
echo "  (Vercel will also auto-sync the schema on every deploy via vercel-build)"
if npx prisma@5.16.0 db push --accept-data-loss 2>&1; then
  echo "  ✓ Schema pushed"
else
  warn "db push failed (offline or wrong URL?) — skipping. Vercel will run migrate deploy."
fi

# ── 6. Init/update Git repo ───────────────────────────────────────
step 6 "Setting up Git"

if [ ! -d .git ]; then
  git init -b main
  git remote add origin "https://${GITHUB_TOKEN}@github.com/${REPO_OWNER}/${REPO_NAME}.git"
else
  # Update remote URL to include token
  git remote set-url origin "https://${GITHUB_TOKEN}@github.com/${REPO_OWNER}/${REPO_NAME}.git" 2>/dev/null || \
  git remote add origin "https://${GITHUB_TOKEN}@github.com/${REPO_OWNER}/${REPO_NAME}.git"
fi

git config user.email "deploy@credvault.app"
git config user.name  "CredVault Deploy"

# Create/update repo on GitHub if it doesn't exist
echo "  Ensuring GitHub repo exists…"
curl -s -o /dev/null -w "%{http_code}" \
  -H "Authorization: token ${GITHUB_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"${REPO_NAME}\",\"private\":false,\"description\":\"CredVault Pro — Secure credential vault\"}" \
  "https://api.github.com/user/repos" > /dev/null 2>&1 || true

# ── 7. Commit & force-push ────────────────────────────────────────
step 7 "Committing and pushing to GitHub"
git add -A
git commit -m "feat: CredVault Pro production build — bcryptjs, Prisma 5.16.0, clean slate" \
  || echo "  (nothing new to commit)"
git push -u origin main --force
echo "  ✓ Pushed to https://github.com/${REPO_OWNER}/${REPO_NAME}"

# ── 8. Install Vercel CLI ─────────────────────────────────────────
step 8 "Installing Vercel CLI"
if ! command -v vercel >/dev/null 2>&1; then
  npm install -g vercel
fi
echo "  Vercel CLI: $(vercel --version)"

# ── 9. Push env vars to Vercel ────────────────────────────────────
step 9 "Uploading env vars to Vercel"

push_env() {
  local key="$1" val="$2"
  [ -z "$val" ] && return 0
  printf '%s' "$val" | vercel env rm "$key" production --yes --token "$VERCEL_TOKEN" 2>/dev/null || true
  printf '%s' "$val" | vercel env add "$key" production --token "$VERCEL_TOKEN" --yes 2>/dev/null \
    || printf '%s' "$val" | vercel env add "$key" production --token "$VERCEL_TOKEN"
}

# Link project first
vercel link --yes --token "$VERCEL_TOKEN" 2>/dev/null || \
  vercel link --yes --token "$VERCEL_TOKEN" --confirm

push_env "DATABASE_URL"           "$DB_URL"
push_env "NEXTAUTH_SECRET"        "$NEXTAUTH_SECRET"
push_env "NEXTAUTH_URL"           "https://${PROD_DOMAIN}"
push_env "ENCRYPTION_MASTER_KEY"  "$ENCRYPTION_KEY"
push_env "NEXT_PUBLIC_APP_URL"    "https://${PROD_DOMAIN}"
push_env "NEXT_TELEMETRY_DISABLED" "1"
push_env "CREATOR_EMAIL"          "$CREATOR_EMAIL"

# ── 10. Deploy ────────────────────────────────────────────────────
step 10 "Deploying to Vercel (production)"
vercel --prod --yes --token "$VERCEL_TOKEN"

echo ""
echo -e "${GREEN}=================================================${NC}"
echo -e "${GREEN} ✓ Deployed!${NC}"
echo -e "${GREEN}=================================================${NC}"
echo ""
echo "  GitHub : https://github.com/${REPO_OWNER}/${REPO_NAME}"
echo "  App URL: https://${PROD_DOMAIN}"
echo ""
echo -e "${YELLOW}Post-deploy steps:${NC}"
echo "  1. Sign up at https://${PROD_DOMAIN}/signup with ${CREATOR_EMAIL}"
echo "  2. To get creator panel access, run in Neon SQL editor:"
echo "     UPDATE \"User\" SET role='CREATOR' WHERE email='${CREATOR_EMAIL}';"
echo "  3. Then visit https://${PROD_DOMAIN}/creator-admin"
echo ""
echo -e "${YELLOW}Secrets (save these securely):${NC}"
echo "  NEXTAUTH_SECRET      = ${NEXTAUTH_SECRET}"
echo "  ENCRYPTION_MASTER_KEY= ${ENCRYPTION_KEY}"
