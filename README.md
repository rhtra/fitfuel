# FitFuel Coaching Platform

React Native + Expo web app with coach profiles, session booking and workout recommendations, backed by Node.js/Express and PostgreSQL.

## Run database
Create a PostgreSQL database (Neon is suitable). Run `server/src/db/schema.sql`, then `server/src/db/seed.sql` in its SQL editor.

## Run API
```bash
cd server
cp .env.example .env
# Set DATABASE_URL to your PostgreSQL connection string
npm install
npm run dev
```
API: `http://localhost:4000/api/health`

## Run app
```bash
cd client
cp .env.example .env
# Set EXPO_PUBLIC_API_URL=http://localhost:4000/api
npm install
npx expo start
```
For a physical phone, use your computer's LAN IP instead of localhost. For production use `https://your-api-host/api`.

## Netlify
Build command: `npx expo export --platform web`
Publish directory: `dist`
Set `EXPO_PUBLIC_API_URL` in Netlify environment variables. `client/public/_redirects` supports SPA routes.

## API
- GET `/api/coaches`
- GET `/api/coaches/:id`
- GET `/api/workout-plans?goal=muscle&level=beginner&days=3`
- POST `/api/workout-plans/recommend`
- POST `/api/bookings`
- GET `/api/bookings?email=member@example.com`

Booking requests are pending until confirmed by the gym. This starter does not yet implement authentication, coach availability calendars, payment, cancellation, or email notifications. Add these before production. Replace sample portrait URLs with licensed coach photos or actual coach uploads.
