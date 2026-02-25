const API_BASE = 'http://127.0.0.1:5000/api';

// --- Global Chart Styling for Dark Theme ---
Chart.defaults.color = '#a1a1b5';
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.scale.grid.color = 'rgba(255,255,255,0.05)';

let charts = {};

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initTimeseriesControls();

    // Fetch Data for Dashboard
    loadDashboardStats();

    // Default mock charts till API responds or just load data directly
    renderDashboardCharts();
});

// --- Nav ---
function initNavigation() {
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetId = item.getAttribute('data-target');

            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
            document.getElementById(targetId).classList.add('active');

            // if time series, trigger chart draw
            if (targetId === 'timeseries-section' && !charts['tsEnhanced']) {
                renderEnhancedTS();
            }
            // if pca, trigger PCA (now handles clustering)
            if (targetId === 'pca-section' && !charts['pcaScatter']) {
                loadPCA();
            }
            // Fetch detailed classification and regression if clicking Models
            if (targetId === 'models-section') {
                if (!charts['modelsBarChart']) { // this check isn't quite right since modelsBarChart isn't set here, but keeping logic
                    renderClassificationDetails();
                    renderRegressionDetails();
                }
                initPredictionForm();
            }
            // Fetch fields for Explorer
            if (targetId === 'explorer-section') {
                initExplorer();
            }
        });
    });

    // Association Rules events
    const supportSlider = document.getElementById('support-slider');
    const confSlider = document.getElementById('conf-slider');
    if (supportSlider && confSlider) {
        supportSlider.addEventListener('input', (e) => document.getElementById('support-val-display').innerText = e.target.value);
        confSlider.addEventListener('input', (e) => document.getElementById('conf-val-display').innerText = e.target.value);
        document.getElementById('generate-rules-btn').addEventListener('click', loadDetailedRules);
    }
}

// --- Fetch PCA ---
async function loadPCA() {
    try {
        const res = await fetch(`${API_BASE}/pca`);
        if (!res.ok) throw new Error("PCA API failed");
        const data = await res.json();

        // Data array keys from backend are 'pc1', 'pc2', 'labels', 'variance_ratio'
        const pcaCtx = document.getElementById('pcaChart') ? document.getElementById('pcaChart').getContext('2d') : null;

        // Use clustering endpoint for plot if clusterChart is present
        let clusterRes = await fetch(`${API_BASE}/clustering`);
        if (clusterRes.ok) {
            let clusterData = await clusterRes.json();
            const clusterCtx = document.getElementById('clusterChart') ? document.getElementById('clusterChart').getContext('2d') : null;
            if (clusterCtx) {
                const points = clusterData.pc1.map((val, i) => {
                    return { x: val, y: clusterData.pc2[i], cluster: clusterData.clusters[i] };
                });

                const datasets = [...new Set(clusterData.clusters)].map((clusterId, idx) => {
                    const colors = ['#32d4e5', '#ff4b8b', '#f8b849', '#5e5ce6'];
                    return {
                        label: `Cluster ${clusterId}`,
                        data: points.filter(p => p.cluster === clusterId),
                        backgroundColor: colors[idx % colors.length]
                    }
                });

                charts['pcaScatter'] = new Chart(clusterCtx, {
                    type: 'scatter',
                    data: { datasets: datasets },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        scales: {
                            x: { grid: { color: 'rgba(255,255,255,0.05)' } },
                            y: { grid: { color: 'rgba(255,255,255,0.05)' } }
                        }
                    }
                });
            }
        }

        let varBox = document.getElementById('pca-variance-box');
        if (varBox && data.variance_ratio) {
            varBox.innerHTML = `
                <h3 style="color:var(--cyan)">Variance Explained</h3>
                <div style="margin-top:20px; font-size:16px;">
                    <strong>PC1:</strong> ${(data.variance_ratio[0] * 100).toFixed(2)}%<br>
                    <strong>PC2:</strong> ${(data.variance_ratio[1] * 100).toFixed(2)}%
                </div>
            `;
        }
    } catch (e) {
        console.error("PCA Error:", e);
    }
}

