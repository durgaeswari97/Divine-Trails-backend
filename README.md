# Divine Trails — Backend (Express + MongoDB)

## 1. Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` — local MongoDB (`mongodb://127.0.0.1:27017/divine-trails`) or a MongoDB Atlas connection string.
- `JWT_SECRET` — any long random string.
- `CLIENT_ORIGIN` — your React dev server URL (Vite default: `http://localhost:5173`, CRA default: `http://localhost:3000`).

## 2. Load your existing data into MongoDB

The seed script reads your **existing** `temples.js` and `festivalDates.js` files directly — you don't retype anything.

It expects your project laid out like this (server as a sibling of Frontend):

```
New TT-app/
  Frontend/
    my-app/
      src/
        temples.js
        festivalDates.js
        ...
  server/          ← this folder
```

If your folders are named differently, edit `TEMPLES_PATH` / `FESTIVALS_PATH` at the top of `seed/seedData.js`.

Then run:

```bash
npm run seed
```

(Since `temples.js`/`festivalDates.js` use `export default` / `export function`, the seed script loads them with a dynamic `import()` rather than `require()`, which can't parse ES module syntax.)

This also creates one admin account (from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env`) with a properly hashed password — replacing the hardcoded `admin@gmail.com / admin123` check that currently lives inside `AdminLogin` in App.jsx.

## 3. Run the server

```bash
npm run dev
```

Server starts on `http://localhost:5000`. Check `http://localhost:5000/api/health`.

## 4. Endpoints

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/api/temples` | — | list all temples. Supports `?ids=1,2,3`, `?category=...`, `?search=...` |
| GET | `/api/temples/:id` | — | one temple, full detail |
| PATCH | `/api/temples/:id/facilities` | admin | update one or more facility categories |
| GET | `/api/festivals?days=7` | — | upcoming festivals (banner) |
| GET | `/api/festivals?days=365` | — | full calendar page |
| GET | `/api/festivals?templeId=1&days=30` | — | one temple's upcoming festivals |
| POST | `/api/feedback` | — | submit visitor feedback |
| GET | `/api/feedback` | admin | list feedback |
| POST | `/api/auth/login` | — | `{ email, password }` → `{ token }` |

## 5. Frontend changes still needed (App.jsx)

Right now App.jsx does:
```js
import temples from "./temples.js";
```
and reads everything from that static array, plus `AdminLogin` checks credentials in the browser.

To wire it up to this API:

1. **Replace static imports with fetch calls** in `Temples`, `Home`, `TempleDetails`, `Compare`, `FestivalBanner`, `FestivalCalendar` — e.g.:
   ```js
   const [temples, setTemples] = useState([]);
   useEffect(() => {
     fetch("http://localhost:5000/api/temples")
       .then((res) => res.json())
       .then(setTemples);
   }, []);
   ```

2. **AdminLogin** → POST to `/api/auth/login`, store the returned `token` (e.g. `localStorage.setItem("token", token)`), stop checking credentials client-side.

3. **AdminDashboard's `handleUpdate`** → replace the in-memory `selectedTemple.facilities = facilities` mutation with:
   ```js
   fetch(`http://localhost:5000/api/temples/${selectedTemple.id}/facilities`, {
     method: "PATCH",
     headers: {
       "Content-Type": "application/json",
       Authorization: `Bearer ${localStorage.getItem("token")}`,
     },
     body: JSON.stringify({ facilities }),
   });
   ```

4. **Feedback form** → currently has no `onChange`/state at all, so there's nothing to send yet. Add controlled inputs for temple, rating, and message, then `POST` to `/api/feedback` on submit.

Once these four are done, `temples.js` and `festivalDates.js` become seed-only files — the running app reads everything from MongoDB.
