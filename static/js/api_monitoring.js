
let apiMonitoringInterval = null;

function initializeAPIMonitoring() {
    const tableBody = document.getElementById("monitoringTableBody");

    // Only initialize on the API Monitoring page
    if (!tableBody) return;

    // Prevent duplicate event listeners and timers
    if (apiMonitoringInterval) {
        clearInterval(apiMonitoringInterval);
    }

    const addButton = document.getElementById("addApiButton");

    if (addButton) {
        addButton.onclick = addNewAPI;
    }

    loadAPIMonitoring();

    apiMonitoringInterval = setInterval(loadAPIMonitoring, 10000);
}

async function loadAPIMonitoring() {
    const tableBody = document.getElementById("monitoringTableBody");

    if (!tableBody) return;

    try {
        const response = await fetch("/api/metrics/apis");

        if (!response.ok) {
            throw new Error("Unable to load API information");
        }

        const apis = await response.json();

        const operational = apis.filter(
            api => api.latest_success === true
        ).length;

        const down = apis.filter(
            api => api.latest_success === false
        ).length;

        const average = apis.length
            ? apis.reduce(
                (sum, api) => sum + api.average_response_time_ms, 0
            ) / apis.length
            : 0;

        document.getElementById("totalApis").textContent = apis.length;
        document.getElementById("operationalApis").textContent = operational;
        document.getElementById("downApis").textContent = down;

        document.getElementById("averageApiResponse").textContent =
            average.toFixed(2) + " ms";

        if (apis.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">
                        No APIs registered yet. Add an API to begin monitoring.
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = "";

        apis.forEach(api => {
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

            const lastChecked = api.latest_checked_at
                ? new Date(api.latest_checked_at).toLocaleString()
                : "Not checked";

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(api.url)}</td>
                <td><span class="${statusClass}">${status}</span></td>
                <td>${api.total_requests}</td>
                <td>${api.success_rate}%</td>
                <td>${api.average_response_time_ms} ms</td>
                <td>${escapeHTML(lastChecked)}</td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("API monitoring error:", error);
    }
}

async function addNewAPI() {
    const url = prompt("Enter the API URL to monitor:");

    if (url === null) return;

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
            body: JSON.stringify({ url: trimmedURL })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Unable to check API.");
            return;
        }

        alert(
            "API check completed!\n" +
            "Status: " + (result.status_code ?? "Unavailable") + "\n" +
            "Response time: " + result.response_time_ms + " ms"
        );

        await loadAPIMonitoring();

    } catch (error) {
        console.error("Add API error:", error);
        alert("Unable to connect to the monitoring server.");
    }
}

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

// Initial page load
document.addEventListener("DOMContentLoaded", initializeAPIMonitoring);

// Turbo navigation
document.addEventListener("turbo:frame-load", initializeAPIMonitoring);

// Stop refreshing when leaving the page
document.addEventListener("turbo:before-frame-render", () => {
    if (apiMonitoringInterval) {
        clearInterval(apiMonitoringInterval);
        apiMonitoringInterval = null;
    }
});
