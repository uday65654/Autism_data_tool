import React, { useState, useEffect } from 'react';
import { PieChart as PieChartIcon, Settings2, Sigma } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, ZAxis, PieChart, Pie, Legend } from 'recharts';
import api from '../services/api';
import { Card, CardHeader, CardContent, PageTransition, Badge } from '../components/ui';
import { StatCard } from '../components/ui/StatCard';

const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', '#0ea5e9'];

export default function Clustering() {
    const [kValue, setKValue] = useState(2);
    const [clusterData, setClusterData] = useState([]);
    const [silhouette, setSilhouette] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchClusters = async () => {
            setLoading(true);
            try {
                const response = await api.getClusterData(kValue);
                setClusterData(response.data.clusters || []);
                setSilhouette(response.data.silhouette_score || 0);
            } catch (e) {
                // Generate mock blob distributions for K clusters
                const mockScore = 0.85 - (kValue * 0.08); // Mock declining silhouette
                const mock = Array.from({ length: 150 }, (_, i) => {
                    const c = i % kValue;
                    return {
                        x: (Math.random() * 3) + (c * 4),
                        y: (Math.random() * 3) + (c * 2), // Shift centers based on 'c'
                        cluster: `Cluster ${c}`
                    };
                });
                setClusterData(mock);
                setSilhouette(mockScore);
            } finally {
                setLoading(false);
            }
        };
        fetchClusters();
    }, [kValue]);

    // Transform data for Pie Chart
    const sizes = clusterData.reduce((acc, curr) => {
        acc[curr.cluster] = (acc[curr.cluster] || 0) + 1;
        return acc;
    }, {});
    const pieData = Object.entries(sizes).map(([name, value]) => ({ name, value }));

    return (
        <PageTransition className="space-y-6">

            {/* Controls & KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                <Card className="md:col-span-2">
                    <CardHeader
                        title="K-Means Configuration"
                        subtitle="Adjust the number of clusters (K) to explore data grouping"
                        action={<Settings2 className="w-5 h-5 text-slate-400" />}
                    />
                    <CardContent className="py-8 flex items-center justify-between gap-6">
                        <input
                            type="range"
                            min="2"
                            max="6"
                            value={kValue}
                            onChange={(e) => setKValue(parseInt(e.target.value))}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-shadow"
                        />
                        <div className="flex-shrink-0 bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-4 py-2 rounded-xl text-lg min-w-[3rem] text-center">
                            K={kValue}
                        </div>
                    </CardContent>
                </Card>

                <StatCard
                    title="Silhouette Quality"
                    value={silhouette.toFixed(3)}
                    icon={Sigma}
                    colorVariant={silhouette > 0.6 ? "emerald" : silhouette > 0.4 ? "blue" : "amber"}
                />

            </div>

            {/* Visuals */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Scatter Mapping */}
                <Card className="lg:col-span-2">
                    <CardHeader title="Cluster Plot" subtitle="Latent groupings based on behavioral patterns" />
                    <CardContent className="h-[400px]">
                        {loading ? (
                            <div className="h-full flex items-center justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis type="number" dataKey="x" name="Feature X" tick={{ fill: '#64748b' }} axisLine={false} />
                                    <YAxis type="number" dataKey="y" name="Feature Y" tick={{ fill: '#64748b' }} axisLine={false} />
                                    <ZAxis type="category" dataKey="cluster" name="Group" />
                                    <RechartsTooltip
                                        cursor={{ strokeDasharray: '3 3' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                    />

                                    {Object.keys(sizes).map((clusterName, index) => (
                                        <Scatter
                                            key={`scatter-${clusterName}`}
                                            name={clusterName}
                                            data={clusterData.filter(d => d.cluster === clusterName)}
                                            fill={COLORS[index % COLORS.length]}
                                            opacity={0.8}
                                        />
                                    ))}
                                </ScatterChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>

                {/* Cluster Distribution Pipe */}
                <Card className="lg:col-span-1 flex flex-col">
                    <CardHeader title="Cohort Distribution" subtitle="Patient spread per cluster" />
                    <CardContent className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
                        <ResponsiveContainer width="100%" height={260}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="hover:opacity-80 transition-opacity outline-none" />
                                    ))}
                                </Pie>
                                <RechartsTooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

            </div>
        </PageTransition>
    );
}
