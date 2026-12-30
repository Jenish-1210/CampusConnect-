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

## API routes

- `GET /` — API status and route list
- `GET /api/events` — list events
- `GET /api/events/<id>` — get one event
- `POST /api/registrations` — register a user for an event
- `GET /api/me/registrations?user_id=<uuid>` — list a user's registrations
- `GET /api/events/<id>/registrations` — list registrations for an event

Registration requests use JSON with `user_id` and `event_id` UUID fields.

## Deploy to Render

The root `render.yaml` defines a Python web service for the `Backend` directory. In Render, create a new Blueprint from this repository and provide `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` as environment variables when prompted. Keep credentials in Render's environment settings; do not commit `.env` files.

