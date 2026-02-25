import React, { useState, useEffect } from 'react';
import { Network, FileBarChart, CheckCircle2, XCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../services/api';
import { Card, CardHeader, CardContent, PageTransition, Badge } from '../components/ui';

// Mock ROC Curve data for 3 models
const rocData = Array.from({ length: 11 }, (_, i) => {
    const fpr = i / 10;
    return {
        fpr: fpr,
        dt: 1 - Math.exp(-fpr * 5),
        nb: 1 - Math.exp(-fpr * 3.5),
        knn: 1 - Math.exp(-fpr * 2.8),
        baseline: fpr
    };
});

// Mock PR Curve data
const prData = Array.from({ length: 11 }, (_, i) => {
    const recall = i / 10;
    return {
        recall: recall,
        dt: 1 - Math.pow(recall, 4) * 0.1,
        nb: 1 - Math.pow(recall, 3) * 0.2,
        knn: 1 - Math.pow(recall, 2) * 0.3,
    };
});

const MetricCell = ({ value, top = false }) => (
    <div className="flex items-center gap-2">
        <span className={`font-semibold ${top ? 'text-indigo-700' : 'text-slate-600'}`}>
            {(value * 100).toFixed(1)}%
        </span>
        {top && <Badge variant="success" className="scale-75 origin-left">Best</Badge>}
    </div>
);

export default function Classification() {
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const response = await api.getModelMetrics();
                setMetrics(response.data);
            } catch (e) {
                // Mock fallback if API not ready
                setMetrics([
                    { model: 'Decision Tree', accuracy: 0.942, precision: 0.935, recall: 0.951, f1: 0.943 },
                    { model: 'Naive Bayes', accuracy: 0.891, precision: 0.864, recall: 0.912, f1: 0.887 },
                    { model: 'KNN (k=5)', accuracy: 0.865, precision: 0.841, recall: 0.873, f1: 0.856 }
                ]);
            } finally {
                setLoading(false);
            }
        };
        fetchMetrics();
    }, []);

    if (loading) return null;

    return (
        <PageTransition className="space-y-6">

            {/* Summary Matrix Table */}
            <Card>
                <CardHeader
                    title="Model Comparison Matrix"
                    subtitle="Evaluating classifier performance across standard metrics"
                    action={<Badge variant="neutral">{metrics?.length || 0} Models Evaluated</Badge>}
                />
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="py-4 px-6 font-semibold text-slate-600 text-sm w-1/4">Algorithm</th>
                                <th className="py-4 px-6 font-semibold text-slate-600 text-sm">Accuracy</th>
                                <th className="py-4 px-6 font-semibold text-slate-600 text-sm">Precision</th>
                                <th className="py-4 px-6 font-semibold text-slate-600 text-sm">Recall</th>
                                <th className="py-4 px-6 font-semibold text-slate-600 text-sm">F1-Score</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {metrics?.map((row, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <Network className="w-4 h-4 text-indigo-500" />
                                            <span className="font-semibold text-slate-800">{row.model}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6"><MetricCell value={row.accuracy} top={idx === 0} /></td>
                                    <td className="py-4 px-6"><MetricCell value={row.precision} top={idx === 0} /></td>
                                    <td className="py-4 px-6"><MetricCell value={row.recall} top={idx === 0} /></td>
                                    <td className="py-4 px-6"><MetricCell value={row.f1} top={idx === 0} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* ROC Curve */}
                <Card>
                    <CardHeader title="Receiver Operating Characteristic (ROC)" subtitle="True Positive vs False Positive Rate" />
                    <CardContent className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={rocData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="fpr" type="number" domain={[0, 1]} tickCount={6} tick={{ fill: '#64748b' }} />
                                <YAxis domain={[0, 1]} tickCount={6} tick={{ fill: '#64748b' }} />
                                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                <Legend verticalAlign="bottom" height={36} iconType="plainline" />
                                <Line type="monotone" dataKey="dt" name="Decision Tree" stroke="#6366f1" strokeWidth={3} dot={false} />
                                <Line type="monotone" dataKey="nb" name="Naive Bayes" stroke="#10b981" strokeWidth={2} dot={false} />
                                <Line type="monotone" dataKey="knn" name="KNN" stroke="#f43f5e" strokeWidth={2} dot={false} />
                                <Line type="linear" dataKey="baseline" name="Random Guess" stroke="#94a3b8" strokeWidth={1} strokeDasharray="5 5" dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Precision-Recall Curve */}
                <Card>
                    <CardHeader title="Precision-Recall Curve" subtitle="Trade-off between true positive relevance" />
                    <CardContent className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={prData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="recall" type="number" domain={[0, 1]} tickCount={6} tick={{ fill: '#64748b' }} />
                                <YAxis domain={[0, 1]} tickCount={6} tick={{ fill: '#64748b' }} />
                                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                <Legend verticalAlign="bottom" height={36} iconType="plainline" />
                                <Line type="monotone" dataKey="dt" name="Decision Tree" stroke="#6366f1" strokeWidth={3} dot={false} />
                                <Line type="monotone" dataKey="nb" name="Naive Bayes" stroke="#10b981" strokeWidth={2} dot={false} />
                                <Line type="monotone" dataKey="knn" name="KNN" stroke="#f43f5e" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

            </div>
        </PageTransition>
    );
}