// --- Classification Matrix View ---
async function renderClassificationDetails() {
    try {
        const res = await fetch(`${API_BASE}/classification`);
        const data = await res.json();

        if (!data.decision_tree) return;

        const modelsContainer = document.getElementById('models-container');
        modelsContainer.innerHTML = '';

        const renderModelCard = (name, mData, color) => {
            const acc = (mData.accuracy * 100).toFixed(2);
            const prec = (mData.precision * 100).toFixed(2);
            const rec = (mData.recall * 100).toFixed(2);
            const f1 = (mData.f1 * 100).toFixed(2);
            const cm = mData.confusion_matrix;

            return `
            <div class="chart-card" style="border-top: 4px solid ${color};">
                <h3 style="color:${color}; margin-bottom:15px;">${name}</h3>
                <div style="margin-bottom: 15px;">
                    <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                        <span style="color:var(--text-muted)">Accuracy</span>
                        <strong>${acc}%</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                        <span style="color:var(--text-muted)">Precision</span>
                        <strong>${prec}%</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                        <span style="color:var(--text-muted)">Recall</span>
                        <strong>${rec}%</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                        <span style="color:var(--text-muted)">F1 Score</span>
                        <strong>${f1}%</strong>
                    </div>
                </div>
                <div style="background:var(--bg-main); padding:10px; border-radius:6px; font-family:monospace; text-align:center;">
                    <div style="color:var(--text-muted); margin-bottom:5px; font-size:13px;">Confusion Matrix</div>
                    <div style="display:flex; justify-content:center; gap:15px; font-size:14px;">
                        <div>
                            <span style="color:#2ecc71">TN: ${cm[0][0]}</span><br>
                            <span style="color:#ff4b8b">FN: ${cm[1][0]}</span>
                        </div>
                        <div>
                            <span style="color:#ff4b8b">FP: ${cm[0][1]}</span><br>
                            <span style="color:#2ecc71">TP: ${cm[1][1]}</span>
                        </div>
                    </div>
                </div>
            </div>`;
        };

        modelsContainer.innerHTML += renderModelCard('Decision Tree', data.decision_tree, '#5e5ce6');
        modelsContainer.innerHTML += renderModelCard('Naive Bayes', data.naive_bayes, '#ff4b8b');
        modelsContainer.innerHTML += renderModelCard('KNN', data.knn, '#32d4e5');

    } catch (e) {
        console.error("Classification error:", e);
        document.getElementById('models-container').innerHTML = `<div style="color:red">Error loading metrics</div>`;
    }
}

async function renderRegressionDetails() {
    try {
        const res = await fetch(`${API_BASE}/regression`);
        const data = await res.json();

        const container = document.getElementById('regression-metrics-container');
        if (!container) return;

        if (data.error) {
            container.innerHTML = `<div style="color:var(--pink)">${data.error}</div>`;
            return;
        }

        container.innerHTML = `
            <div class="stat-card" style="border-left: 4px solid var(--yellow);">
                <div class="stat-title">R² Score</div>
                <div class="stat-value" style="font-size:20px;">${data.r2.toFixed(4)}</div>
            </div>
            <div class="stat-card" style="border-left: 4px solid var(--cyan);">
                <div class="stat-title">MAE</div>
                <div class="stat-value" style="font-size:20px;">${data.mae.toFixed(4)}</div>
            </div>
            <div class="stat-card" style="border-left: 4px solid var(--pink);">
                <div class="stat-title">MSE</div>
                <div class="stat-value" style="font-size:20px;">${data.mse.toFixed(4)}</div>
            </div>
            <div class="stat-card" style="border-left: 4px solid var(--primary-light);">
                <div class="stat-title">RMSE</div>
                <div class="stat-value" style="font-size:20px;">${data.rmse.toFixed(4)}</div>
            </div>
        `;
    } catch (e) {
        console.error("Regression error:", e);
        const container = document.getElementById('regression-metrics-container');
        if (container) container.innerHTML = `<div style="color:red">Error loading metrics</div>`;
    }
}

