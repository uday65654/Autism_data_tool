import React from 'react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

export const Card = ({ children, className, hover = true, ...props }) => {
    return (
        <div
            className={clsx(
                "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300",
                hover && "hover:shadow-md hover:border-indigo-100",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
};

export const CardHeader = ({ title, subtitle, action, className }) => (
    <div className={clsx("px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50", className)}>
        <div>
            <h3 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h3>
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
    </div>
);

export const CardContent = ({ children, className }) => (
    <div className={clsx("p-6", className)}>
        {children}
    </div>
);

const badgeVariants = {
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    danger: "bg-rose-50 text-rose-700 border-rose-200",
    info: "bg-blue-50 text-blue-700 border-blue-200",
    primary: "bg-indigo-50 text-indigo-700 border-indigo-200",
    neutral: "bg-slate-100 text-slate-700 border-slate-200"
};

export const Badge = ({ children, variant = 'neutral', className }) => {
    return (
        <span className={clsx(
            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border",
            badgeVariants[variant],
            className
        )}>
            {children}
        </span>
    );
};

export const PageTransition = ({ children, className }) => (
    <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={clsx("h-full", className)}
    >
        {children}
    </motion.div>
);
