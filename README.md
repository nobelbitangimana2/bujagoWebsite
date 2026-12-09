# BujaGo monorepo

BujaGo is a bilingual Next.js frontend and NestJS backend with Supabase Auth/Postgres and ImageKit media storage.

```text
frontend/  - Next.js App Router, public site and admin UI, deployed to Vercel
backend/   - NestJS REST API at /api/v1, deployed to Render
supabase/   - PostgreSQL schema and seed SQL
render.yaml - optional Render Blueprint
```

## 1. Supabase

1. Create a Supabase project.
2. Open **SQL Editor** and run [supabase/schema.sql](/supabase/schema.sql).
3. Run [supabase/seed.sql](/supabase/seed.sql) to add baseline bilingual content, FAQ items, stats and app links.
4. In **Authentication > Users**, create the first admin.
5. Run this in the Supabase SQL Editor, replacing the email:

```sql
update public.profiles
set role = 'super_admin'
where email = 'admin@example.com';
```

The `handle_new_auth_user` trigger creates every authenticated user's profile with the default `editor` role. Change it to `super_admin` only for the first account or accounts that need full user management.

## 2. ImageKit

1. Create an ImageKit account and an origin for the intended public image delivery endpoint.
2. Copy the public key, private key and URL endpoint.
3. The backend will return signed upload parameters for `/bujago/`.
4. The frontend only receives the public key and URL endpoint.

## 3. Local development

Requirements: Node.js 24 or newer.

### Backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run start:dev
```

Set at least:

```text
PORT=10000
NODE_ENV=development
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
IMAGEKIT_PUBLIC_KEY=your-public-key
IMAGEKIT_PRIVATE_KEY=your-private-key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your-imagekit-id
CORS_ORIGINS=http://localhost:3000
FRONTEND_URL=http://localhost:3000
REVALIDATE_SECRET=a-random-secret-of-at-least-32-characters
```

API health: `http://localhost:10000/api/v1/health`

Swagger: `http://localhost:10000/api/docs`

### Frontend

Open a second terminal:

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Set:

```text
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=http://localhost:10000/api/v1
NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY=your-public-key
NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your-imagekit-id
REVALIDATE_SECRET=a-random-secret-of-at-least-32-characters
```

Open `http://localhost:3000/fr`, `http://localhost:3000/en`, or `http://localhost:3000/admin/login`.

## 4. Deploy backend on Render

1. Create a Web Service in Render.
2. Set **Root Directory** to `backend`.
3. Use:

```text
Build: npm install && npm run build
Start: npm run start:prod
Health check: /api/v1/health
```

4. Add every variable from `backend/.env.example`.
5. Set `FRONTEND_URL` to the final Vercel URL.
6. Set `CORS_ORIGINS` to the Vercel production origin and custom domain, for example:

```text
https://bujago.vercel.app,https://www.example.com,http://localhost:3000
```

The same `REVALIDATE_SECRET` must be configured in both the backend and frontend.

Use [render.yaml](/render.yaml) if you prefer a Render Blueprint.

## 5. Deploy frontend on Vercel

1. Import the repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Configure every variable from `frontend/.env.example`.
4. Set `NEXT_PUBLIC_API_URL` to `https://your-render-service.onrender.com/api/v1`.
5. Deploy.
6. Update Render `CORS_ORIGINS` and `FRONTEND_URL` with the final Vercel and custom-domain origins.

No Supabase service role key or ImageKit private key belongs in `frontend/.env.local` or Vercel frontend variables.

## 6. Verification

Frontend:

```powershell
cd frontend
npm run typecheck
npm run lint
npm run build
```

Backend:

```powershell
cd backend
npm run lint
npm test
npm run test:e2e
npm run build
npm run start:prod
```

## Security model

- Supabase anon key is browser-visible and is used only for Auth.
- Backend bearer tokens are verified against Supabase Auth.
- Supabase profiles determine `editor` and `super_admin` authorization.
- The service-role key and ImageKit private key are backend-only.
- Public data is exposed by REST GET routes.
- Contact submissions are public, throttled and honeypot-protected.
- Admin mutations call the frontend revalidation endpoint with `REVALIDATE_SECRET`.
