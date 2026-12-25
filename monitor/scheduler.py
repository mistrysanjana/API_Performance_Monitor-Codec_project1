
from apscheduler.schedulers.background import BackgroundScheduler

from monitor.api_checker import check_api
from database.db import get_connection, save_result


def monitor_all_apis():
    """Check all registered APIs and save their results."""

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("SELECT url FROM monitored_apis")
    apis = cursor.fetchall()

    connection.close()

    for api in apis:
        url = api["url"]

        print(f"Automatically checking: {url}")

        result = check_api(url)
        save_result(result)

        print(
            f"Status: {result['status_code']} | "
            f"Response time: {result['response_time_ms']} ms"
        )


def start_scheduler():
    """Start automatic API monitoring every 60 seconds."""

    scheduler = BackgroundScheduler()

    scheduler.add_job(
        func=monitor_all_apis,
        trigger="interval",
        seconds=60,
        id="api_monitoring_job",
        replace_existing=True
    )

    scheduler.start()

    print("Automatic API monitoring started!")
    print("APIs will be checked every 60 seconds.")

    return scheduler
