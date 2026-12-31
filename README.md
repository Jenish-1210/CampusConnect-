# CampusConnect API

Flask API for CampusConnect event listings and registrations. Data is stored in Supabase.

## Run locally

1. Use Python 3.13 or newer and create a virtual environment in `Backend/`.
2. Install dependencies with `pip install -r Backend/requirements.txt`.
3. Create `Backend/.env` with the Supabase settings below.
4. Start the API with `python Backend/app.py`.

```dotenv
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

The API is available at `http://127.0.0.1:5000`.

### Frontend

1. Apply `Backend/registration_rpc.sql` once in the Supabase SQL Editor. It adds the unique user/event registration guard and the transaction that serializes registrations against an event's seat capacity.
2. In a second terminal, run `cd Frontend`, copy `.env.example` to `.env`, and set `VITE_API_URL` to the Flask API URL.
3. Run `npm install` and `npm run dev`.

The app reads users from the existing `users` table so you can switch between existing student and organizer records without creating accounts. Role switching changes the workspace view; the selected UUID is used for student registrations. Event creation and organizer views use the existing `events`, `registrations`, and `users` tables. The frontend refreshes the API every 12 seconds, with the active roster refreshed every 8 seconds.

### Deploy the frontend to Vercel

Import this repository into Vercel and set the project root to `Frontend`. Use the Vite framework preset, `npm ci` as the install command, `npm run build` as the build command, and `dist` as the output directory. `Frontend/vercel.json` rewrites SPA routes to `index.html`.

Set this Vercel project environment variable for Production and Preview, then redeploy:

```dotenv
VITE_API_URL=https://campusconnect-api.onrender.com
```

The URL above follows the Render service name in `render.yaml`; if Render shows a different service URL in its dashboard, use that exact HTTPS URL instead. `VITE_API_URL` is public frontend configuration, not a secret. Do not add Supabase or database credentials to Vercel.

## API routes

- `GET /` — API status and route list
- `GET /api/events` — list events
- `GET /api/events/<id>` — get one event
- `GET /api/users` — list existing users for the no-auth user selector
- `POST /api/events` — create an event
- `PATCH /api/events/<id>` — edit or close/reopen an event
- `DELETE /api/events/<id>` — delete an event and its registrations
- `POST /api/registrations` — register a user for an event
- `DELETE /api/registrations` — deregister by `user_id` and `event_id`
- `GET /api/me/registrations?user_id=<uuid>` — list a user's registrations
- `GET /api/events/<id>/registrations` — list registrations for an event

Registration requests use JSON with `user_id` and `event_id` UUID fields.

## Deploy to Render

The root `render.yaml` defines a Python web service for the `Backend` directory. In Render, create a new Blueprint from this repository and provide `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` as environment variables when prompted. Keep credentials in Render's environment settings; do not commit `.env` files.

