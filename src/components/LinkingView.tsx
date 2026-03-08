import { Power } from 'lucide-react';

interface Props {
    bridgeIp: string;
    progress: number;
    error?: string;
    onRetry: () => void;
}

export function LinkingView({ bridgeIp, progress, error, onRetry }: Props) {
    return (
        <div className="max-w-md mx-auto bg-white/40 backdrop-blur-xl p-8 rounded-2xl border border-white/30 shadow-xl shadow-indigo-500/10 text-center">
            <div className="relative w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                 <div className="absolute inset-0 bg-indigo-100 rounded-full animate-ping"></div>
                 <div className="relative bg-indigo-50 p-4 rounded-full border border-indigo-100">
                    <Power className="w-8 h-8 text-indigo-600" />
                 </div>
            </div>
            
            <h2 className="text-2xl font-bold mb-3 text-slate-800">Press the Link Button</h2>
            <p className="text-slate-500 mb-8">
                Please press the large circular link button on your Hue Bridge at <span className="text-indigo-600 font-mono bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">{bridgeIp}</span> to verify connection.
            </p>

            <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-indigo-500 transition-all duration-300" 
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
            <p className="text-xs text-slate-400 mt-2">Waiting for confirmation...</p>
            
            {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-sm">
                    {error}
                    <button onClick={onRetry} className="block mt-2 text-red-700 font-medium underline mx-auto">Try another IP</button>
                </div>
            )}
        </div>
    );
}
