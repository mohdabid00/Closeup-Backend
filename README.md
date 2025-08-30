# MVP Proximity Backend

## Quick start
1. npm install
2. Copy .env.example to .env and set values
3. npm run dev

## Auth
- POST /auth/register { name, email, password }
- POST /auth/login { email, password }

## Devices (requires Bearer token)
- POST /devices/register
- GET /devices/mine
- PATCH /devices/:id
- DELETE /devices/:id
- GET /devices/stats

## Proximity (requires Bearer token)
- POST /proximity
- GET /proximity/recent