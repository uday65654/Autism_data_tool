import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Bell, Search, User } from 'lucide-react';

const routeNames = {
    '/overview': 'Analytical Overview',
    '/transformation': 'Data Transformation Pipelines',
    '/feature-selection': 'Feature Selection & Importance',
    '/classification': 'Classification Performance',
    '/regression': 'Regression Analysis',
    '/pca': 'Dimensionality Reduction (PCA)',
    '/clustering': 'K-Means Clustering',
    '/association-rules': 'Association Rule Mining',
    '/outlier-detection': 'Outlier Detection',
    '/prediction': 'Inference & Prediction Sandbox',
    '/insights': 'Executive Auto-Insights'
};

const Header = ({ sidebarOpen, setSidebarOpen }) => {
    const location = useLocation();
    const title = routeNames[location.pathname] || 'Dashboard';

    return (
        <header className="h-16 bg-white/70 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-10 transition-colors duration-300">
            <div className="flex items-center gap-4">
                {/* Mobile menu toggle */}
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="md:hidden p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                >
                    <Menu className="w-5 h-5" />
                </button>

                <h1 className="text-xl font-bold tracking-tight text-slate-800">
                    {title}
                </h1>
            </div>

            <div className="flex items-center gap-3">
                {/* Global Search Mock */}
                <div className="hidden sm:flex relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search metrics..."
                        className="pl-9 pr-4 py-2 bg-slate-100 border-transparent rounded-full text-sm focus:bg-white focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition-all outline-none w-64"
                    />
                </div>

                {/* Notifications Mock */}
                <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
                </button>

                {/* Profile Mock */}
                <div className="h-9 w-9 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full flex items-center justify-center shadow-md cursor-pointer border-2 border-white ml-2">
                    <User className="w-5 h-5 text-white" />
                </div>
            </div>
        </header>
    );
};

export default Header;
