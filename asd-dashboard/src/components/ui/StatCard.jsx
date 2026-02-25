import React from 'react';
import clsx from 'clsx';
import { Card } from './index';

export const StatCard = ({ title, value, icon: Icon, trend, trendValue, colorVariant = 'indigo' }) => {
    const isPositive = trend === 'up';
    const isNegative = trend === 'down';
    const isNeutral = trend === 'neutral';

    const colorStyles = {
        indigo: "bg-indigo-50 text-indigo-600",
        emerald: "bg-emerald-50 text-emerald-600",
        rose: "bg-rose-50 text-rose-600",
        amber: "bg-amber-50 text-amber-600",
        blue: "bg-blue-50 text-blue-600",
        violet: "bg-violet-50 text-violet-600"
    };

    return (
        <Card className="p-6 relative overflow-hidden group">

            {/* Decorative background glow */}
            <div className={clsx(
                "absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-20 transition-opacity duration-500 group-hover:opacity-40",
                colorStyles[colorVariant].split(' ')[0] // e.g., bg-indigo-50
            )} />

            <div className="flex justify-between items-start relative z-10">
                <div className="space-y-2">
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
                    <div className="flex items-baseline gap-2">
                        <h4 className="text-3xl font-extrabold text-slate-800 tracking-tight">{value}</h4>
                    </div>
                </div>

                <div className={clsx(
                    "w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110",
                    colorStyles[colorVariant]
                )}>
                    {Icon && <Icon className="w-6 h-6" />}
                </div>
            </div>

            {trendValue && (
                <div className="mt-4 flex items-center gap-2 relative z-10">
                    <span className={clsx(
                        "inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold",
                        isPositive && "bg-emerald-50 text-emerald-700",
                        isNegative && "bg-rose-50 text-rose-700",
                        isNeutral && "bg-slate-100 text-slate-600"
                    )}>
                        {isPositive && "↑"}
                        {isNegative && "↓"}
                        {isNeutral && "→"}
                        <span className="ml-1">{trendValue}</span>
                    </span>
                    <span className="text-xs text-slate-400 font-medium">vs last month</span>
                </div>
            )}
        </Card>
    );
};
