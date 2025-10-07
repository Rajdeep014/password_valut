# Deployment (Free)

Recommended: Vercel + MongoDB Atlas (free tiers)

## 1) Prepare Repo
- Push project to GitHub

## 2) MongoDB Atlas
- Create a free Shared cluster
- Create a Database User
- Network access: allow your IP (or 0.0.0.0/0 temporarily)
- Get the connection string and database name

## 3) Vercel
- Import your GitHub repo
- Project → Settings → Environment Variables:
  - `JWT_SECRET` – strong random value
  - `MONGODB_URI` – Atlas connection string
  - `MONGODB_DB` – database name (e.g., `password_vault`)
- Deploy (Next.js auto-detected)

## Optional: Protect Routes
- Use `middleware.ts` to redirect logged-out users away from `/vault`.

## Troubleshooting
- Ensure `JWT_SECRET` and Mongo variables are set in Vercel
- Check Vercel Logs for runtime errors
- Verify Atlas network access and credentials
