# Password Vault (Next.js)

A fast, simple, privacy-first password vault built with Next.js 14, TypeScript, MongoDB/MySQL, and JWT auth.

## Getting Started

1. Clone the repo
2. Copy env sample and fill values:
   - Windows PowerShell:
     ```powershell
     Copy-Item env.sample .env
     ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run the dev server:
   ```bash
   npm run dev
   ```

App runs on `http://localhost:3000`.

## Documentation
- Setup: `docs/SETUP.md`
- API Reference: `docs/API.md`
- Deployment (free): `docs/DEPLOYMENT.md`
- Troubleshooting: `docs/TROUBLESHOOTING.md`

## Environment Variables

See `env.sample` for all variables. Required minimum:
- `JWT_SECRET` – secret for signing cookies/JWTs
- `MONGODB_URI` – Mongo connection string
- `MONGODB_DB` – Mongo database name

Optional MySQL (if you use MySQL instead of Mongo):
- `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`

## Scripts

- `npm run dev` – Start Next dev server on port 3000
- `npm run build` – Build production bundle
- `npm run start` – Start production server on port 3000
- `npm run lint` – Run ESLint

## Project Structure

- `app/` – Next.js app router pages and API routes
- `components/` – UI components
- `lib/` – DB clients (Mongo/MySQL)
- `utils/` – Auth, crypto, and JWT helpers
- `styles/` – Global CSS

## Notes

- Theme toggling uses `data-theme` with CSS variables. The toggle stores preference in `localStorage`.
- `Vault` page is hidden in nav for logged-out users. Consider adding a redirect in `middleware.ts` to protect `/vault` at route level as well.

## License

MIT
