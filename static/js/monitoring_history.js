
let historyRecords = [];
let historyInterval = null;

function initializeMonitoringHistory() {
    const tableBody = document.getElementById("historyTableBody");
    const searchInput = document.getElementById("historySearch");

    // Initialize only on the Monitoring History page
    if (!tableBody) return;

    // Prevent duplicate refresh timers
    if (historyInterval) {
        clearInterval(historyInterval);
    }

    // Attach search functionality
    if (searchInput) {
        searchInput.oninput = function () {
            const searchValue = this.value.toLowerCase();

            const filteredRecords = historyRecords.filter(record =>
                String(record.url ?? "").toLowerCase().includes(searchValue)
            );

            displayMonitoringHistory(filteredRecords);
        };
    }

    loadMonitoringHistory();

    historyInterval = setInterval(loadMonitoringHistory, 10000);
}

async function loadMonitoringHistory() {
    const tableBody = document.getElementById("historyTableBody");

    if (!tableBody) return;

    try {
        const response = await fetch("/api/history");

        if (!response.ok) {
            throw new Error("Unable to fetch monitoring history");
        }

        historyRecords = await response.json();

        // Preserve the current search when refreshing
        const searchValue =
            document.getElementById("historySearch")?.value.toLowerCase() || "";

        const filteredRecords = historyRecords.filter(record =>
            String(record.url ?? "").toLowerCase().includes(searchValue)
        );

        displayMonitoringHistory(filteredRecords);

    } catch (error) {
        console.error("History loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="4">Failed to load monitoring history.</td>
            </tr>
        `;
    }
}

function displayMonitoringHistory(records) {
    const tableBody = document.getElementById("historyTableBody");

    if (!tableBody) return;

    if (!records || records.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="4">No monitoring records available.</td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = records.map(record => {
        const status = record.success ? "Successful" : "Failed";

        const checkedAt = record.checked_at
            ? new Date(record.checked_at).toLocaleString()
            : "N/A";

        const responseTime = Number(record.response_time_ms);

        return `
            <tr>
                <td>${escapeHistoryHTML(record.url)}</td>
                <td>
                    <span class="status-badge ${record.success ? "success" : "danger"}">
                        ${status}
                    </span>
                </td>
                <td>
                    ${Number.isFinite(responseTime)
                        ? responseTime.toFixed(2) + " ms"
                        : "N/A"}
                </td>
                <td>${escapeHistoryHTML(checkedAt)}</td>
            </tr>
        `;
    }).join("");
}

function escapeHistoryHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Initial page load
document.addEventListener("DOMContentLoaded", initializeMonitoringHistory);

// Turbo navigation
document.addEventListener("turbo:frame-load", initializeMonitoringHistory);

// Stop refreshing when leaving the page
document.addEventListener("turbo:before-frame-render", () => {
    if (historyInterval) {
        clearInterval(historyInterval);
        historyInterval = null;
    }
});
