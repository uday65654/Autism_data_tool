import React from 'react';
import { Settings, ArrowRight, CheckCircle2, FlaskConical, Filter } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Card, CardHeader, CardContent, PageTransition, Badge } from '../components/ui';

// Mock data distributions representing Before/After Normalization
const distributionData = Array.from({ length: 50 }, (_, i) => ({
    value: i,
    before: Math.exp(-Math.pow(i - 15, 2) / 100) * 100 + Math.random() * 10,
    after: Math.exp(-Math.pow(i - 25, 2) / 50) * 100 + Math.random() * 5,
}));

// Mock missing value summary
const missingValues = [
    { feature: 'A1_Score', missing: 0 },
    { feature: 'Age_Mons', missing: 12 },
    { feature: 'Family_mem_with_ASD', missing: 0 },
    { feature: 'Ethnicity', missing: 45 },
];

const PipelineStep = ({ icon: Icon, title, description, active }) => (
    <div className="flex flex-col items-center text-center max-w-[140px] relative z-10">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 shadow-md ${active
                ? 'bg-indigo-600 text-white shadow-indigo-500/30 ring-4 ring-indigo-50'
                : 'bg-white text-slate-400 border border-slate-200'
            }`}>
            <Icon className="w-6 h-6" />
        </div>
        <h4 className={`font-semibold text-sm mb-1 ${active ? 'text-slate-800' : 'text-slate-500'}`}>{title}</h4>
        <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
    </div>
);

export default function DataTransformation() {
    return (
        <PageTransition className="space-y-6">

            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-800">Pipeline Flow</h2>
                <p className="text-slate-500 text-sm mt-1">Review the steps taken to prepare the dataset for machine learning models.</p>
            </div>

            {/* Visual Pipeline representation */}
            <Card className="p-8 relative overflow-hidden bg-gradient-to-br from-white to-slate-50">
                <div className="absolute top-1/2 left-10 right-10 h-0.5 bg-slate-200 -translate-y-[40px] z-0 hidden md:block" />
                <div className="flex flex-col md:flex-row justify-between items-center gap-8 md:gap-4 relative">
                    <PipelineStep
                        icon={Filter}
                        title="Data Cleaning"
                        description="Handling missing values via median imputation and dropping dense nulls."
                        active={true}
                    />
                    <ArrowRight className="w-6 h-6 text-slate-300 hidden md:block absolute left-[22%] top-[12px]" />

                    <PipelineStep
                        icon={Settings}
                        title="Feature Encoding"
                        description="Label encoding categoricals and One-Hot encoding nominal strings."
                        active={true}
                    />
                    <ArrowRight className="w-6 h-6 text-slate-300 hidden md:block absolute left-[48%] top-[12px]" />

                    <PipelineStep
                        icon={FlaskConical}
                        title="Normalization"
                        description="MinMax scaling continuous variables to standard [0,1] ranges."
                        active={true}
                    />
                    <ArrowRight className="w-6 h-6 text-slate-300 hidden md:block absolute left-[75%] top-[12px]" />

                    <PipelineStep
                        icon={CheckCircle2}
                        title="Feature Selection"
                        description="Isolating top predictors using Chi-Square analysis."
                        active={true}
                    />
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Missing Values Assessment */}
                <Card className="lg:col-span-1 flex flex-col">
                    <CardHeader title="Missing Value Summary" subtitle="Post-cleaning verification" />
                    <CardContent className="flex-1 p-0">
                        <div className="divide-y divide-slate-100">
                            {missingValues.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
                                    <span className="text-sm font-medium text-slate-700">{item.feature}</span>
                                    {item.missing === 0 ? (
                                        <Badge variant="success">Clean (0)</Badge>
                                    ) : (
                                        <Badge variant="warning">{item.missing} Imputed</Badge>
                                    )}
                                </div>
                            ))}
                            <div className="p-4 bg-indigo-50/50 mt-auto border-t border-indigo-100">
                                <p className="text-xs text-indigo-700 font-medium">✨ All remaining missing values handled successfully in pipeline.</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Normalization Compare */}
                <Card className="lg:col-span-2">
                    <CardHeader
                        title="Distribution Normalization"
                        subtitle="Comparing Q-Chat distributions before and after MinMax scaling"
                        action={<Badge variant="primary">MinMax Scaler</Badge>}
                    />
                    <CardContent className="min-h-[300px]">
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={distributionData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorBefore" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorAfter" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="value" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <RechartsTooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Area type="monotone" dataKey="before" name="Raw Variance" stroke="#94a3b8" fillOpacity={1} fill="url(#colorBefore)" strokeWidth={2} />
                                <Area type="monotone" dataKey="after" name="Normalized" stroke="#6366f1" fillOpacity={1} fill="url(#colorAfter)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

            </div>
        </PageTransition>
    );
}
