import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceArea } from 'recharts';
import { Card, CardHeader, CardContent, PageTransition } from '../components/ui';
import { StatCard } from '../components/ui/StatCard';

// Mock Q-Chat Scores for boxplot/scatter proxy
const qchatData = Array.from({ length: 150 }, (_, i) => {
    let score;
    let isOutlier = false;

    if (i < 5) {
        // Inject upper outliers
        score = 11 + Math.random() * 2;
        isOutlier = true;
    } else if (i < 8) {
        // Inject lower outliers (technically impossible on 0-10 but for demo of IQR)
        score = -1 - Math.random() * 2;
        isOutlier = true;
    } else {
        // Normal distribution roughly around 5-8
        score = Math.min(10, Math.max(0, 5 + (Math.random() * 4 - 1)));
    }

    return {
        id: i,
        score: Number(score.toFixed(1)),
        isOutlier
    };
});

const outliersCount = qchatData.filter(d => d.isOutlier).length;

export default function OutlierDetection() {
    return (
        <PageTransition className="space-y-6">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <StatCard
                    title="Outliers Detected"
                    value={outliersCount}
                    icon={AlertTriangle}
                    colorVariant="rose"
                />
                <StatCard
                    title="Data Integrity Score"
                    value={`${((1 - (outliersCount / 150)) * 100).toFixed(1)}%`}
                    icon={ShieldCheck}
                    colorVariant="emerald"
                />
            </div>

            <Card>
                <CardHeader
                    title="Interquartile Range (IQR) Analysis"
                    subtitle="Scatter representation of Q-Chat scores identifying boundary anomalies"
                />
                <CardContent className="h-[450px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis
                                type="number"
                                dataKey="id"
                                name="Patient Index"
                                tick={{ fill: '#64748b' }}
                                label={{ value: "Patient Index", position: 'bottom', fill: '#64748b', fontSize: 12 }}
                            />
                            <YAxis
                                type="number"
                                dataKey="score"
                                name="Score"
                                domain={[-4, 14]}
                                tick={{ fill: '#64748b' }}
                                label={{ value: "Assessment Score", angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 12 }}
                            />
                            {/* Highlight Normal Range (0-10 roughly) */}
                            <ReferenceArea y1={0} y2={10} fill="#6366f1" fillOpacity={0.05} />

                            <RechartsTooltip
                                cursor={{ strokeDasharray: '3 3' }}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                formatter={(val, name) => [val, name === 'score' ? 'Q-Chat Score' : name]}
                            />

                            <Scatter name="Normal" data={qchatData.filter(d => !d.isOutlier)} fill="#94a3b8" opacity={0.6} />
                            <Scatter name="Outlier" data={qchatData.filter(d => d.isOutlier)} fill="#f43f5e" />
                        </ScatterChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

        </PageTransition>
    );
}
