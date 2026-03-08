import { Lightbulb, RefreshCw, X } from 'lucide-react';

interface Props {
    onExit: () => void;
    onRefresh: () => void;
    onReset: () => void;
    showReset: boolean;
    refreshing: boolean;
}

export function Navbar({ onExit, onRefresh, onReset, showReset, refreshing }: Props) {
    return (
        <header className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-4 relative">
                <div 
                    className="p-3 bg-white/50 backdrop-blur-md shadow-sm border border-white/40 rounded-2xl select-none"
                >
                     <Lightbulb className="w-8 h-8 text-amber-500" />
                </div>
                
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent select-none cursor-default">
                  Philips Hue Control
                </h1>
            </div>

            <div className="flex items-center gap-4">
                {showReset && (
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={onRefresh}
                            disabled={refreshing}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
                                ${refreshing 
                                    ? 'text-indigo-400 bg-indigo-50/50' 
                                    : 'text-slate-500 hover:text-indigo-600 hover:bg-white/40'}
                            `}
                        >
                            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                            {refreshing ? 'Refreshing...' : 'Refresh'}
                        </button>
                        <button 
                            onClick={onReset} 
                            className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors px-4 py-2 hover:bg-white/40 rounded-lg"
                        >
                            Reset Connection
                        </button>
                    </div>
                )}

                <button
                    onClick={onExit}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    title="Close Application"
                >
                    <X className="w-6 h-6" />
                </button>
            </div>
        </header>
    );
}
