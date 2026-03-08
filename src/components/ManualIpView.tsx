import React, { useState } from 'react';
import { AlertCircle, Wifi } from 'lucide-react';

interface Props {
    initialIp: string;
    onConnect: (ip: string) => void;
}

export function ManualIpView({ initialIp, onConnect }: Props) {
    const [ip, setIp] = useState(initialIp);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (ip) onConnect(ip);
    };

    return (
        <div className="max-w-md mx-auto bg-white/40 backdrop-blur-xl p-8 rounded-2xl border border-white/30 shadow-xl shadow-indigo-500/10">
            <div className="text-center mb-6">
                <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2 text-slate-800">Bridge Not Found</h2>
                <p className="text-slate-500 text-sm">We couldn't automatically find your Hue Bridge. Please enter its IP address manually.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Bridge IP Address</label>
                    <input 
                        type="text" 
                        value={ip}
                        onChange={(e) => setIp(e.target.value)}
                        placeholder="e.g. 192.168.1.50"
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        required
                    />
                </div>
                <button 
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
                >
                    Connect <Wifi className="w-4 h-4" />
                </button>
            </form>
        </div>
    );
}
