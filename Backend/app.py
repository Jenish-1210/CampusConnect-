import os
from collections import Counter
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
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PATCH, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response


@app.get("/")
def index():
    return jsonify({"message": "CampusConnect API", "endpoints": [
        "GET /api/events",
        "GET /api/events/<id>",
        "POST /api/events",
        "PATCH /api/events/<id>",
        "DELETE /api/events/<id>",
        "POST /api/registrations",
        "DELETE /api/registrations",
        "DELETE /api/registrations/<id>",
        "GET /api/users",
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


@app.get("/api/users")
def list_users():
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        result = db.table("users").select("id,email,role").order("email").execute()
        return jsonify(result.data)
    except APIError as error:
        return api_error(error)


@app.get("/api/events")
def list_events():
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        result = db.table("events").select("*").execute()
        rows = result.data
        registration_counts = Counter()
        offset = 0
        page_size = 1000
        while True:
            page = (
                db.table("registrations")
                .select("event_id")
                .range(offset, offset + page_size - 1)
                .execute()
                .data
            )
            registration_counts.update(row["event_id"] for row in page)
            if len(page) < page_size:
                break
            offset += page_size
        organizers = db.table("users").select("id,email").execute().data
        organizer_names = {user["id"]: user["email"] for user in organizers}
        for event in rows:
            event["registration_count"] = registration_counts[event["id"]]
            event["name"] = event.get("title", "Untitled event")
            event["organizer"] = organizer_names.get(event.get("organizer_id"), "Campus organizer")
        return jsonify(rows)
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


@app.post("/api/events")
def create_event():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object"}), 400
    title = str(payload.get("title") or payload.get("name") or "").strip()
    organizer_id = valid_uuid(payload.get("organizer_id"))
    try:
        capacity = int(payload.get("capacity"))
    except (ValueError, TypeError):
        capacity = None
    if not title or not organizer_id or capacity is None or capacity < 1:
        return jsonify({"error": "title, a valid organizer_id, and positive capacity are required"}), 400
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        result = db.rpc("create_campus_event", {
            "p_title": title,
            "p_organizer_id": organizer_id,
            "p_capacity": capacity,
        }).execute()
        return jsonify(result.data), 201
    except APIError as error:
        if getattr(error, "code", None) == "P0001":
            return jsonify({"error": getattr(error, "message", "Event could not be created")}), 409
        if getattr(error, "code", None) == "PGRST202":
            return jsonify({"error": "The Supabase event functions are missing. Apply Backend/registration_rpc.sql in the Supabase SQL Editor."}), 503
        return api_error(error)


@app.patch("/api/events/<event_id>")
def update_event(event_id):
    event_id = valid_uuid(event_id)
    if not event_id:
        return jsonify({"error": "event id must be a valid UUID"}), 400
    payload = request.get_json(silent=True)
    payload = payload or {}
    title = payload.get("title", payload.get("name"))
    capacity = payload.get("capacity")
    status = payload.get("status")
    if title is None and capacity is None and status is None:
        return jsonify({"error": "Provide at least one event field to update"}), 400
    try:
        capacity = int(capacity) if capacity is not None else None
    except (ValueError, TypeError):
        return jsonify({"error": "capacity must be a positive integer"}), 400
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        result = db.rpc("update_campus_event", {
            "p_event_id": event_id,
            "p_title": title,
            "p_capacity": capacity,
            "p_status": status,
        }).execute()
        return jsonify(result.data)
    except APIError as error:
        if getattr(error, "code", None) == "P0002":
            return jsonify({"error": "Event not found"}), 404
        if getattr(error, "code", None) == "P0001":
            return jsonify({"error": getattr(error, "message", "Event could not be updated")}), 409
        if getattr(error, "code", None) == "PGRST202":
            return jsonify({"error": "The Supabase event functions are missing. Apply Backend/registration_rpc.sql in the Supabase SQL Editor."}), 503
        return api_error(error)


@app.delete("/api/events/<event_id>")
def delete_event(event_id):
    event_id = valid_uuid(event_id)
    if not event_id:
        return jsonify({"error": "event id must be a valid UUID"}), 400
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        result = db.rpc("delete_campus_event", {"p_event_id": event_id}).execute()
        if not result.data:
            return jsonify({"error": "Event not found"}), 404
        return jsonify(result.data)
    except APIError as error:
        if getattr(error, "code", None) == "P0002":
            return jsonify({"error": "Event not found"}), 404
        if getattr(error, "code", None) == "PGRST202":
            return jsonify({"error": "The Supabase event functions are missing. Apply Backend/registration_rpc.sql in the Supabase SQL Editor."}), 503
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
        created = db.rpc("register_for_event", {"p_user_id": user_id, "p_event_id": event_id}).execute()
        return jsonify(created.data), 201
    except APIError as error:
        # The unique (user_id, event_id) constraint is the final duplicate guard.
        if getattr(error, "code", None) == "23505":
            return jsonify({"error": "User is already registered for this event"}), 409
        if getattr(error, "code", None) in {"P0001", "P0002"}:
            return jsonify({"error": getattr(error, "message", "Registration could not be completed")}), 409
        if getattr(error, "code", None) == "PGRST202":
            return jsonify({"error": "The Supabase registration function is missing. Apply Backend/registration_rpc.sql in the Supabase SQL Editor, then restart Flask."}), 503
        return api_error(error)


@app.delete("/api/registrations")
def delete_registration_for_user_event():
    """Remove a registration by its stable user/event pair, regardless of id type."""
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must include user_id and event_id"}), 400
    user_id = valid_uuid(payload.get("user_id"))
    event_id = valid_uuid(payload.get("event_id"))
    if not user_id or not event_id:
        return jsonify({"error": "user_id and event_id must be valid UUIDs"}), 400
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        result = db.rpc("deregister_from_event", {"p_user_id": user_id, "p_event_id": event_id}).execute()
        return jsonify(result.data)
    except APIError as error:
        if getattr(error, "code", None) == "P0002":
            return jsonify({"error": "Registration not found"}), 404
        if getattr(error, "code", None) == "PGRST202":
            return jsonify({"error": "The Supabase deregistration function is missing. Apply Backend/registration_rpc.sql in the Supabase SQL Editor, then restart Flask."}), 503
        return api_error(error)


@app.delete("/api/registrations/<registration_id>")
def delete_registration(registration_id):
    registration_id = valid_uuid(registration_id)
    if not registration_id:
        return jsonify({"error": "registration id must be a valid UUID"}), 400
    db, error_response = database_or_error()
    if error_response:
        return error_response
    try:
        result = db.table("registrations").delete().eq("id", registration_id).execute()
        if not result.data:
            return jsonify({"error": "Registration not found"}), 404
        return jsonify({"deleted": True})
    except APIError as error:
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
