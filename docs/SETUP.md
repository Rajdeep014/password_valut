# Local Setup

## Prerequisites
- Node.js 18+
- npm 9+
- MongoDB Atlas account (or local MongoDB)

## Steps
1. Copy env file and fill values:
   ```powershell
   Copy-Item env.sample .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run dev server:
   ```bash
   npm run dev
   ```
4. Visit `http://localhost:3000`.

## Notes
- By default the app uses MongoDB (via variables in `.env`). MySQL is optional and only used by certain paths if configured.
- Set a strong `JWT_SECRET` in `.env`.
