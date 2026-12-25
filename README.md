# API Performance Monitor

A full-stack API monitoring application built with **Python, Flask, SQLite, and JavaScript** to monitor API availability, measure response times, track request failures, and visualize performance metrics through an interactive dashboard.

## Overview

API Performance Monitor helps developers observe the health and performance of HTTP APIs from a centralized dashboard.

The application checks registered APIs, records their response times and HTTP status codes, calculates performance statistics, and maintains monitoring history.

It also includes an automated monitoring scheduler that checks registered APIs every 60 seconds.

## Features

- **Automated API Monitoring:** Automatically checks registered APIs every 60 seconds.
- **Response Time Tracking:** Measures API response times in milliseconds.
- **API Availability Detection:** Identifies successful and unsuccessful API responses.
- **HTTP Status Monitoring:** Tracks HTTP response status codes.
- **Performance Analytics:** Calculates total requests, success rate, average, minimum, and maximum response times.
- **Interactive Dashboard:** Displays monitoring statistics and performance charts.
- **Individual API Metrics:** Tracks request counts, success rates, and average response times for each API.
- **Monitoring History:** Stores and displays recent API monitoring results.
- **Search Functionality:** Search monitoring history by API URL.
- **Health Check Endpoint:** Provides a backend health status.
- **Persistent Storage:** Stores API registrations and monitoring results using SQLite.

## Technology Stack

| Category | Technologies |

|---|---|

| Programming Language | Python, JavaScript |
| Backend | Flask, Flask-CORS |
| API Requests | Requests |
| Database | SQLite |
| Task Scheduling | APScheduler |
| Frontend | HTML5, CSS3, JavaScript |
| Data Visualization | Chart.js |
| Icons | Lucide |
| Navigation | Hotwire Turbo |
| Templating | Jinja2 |

## Project Structure

```text
API-Performance-Monitor/
│
├── app.py
├── requirements.txt
├── package.json
├── package-lock.json
│
├── database/
│   ├── db.py
│   └── api_monitor.db
│
├── monitor/
│   ├── api_checker.py
│   ├── metrics.py
│   └── scheduler.py
│
├── templates/
│   ├── base.html
│   ├── dashboard.html
│   ├── api_monitoring.html
│   ├── analytics.html
│   └── monitoring_history.html
│
└── static/
    ├── css/
    │   └── style.css
    │
    └── js/
        ├── analytics.js
        ├── api_monitoring.js
        ├── chart.umd.js
        ├── dashboard.js
        ├── lucide.min.js
        ├── monitoring_history.js
        └── turbo.js
```

## Installation and Setup

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd API-Performance-Monitor
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 4. Install JavaScript dependencies

```bash
npm install
```

### 5. Run the application

```bash
python app.py
```

The application will initialize the SQLite database and start automatic API monitoring.

### 6. Open the application

Visit:

```text
http://127.0.0.1:5000
```

## Application Pages

| Page | Description |

|---|---|
| Overview | Displays overall monitoring statistics, charts, and recent activity. |
| API Monitoring | Displays registered APIs and their individual performance metrics. |
| Analytics | Visualizes response times and successful versus failed requests. |
| Monitoring History | Displays recent monitoring records with search functionality. |

## API Endpoints

| Endpoint | Method | Description |

|---|---|---|
| `/health` | GET | Checks backend health. |
| `/api/check` | POST | Checks an API and stores its result. |
| `/api/metrics` | GET | Retrieves overall monitoring metrics. |
| `/api/metrics/apis` | GET | Retrieves individual API metrics. |
| `/api/history` | GET | Retrieves recent monitoring history. |

### Example: Check an API

**Request*

```http
POST /api/check
Content-Type: application/json
```

**Request Body*

```json
{
  "url": "https://jsonplaceholder.typicode.com/todos/1"
}
```

The endpoint returns the API URL, HTTP status code, response time, success status, error information, and check timestamp.

## Monitoring Process

1. An API URL is submitted through the monitoring interface.
2. The Flask backend sends an HTTP GET request.
3. The application measures the response time.
4. The HTTP status code is evaluated.
5. The monitoring result is stored in SQLite.
6. Dashboard metrics and analytics are updated.
7. APScheduler automatically checks registered APIs every 60 seconds.

## Database Design

The application uses two primary SQLite tables:

- **monitored_apis:** Stores registered API URLs and registration timestamps.
- **monitoring_results:** Stores API status codes, response times, success indicators, errors, and timestamps.

## Screenshots

Screenshots of the application will be added after the final UI/UX review.

- Overview Dashboard
- API Monitoring
- Analytics
- Monitoring History

## Future Improvements

- Email or notification alerts for API failures.
- Configurable monitoring intervals.
- Advanced performance reports.
- Exportable monitoring history.
- User authentication and role management.
- Production deployment and enhanced security controls.

## Security and Deployment

This project is currently designed for local development and demonstration. Before public deployment, configure production-safe Flask settings, restrict cross-origin access, and implement URL validation and private-network protections for user-submitted API URLs.

## License

This project is available for educational and portfolio purposes. A license can be added when the repository's distribution terms are decided.

---

**API Performance Monitor** — Monitor API health. Measure performance. Understand reliability.
