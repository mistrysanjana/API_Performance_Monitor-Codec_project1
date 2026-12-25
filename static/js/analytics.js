
let responseChart = null;
let distributionChart = null;
let analyticsInterval = null;

function initializeAnalytics() {
    const responseCanvas = document.getElementById("analyticsResponseChart");
    const distributionCanvas = document.getElementById("requestDistributionChart");

    // Run only when the Analytics page is visible
    if (!responseCanvas || !distributionCanvas) {
        return;
    }

    // Prevent duplicate timers and charts
    if (analyticsInterval) {
        clearInterval(analyticsInterval);
    }

    if (responseChart) {
        responseChart.destroy();
        responseChart = null;
    }

    if (distributionChart) {
        distributionChart.destroy();
        distributionChart = null;
    }

    loadAnalytics();

    analyticsInterval = setInterval(loadAnalytics, 10000);
}

async function loadAnalytics() {
    if (!document.getElementById("analyticsResponseChart")) {
        return;
    }

    try {
        const [metricsResponse, historyResponse] = await Promise.all([
            fetch("/api/metrics"),
            fetch("/api/history")
        ]);

        if (!metricsResponse.ok || !historyResponse.ok) {
            throw new Error("Unable to load analytics data.");
        }

        const metrics = await metricsResponse.json();
        const history = await historyResponse.json();

        document.getElementById("analyticsTotalRequests").textContent =
            metrics.total_requests;

        document.getElementById("analyticsSuccessRate").textContent =
            metrics.success_rate + "%";

        document.getElementById("analyticsAverage").textContent =
            metrics.average_response_time_ms + " ms";

        document.getElementById("analyticsFailed").textContent =
            metrics.failed_requests;

        document.getElementById("analyticsMinimum").textContent =
            metrics.minimum_response_time_ms + " ms";

        document.getElementById("analyticsMaximum").textContent =
            metrics.maximum_response_time_ms + " ms";

        document.getElementById("analyticsSuccessful").textContent =
            metrics.successful_requests;

        updateResponseChart(history);
        updateDistributionChart(metrics);

    } catch (error) {
        console.error("Analytics loading error:", error);
    }
}

function updateResponseChart(history) {
    const canvas = document.getElementById("analyticsResponseChart");

    if (!canvas || !window.Chart) return;

    const labels = history.map(record =>
        new Date(record.checked_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        })
    );

    const values = history.map(record => record.response_time_ms);

    if (!responseChart) {
        responseChart = new Chart(canvas, {
            type: "line",
            data: {
                labels,
                datasets: [{
                    label: "Response Time (ms)",
                    data: values,
                    borderColor: "#2563eb",
                    backgroundColor: "rgba(37, 99, 235, 0.10)",
                    borderWidth: 2,
                    tension: 0.35,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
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
        responseChart.data.labels = labels;
        responseChart.data.datasets[0].data = values;
        responseChart.update();
    }
}

function updateDistributionChart(metrics) {
    const canvas = document.getElementById("requestDistributionChart");

    if (!canvas || !window.Chart) return;

    if (!distributionChart) {
        distributionChart = new Chart(canvas, {
            type: "doughnut",
            data: {
                labels: ["Successful", "Failed"],
                datasets: [{
                    data: [
                        metrics.successful_requests,
                        metrics.failed_requests
                    ],
                    backgroundColor: ["#16a36a", "#dc5454"],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        });
    } else {
        distributionChart.data.datasets[0].data = [
            metrics.successful_requests,
            metrics.failed_requests
        ];

        distributionChart.update();
    }
}

// Initial page load
document.addEventListener("DOMContentLoaded", initializeAnalytics);

// Run again after Turbo loads a new workspace page
document.addEventListener("turbo:frame-load", initializeAnalytics);

// Stop the timer when navigating away
document.addEventListener("turbo:before-frame-render", () => {
    if (analyticsInterval) {
        clearInterval(analyticsInterval);
        analyticsInterval = null;
    }

    if (responseChart) {
        responseChart.destroy();
        responseChart = null;
    }

    if (distributionChart) {
        distributionChart.destroy();
        distributionChart = null;
    }
});
