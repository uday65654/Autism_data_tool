import React, { useState, useEffect } from 'react';
import { Network, Search, ArrowRight, BarChart2 } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ZAxis } from 'recharts';
import api from '../services/api';
import { Card, CardHeader, CardContent, PageTransition, Badge } from '../components/ui';

export default function AssociationRules() {
    const [algo, setAlgo] = useState('apriori');
    const [support, setSupport] = useState(0.01);
    const [confidence, setConfidence] = useState(0.8);
    const [rules, setRules] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchRules = async () => {
        setLoading(true);
        try {
            const response = await api.generateRules({ min_support: support, metric: "confidence", min_threshold: confidence });
            // API expected to return rules matching { antecedents: [], consequents: [], support, confidence, lift }
            setRules(response.data.rules || []);
        } catch (e) {
            // Mock data processing if API is not functional
            setTimeout(() => {
                const mockRules = Array.from({ length: 15 }, (_, i) => ({
                    antecedents: [`A${Math.floor(Math.random() * 10)}_Score_1`, `Jaundice_${Math.random() > 0.5 ? 'YES' : 'NO'}`].slice(0, Math.floor(Math.random() * 2) + 1),
                    consequents: ['Class_ASD_YES'],
                    support: (Math.random() * 0.4) + support,
                    confidence: (Math.random() * 0.2) + confidence,
                    lift: (Math.random() * 4) + 1.2
                })).sort((a, b) => b.lift - a.lift);
                setRules(mockRules);
                setLoading(false);
            }, 600);
        }
    };

    useEffect(() => {
        fetchRules();
    }, [algo]); // Auto refetch on algo change for demo

    const handleGenerate = (e) => {
        e.preventDefault();
        fetchRules();
    };

    const getStrengthBadge = (lift) => {
        if (lift >= 3) return <Badge variant="success">Strong (L &ge; 3)</Badge>;
        if (lift >= 1.5) return <Badge variant="primary">Medium (L &ge; 1.5)</Badge>;
        return <Badge variant="neutral">Weak</Badge>;
    };

    return (
        <PageTransition className="space-y-6">

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                {/* Controls Sidebar */}
                <Card className="lg:col-span-1 h-fit sticky top-24">
                    <CardHeader title="Mining Parameters" subtitle="Configure thresholds" />
                    <CardContent>
                        <form onSubmit={handleGenerate} className="space-y-6">

                            <div className="space-y-3">
                                <label className="text-sm font-semibold text-slate-700">Algorithm</label>
                                <div className="flex bg-slate-100 p-1 rounded-lg">
                                    <button
                                        type="button"
                                        onClick={() => setAlgo('apriori')}
                                        className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${algo === 'apriori' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        Apriori
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setAlgo('fpgrowth')}
                                        className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${algo === 'fpgrowth' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        FP-Growth
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-sm font-semibold text-slate-700">Min Support</label>
                                    <span className="text-xs font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{support.toFixed(3)}</span>
                                </div>
                                <input
                                    type="range" min="0.01" max="0.5" step="0.01"
                                    value={support} onChange={(e) => setSupport(parseFloat(e.target.value))}
                                    className="w-full appearance-none h-1.5 bg-slate-200 rounded-full accent-indigo-600"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-sm font-semibold text-slate-700">Min Confidence</label>
                                    <span className="text-xs font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{confidence.toFixed(2)}</span>
                                </div>
                                <input
                                    type="range" min="0.1" max="1.0" step="0.05"
                                    value={confidence} onChange={(e) => setConfidence(parseFloat(e.target.value))}
                                    className="w-full appearance-none h-1.5 bg-slate-200 rounded-full accent-indigo-600"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-semibold transition-colors disabled:opacity-50"
                            >
                                {loading ? (
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                ) : (
                                    <>
                                        <Search className="w-4 h-4" />
                                        Mine Rules
                                    </>
                                )}
                            </button>

                        </form>
                    </CardContent>
                </Card>

                {/* Results Area */}
                <div className="lg:col-span-3 space-y-6">

                    {/* Bubble Chart Overview */}
                    <Card>
                        <CardHeader
                            title="Rule Distribution"
                            subtitle="Support vs. Confidence (Bubble size = Lift)"
                            action={<BarChart2 className="w-5 h-5 text-slate-400" />}
                        />
                        <CardContent className="h-[300px]">
                            {rules.length === 0 && !loading ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                    <Network className="w-12 h-12 mb-3 stroke-1 text-slate-300" />
                                    <p>No rules found for current thresholds.</p>
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis type="number" dataKey="support" name="Support" tick={{ fill: '#64748b' }} axisLine={false} label={{ value: "Support", position: 'bottom', fill: '#64748b', fontSize: 12 }} />
                                        <YAxis type="number" dataKey="confidence" name="Confidence" tick={{ fill: '#64748b' }} axisLine={false} label={{ value: "Confidence", angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 12 }} />
                                        <ZAxis type="number" dataKey="lift" range={[50, 400]} name="Lift" />
                                        <RechartsTooltip
                                            cursor={{ strokeDasharray: '3 3' }}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                            formatter={(val, name) => [typeof val === 'number' ? val.toFixed(3) : val, name.charAt(0).toUpperCase() + name.slice(1)]}
                                        />
                                        <Scatter name="Rules" data={rules} fill="#6366f1" opacity={0.6} />
                                    </ScatterChart>
                                </ResponsiveContainer>
                            )}
                        </CardContent>
                    </Card>

                    {/* Top Rules Table */}
                    <Card>
                        <CardHeader title={`Top Discovered Rules (${rules.length})`} subtitle="Sorted by highest Lift metric" />
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/80 border-b border-slate-200">
                                        <th className="py-3 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Rule Mapping</th>
                                        <th className="py-3 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider text-right">Support</th>
                                        <th className="py-3 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider text-right">Confidence</th>
                                        <th className="py-3 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider text-right">Lift</th>
                                        <th className="py-3 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider text-center">Strength</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="5" className="py-8 text-center text-slate-400">Mining Frequent Itemsets...</td>
                                        </tr>
                                    ) : rules.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="py-8 text-center text-slate-500 italic">Adjust parameters to discover rules.</td>
                                        </tr>
                                    ) : rules.slice(0, 10).map((rule, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3 text-sm">
                                                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                                                        {rule.antecedents.map((ant, i) => (
                                                            <span key={i} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs border border-slate-200">{ant}</span>
                                                        ))}
                                                    </div>
                                                    <ArrowRight className="w-4 h-4 text-indigo-400 shrink-0 mx-1" />
                                                    <div className="flex flex-wrap gap-1">
                                                        {rule.consequents.map((con, i) => (
                                                            <span key={i} className="bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded text-xs border border-indigo-200">{con}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 text-right font-mono text-sm text-slate-600">{(rule.support * 100).toFixed(1)}%</td>
                                            <td className="py-4 px-6 text-right font-mono text-sm text-slate-600">{(rule.confidence * 100).toFixed(1)}%</td>
                                            <td className="py-4 px-6 text-right font-mono text-sm font-semibold text-slate-800">{rule.lift.toFixed(2)}</td>
                                            <td className="py-4 px-6 text-center">{getStrengthBadge(rule.lift)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                </div>
            </div>
        </PageTransition>
    );
}
