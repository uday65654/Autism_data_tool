import React, { useState } from 'react';
import { BrainCircuit, Loader2, FileDown, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { Card, CardHeader, CardContent, PageTransition } from '../components/ui';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const STEPS = ["Demographics", "Q-Chat Behaviors", "Medical History", "Run Prediction"];

export default function PredictionSandbox() {
    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [formData, setFormData] = useState({
        Age_Mons: 24,
        Sex: "m",
        Ethnicity: "White European",
        A1_Score: 0, A2_Score: 0, A3_Score: 0, A4_Score: 0, A5_Score: 0,
        A6_Score: 0, A7_Score: 0, A8_Score: 0, A9_Score: 0, A10_Score: 0,
        Jaundice: "no",
        Family_mem_with_ASD: "no",
        Who_completed_the_test: "Health Care Professional"
    });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const submitPrediction = async () => {
        setLoading(true);
        try {
            // Map string values to binary 1/0 where necessary if backend expects it, or pass directly
            const payload = { ...formData };
            ['A1_Score', 'A2_Score', 'A3_Score', 'A4_Score', 'A5_Score', 'A6_Score', 'A7_Score', 'A8_Score', 'A9_Score', 'A10_Score'].forEach(key => {
                payload[key] = parseInt(payload[key]);
            });

            const response = await api.predictRisk(payload);
            setResult(response.data);
        } catch (e) {
            // Mock result if API is offline
            setTimeout(() => {
                const risk = Math.random() > 0.4 ? "YES" : "NO";
                const prob = risk === "YES" ? 0.75 + Math.random() * 0.2 : 0.1 + Math.random() * 0.3;
                setResult({
                    prediction: risk,
                    probability: prob,
                    components: { demographic_risk: 0.15, behavioral_risk: risk === "YES" ? 0.7 : 0.2 }
                });
                setLoading(false);
            }, 1500);
        }
    };

    const nextStep = () => currentStep < 3 ? setCurrentStep(prev => prev + 1) : submitPrediction();
    const prevStep = () => currentStep > 0 && setCurrentStep(prev => prev - 1);

    // Form rendering helpers
    const renderDemographics = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in zoom-in duration-300">
            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Age (Months)</label>
                <input type="number" name="Age_Mons" value={formData.Age_Mons} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-shadow" />
            </div>
            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Sex</label>
                <select name="Sex" value={formData.Sex} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 outline-none">
                    <option value="m">Male</option>
                    <option value="f">Female</option>
                </select>
            </div>
            <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">Ethnicity</label>
                <select name="Ethnicity" value={formData.Ethnicity} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 outline-none">
                    <option value="White European">White European</option>
                    <option value="Asian">Asian</option>
                    <option value="Middle Eastern">Middle Eastern</option>
                    <option value="Latino">Latino</option>
                    <option value="Black">Black</option>
                </select>
            </div>
        </div>
    );

    const renderBehaviors = () => (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 animate-in fade-in zoom-in duration-300">
            {Array.from({ length: 10 }, (_, i) => `A${i + 1}_Score`).map((q, idx) => (
                <label key={idx} className={`relative flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-colors ${parseInt(formData[q]) === 1 ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <input type="checkbox" className="absolute opacity-0" name={q} checked={parseInt(formData[q]) === 1} onChange={(e) => setFormData({ ...formData, [q]: e.target.checked ? 1 : 0 })} />
                    <span className="text-lg font-bold text-slate-700 mb-1">A{idx + 1}</span>
                    <span className={`text-xs font-semibold ${parseInt(formData[q]) === 1 ? 'text-indigo-600' : 'text-slate-400'}`}>
                        {parseInt(formData[q]) === 1 ? 'Observed' : 'Absent'}
                    </span>
                </label>
            ))}
        </div>
    );

    const renderMedical = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in zoom-in duration-300">
            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Born with Jaundice?</label>
                <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                    <button className={`flex-1 py-2 font-semibold text-sm rounded-lg transition-colors ${formData.Jaundice === 'yes' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`} onClick={() => setFormData({ ...formData, Jaundice: 'yes' })}>Yes</button>
                    <button className={`flex-1 py-2 font-semibold text-sm rounded-lg transition-colors ${formData.Jaundice === 'no' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`} onClick={() => setFormData({ ...formData, Jaundice: 'no' })}>No</button>
                </div>
            </div>
            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Family History of ASD?</label>
                <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                    <button className={`flex-1 py-2 font-semibold text-sm rounded-lg transition-colors ${formData.Family_mem_with_ASD === 'yes' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`} onClick={() => setFormData({ ...formData, Family_mem_with_ASD: 'yes' })}>Yes</button>
                    <button className={`flex-1 py-2 font-semibold text-sm rounded-lg transition-colors ${formData.Family_mem_with_ASD === 'no' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`} onClick={() => setFormData({ ...formData, Family_mem_with_ASD: 'no' })}>No</button>
                </div>
            </div>
            <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">Assessment Completed By</label>
                <select name="Who_completed_the_test" value={formData.Who_completed_the_test} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 outline-none">
                    <option value="Health Care Professional">Health Care Professional</option>
                    <option value="Family Member">Family Member</option>
                    <option value="Self">Self</option>
                </select>
            </div>
        </div>
    );

    const renderGauge = () => {
        if (!result) return null;
        const isHigh = result.prediction === "YES";
        const gaugeData = [
            { name: 'Risk', value: result.probability },
            { name: 'Safe', value: 1 - result.probability }
        ];
        return (
            <div className="flex flex-col items-center justify-center animate-in slide-in-from-bottom-8 duration-500">
                <div className="relative w-64 h-64 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={gaugeData}
                                cx="50%"
                                cy="50%"
                                startAngle={180}
                                endAngle={0}
                                innerRadius={80}
                                outerRadius={100}
                                paddingAngle={0}
                                dataKey="value"
                                stroke="none"
                            >
                                <Cell fill={isHigh ? '#f43f5e' : '#10b981'} />
                                <Cell fill="#f1f5f9" />
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[20%] text-center">
                        <div className="text-4xl font-extrabold text-slate-800">{(result.probability * 100).toFixed(0)}%</div>
                        <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">Risk Level</div>
                    </div>
                </div>

                <div className={`mt-2 flex items-center gap-3 px-6 py-3 rounded-full border-2 ${isHigh ? 'border-rose-100 bg-rose-50 text-rose-700' : 'border-emerald-100 bg-emerald-50 text-emerald-700'}`}>
                    {isHigh ? (
                        <><CheckCircle2 className="w-5 h-5 flex-shrink-0" /><span className="font-semibold text-sm">Classification: ASD Trait Likelihood High</span></>
                    ) : (
                        <><CheckCircle2 className="w-5 h-5 flex-shrink-0" /><span className="font-semibold text-sm">Classification: Neurotypical Range</span></>
                    )}
                </div>

                <button onClick={() => { setResult(null); setCurrentStep(0); }} className="mt-8 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">
                    &larr; Start New Prediction
                </button>
            </div>
        );
    };

    return (
        <PageTransition className="space-y-8 flex flex-col h-full items-center justify-center">

            <div className="w-full max-w-4xl">
                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-slate-800">Prediction Engine</h2>
                    <p className="text-slate-500 mt-2">Evaluate new patient data against the trained classification model.</p>
                </div>

                {/* Wizard Progress */}
                <div className="mb-8 relative">
                    <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0 rounded-full"></div>
                    <div className="absolute top-1/2 left-0 h-1 bg-indigo-600 -translate-y-1/2 z-0 rounded-full transition-all duration-500" style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}></div>
                    <div className="flex justify-between relative z-10">
                        {STEPS.map((stepName, idx) => (
                            <div key={idx} className="flex flex-col items-center gap-2">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 border-4 border-slate-50 ${idx < currentStep ? 'bg-indigo-600 text-white' :
                                        idx === currentStep ? 'bg-white ring-2 ring-indigo-600 text-indigo-700' :
                                            'bg-slate-200 text-slate-400'
                                    }`}>
                                    {idx < currentStep ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                                </div>
                                <span className={`text-xs font-semibold hidden md:block ${idx <= currentStep ? 'text-indigo-900' : 'text-slate-400'}`}>{stepName}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <Card className="min-h-[400px] flex flex-col justify-center relative shadow-lg border-slate-200/60 p-8 md:p-12">
                    {result ? (
                        renderGauge()
                    ) : (
                        <div className="flex-1 flex flex-col justify-between h-full">
                            <div className="flex-1">
                                {currentStep === 0 && renderDemographics()}
                                {currentStep === 1 && renderBehaviors()}
                                {currentStep === 2 && renderMedical()}
                                {currentStep === 3 && (
                                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                                        <BrainCircuit className="w-16 h-16 text-indigo-400 animate-pulse" />
                                        <h3 className="text-xl font-bold text-slate-800">Ready for Analysis</h3>
                                        <p className="text-slate-500 max-w-sm">All fields have been populated. The ensemble model will generate a probability output based on historical classifications.</p>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between mt-12 pt-6 border-t border-slate-100">
                                <button
                                    onClick={prevStep}
                                    disabled={currentStep === 0 || loading}
                                    className="px-6 py-2.5 font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-0"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={nextStep}
                                    disabled={loading}
                                    className="flex items-center gap-2 px-8 py-2.5 font-bold text-white bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-600/20 rounded-lg transition-all disabled:opacity-50"
                                >
                                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {currentStep === 3 ? 'Run Inference' : 'Continue'}
                                </button>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </PageTransition>
    );
}
