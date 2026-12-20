# 3004 Ferncliff

Family booking site for the house: photo gallery, shared calendar, free reservations and house rules.

## Deploy on Vercel

1. Import this repository at vercel.com/new.
2. In the project, open **Storage** and add **Upstash for Redis** (free plan). It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you. Bookings are stored there.
3. In **Settings > Environment Variables** add `SITE_PASSWORD` with the shared family password.
4. Redeploy.

## Everyday changes

- **Family names and admins:** `lib/family.ts`
- **Photos:** drop image files into `public/photos/`. They show in filename order.
- **House rules:** `app/rules/page.tsx`
- **Change the password:** edit `SITE_PASSWORD` in Vercel and redeploy. Everyone is signed out.

## How it works

- One shared password signs a device in for a year.
- People pick their name from the family list when booking. This is an honor system: the name is not verified.
- A stay can be changed or cancelled by the person it belongs to, or by an admin.
- When a stay is booked, changed or cancelled, an email goes to `NOTIFY_EMAIL` through Resend. Without `RESEND_API_KEY` and `NOTIFY_EMAIL` no email is sent.
- One empty buffer day is kept before and after every stay.

## Run locally

```
npm install
echo "SITE_PASSWORD=anything" > .env.local
npm run dev
```

Without Redis variables, bookings are saved to `.data/bookings.json`.
