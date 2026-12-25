
import sqlite3
from pathlib import Path

# Get the project root directory
BASE_DIR = Path(__file__).resolve().parent.parent

# Database file location
DATABASE_PATH = BASE_DIR / "database" / "api_monitor.db"


def get_connection():
    """Create a connection to the SQLite database."""

    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row

    return connection


def initialize_database():
    """Create database tables if they don't exist."""

    connection = get_connection()
    cursor = connection.cursor()

    # Store registered APIs
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS monitored_apis (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            url TEXT NOT NULL UNIQUE,
            created_at TEXT NOT NULL
        )
    """)

    # Store API monitoring results
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS monitoring_results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            api_id INTEGER NOT NULL,
            status_code INTEGER,
            response_time_ms REAL NOT NULL,
            success INTEGER NOT NULL,
            error TEXT,
            checked_at TEXT NOT NULL,

            FOREIGN KEY (api_id)
            REFERENCES monitored_apis(id)
        )
    """)

    connection.commit()
    connection.close()

    print("Database initialized successfully!")


def save_result(result):
    """Save an API monitoring result."""

    connection = get_connection()
    cursor = connection.cursor()

    try:
        # Register the API if it doesn't already exist
        cursor.execute("""
            INSERT OR IGNORE INTO monitored_apis (url, created_at)
            VALUES (?, ?)
        """, (
            result["url"],
            result["checked_at"]
        ))

        # Retrieve the API ID
        cursor.execute("""
            SELECT id FROM monitored_apis
            WHERE url = ?
        """, (result["url"],))

        api = cursor.fetchone()
        api_id = api["id"]

        # Save monitoring result
        cursor.execute("""
            INSERT INTO monitoring_results (
                api_id,
                status_code,
                response_time_ms,
                success,
                error,
                checked_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            api_id,
            result["status_code"],
            result["response_time_ms"],
            int(result["success"]),
            result["error"],
            result["checked_at"]
        ))

        connection.commit()

    finally:
        connection.close()
