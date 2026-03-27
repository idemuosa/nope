{% extends 'base.html' %}
{% block title %}Company Dashboard{% endblock %}

{% block content %}
<div class="dashboard-container">
    <div class="sidebar-header" style="border:none; padding:0; margin-bottom:30px">
        <h2 style="font-size:32px">Company Analytics</h2>
    </div>

    <div class="stats-grid">
        <div class="stat-card">
            <h4>Total Messages</h4>
            <div class="value">{{ total_messages }}</div>
        </div>
        <div class="stat-card">
            <h4>Active Users</h4>
            <div class="value">{{ active_users_count }}</div>
        </div>
        <div class="stat-card">
            <h4>Avg. Response Time</h4>
            <div class="value">2.4m</div>
        </div>
        <div class="stat-card">
            <h4>Engagement Rate</h4>
            <div class="value">88%</div>
        </div>
    </div>

    <div class="chart-container">
        <h4>Message Volume Over Time</h4>
        <canvas id="messageChart" height="100"></canvas>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div class="chart-container">
            <h4>Top Contributors</h4>
            <table style="width:100%; border-collapse: collapse; margin-top:15px">
                <thead>
                    <tr style="text-align:left; color: var(--text-secondary); font-size:12px">
                        <th style="padding:10px">User</th>
                        <th style="padding:10px">Messages</th>
                    </tr>
                </thead>
                <tbody>
                    {% for u in top_users %}
                    <tr style="border-top: 1px solid var(--bg-color)">
                        <td style="padding:10px; display:flex; align-items:center;">
                            <img src="{{ u.profile_image.url|default:'/static/img/default.png' }}" style="width:30px; height:30px; border-radius:50%; margin-right:10px">
                            {{ u.username }}
                        </td>
                        <td style="padding:10px">{{ u.num_messages }}</td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>

        <div class="chart-container">
            <h4>System Health</h4>
            <div style="display:flex; flex-direction:column; gap:15px; margin-top:20px">
                <div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:5px">
                        <span>Database Load</span>
                        <span>12%</span>
                    </div>
                    <div style="height:8px; background:var(--bg-color); border-radius:4px">
                        <div style="height:100%; width:12%; background:var(--primary-color); border-radius:4px"></div>
                    </div>
                </div>
                <div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:5px">
                        <span>Binary Storage</span>
                        <span>45%</span>
                    </div>
                    <div style="height:8px; background:var(--bg-color); border-radius:4px">
                        <div style="height:100%; width:45%; background:var(--whatsapp-green); border-radius:4px"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script>
    const ctx = document.getElementById('messageChart').getContext('2d');
    const chartData = JSON.parse('{{ msg_stats_json|safe }}');
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.map(d => d.date),
            datasets: [{
                label: 'Messages',
                data: chartData.map(d => d.count),
                borderColor: '#0084ff',
                backgroundColor: 'rgba(0, 132, 255, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true, grid: { display: false } },
                x: { grid: { display: false } }
            }
        }
    });
</script>
{% endblock %}
