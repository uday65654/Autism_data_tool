import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';
import Overview from './pages/Overview';
import DataTransformation from './pages/DataTransformation';
import FeatureSelection from './pages/FeatureSelection';
import Classification from './pages/Classification';
import Regression from './pages/Regression';
import PCA from './pages/PCA';
import Clustering from './pages/Clustering';
import AssociationRules from './pages/AssociationRules';
import OutlierDetection from './pages/OutlierDetection';
import PredictionSandbox from './pages/PredictionSandbox';
import ExecutiveInsights from './pages/ExecutiveInsights';
import DataExplorer from './pages/DataExplorer';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route path="overview" element={<Overview />} />
          <Route path="explorer" element={<DataExplorer />} />
          <Route path="transformation" element={<DataTransformation />} />
          <Route path="feature-selection" element={<FeatureSelection />} />
          <Route path="classification" element={<Classification />} />
          <Route path="regression" element={<Regression />} />
          <Route path="pca" element={<PCA />} />
          <Route path="clustering" element={<Clustering />} />
          <Route path="association-rules" element={<AssociationRules />} />
          <Route path="outlier-detection" element={<OutlierDetection />} />
          <Route path="prediction" element={<PredictionSandbox />} />
          <Route path="insights" element={<ExecutiveInsights />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
