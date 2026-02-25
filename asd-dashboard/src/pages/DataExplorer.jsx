import React, { useState, useMemo } from 'react';
import { LayoutGrid, BarChart3, GripVertical, X, Table2 } from 'lucide-react';
import { Card, CardHeader, CardContent, PageTransition, Badge } from '../components/ui';
import { BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Mock Dataset representing ASD features
const mockDataset = Array.from({ length: 150 }, (_, i) => {
    const isASD = Math.random() > 0.6;
    return {
        patient_id: `PT-${1000 + i}`,
        age_mons: Math.floor(Math.random() * 24) + 12, // 12-36 months
        sex: Math.random() > 0.5 ? 'M' : 'F',
        ethnicity: ['White', 'Asian', 'Middle Eastern', 'Black', 'Latino'][Math.floor(Math.random() * 5)],
        qchat_score: isASD ? Math.floor(Math.random() * 5) + 5 : Math.floor(Math.random() * 6), // 0-10
        asd_traits: isASD ? 'Yes' : 'No'
    };
});

const FIELDS = [
    { key: 'age_mons', label: 'Age (Months)', type: 'number' },
    { key: 'sex', label: 'Sex', type: 'category' },
    { key: 'ethnicity', label: 'Ethnicity', type: 'category' },
    { key: 'qchat_score', label: 'Q-Chat Score', type: 'number' },
    { key: 'asd_traits', label: 'ASD Positivity', type: 'category' }
];

export default function DataExplorer() {
    const [xAxis, setXAxis] = useState(null);
    const [yAxis, setYAxis] = useState(null);

    // Drag and Drop Handlers
    const handleDragStart = (e, field) => {
        e.dataTransfer.setData('application/json', JSON.stringify(field));
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e, targetAxis) => {
        e.preventDefault();
        const data = e.dataTransfer.getData('application/json');
        if (!data) return;
        const field = JSON.parse(data);

        if (targetAxis === 'x') setXAxis(field);
        if (targetAxis === 'y') setYAxis(field);
    };

    const removeAxis = (axis) => {
        if (axis === 'x') setXAxis(null);
        if (axis === 'y') setYAxis(null);
    };

    // Data processing based on selected axes
    const processedData = useMemo(() => {
        if (!xAxis || !yAxis) return { type: 'none', data: [] };

        // Numerical vs Numerical = Scatter
        if (xAxis.type === 'number' && yAxis.type === 'number') {
            return {
                type: 'scatter',
                data: mockDataset.map(d => ({ x: d[xAxis.key], y: d[yAxis.key], ...d }))
            };
        }

        // Categorical vs Numerical = Average Bar Chart
        if (xAxis.type === 'category' && yAxis.type === 'number') {
            const groups = {};
            mockDataset.forEach(d => {
                const cat = d[xAxis.key];
                if (!groups[cat]) groups[cat] = { sum: 0, count: 0 };
                groups[cat].sum += d[yAxis.key];
                groups[cat].count += 1;
            });
            return {
                type: 'bar',
                data: Object.keys(groups).map(k => ({
                    name: k,
                    value: Number((groups[k].sum / groups[k].count).toFixed(2))
                }))
            };
        }

        // Categorical vs Categorical = Count Heatmap (Simplified to Bar here representing counts of combinations)
        if (xAxis.type === 'category' && yAxis.type === 'category') {
            const counts = {};
            mockDataset.forEach(d => {
                const combo = `${d[xAxis.key]} - ${d[yAxis.key]}`;
                counts[combo] = (counts[combo] || 0) + 1;
            });
            return {
                type: 'bar',
                data: Object.keys(counts).map(k => ({ name: k, value: counts[k] }))
            };
        }

        // Number vs Category = reverse Bar chart
        if (xAxis.type === 'number' && yAxis.type === 'category') {
            const groups = {};
            mockDataset.forEach(d => {
                const cat = d[yAxis.key];
                if (!groups[cat]) groups[cat] = { sum: 0, count: 0 };
                groups[cat].sum += d[xAxis.key];
                groups[cat].count += 1;
            });
            return {
                type: 'bar',
                data: Object.keys(groups).map(k => ({
                    name: k,
                    value: Number((groups[k].sum / groups[k].count).toFixed(2))
                }))
            };
        }

        return { type: 'none', data: [] };
    }, [xAxis, yAxis]);

    return (
        <PageTransition className="space-y-6 flex flex-col h-full">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1">

                {/* Left Sidebar: Fields Catalog */}
                <Card className="lg:col-span-1 h-fit sticky top-24">
                    <CardHeader title="Data Fields" subtitle="Drag elements to axes" />
                    <CardContent className="space-y-3">
                        {FIELDS.map((field) => (
                            <div
                                key={field.key}
                                draggable
                                onDragStart={(e) => handleDragStart(e, field)}
                                className="flex items-center gap-3 bg-white border border-slate-200 p-3 rounded-lg shadow-sm cursor-grab active:cursor-grabbing hover:border-indigo-300 hover:shadow-md transition-all group"
                            >
                                <GripVertical className="w-4 h-4 text-slate-400 group-hover:text-indigo-400" />
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-slate-700">{field.label}</p>
                                    <p className="text-xs text-slate-400 font-mono capitalize">{field.type}</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Right Content Area: Dropzones & Visuals */}
                <div className="lg:col-span-3 space-y-6 flex flex-col h-full">

                    {/* Drop Zones */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* X-Axis Zone */}
                        <div
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, 'x')}
                            className={`p-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center min-h-[120px] transition-colors ${xAxis ? 'border-indigo-300 bg-indigo-50/50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-slate-400'}`}
                        >
                            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">X-Axis</h4>
                            {xAxis ? (
                                <div className="bg-white shadow-sm border border-indigo-200 px-4 py-2 rounded-lg flex items-center gap-3">
                                    <span className="text-sm font-semibold text-indigo-700">{xAxis.label}</span>
                                    <button onClick={() => removeAxis('x')} className="text-slate-400 hover:text-rose-500 transition-colors"><X className="w-4 h-4" /></button>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500 font-medium tracking-wide">Drop Field Here</p>
                            )}
                        </div>

                        {/* Y-Axis Zone */}
                        <div
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, 'y')}
                            className={`p-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center min-h-[120px] transition-colors ${yAxis ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-slate-400'}`}
                        >
                            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Y-Axis</h4>
                            {yAxis ? (
                                <div className="bg-white shadow-sm border border-emerald-200 px-4 py-2 rounded-lg flex items-center gap-3">
                                    <span className="text-sm font-semibold text-emerald-700">{yAxis.label}</span>
                                    <button onClick={() => removeAxis('y')} className="text-slate-400 hover:text-rose-500 transition-colors"><X className="w-4 h-4" /></button>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500 font-medium tracking-wide">Drop Field Here</p>
                            )}
                        </div>
                    </div>

                    {/* Dynamic Graphing Area */}
                    <Card className="flex-1 min-h-[400px]">
                        <CardHeader
                            title="Dynamic Visualization"
                            subtitle={!xAxis || !yAxis ? "Select axes to build a chart" : `Visualizing ${yAxis.label} relative to ${xAxis.label}`}
                            action={<BarChart3 className="text-slate-400 w-5 h-5" />}
                        />
                        <CardContent className="h-[300px]">
                            {(!xAxis || !yAxis) ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3 pb-8">
                                    <LayoutGrid className="w-12 h-12 stroke-1 text-slate-300" />
                                    <p>Awaiting configuration to generate plot...</p>
                                </div>
                            ) : processedData.type === 'bar' ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={processedData.data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" tick={{ fill: '#64748b' }} axisLine={false} />
                                        <YAxis tick={{ fill: '#64748b' }} axisLine={false} />
                                        <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                        <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : processedData.type === 'scatter' ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <ScatterChart margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis type="number" dataKey="x" name={xAxis.label} tick={{ fill: '#64748b' }} axisLine={false} />
                                        <YAxis type="number" dataKey="y" name={yAxis.label} tick={{ fill: '#64748b' }} axisLine={false} />
                                        <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                        <Scatter name="Datapoint" data={processedData.data} fill="#8b5cf6" opacity={0.6} />
                                    </ScatterChart>
                                </ResponsiveContainer>
                            ) : null}
                        </CardContent>
                    </Card>

                    {/* Dynamic Data Table Area */}
                    {(xAxis && yAxis) && (
                        <Card className="flex-1 flex flex-col">
                            <CardHeader title="Raw Tabular Data" subtitle="Mapping of mapped data distributions" action={<Table2 className="text-slate-400 w-5 h-5" />} />
                            <div className="overflow-x-auto max-h-[300px]">
                                <table className="w-full text-left border-collapse">
                                    <thead className="sticky top-0 bg-white shadow-sm z-10">
                                        <tr className="bg-slate-50/80 border-b border-slate-200">
                                            <th className="py-3 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">{xAxis.label} (X)</th>
                                            <th className="py-3 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">{yAxis.label} (Y)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {processedData.type === 'bar' ? (
                                            processedData.data.map((row, i) => (
                                                <tr key={i} className="hover:bg-slate-50 transition-colors">
                                                    <td className="py-3 px-6 font-medium text-slate-700 text-sm">{row.name}</td>
                                                    <td className="py-3 px-6 font-mono font-medium text-indigo-700 text-sm">{row.value}</td>
                                                </tr>
                                            ))
                                        ) : processedData.type === 'scatter' ? (
                                            processedData.data.slice(0, 50).map((row, i) => (
                                                <tr key={i} className="hover:bg-slate-50 transition-colors">
                                                    <td className="py-3 px-6 font-medium text-slate-700 text-sm">{row.x}</td>
                                                    <td className="py-3 px-6 font-mono font-medium text-indigo-700 text-sm">{row.y}</td>
                                                </tr>
                                            ))
                                        ) : null}
                                    </tbody>
                                </table>
                                {processedData.type === 'scatter' && processedData.data.length > 50 && (
                                    <div className="py-3 text-center text-xs font-semibold text-slate-400 bg-slate-50">Showing first 50 scattered records...</div>
                                )}
                            </div>
                        </Card>
                    )}

                </div>
            </div>
        </PageTransition>
    );
}
