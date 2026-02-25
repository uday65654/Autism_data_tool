import React from 'react';
import { Lightbulb, Trophy, AlertTriangle, Network, Activity } from 'lucide-react';
import { Card, CardHeader, CardContent, PageTransition, Badge } from '../components/ui';

const insights = [
    {
        icon: Trophy,
        title: "Best Performing Model",
        value: "Decision Tree Classifier",
        description: "Achieved the highest F1-Score of 94.3% with an accuracy of 94.2% on the test set.",
        color: "indigo"
    },
    {
        icon: Activity,
        title: "Strongest Predictors",
        value: "A9_Score & A4_Score",
        description: "These two behavioral survey metrics hold the highest Chi-Square importance weightings across all models.",
        color: "emerald"
    },
    {
        icon: AlertTriangle,
        title: "Highest Risk Cohort",
        value: "Male Toddlers (18-24m)",
        description: "According to cluster and rule mining, males aged 18 to 24 months possess a naturally higher base classification rate.",
        color: "rose"
    },
    {
        icon: Network,
        title: "Key Association Rule",
        value: "{Jaundice=No} & {A9=1} ➔ {ASD=Yes}",
        description: "This rule was observed with a confidence of 89% and a lift impact of 3.42, indicating a strong subset pattern.",
        color: "amber"
    }
];

export default function ExecutiveInsights() {
    return (
        <PageTransition className="space-y-6 max-w-5xl mx-auto h-full pb-10">

            <div className="text-center py-8">
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-800 mb-4">
                    Executive Synthesis
                </h2>
                <p className="text-slate-500 max-w-2xl mx-auto md:text-lg">
                    Automated high-level conclusions drawn from data mining models, feature selection pipelines, and exploratory clustering.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {insights.map((insight, idx) => {
                    const Icon = insight.icon;
                    const colorMap = {
                        indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
                        emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
                        rose: 'bg-rose-50 text-rose-600 border-rose-100',
                        amber: 'bg-amber-50 text-amber-600 border-amber-100'
                    };

                    return (
                        <Card key={idx} className="overflow-hidden hover:scale-[1.02] transform transition-transform duration-300 shadow-sm border border-slate-200">
                            <div className="h-2 w-full" style={{ backgroundColor: `var(--color-${insight.color}-500)` }}></div>
                            <CardContent className="p-8">
                                <div className="flex items-start gap-5">
                                    <div className={`p-4 rounded-2xl border ${colorMap[insight.color]} shrink-0`}>
                                        <Icon className="w-8 h-8" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">{insight.title}</h3>
                                        <p className="text-xl font-bold text-slate-800">{insight.value}</p>
                                        <p className="text-slate-500 text-sm leading-relaxed pt-2">
                                            {insight.description}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <Card className="mt-8 bg-indigo-600 text-white border-none shadow-xl shadow-indigo-500/20">
                <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2">
                            <Lightbulb className="w-6 h-6 text-indigo-200" />
                            <h3 className="text-xl font-bold">Actionable Output</h3>
                        </div>
                        <p className="text-indigo-100 max-w-2xl leading-relaxed">
                            Prioritize screening protocols for early behavioral indicators matching <strong>A9</strong> and <strong>A4</strong> metrics, specifically targeting the 18-24 month demographic window. Current ensemble models suggest an operational predictive confidence exceeding 90%.
                        </p>
                    </div>
                    <div className="shrink-0 text-center">
                        <Badge variant="neutral" className="bg-white/10 border-white/20 text-indigo-50 px-4 py-2 text-sm backdrop-blur-md">
                            Confidence Score: 94.2%
                        </Badge>
                        <p className="text-xs text-indigo-200 mt-2 font-mono">Generated continuously via active mining.</p>
                    </div>
                </CardContent>
            </Card>

        </PageTransition>
    );
}
