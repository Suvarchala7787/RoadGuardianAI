from flask import Flask, render_template, request, jsonify
from datetime import datetime
import os
import urllib.request
import urllib.parse
import json

# =========================================================
# FLASK APP
# =========================================================

app = Flask(__name__)

# =========================================================
# CONFIGURATION
# =========================================================

UPLOAD_FOLDER = os.path.join(
    "static",
    "uploads"
)

os.makedirs(
    UPLOAD_FOLDER,
    exist_ok=True
)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

# Maximum upload size: 10 MB
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024


# =========================================================
# TEMPORARY DATA STORAGE
# =========================================================

hazard_reports = []

accident_reports = []


# =========================================================
# HOME PAGE
# =========================================================

@app.route("/")
def home():
    return render_template("index.html")


# =========================================================
# SEPARATE PAGES
# =========================================================

@app.route("/safety")
def safety():
    return render_template("safety.html")


@app.route("/hazards")
def hazards():
    return render_template("hazards.html")


@app.route("/accidents")
def accidents():
    return render_template("accidents.html")


@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")


@app.route("/assistant")
def assistant():
    return render_template("assistant.html")


# =========================================================
# REVERSE GEOCODING
# GPS COORDINATES -> REAL ADDRESS
# =========================================================

def get_real_location(latitude, longitude):

    """
    Convert GPS coordinates into a readable
    location using OpenStreetMap Nominatim.
    """

    try:

        params = urllib.parse.urlencode({
            "lat": latitude,
            "lon": longitude,
            "format": "jsonv2",
            "zoom": 18,
            "addressdetails": 1
        })

        url = (
            "https://nominatim.openstreetmap.org/reverse?"
            + params
        )

        request_object = urllib.request.Request(
            url,
            headers={
                "User-Agent":
                    "RoadGuardianAI/1.0 "
                    "(road safety location application)"
            }
        )

        with urllib.request.urlopen(
            request_object,
            timeout=10
        ) as response:

            data = json.loads(
                response.read().decode("utf-8")
            )

        address = data.get(
            "address",
            {}
        )

        # -------------------------------------------------
        # FIND AREA / VILLAGE / CITY
        # -------------------------------------------------

        village = (
            address.get("village")
            or address.get("town")
            or address.get("city")
            or address.get("municipality")
            or address.get("suburb")
            or address.get("neighbourhood")
            or address.get("county")
            or "Current Area"
        )

        # -------------------------------------------------
        # BUILD READABLE ADDRESS
        # -------------------------------------------------

        address_parts = []

        for key in [
            "road",
            "neighbourhood",
            "suburb",
            "village",
            "town",
            "city",
            "county",
            "state",
            "postcode",
            "country"
        ]:

            value = address.get(key)

            if value and value not in address_parts:

                address_parts.append(value)

        readable_address = ", ".join(
            address_parts
        )

        display_name = data.get(
            "display_name",
            readable_address
        )

        return {
            "success": True,
            "village": village,
            "address": readable_address,
            "display_name": display_name
        }

    except Exception as error:

        print(
            "Reverse geocoding error:",
            error
        )

        return {
            "success": False,
            "village": "Current Area",
            "address": "",
            "display_name": ""
        }


# =========================================================
# LOCATION API
# =========================================================

@app.route("/api/location")
def get_location():

    latitude = request.args.get(
        "latitude",
        type=float
    )

    longitude = request.args.get(
        "longitude",
        type=float
    )

    accuracy = request.args.get(
        "accuracy",
        type=float
    )

    # -----------------------------------------------------
    # VALIDATE GPS
    # -----------------------------------------------------

    if latitude is None or longitude is None:

        return jsonify({
            "success": False,
            "message": "Invalid location."
        })

    print(
        f"GPS received: "
        f"{latitude}, {longitude} "
        f"(accuracy: {accuracy})"
    )

    # -----------------------------------------------------
    # REVERSE GEOCODING
    # -----------------------------------------------------

    location_data = get_real_location(
        latitude,
        longitude
    )

    village = location_data.get(
        "village",
        "Current Area"
    )

    address = location_data.get(
        "address",
        ""
    )

    display_name = location_data.get(
        "display_name",
        ""
    )

    # -----------------------------------------------------
    # RETURN LOCATION
    # -----------------------------------------------------

    return jsonify({

        "success": True,

        "latitude": latitude,

        "longitude": longitude,

        "accuracy": accuracy,

        "village": village,

        "address": address,

        "display_name": display_name

    })


