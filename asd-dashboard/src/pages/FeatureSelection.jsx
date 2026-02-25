import React from 'react';
import { Activity, Trophy, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardHeader, CardContent, PageTransition, Badge } from '../components/ui';

// Mock feature importance data based on Chi-Square
const featureData = [
    { feature: 'A9_Score', score: 145.2, rank: 1 },
    { feature: 'A4_Score', score: 132.8, rank: 2 },
    { feature: 'A5_Score', score: 118.4, rank: 3 },
    { feature: 'A3_Score', score: 98.6, rank: 4 },
    { feature: 'A7_Score', score: 85.1, rank: 5 },
    { feature: 'Age_Mons', score: 42.9, rank: 6 },
    { feature: 'Jaundice', score: 35.2, rank: 7 },
    { feature: 'Family_mem_with_ASD', score: 28.7, rank: 8 },
    { feature: 'Sex', score: 12.4, rank: 9 },
    { feature: 'Ethnicity', score: 8.1, rank: 10 }
];

const topPredictors = featureData.slice(0, 5);

export default function FeatureSelection() {
    return (
        <PageTransition className="space-y-6">

            <div className="flex flex-col md:flex-row gap-6 items-start">

                {/* Main Chart Area */}
                <Card className="flex-1 w-full">
                    <CardHeader
                        title="Chi-Square Feature Importance"
                        subtitle="Top 10 predictors contributing to ASD classification"
                        action={<Badge variant="primary">KBest Selector</Badge>}
                    />
                    <CardContent className="min-h-[400px]">
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={featureData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                                <XAxis type="number" hide />
                                <YAxis
                                    type="category"
                                    dataKey="feature"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#475569', fontSize: 13, fontWeight: 500 }}
                                />
                                <RechartsTooltip
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    formatter={(value) => [`${value} χ²`, 'Score']}
                                />
                                <Bar dataKey="score" radius={[0, 6, 6, 0]} maxBarSize={32}>
                                    {featureData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={index < 5 ? '#6366f1' : '#cbd5e1'}
                                            className="transition-all duration-300 hover:opacity-80"
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Insight & Highlights Side Panel */}
                <div className="w-full md:w-80 space-y-6 shrink-0">

                    <Card className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white border-none shrink-0 shadow-lg shadow-indigo-500/20">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                    <Activity className="w-5 h-5 text-indigo-50" />
                                </div>
                                <h3 className="font-semibold text-lg">Key Insight</h3>
                            </div>
                            <p className="text-indigo-100 text-sm leading-relaxed">
                                The top 5 behavioral features account for over <strong>72%</strong> of the model's predictive capability.
                                Q-Chat specific questions (A9, A4, A5) are significantly stronger indicators than demographic data (Age, Sex).
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader title="Top 5 Predictors" className="pb-3" />
                        <CardContent className="p-0">
                            <div className="divide-y divide-slate-100">
                                {topPredictors.map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                                                {item.rank}
                                            </div>
                                            <span className="text-sm font-semibold text-slate-700">{item.feature}</span>
                                        </div>
                                        {idx === 0 && <Trophy className="w-4 h-4 text-amber-500" />}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                </div>
            </div>
        </PageTransition>
    );
}
