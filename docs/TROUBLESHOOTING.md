# Troubleshooting

## Build/Run
- Missing env vars: ensure `.env` is created from `env.sample`
- Type errors: run `npm run lint` and fix reported issues

## Auth
- Stuck logged out: clear cookies for the app domain
- Invalid JWT: set a stronger `JWT_SECRET` and redeploy

## Database
- Mongo connection fails:
  - Check `MONGODB_URI` and `MONGODB_DB`
  - In Atlas, allow your IP or 0.0.0.0/0 (temporary)
- MySQL optional: not required if using MongoDB

## Vercel
- 500 errors: check Vercel Logs
- Env vars: ensure they are added to Project → Settings → Environment Variables
