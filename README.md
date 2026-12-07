# EventSphere – Smart Event Management & Registration Portal (MERN)

## Features
- JWT auth (signup / login), user and admin roles
- Browse, search and filter upcoming events
- Register with a unique ticket code; atomic seat counting (no overbooking)
- Auto waitlist when full, and automatic promotion when someone cancels
- Admin: create/delete events, view attendees, live stats, check guests in by ticket code

## Run it
Requires Node 18+ and MongoDB (local or Atlas).

```bash
# 1. API
cd server && npm install
# edit .env (MONGO_URI, JWT_SECRET, ADMIN_EMAIL)
npm run dev          # http://localhost:5000

# 2. Web app (new terminal)
cd client && npm install
npm run dev          # http://localhost:5173
```
Sign up using the email set as `ADMIN_EMAIL` to get the admin account.

## API
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public |
| GET | /api/auth/me | user |
| GET | /api/events?q=&category= | public |
| POST/PUT/DELETE | /api/events, /api/events/:id | admin |
| GET | /api/events/:id/attendees, /api/events/stats/summary | admin |
| POST | /api/registrations/:eventId | user |
| GET | /api/registrations/mine | user |
| DELETE | /api/registrations/:id | user |
| POST | /api/registrations/checkin | admin |
