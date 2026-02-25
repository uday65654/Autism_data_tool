import axios from 'axios';

// The existing Flask backend
const API_BASE_URL = 'http://localhost:5000';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const api = {
    // Analytical Overview
    getOverviewStats: () => apiClient.get('/overview_stats'),

    // Association Rules
    generateRules: (params) => apiClient.post('/generate_rules', params),

    // Model Metrics (Classification & Regression info mostly bundled here conventionally depending on backend)
    getModelMetrics: () => apiClient.get('/model_metrics'),

    // PCA
    getPCAData: () => apiClient.get('/pca_data'),

    // Clustering
    getClusterData: (kValue) => apiClient.get(`/cluster_data?k=${kValue}`),

    // Inference / Prediction Sandbox
    predictRisk: (patientData) => apiClient.post('/predict', patientData),
};

export default api;
