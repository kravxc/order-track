#!/bin/bash
set -e

echo "🚀 Starting deployment to Render..."

# Check if git is initialized
if [ ! -d .git ]; then
  echo "📦 Initializing git repository..."
  git init
  git add .
  git commit -m "feat: initial commit with CI/CD setup"
fi

# Check if remote exists
if ! git remote | grep -q origin; then
  echo "❌ No git remote found. Please add remote first:"
  echo "   git remote add origin https://github.com/yourusername/order-matching-system.git"
  exit 1
fi

# Push to GitHub
echo "📤 Pushing to GitHub..."
git add .
git commit -m "feat: add Render deployment configuration" || echo "No changes to commit"
git push -u origin main

echo ""
echo "✅ Code pushed to GitHub!"
echo ""
echo "📋 Next steps for Render deployment:"
echo ""
echo "1. Go to https://dashboard.render.com"
echo "2. Click 'New +' → 'Blueprint'"
echo "3. Connect your GitHub repository"
echo "4. Render will automatically detect render.yaml"
echo "5. Click 'Apply' to deploy"
echo ""
echo "⏳ Deployment will take 5-10 minutes"
echo "🔗 You'll get a URL like: https://order-matching-system.onrender.com"