# =========================================================
# HAZARD SUBMIT
# =========================================================

@app.route(
    "/api/hazards",
    methods=["POST"]
)
def submit_hazard():

    try:

        reporter_name = request.form.get(
            "reporter_name",
            ""
        ).strip()

        hazard_type = request.form.get(
            "hazard_type",
            ""
        ).strip()

        description = request.form.get(
            "description",
            ""
        ).strip()

        latitude = request.form.get(
            "latitude",
            ""
        ).strip()

        longitude = request.form.get(
            "longitude",
            ""
        ).strip()

        village = request.form.get(
            "village",
            ""
        ).strip()

        accuracy = request.form.get(
            "accuracy",
            ""
        ).strip()

        # -------------------------------------------------
        # VALIDATION
        # -------------------------------------------------

        if not reporter_name:

            return jsonify({
                "success": False,
                "message": "Please enter your name."
            })

        if not hazard_type:

            return jsonify({
                "success": False,
                "message": "Please select a hazard type."
            })

        if not description:

            return jsonify({
                "success": False,
                "message": "Please describe the hazard."
            })

        # -------------------------------------------------
        # IMAGE
        # -------------------------------------------------

        image_url = ""

        image = request.files.get(
            "hazard_image"
        )

        if image and image.filename:

            safe_filename = (
                image.filename
                .replace(" ", "_")
                .replace("/", "_")
                .replace("\\", "_")
            )

            timestamp = datetime.now().strftime(
                "%Y%m%d%H%M%S"
            )

            filename = (
                f"hazard_"
                f"{timestamp}_"
                f"{safe_filename}"
            )

            filepath = os.path.join(
                app.config["UPLOAD_FOLDER"],
                filename
            )

            image.save(
                filepath
            )

            image_url = (
                f"/static/uploads/{filename}"
            )

        # -------------------------------------------------
        # CREATE REPORT
        # -------------------------------------------------

        report = {

            "id":
                len(hazard_reports) + 1,

            "incident_type":
                "HAZARD",

            "hazard_type":
                hazard_type,

            "type":
                hazard_type,

            "reporter_name":
                reporter_name,

            "description":
                description,

            "latitude":
                latitude,

            "longitude":
                longitude,

            "village":
                village or
                "Location unavailable",

            "accuracy":
                accuracy,

            "image_url":
                image_url,

            "created_at":
                datetime.now().strftime(
                    "%d-%m-%Y %H:%M"
                )
        }

        hazard_reports.insert(
            0,
            report
        )

        return jsonify({

            "success":
                True,

            "message":
                "Hazard report submitted successfully.",

            "village":
                village or
                "Location unavailable"

        })

    except Exception as error:

        print(
            "Hazard error:",
            error
        )

        return jsonify({

            "success":
                False,

            "message":
                "Unable to submit hazard report."

        })


# =========================================================
# GET HAZARDS
# =========================================================

@app.route(
    "/api/hazards",
    methods=["GET"]
)
def get_hazards():

    return jsonify({

        "success":
            True,

        "reports":
            hazard_reports

    })


# =========================================================
# ACCIDENT SUBMIT
# =========================================================

