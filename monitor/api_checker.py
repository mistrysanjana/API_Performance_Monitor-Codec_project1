
import requests
import time
from datetime import datetime, timezone


def check_api(url, timeout=10):
    """
    Checks an API and measures its performance.
    """

    start_time = time.perf_counter()

    try:
        # Send GET request to the target API
        response = requests.get(
            url,
            timeout=timeout
        )

        # Calculate response time in milliseconds
        end_time = time.perf_counter()
        response_time = round((end_time - start_time) * 1000, 2)

        # Determine whether the request was successful
        success = 200 <= response.status_code < 300

        return {
            "url": url,
            "status_code": response.status_code,
            "response_time_ms": response_time,
            "success": success,
            "error": None,
            "checked_at": datetime.now(timezone.utc).isoformat()
        }

    except requests.exceptions.Timeout:
        error_message = "Request timed out"

    except requests.exceptions.ConnectionError:
        error_message = "Unable to connect to the API"

    except requests.exceptions.RequestException as error:
        error_message = str(error)

    except ValueError as error:
        error_message = str(error)

    # Calculate time even when the request fails
    end_time = time.perf_counter()
    response_time = round((end_time - start_time) * 1000, 2)

    return {
        "url": url,
        "status_code": None,
        "response_time_ms": response_time,
        "success": False,
        "error": error_message,
        "checked_at": datetime.now(timezone.utc).isoformat()
    }
