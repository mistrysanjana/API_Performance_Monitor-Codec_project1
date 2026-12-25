
from database.db import get_connection


# =========================================
# OVERALL API METRICS
# =========================================

def get_overall_metrics():
    """Calculate overall API monitoring statistics."""

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            COUNT(*) AS total_requests,

            SUM(CASE
                WHEN success = 1 THEN 1
                ELSE 0
            END) AS successful_requests,

            SUM(CASE
                WHEN success = 0 THEN 1
                ELSE 0
            END) AS failed_requests,

            AVG(response_time_ms) AS average_response_time,

            MAX(response_time_ms) AS maximum_response_time,

            MIN(response_time_ms) AS minimum_response_time

        FROM monitoring_results
    """)

    row = cursor.fetchone()
    connection.close()

    total = row["total_requests"] or 0
    successful = row["successful_requests"] or 0
    failed = row["failed_requests"] or 0

    success_rate = (
        round((successful / total) * 100, 2)
        if total > 0 else 0
    )

    return {
        "total_requests": total,
        "successful_requests": successful,
        "failed_requests": failed,
        "success_rate": success_rate,
        "average_response_time_ms": round(
            row["average_response_time"] or 0, 2
        ),
        "maximum_response_time_ms": round(
            row["maximum_response_time"] or 0, 2
        ),
        "minimum_response_time_ms": round(
            row["minimum_response_time"] or 0, 2
        )
    }


# =========================================
# INDIVIDUAL API METRICS
# =========================================


def get_api_metrics():
    """Calculate performance statistics for each API."""

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            a.id,
            a.url,
            COUNT(r.id) AS total_requests,

            SUM(CASE WHEN r.success = 1 THEN 1 ELSE 0 END)
                AS successful_requests,

            SUM(CASE WHEN r.success = 0 THEN 1 ELSE 0 END)
                AS failed_requests,

            AVG(r.response_time_ms) AS average_response_time,

            (
                SELECT r2.success
                FROM monitoring_results r2
                WHERE r2.api_id = a.id
                ORDER BY r2.id DESC
                LIMIT 1
            ) AS latest_success,

            (
                SELECT r2.checked_at
                FROM monitoring_results r2
                WHERE r2.api_id = a.id
                ORDER BY r2.id DESC
                LIMIT 1
            ) AS latest_checked_at

        FROM monitored_apis a

        LEFT JOIN monitoring_results r
        ON a.id = r.api_id

        GROUP BY a.id, a.url
    """)

    rows = cursor.fetchall()
    connection.close()

    results = []

    for row in rows:
        total = row["total_requests"] or 0
        successful = row["successful_requests"] or 0

        results.append({
            "id": row["id"],
            "url": row["url"],
            "total_requests": total,
            "successful_requests": successful,
            "failed_requests": row["failed_requests"] or 0,

            "success_rate": round(
                (successful / total) * 100, 2
            ) if total > 0 else 0,

            "average_response_time_ms": round(
                row["average_response_time"] or 0, 2
            ),

            "latest_success": (
                bool(row["latest_success"])
                if row["latest_success"] is not None
                else None
            ),

            "latest_checked_at": row["latest_checked_at"]
        })

    return results



# =========================================
# RECENT MONITORING HISTORY
# =========================================

def get_recent_history(limit=20):
    """Return the latest monitoring results for the dashboard."""

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            a.url,
            r.response_time_ms,
            r.success,
            r.checked_at

        FROM monitoring_results r

        JOIN monitored_apis a
        ON r.api_id = a.id

        ORDER BY r.id DESC

        LIMIT ?
    """, (limit,))

    rows = cursor.fetchall()
    connection.close()

    # Reverse results so the oldest appears first in the chart
    return [
        {
            "url": row["url"],
            "response_time_ms": row["response_time_ms"],
            "success": bool(row["success"]),
            "checked_at": row["checked_at"]
        }
        for row in reversed(rows)
    ]