// --- Detailed Rules View ---
async function loadDetailedRules() {
    const tbody = document.querySelector('#detailed-rules-table tbody');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">Fetching customized rules...</td></tr>';

    const algo = document.getElementById('algo-select').value;
    const support = document.getElementById('support-slider').value;
    const conf = document.getElementById('conf-slider').value;

    try {
        const res = await fetch(`${API_BASE}/association_rules?algo=${algo}&support=${support}&confidence=${conf}`);
        const data = await res.json();

        if (data && data.length > 0) {
            tbody.innerHTML = '';
            data.forEach((r, i) => {
                tbody.innerHTML += `
                    <tr>
                        <td>${r.antecedents.join(', ')}</td>
                        <td><strong style="color:var(--cyan)">${r.consequents.join(', ')}</strong></td>
                        <td>${r.support.toFixed(3)}</td>
                        <td>${r.confidence.toFixed(3)}</td> 
                        <td>${r.lift.toFixed(3)}</td> 
                    </tr>
                `;
            });
            const scatterData = data.map(r => ({
                x: r.support,
                y: r.confidence,
                r: Math.max(5, r.lift * 3), // scale bubble size by lift
                label: `${r.antecedents.join(', ')} => ${r.consequents.join(', ')} (Lift: ${r.lift.toFixed(2)})`
            }));
            drawRulesScatter(scatterData);
        } else {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">No rules found for these thresholds.</td></tr>';
            drawRulesScatter([]); // clear chart
        }
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="5" style="color:var(--pink); text-align:center">Error fetching rules: ${e.message}</td></tr>`;
        drawRulesScatter([]);
    }
}

function drawRulesScatter(dataPoints) {
    const ctx = document.getElementById('rulesScatterChart').getContext('2d');
    if (charts['rulesScatter']) charts['rulesScatter'].destroy();

    charts['rulesScatter'] = new Chart(ctx, {
        type: 'bubble',
        data: {
            datasets: [{
                label: 'Association Rules',
                data: dataPoints,
                backgroundColor: 'rgba(50, 212, 229, 0.6)',
                borderColor: '#32d4e5',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return context.raw.label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Support', color: '#a1a1b5' },
                    grid: { color: 'rgba(255,255,255,0.05)' }
                },
                y: {
                    title: { display: true, text: 'Confidence', color: '#a1a1b5' },
                    grid: { color: 'rgba(255,255,255,0.05)' }
                }
            }
        }
    });
}

// Bind listeners for Rules section
document.addEventListener('DOMContentLoaded', () => {
    const genBtn = document.getElementById('generate-rules-btn');
    if (genBtn) {
        genBtn.addEventListener('click', loadDetailedRules);
    }

    const supSlider = document.getElementById('support-slider');
    const confSlider = document.getElementById('conf-slider');

    if (supSlider) {
        supSlider.addEventListener('input', (e) => {
            document.getElementById('support-val-display').innerText = e.target.value;
        });
    }

    if (confSlider) {
        confSlider.addEventListener('input', (e) => {
            document.getElementById('conf-val-display').innerText = e.target.value;
        });
    }
});

// --- Data Fetching ---
async function loadDashboardClassification() {
    try {
        const resClass = await fetch(`${API_BASE}/classification`);
        if (!resClass.ok) throw new Error("Network response not ok");
        const dataClass = await resClass.json();

        // Build Doughnut if exists
        if (dataClass.decision_tree && document.getElementById('doughnutChart')) {
            drawDoughnut([
                (dataClass.decision_tree.accuracy * 100).toFixed(1),
                (dataClass.naive_bayes.accuracy * 100).toFixed(1),
                (dataClass.knn.accuracy * 100).toFixed(1)
            ]);
        }
    } catch (e) {
        console.error("Classification API error:", e);
    }
}

async function loadDashboardRules() {
    try {
        // Fast default algo: fp-growth
        const resRules = await fetch(`${API_BASE}/association_rules?algo=FP-Growth&support=0.05&confidence=0.5`);
        if (!resRules.ok) throw new Error("Network response not ok");
        const dataRules = await resRules.json();

        // Populate Top 5 Rules table
        const tbody = document.querySelector('#top-rules-table tbody');
        if (tbody) tbody.innerHTML = '';
        if (dataRules && dataRules.length > 0) {
            dataRules.slice(0, 5).forEach((r, i) => {
                if (tbody) {
                    tbody.innerHTML += `
                        <tr>
                            <td style="color:#5e5ce6">${i + 1}</td>
                            <td>${r.antecedents.join(', ')}</td>
                            <td>${r.consequents.join(', ')}</td>
                            <td style="color:#32d4e5">${(r.confidence * 100).toFixed(1)}%</td> 
                        </tr>
                    `;
                }
            });
        }
    } catch (e) {
        console.error("Association Rules API error:", e);
        const tbody = document.querySelector('#top-rules-table tbody');
        if (tbody) tbody.innerHTML = `<tr><td colspan="4" style="color:red">Failed to load rules: ${e.message}</td></tr>`;
    }
}

async function loadDashboardStats() {
    try {
        const res = await fetch(`${API_BASE}/overview`);
        const data = await res.json();

        document.getElementById('stat-patients').innerText = data.total_rows.toLocaleString();
        document.getElementById('stat-features').innerText = data.cols.length;

        const shapeEl = document.getElementById('dataset-shape');
        if (shapeEl) shapeEl.innerText = `${data.shape[0]} Rows × ${data.shape[1]} Columns`;

        const tbody = document.querySelector('#data-preview-table tbody');
        const thead = document.querySelector('#data-preview-table document.getElementById<thead>');

        if (tbody && data.head && data.head.length > 0) {
            const keys = Object.keys(data.head[0]).slice(0, 10); // Show max 10 cols for preview

            let theadHtml = '<tr>';
            keys.forEach(k => theadHtml += `<th>${k}</th>`);
            theadHtml += '</tr>';
            document.querySelector('#data-preview-table thead').innerHTML = theadHtml;

            tbody.innerHTML = '';
            data.head.forEach(row => {
                let tr = '<tr>';
                keys.forEach(k => tr += `<td>${row[k]}</td>`);
                tr += '</tr>';
                tbody.innerHTML += tr;
            });
        }

        // Fetch Feature Selection
        const fsRes = await fetch(`${API_BASE}/feature_selection`);
        const fsData = await fsRes.json();
        const fTable = document.querySelector('#feature-importance-table tbody');
        if (fTable && Array.isArray(fsData)) {
            fTable.innerHTML = '';
            fsData.slice(0, 15).forEach(f => {
                fTable.innerHTML += `<tr><td>${f.Feature}</td><td style="color:var(--cyan)">${f.Score.toFixed(2)}</td></tr>`;
            });
        }
    } catch (e) {
        console.error("Dashboard Stats Error", e);
    }

    // Fire off async fetchers independently
    // loadDashboardClassification(); // Uncomment if doughnut chart exists on main
    // loadDashboardRules(); // Uncomment if rules table exists on main
}

// --- Chart Drawers ---
function renderDashboardCharts() {
    // 1. Line Chart (Age vs Score Trend mock styling)
    const ctxMain = document.getElementById('mainTrendChart').getContext('2d');
    const grad = ctxMain.createLinearGradient(0, 0, 0, 300);
    grad.addColorStop(0, 'rgba(94, 92, 230, 0.3)');
    grad.addColorStop(1, 'rgba(94, 92, 230, 0.0)');

    charts['mainTree'] = new Chart(ctxMain, {
        type: 'line',
        data: {
            labels: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06', '2024-07', '2024-08'],
            datasets: [{
                label: 'Trend',
                data: [68000, 69000, 71000, 74000, 68000, 64000, 72000, 68000],
                borderColor: '#5e5ce6',
                backgroundColor: grad, fill: true, tension: 0.4, borderWidth: 3, pointRadius: 4, pointBackgroundColor: '#151521'
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
            scales: { x: { grid: { display: false } } }
        }
    });

    // 2. Bar Chart
    charts['barChart'] = new Chart(document.getElementById('barChart'), {
        type: 'bar',
        data: {
            labels: ['A1', 'A2', 'A3', 'A4', 'A5'],
            datasets: [{
                data: [110000, 108000, 108000, 106000, 105000],
                backgroundColor: '#32d4e5',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
            scales: { x: { grid: { display: false } } }
        }
    });
}

function drawDoughnut(dataArray) {
    if (charts['doughnut']) charts['doughnut'].destroy();
    charts['doughnut'] = new Chart(document.getElementById('doughnutChart'), {
        type: 'doughnut',
        data: {
            labels: ['DT', 'NB', 'KNN'],
            datasets: [{
                data: dataArray.length ? dataArray : [80, 75, 70],
                backgroundColor: ['#5e5ce6', '#ff4b8b', '#32d4e5'],
                borderWidth: 0,
                cutout: '70%'
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
    });
}

// --- Time Series Enhanced Tab ---
let tsRawData = [68000, 69000, 71000, 74000, 68000, 64000, 73000, 71000, 68000, 76000, 52000, 0, 0];
function initTimeseriesControls() {
    document.getElementById('smooth-select').addEventListener('change', renderEnhancedTS);
    document.getElementById('win-slider').addEventListener('input', (e) => {
        document.getElementById('win-display').innerText = e.target.value;
        renderEnhancedTS();
    });
}

function renderEnhancedTS() {
    const method = document.getElementById('smooth-select').value;
    const window = parseInt(document.getElementById('win-slider').value);

    let smoothed = [...tsRawData];
    if (method === 'moving') {
        const half = Math.floor(window / 2);
        smoothed = tsRawData.map((val, idx, arr) => {
            let sum = 0, count = 0;
            for (let i = Math.max(0, idx - half); i <= Math.min(arr.length - 1, idx + half); i++) {
                sum += arr[i]; count++;
            }
            return sum / count;
        });
    }

    const ctx = document.getElementById('tsEnhancedChart').getContext('2d');
    if (charts['tsEnhanced']) charts['tsEnhanced'].destroy();

    charts['tsEnhanced'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Array.from({ length: 13 }, (_, i) => i + 1),
            datasets: [
                {
                    label: 'Current Revenue (Smoothed)',
                    data: smoothed,
                    borderColor: '#32d4e5', borderWidth: 3, tension: 0.4,
                    pointRadius: 4, pointBackgroundColor: '#151521'
                },
                {
                    label: 'Original Revenue',
                    data: tsRawData,
                    borderColor: 'rgba(94, 92, 230, 0.4)', borderWidth: 2, tension: 0.4,
                    borderDash: [5, 5], pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } }, // legend is custom html
            scales: { y: { beginAtZero: true } }
        }
    });
}

// --- Interactive Data Explorer (PowerBI Style) ---
let explorerFields = [];
let draggedField = null;

async function initExplorer() {
    if (explorerFields.length > 0) return; // Already initialized

    try {
        const res = await fetch(`${API_BASE}/overview`);
        const data = await res.json();
        explorerFields = data.cols;

        const container = document.getElementById('draggable-fields-container');
        container.innerHTML = '';

        explorerFields.forEach(field => {
            const pill = document.createElement('div');
            pill.className = 'draggable-pill';
            pill.draggable = true;
            pill.innerText = field;
            pill.dataset.field = field;

            pill.addEventListener('dragstart', (e) => {
                draggedField = field;
                e.dataTransfer.setData('text/plain', field);
                pill.style.opacity = '0.5';
            });

            pill.addEventListener('dragend', (e) => {
                pill.style.opacity = '1';
                draggedField = null;
            });

            container.appendChild(pill);
        });

        setupDropZones();

        document.getElementById('build-chart-btn').addEventListener('click', buildExplorerChart);

    } catch (e) {
        console.error("Failed to init explorer fields", e);
    }
}

function setupDropZones() {
    const zones = document.querySelectorAll('.drop-zone');

    zones.forEach(zone => {
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('dragover');
        });

        zone.addEventListener('dragleave', (e) => {
            zone.classList.remove('dragover');
        });

        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('dragover');

            const field = e.dataTransfer.getData('text/plain');
            if (field) {
                zone.innerHTML = `<div class="draggable-pill" data-field="${field}">${field} <span style="font-size:10px; cursor:pointer;" onclick="this.parentElement.remove(); event.stopPropagation();">❌</span></div>`;
            }
        });
    });
}

async function buildExplorerChart() {
    const xZone = document.getElementById('zone-x').querySelector('.draggable-pill');
    const yZone = document.getElementById('zone-y').querySelector('.draggable-pill');
    const aggFunc = document.getElementById('explorer-agg').value;

    if (!xZone || !yZone) {
        alert("Please drop fields into both X-Axis and Y-Axis zones.");
        return;
    }

    const xCol = xZone.dataset.field;
    const yCol = yZone.dataset.field;

    try {
        const res = await fetch(`${API_BASE}/explore`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ x_col: xCol, y_col: yCol, agg_func: aggFunc })
        });

        const data = await res.json();

        if (data.error) {
            alert(data.error);
            return;
        }

        renderExplorerChart(data);

    } catch (e) {
        console.error("Error building chart", e);
        alert("Failed to build chart: " + e.message);
    }
}

function renderExplorerChart(data) {
    const ctx = document.getElementById('explorerDynamicChart').getContext('2d');
    if (charts['explorer']) charts['explorer'].destroy();

    const isCategoricalX = data.x.some(val => isNaN(parseFloat(val)));
    const chartType = isCategoricalX ? 'bar' : 'line';

    charts['explorer'] = new Chart(ctx, {
        type: chartType,
        data: {
            labels: data.x,
            datasets: [{
                label: data.y_label,
                data: data.y,
                backgroundColor: chartType === 'bar' ? '#32d4e5' : 'rgba(94, 92, 230, 0.2)',
                borderColor: chartType === 'bar' ? '#32d4e5' : '#5e5ce6',
                borderWidth: 2,
                borderRadius: chartType === 'bar' ? 4 : 0,
                fill: chartType === 'line',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    title: { display: true, text: data.x_label, color: '#a1a1b5' },
                    grid: { color: 'rgba(255,255,255,0.05)' }
                },
                y: {
                    title: { display: true, text: data.y_label, color: '#a1a1b5' },
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    beginAtZero: true
                }
            },
            plugins: {
                legend: { display: true, labels: { color: '#fff' } }
            }
        }
    });
}

// --- Interactive Model Prediction Logic ---
let featureDefaults = {};
let featureCategorical = {};
let activeFeatures = [];

async function initPredictionForm() {
    if (activeFeatures.length > 0) return; // already loaded
    try {
        const res = await fetch(`${API_BASE}/feature_defaults`);
        const data = await res.json();
        featureDefaults = data.defaults;
        featureCategorical = data.categorical;
        activeFeatures = data.features;
        renderPredictionForm();
    } catch (e) {
        console.error("Failed to load feature defaults", e);
    }
}

function renderPredictionForm() {
    const container = document.getElementById('prediction-form-container');
    container.innerHTML = '';

    // Sort features alphabetically
    const sortedFeatures = [...activeFeatures].sort();

    sortedFeatures.forEach(f => {
        // Skip target fields to avoid confusion
        if (f === 'ASD_traits' || f === 'Qchat_10_Score') return;

        const div = document.createElement('div');
        div.style.marginBottom = '10px';

        const label = document.createElement('label');
        label.innerText = f;
        label.style.display = 'block';
        label.style.fontSize = '12px';
        label.style.color = 'var(--text-muted)';
        label.style.marginBottom = '4px';
        label.style.whiteSpace = 'nowrap';
        label.style.overflow = 'hidden';
        label.style.textOverflow = 'ellipsis';
        div.appendChild(label);

        if (featureCategorical[f]) {
            const select = document.createElement('select');
            select.className = 'dark-select block';
            select.style.width = '100%';
            select.dataset.feature = f;
            featureCategorical[f].forEach(opt => {
                const option = document.createElement('option');
                option.value = opt;
                option.innerText = opt;
                if (opt == featureDefaults[f]) option.selected = true;
                select.appendChild(option);
            });
            div.appendChild(select);
        } else {
            const input = document.createElement('input');
            input.type = 'number';
            input.className = 'dark-select block';
            input.style.width = '100%';
            input.dataset.feature = f;
            input.value = featureDefaults[f];
            div.appendChild(input);
        }

        container.appendChild(div);
    });
}

document.getElementById('run-prediction-btn').addEventListener('click', async () => {
    const model = document.getElementById('predict-model-select').value;
    const inputs = document.querySelectorAll('#prediction-form-container [data-feature]');

    const inputData = {};
    inputs.forEach(el => {
        let val = el.value;
        if (el.type === 'number') val = parseFloat(val);
        inputData[el.dataset.feature] = val;
    });

    const resultDiv = document.getElementById('prediction-result');
    const predVal = document.getElementById('pred-val');
    predVal.innerText = 'Calculating...';
    predVal.style.color = '#fff';
    resultDiv.style.display = 'block';

    try {
        const res = await fetch(`${API_BASE}/predict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model_name: model, input_data: inputData })
        });
        const data = await res.json();
        if (data.error) {
            predVal.innerText = 'Error: ' + data.error;
            predVal.style.color = '#ff4b8b';
        } else {
            predVal.innerText = data.prediction;
            predVal.style.color = '#32d4e5';
        }
    } catch (e) {
        predVal.innerText = 'Request Failed';
        predVal.style.color = '#ff4b8b';
    }
});