@app.route(
    "/api/accidents",
    methods=["POST"]
)
def submit_accident():

    try:

        reporter_name = request.form.get(
            "reporter_name",
            ""
        ).strip()

        accident_type = request.form.get(
            "accident_type",
            ""
        ).strip()

        severity = request.form.get(
            "severity",
            ""
        ).strip()

        people_involved = request.form.get(
            "people_involved",
            ""
        ).strip()

        injury_status = request.form.get(
            "injury_status",
            ""
        ).strip()

        description = request.form.get(
            "description",
            ""
        ).strip()

        latitude = request.form.get(
            "latitude",
            ""
        ).strip()

        longitude = request.form.get(
            "longitude",
            ""
        ).strip()

        village = request.form.get(
            "village",
            ""
        ).strip()

        # -------------------------------------------------
        # VALIDATION
        # -------------------------------------------------

        if not reporter_name:

            return jsonify({
                "success": False,
                "message": "Please enter your name."
            })

        if not accident_type:

            return jsonify({
                "success": False,
                "message": "Please select accident type."
            })

        if not severity:

            return jsonify({
                "success": False,
                "message": "Please select accident severity."
            })

        if not people_involved:

            return jsonify({
                "success": False,
                "message":
                    "Please enter number of people involved."
            })

        if not injury_status:

            return jsonify({
                "success": False,
                "message":
                    "Please select injury status."
            })

        if not description:

            return jsonify({
                "success": False,
                "message":
                    "Please describe the accident."
            })

        # -------------------------------------------------
        # IMAGE
        # -------------------------------------------------

        image_url = ""

        image = request.files.get(
            "accident_image"
        )

        if image and image.filename:

            safe_filename = (
                image.filename
                .replace(" ", "_")
                .replace("/", "_")
                .replace("\\", "_")
            )

            timestamp = datetime.now().strftime(
                "%Y%m%d%H%M%S"
            )

            filename = (
                f"accident_"
                f"{timestamp}_"
                f"{safe_filename}"
            )

            filepath = os.path.join(
                app.config["UPLOAD_FOLDER"],
                filename
            )

            image.save(
                filepath
            )

            image_url = (
                f"/static/uploads/{filename}"
            )

        # -------------------------------------------------
        # CREATE ACCIDENT REPORT
        # -------------------------------------------------

        report = {

            "id":
                len(accident_reports) + 1,

            "incident_type":
                "ACCIDENT",

            "type":
                accident_type,

            "accident_type":
                accident_type,

            "severity":
                severity,

            "people_involved":
                people_involved,

            "injury_status":
                injury_status,

            "reporter_name":
                reporter_name,

            "description":
                description,

            "latitude":
                latitude,

            "longitude":
                longitude,

            "village":
                village or
                "Location unavailable",

            "image_url":
                image_url,

            "created_at":
                datetime.now().strftime(
                    "%d-%m-%Y %H:%M"
                )
        }

        accident_reports.insert(
            0,
            report
        )

        return jsonify({

            "success":
                True,

            "message":
                "Accident report submitted successfully."

        })

    except Exception as error:

        print(
            "Accident error:",
            error
        )

        return jsonify({

            "success":
                False,

            "message":
                "Unable to submit accident report."

        })


# =========================================================
# INCIDENT HISTORY
# =========================================================

@app.route(
    "/api/incidents",
    methods=["GET"]
)
def get_incidents():

    incidents = []

    incidents.extend(
        hazard_reports
    )

    incidents.extend(
        accident_reports
    )

    # -----------------------------------------------------
    # NEWEST FIRST
    # -----------------------------------------------------

    incidents.sort(
        key=lambda x:
            x.get(
                "created_at",
                ""
            ),
        reverse=True
    )

    return jsonify({

        "success":
            True,

        "incidents":
            incidents

    })


# =========================================================
# CLEAR HISTORY
# =========================================================

@app.route(
    "/api/incidents",
    methods=["DELETE"]
)
def clear_incidents():

    hazard_reports.clear()

    accident_reports.clear()

    return jsonify({

        "success":
            True,

        "message":
            "Incident history cleared."

    })


# =========================================================
# ERROR HANDLER - FILE TOO LARGE
# =========================================================

@app.errorhandler(413)
def file_too_large(error):

    return jsonify({

        "success":
            False,

        "message":
            "File is too large. Maximum size is 10 MB."

    }), 413


# =========================================================
# RUN SERVER
# =========================================================

if __name__ == "__main__":

    print()
    print("=" * 60)
    print("🚗 RoadGuardian AI")
    print("=" * 60)
    print()
    print("Server running...")
    print()
    print("📍 GPS location detection enabled")
    print("🏘️ Real address detection enabled")
    print("🚧 Hazard reporting enabled")
    print("🚑 Accident reporting enabled")
    print()
    print("=" * 60)
    print()

    app.run(
        debug=True,
        host="0.0.0.0",
        port=int(
            os.environ.get(
                "PORT",
                5000
            )
        )
    )