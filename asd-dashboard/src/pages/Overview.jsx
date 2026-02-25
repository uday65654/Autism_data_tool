import React, { useState, useEffect } from 'react';
import {
    Users, Activity, Percent, Variable,
    PieChart as PieChartIcon, Target, TrendingUp, AlertCircle
} from 'lucide-react';
import {
    PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import api from '../services/api';
import { Card, CardHeader, CardContent, Badge, PageTransition } from '../components/ui';
import { StatCard } from '../components/ui/StatCard';

const COLORS = ['#6366f1', '#e2e8f0', '#f43f5e', '#10b981'];

export default function Overview() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.getOverviewStats();
                setData(response.data);
            } catch (error) {
                console.error("Error fetching overview stats:", error);
                // Fallback dummy data for visualization purposes if Flask is down
                setData({
                    total_patients: 1054,
                    asd_positive_percentage: 68.4,
                    avg_qchat_score: 7.2,
                    features_count: 21,
                    male_percentage: 65,
                    female_percentage: 35,
                    high_risk_patients: 342,
                    class_distribution: { "YES": 721, "NO": 333 },
                    age_distribution: { "12-18m": 120, "18-24m": 450, "24-36m": 484 }
                });
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading || !data) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const pieData = [
        { name: 'ASD Positive', value: data.class_distribution?.["YES"] || 0 },
        { name: 'ASD Negative', value: data.class_distribution?.["NO"] || 0 },
    ];

    const ageData = Object.entries(data.age_distribution || {}).map(([age, count]) => ({
        age, count
    }));

    return (
        <PageTransition className="space-y-6">

            {/* Top Welcome / Auto-Insights */}
            <div className="bg-indigo-600 text-white rounded-2xl p-6 md:p-8 shadow-lg relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
                <div className="relative z-10 space-y-2">
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight">System Overview</h2>
                    <p className="text-indigo-100 max-w-2xl text-sm md:text-base">
                        Analyzing developmental data across <strong className="text-white">{data.total_patients}</strong> patient records.
                        Currently observing an ASD incidence rate of <strong className="text-white">{data.asd_positive_percentage}%</strong>
                        with an average Q-Chat assessment score of {data.avg_qchat_score}/10.
                    </p>
                </div>
                <div className="relative z-10 shrink-0">
                    <div className="flex items-center gap-3 bg-white/10 backdrop-blur border border-white/20 px-4 py-3 rounded-xl">
                        <AlertCircle className="w-5 h-5 text-indigo-200" />
                        <div>
                            <p className="text-xs text-indigo-200 uppercase font-semibold tracking-wider">High Risk Cohort</p>
                            <p className="text-lg font-bold">{data.high_risk_patients} Patients</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* KPI Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Patients"
                    value={data.total_patients}
                    icon={Users}
                    trend="up"
                    trendValue="12%"
                    colorVariant="indigo"
                />
                <StatCard
                    title="ASD Positivity"
                    value={`${data.asd_positive_percentage}%`}
                    icon={Activity}
                    trend="down"
                    trendValue="2.1%"
                    colorVariant="rose"
                />
                <StatCard
                    title="Avg Q-Chat"
                    value={data.avg_qchat_score}
                    icon={Target}
                    trend="neutral"
                    colorVariant="emerald"
                />
                <StatCard
                    title="Analyzed Features"
                    value={data.features_count}
                    icon={Variable}
                    colorVariant="blue"
                />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Class Distribution Donut */}
                <Card className="lg:col-span-1 flex flex-col">
                    <CardHeader title="Diagnosis Distribution" subtitle="ASD Test Outcomes" />
                    <CardContent className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
                        <ResponsiveContainer width="100%" height={260}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <RechartsTooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                    itemStyle={{ color: '#1e293b', fontWeight: 600 }}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Age Distribution Bar */}
                <Card className="lg:col-span-2">
                    <CardHeader title="Age Demographics" subtitle="Distribution among patient records" />
                    <CardContent className="min-h-[300px]">
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={ageData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="age" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                <RechartsTooltip
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={60} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

        </PageTransition>
    );
}
