import React from 'react';
import { Target, TrendingDown, Equal } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Card, CardHeader, CardContent, PageTransition } from '../components/ui';
import { StatCard } from '../components/ui/StatCard';

// Mock Regression Data (Actual vs Predicted)
const scatterData = Array.from({ length: 80 }, () => {
    const actual = Math.random() * 10;
    // Adding some noise for predicted
    const predicted = actual + (Math.random() - 0.5) * 2;
    return {
        actual: Number(actual.toFixed(2)),
        predicted: Number(Math.max(0, Math.min(10, predicted)).toFixed(2))
    };
});

// Calculate metrics off mock data
const r2 = 0.82;
const mae = 0.45;
const mse = 0.63;
const rmse = 0.79;

export default function Regression() {
    return (
        <PageTransition className="space-y-6">

            {/* Metrics Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                <StatCard title="R² Score" value={r2.toFixed(3)} icon={Target} colorVariant="indigo" />
                <StatCard title="MAE" value={mae.toFixed(3)} icon={Equal} colorVariant="emerald" />
                <StatCard title="MSE" value={mse.toFixed(3)} icon={TrendingDown} colorVariant="amber" />
                <StatCard title="RMSE" value={rmse.toFixed(3)} icon={TrendingDown} colorVariant="rose" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Actual vs Predicted */}
                <Card>
                    <CardHeader title="Actual vs. Predicted" subtitle="Q-Chat Score Prediction Spread" />
                    <CardContent className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis
                                    type="number"
                                    dataKey="actual"
                                    name="Actual Score"
                                    domain={[0, 10]}
                                    tick={{ fill: '#64748b' }}
                                    label={{ value: "Actual Age / Score", position: 'bottom', fill: '#64748b', fontSize: 12 }}
                                />
                                <YAxis
                                    type="number"
                                    dataKey="predicted"
                                    name="Predicted Score"
                                    domain={[0, 10]}
                                    tick={{ fill: '#64748b' }}
                                    label={{ value: "Model Prediction", angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 12 }}
                                />
                                <RechartsTooltip
                                    cursor={{ strokeDasharray: '3 3' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                />
                                <Scatter name="Predictions" data={scatterData} fill="#6366f1" opacity={0.6} />
                                {/* Perfect Prediction Line */}
                                <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 10, y: 10 }]} stroke="#f43f5e" strokeWidth={2} strokeDasharray="5 5" />
                            </ScatterChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Residual Plot */}
                <Card>
                    <CardHeader title="Residual Analysis" subtitle="Error distribution across the spectrum" />
                    <CardContent className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis
                                    type="number"
                                    dataKey="predicted"
                                    name="Predicted"
                                    domain={[0, 10]}
                                    tick={{ fill: '#64748b' }}
                                    label={{ value: "Predicted Value", position: 'bottom', fill: '#64748b', fontSize: 12 }}
                                />
                                <YAxis
                                    type="number"
                                    dataKey={(d) => Number((d.actual - d.predicted).toFixed(3))}
                                    name="Residual"
                                    domain={[-3, 3]}
                                    tick={{ fill: '#64748b' }}
                                    label={{ value: "Residual Error", angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 12 }}
                                />
                                <RechartsTooltip
                                    cursor={{ strokeDasharray: '3 3' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                    formatter={(value, name) => [value, name === 'Residual' ? 'Error' : name]}
                                />
                                <Scatter name="Residuals" data={scatterData} fill="#10b981" opacity={0.6} />
                                {/* Zero Error Line */}
                                <ReferenceLine y={0} stroke="#94a3b8" strokeWidth={2} strokeDasharray="3 3" />
                            </ScatterChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

            </div>
        </PageTransition>
    );
}
