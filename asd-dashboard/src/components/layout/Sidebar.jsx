import React from 'react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import {
    BarChart3,
    Settings2,
    Activity,
    Microscope,
    TrendingUp,
    Network,
    PieChart,
    Target,
    BrainCircuit,
    AlertTriangle,
    Lightbulb,
    ChevronLeft,
    ChevronRight,
    LayoutGrid
} from 'lucide-react';

const navGroups = [
    {
        title: 'Analytics',
        items: [
            { name: 'Overview', path: '/overview', icon: BarChart3 },
            { name: 'Data Explorer', path: '/explorer', icon: LayoutGrid },
            { name: 'Data Transformation', path: '/transformation', icon: Settings2 },
        ]
    },
    {
        title: 'Machine Learning',
        items: [
            { name: 'Feature Selection', path: '/feature-selection', icon: Activity },
            { name: 'Classification Models', path: '/classification', icon: Microscope },
            { name: 'Regression Analysis', path: '/regression', icon: TrendingUp },
        ]
    },
    {
        title: 'Advanced Analytics',
        items: [
            { name: 'PCA Analysis', path: '/pca', icon: Target },
            { name: 'Clustering', path: '/clustering', icon: PieChart },
            { name: 'Association Rules', path: '/association-rules', icon: Network },
            { name: 'Outlier Detection', path: '/outlier-detection', icon: AlertTriangle },
        ]
    },
    {
        title: 'Inference',
        items: [
            { name: 'Prediction Sandbox', path: '/prediction', icon: BrainCircuit },
            { name: 'Executive Insights', path: '/insights', icon: Lightbulb },
        ]
    }
];

const Sidebar = ({ isOpen, setIsOpen }) => {
    return (
        <aside
            className={clsx(
                "bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-300 relative z-20 shadow-sm",
                isOpen ? "w-64" : "w-20"
            )}
        >
            <div className="flex flex-col h-full">

                {/* Logo / Header area */}
                <div className="h-16 flex items-center justify-center border-b border-slate-100 flex-shrink-0 px-4">
                    <div className={clsx("flex items-center gap-3 transition-opacity duration-300", !isOpen && "opacity-0 invisible hidden")}>
                        <div className="bg-indigo-600 p-1.5 rounded-lg">
                            <Activity className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-slate-800 tracking-tight whitespace-nowrap">ASD Intelligence</span>
                    </div>
                    {!isOpen && (
                        <div className="bg-indigo-600 p-1.5 rounded-lg mx-auto">
                            <Activity className="w-5 h-5 text-white" />
                        </div>
                    )}
                </div>

                {/* Navigation area */}
                <div className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-6 custom-scrollbar">
                    {navGroups.map((group, idx) => (
                        <div key={idx} className="flex flex-col gap-1">
                            {isOpen && (
                                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3">
                                    {group.title}
                                </span>
                            )}
                            {group.items.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className={({ isActive }) => clsx(
                                        "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                                        isActive
                                            ? "bg-indigo-50 text-indigo-700 font-semibold shadow-sm"
                                            : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
                                        !isOpen && "justify-center"
                                    )}
                                    title={!isOpen ? item.name : undefined}
                                >
                                    <item.icon className={clsx(
                                        "w-5 h-5 flex-shrink-0 transition-colors",
                                        "group-hover:text-indigo-600"
                                    )} />
                                    {isOpen && <span className="text-sm whitespace-nowrap">{item.name}</span>}
                                </NavLink>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer / Toggle */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-center">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
                >
                    {isOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
