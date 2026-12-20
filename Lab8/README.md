# Lab 8 — Velora authentication and authorization

NestJS authentication and role authorization services for the Lab 3 Velora store. This lab contains identity and access control only.

## Run

Install dependencies with `npm install`, then set `JWT_SECRET` to a random secret of at least 32 characters and run `npm start`.

PowerShell example:

```powershell
$env:JWT_SECRET = 'replace-this-with-a-random-secret-at-least-32-characters'
npm start
```

The API listens on port 3011 by default. User records are stored in `data/users.json` and that local data file is ignored by Git. Registration always assigns the `customer` role; the client cannot grant itself admin access.

## Routes

- `POST /auth/register` — `{ "name": "Aisha Khan", "email": "aisha@example.com", "password": "at-least-8-chars" }`
- `POST /auth/login` — `{ "email": "aisha@example.com", "password": "at-least-8-chars" }`
- `GET /auth/me` — authenticated profile
- `GET /authorization/customer` — customer or admin access
- `GET /authorization/admin` — admin only

Send the `accessToken` returned by register or login as `Authorization: Bearer <token>` for protected routes. Access tokens expire after one hour. Passwords are stored as salted scrypt hashes.
