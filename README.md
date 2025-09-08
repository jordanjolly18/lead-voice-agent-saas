
# Lead Voice Agent — Hosted SaaS Starter

This is a minimal multi-tenant starter you can host and sell as a service.

## What's included
- Next.js (clean build)
- Supabase Auth (email magic link) — no backend auth framework needed
- Multi-tenant DB schema: accounts, account_settings, account_users
- `/settings` page to save Calendly link, timezone, Twilio number, custom SMS
- `/api/leads?token=...` intake endpoint (per-account secret token)
- `supabase_saas.sql` to create all tables and add `account_id` to lead tables

## Deploy
1. Push this repo to GitHub and import into Vercel (Framework Preset: Next.js).
2. Add Env Vars (Project Settings → Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` (from Supabase)
   - `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (from Supabase)
   - `PUBLIC_URL` (leave empty on first deploy, fill with live URL after first deploy and redeploy)
   - Optional: `TWILIO_*`, `CALENDLY_LINK`, `TIMEZONE`
3. Deploy → copy live URL → set `PUBLIC_URL` → Redeploy.

## Supabase setup
1. In Supabase, run `supabase_saas.sql` in SQL Editor.
2. Tables created: `accounts`, `account_users`, `account_settings`, and it adds `account_id` to `leads`, `call_attempts`, `qualifications`.

## First login and account bootstrap
- Go to `/login`, enter your email → magic link → click the link.
- On first authenticated visit to `/settings`, the backend will create:
  - an `account` for your email (owner)
  - default `account_settings` with a generated `intake_token`
- Copy that **intake token** from the Settings page. Your customers will POST their leads to:
  `POST https://YOUR_DOMAIN/api/leads?token=THEIR_TOKEN`

## Notes
- This starter does not enforce RLS. Keep your Service Role key only on the server (Vercel env var).
- Do not hardcode tokens in client code. Only paste them into Settings UI or your CRM/webhook tool.
- When you add billing (Stripe), gate features by plan and usage.
