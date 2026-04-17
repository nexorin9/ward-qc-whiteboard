// API module - will be implemented in Task 16
const API_BASE = '';

async function fetchMetrics(dept) {
    const url = dept ? `${API_BASE}/api/metrics?dept=${dept}` : `${API_BASE}/api/metrics`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch metrics');
    return response.json();
}

async function fetchWards() {
    const response = await fetch(`${API_BASE}/api/wards`);
    if (!response.ok) throw new Error('Failed to fetch wards');
    return response.json();
}

async function fetchAlerts(acknowledged = null) {
    let url = `${API_BASE}/api/alerts`;
    if (acknowledged !== null) url += `?acknowledged=${acknowledged}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch alerts');
    return response.json();
}

async function fetchMetricHistory(id) {
    const response = await fetch(`${API_BASE}/api/metrics/${id}/history`);
    if (!response.ok) throw new Error('Failed to fetch metric history');
    return response.json();
}

async function acknowledgeAlert(id) {
    const response = await fetch(`${API_BASE}/api/alerts/${id}/acknowledge`, {
        method: 'POST'
    });
    if (!response.ok) throw new Error('Failed to acknowledge alert');
    return response.json();
}
