
from flask import Flask, jsonify, request, render_template
from flask_cors import CORS

from monitor.api_checker import check_api
from database.db import initialize_database, save_result
from monitor.metrics import (
    get_overall_metrics,
    get_api_metrics,
    get_recent_history
)
from monitor.scheduler import start_scheduler


# =========================================
# CREATE FLASK APPLICATION
# =========================================

app = Flask(__name__)
CORS(app)


# =========================================
# WEBSITE PAGE ROUTES
# =========================================

@app.route("/")
def home():
    return render_template("dashboard.html")


@app.route("/api-monitoring")
def api_monitoring_page():
    return render_template("api_monitoring.html")


@app.route("/analytics")
def analytics_page():
    return render_template("analytics.html")


@app.route("/monitoring-history")
def monitoring_history_page():
    return render_template("monitoring_history.html")


# =========================================
# HEALTH CHECK
# =========================================

@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "healthy",
        "application": "API Performance Monitor"
    })


# =========================================
# CHECK API
# =========================================

@app.route("/api/check", methods=["POST"])
def monitor_api():

    data = request.get_json(silent=True) or {}
    url = data.get("url", "").strip()

    if not url:
        return jsonify({
            "error": "API URL is required"
        }), 400

    if not url.startswith(("http://", "https://")):
        return jsonify({
            "error": "Only HTTP and HTTPS URLs are allowed"
        }), 400

    result = check_api(url)
    save_result(result)

    return jsonify(result), 200


# =========================================
# OVERALL METRICS
# =========================================

@app.route("/api/metrics", methods=["GET"])
def overall_metrics():
    return jsonify(get_overall_metrics())


# =========================================
# INDIVIDUAL API METRICS
# =========================================

@app.route("/api/metrics/apis", methods=["GET"])
def individual_api_metrics():
    return jsonify(get_api_metrics())


# =========================================
# MONITORING HISTORY DATA
# =========================================

@app.route("/api/history", methods=["GET"])
def monitoring_history():
    return jsonify(get_recent_history())


# =========================================
# START APPLICATION
# =========================================

if __name__ == "__main__":

    initialize_database()

    scheduler = start_scheduler()

    app.run(
        debug=True,
        use_reloader=False,
        port=5000
    )
