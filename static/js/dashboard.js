
/* =========================================
   API PERFORMANCE MONITOR
   Dashboard JavaScript
========================================= */
let responseTimeChart = null;
let dashboardInterval = null;

function initializeDashboard() {
    const dashboardElement = document.getElementById("totalRequests");

    // Run only on the Overview page
    if (!dashboardElement) return;

    if (dashboardInterval) {
        clearInterval(dashboardInterval);
    }

    const addApiButton = document.getElementById("addApiButton");

    if (addApiButton) {
        addApiButton.onclick = addDashboardAPI;
    }

    loadDashboardData();

    dashboardInterval = setInterval(loadDashboardData, 10000);
}


/* =========================================
   LOAD ALL DASHBOARD DATA
========================================= */

async function loadDashboardData() {
    try {
        await Promise.all([
            loadOverallMetrics(),
            loadAPIMetrics(),
            loadHistoryChart(),
            loadHistoryTable()
        ]);
    } catch (error) {
        console.error("Dashboard loading error:", error);
    }
}


/* =========================================
   LOAD OVERALL METRICS
========================================= */

async function loadOverallMetrics() {
    const response = await fetch("/api/metrics");

    if (!response.ok) {
        throw new Error("Unable to load overall metrics");
    }

    const data = await response.json();

    document.getElementById("totalRequests").textContent =
        data.total_requests;

    document.getElementById("successRate").textContent =
        data.success_rate + "%";

    document.getElementById("failedRequests").textContent =
        data.failed_requests;

    document.getElementById("averageResponseTime").textContent =
        data.average_response_time_ms + " ms";

    document.getElementById("averageStat").textContent =
        data.average_response_time_ms + " ms";

    document.getElementById("minimumStat").textContent =
        data.minimum_response_time_ms + " ms";

    document.getElementById("maximumStat").textContent =
        data.maximum_response_time_ms + " ms";
}


/* =========================================
   LOAD INDIVIDUAL API METRICS
========================================= */

async function loadAPIMetrics() {
    const response = await fetch("/api/metrics/apis");

    if (!response.ok) {
        throw new Error("Unable to load API metrics");
    }

    const apis = await response.json();

    const tableBody = document.getElementById("apiTableBody");

    tableBody.innerHTML = "";

    if (apis.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5">No APIs have been monitored yet.</td>
            </tr>
        `;
        return;
    }

    apis.forEach(api => {
        const row = document.createElement("tr");

        const status = api.latest_success === true
            ? "Operational"
            : api.latest_success === false
                ? "Down"
                : "Not Checked";

        const statusClass = api.latest_success === true
            ? "success-status"
            : api.latest_success === false
                ? "failure-status"
                : "";

        row.innerHTML = `
            <td>${escapeHTML(api.url)}</td>
            <td>
                <span class="${statusClass}">
                    ${status}
                </span>
            </td>
            <td>${api.total_requests}</td>
            <td>${api.success_rate}%</td>
            <td>${api.average_response_time_ms} ms</td>
        `;

        tableBody.appendChild(row);
    });
}


/* =========================================
   ADD A NEW API
========================================= */

async function addDashboardAPI() {
    const url = prompt("Enter the API URL to monitor:");

    if (url === null) {
        return;
    }

    const trimmedURL = url.trim();

    if (!trimmedURL) {
        alert("Please enter an API URL.");
        return;
    }

    try {
        const response = await fetch("/api/check", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                url: trimmedURL
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || "Unable to check this API.");
            return;
        }

        alert(
            "API check completed!\n" +
            "Status: " + (data.status_code ?? "Unavailable") + "\n" +
            "Response time: " + data.response_time_ms + " ms"
        );

        await loadDashboardData();

    } catch (error) {
        console.error("API check error:", error);
        alert("Unable to connect to the monitoring server.");
    }
}


/* =========================================
   BASIC HTML ESCAPING
========================================= */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


/* =========================================
   RESPONSE TIME HISTORY CHART
========================================= */

async function loadHistoryChart() {
    const response = await fetch("/api/history");

    if (!response.ok) {
        throw new Error("Unable to load monitoring history");
    }

    const history = await response.json();

    const canvas = document.getElementById("responseTimeChart");

    if (!canvas || typeof Chart === "undefined") {
        console.error("Chart.js or chart canvas is unavailable.");
        return;
    }

    const labels = history.map(record => {
        return new Date(record.checked_at).toLocaleTimeString(
            [],
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );
    });

    const responseTimes = history.map(record => {
        return record.response_time_ms;
    });

    if (!responseTimeChart) {
        responseTimeChart = new Chart(canvas, {
            type: "line",

            data: {
                labels: labels,

                datasets: [{
                    label: "Response Time (ms)",
                    data: responseTimes,

                    borderColor: "#2563eb",
                    backgroundColor: "rgba(37, 99, 235, 0.10)",

                    borderWidth: 2,
                    tension: 0.35,

                    fill: true,

                    pointRadius: 4,
                    pointHoverRadius: 6,

                    pointBackgroundColor: "#2563eb"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: true,
                        position: "top"
                    }
                },

                scales: {
                    x: {
                        title: {
                            display: true,
                            text: "Monitoring Time"
                        },

                        grid: {
                            display: false
                        }
                    },

                    y: {
                        beginAtZero: true,

                        title: {
                            display: true,
                            text: "Response Time (ms)"
                        }
                    }
                }
            }
        });
    } else {
        responseTimeChart.data.labels = labels;
        responseTimeChart.data.datasets[0].data = responseTimes;

        responseTimeChart.update();
    }
}


async function loadHistoryTable() {
    const response = await fetch("/api/history");

    if (!response.ok) {
        throw new Error("Unable to load monitoring history");
    }

    const history = await response.json();

    const tableBody = document.getElementById("historyTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (history.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="4">No monitoring history available.</td>
            </tr>
        `;
        return;
    }

    history.slice().reverse().forEach(record => {
        const row = document.createElement("tr");

        const status = record.success ? "Successful" : "Failed";

        const statusClass = record.success
            ? "success-status"
            : "failure-status";

        const checkedAt = new Date(record.checked_at)
            .toLocaleString();

        row.innerHTML = `
            <td>${escapeHTML(record.url)}</td>
            <td>
                <span class="${statusClass}">${status}</span>
            </td>
            <td>${record.response_time_ms} ms</td>
            <td>${escapeHTML(checkedAt)}</td>
        `;

        tableBody.appendChild(row);
    });
}
// Initialize on normal page load
document.addEventListener("DOMContentLoaded", initializeDashboard);

// Initialize after Turbo navigation
document.addEventListener("turbo:frame-load", initializeDashboard);

// Stop dashboard refresh and destroy chart when leaving Overview
document.addEventListener("turbo:before-frame-render", () => {
    if (dashboardInterval) {
        clearInterval(dashboardInterval);
        dashboardInterval = null;
    }

    if (responseTimeChart) {
        responseTimeChart.destroy();
        responseTimeChart = null;
    }
});