import os
from uuid import UUID

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from postgrest import APIError
from supabase import Client, create_client

load_dotenv()

app = Flask(__name__)

supabase_url = os.environ.get("SUPABASE_URL")
supabase_key = os.environ.get("SUPABASE_PUBLISHABLE_KEY")
supabase: Client | None = (
    create_client(supabase_url, supabase_key) if supabase_url and supabase_key else None
)


@app.after_request
def add_cors_headers(response):
    """Allow browser clients from any origin to call this API."""
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response


@app.get("/")
def index():
    return jsonify({"message": "CampusConnect API", "endpoints": [
        "GET /api/events",
        "GET /api/events/<id>",
        "POST /api/registrations",
        "GET /api/me/registrations?user_id=<uuid>",
        "GET /api/events/<id>/registrations",
    ]})


def database_or_error():
    if supabase is None:
        return None, (jsonify({"error": "Database is not configured. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY."}), 500)
    return supabase, None


def valid_uuid(value):
    try:
        return str(UUID(str(value)))
    except (ValueError, TypeError, AttributeError):
        return None


def api_error(error):
    return jsonify({"error": getattr(error, "message", str(error))}), 500


@app.get("/api/events")
def list_events():
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        result = db.table("events").select("*").execute()
        return jsonify(result.data)
    except APIError as error:
        return api_error(error)


@app.get("/api/events/<event_id>")
def get_event(event_id):
    event_id = valid_uuid(event_id)
    if not event_id:
        return jsonify({"error": "event id must be a valid UUID"}), 400
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        result = db.table("events").select("*").eq("id", event_id).maybe_single().execute()
        if not result.data:
            return jsonify({"error": "Event not found"}), 404
        return jsonify(result.data)
    except APIError as error:
        return api_error(error)


@app.post("/api/registrations")
def create_registration():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object"}), 400
    user_id = valid_uuid(payload.get("user_id"))
    event_id = valid_uuid(payload.get("event_id"))
    if not user_id or not event_id:
        return jsonify({"error": "user_id and event_id must be valid UUIDs"}), 400

    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        event_result = db.table("events").select("id,capacity,status").eq("id", event_id).maybe_single().execute()
        event = event_result.data
        if not event:
            return jsonify({"error": "Event not found"}), 404
        existing = db.table("registrations").select("id").eq("user_id", user_id).eq("event_id", event_id).limit(1).execute()
        if existing.data:
            return jsonify({"error": "User is already registered for this event"}), 409

        registrations = db.table("registrations").select("id", count="exact").eq("event_id", event_id).execute()
        capacity = event.get("capacity")
        if capacity is not None and registrations.count is not None and registrations.count >= capacity:
            return jsonify({"error": "Event is at capacity"}), 409

        created = db.table("registrations").insert({"user_id": user_id, "event_id": event_id}).execute()
        return jsonify(created.data[0]), 201
    except APIError as error:
        # The unique (user_id, event_id) constraint is the final duplicate guard.
        if getattr(error, "code", None) == "23505":
            return jsonify({"error": "User is already registered for this event"}), 409
        return api_error(error)


@app.get("/api/me/registrations")
def my_registrations():
    user_id = valid_uuid(request.args.get("user_id"))
    if not user_id:
        return jsonify({"error": "Provide a valid user_id query parameter"}), 400
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        result = db.table("registrations").select("*, events(*)").eq("user_id", user_id).execute()
        return jsonify(result.data)
    except APIError as error:
        return api_error(error)


@app.get("/api/events/<event_id>/registrations")
def event_registrations(event_id):
    event_id = valid_uuid(event_id)
    if not event_id:
        return jsonify({"error": "event id must be a valid UUID"}), 400
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        event = db.table("events").select("id").eq("id", event_id).maybe_single().execute()
        if not event.data:
            return jsonify({"error": "Event not found"}), 404
        result = db.table("registrations").select("*, users(id,email,role)").eq("event_id", event_id).execute()
        return jsonify(result.data)
    except APIError as error:
        return api_error(error)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "5000")), debug=False)
