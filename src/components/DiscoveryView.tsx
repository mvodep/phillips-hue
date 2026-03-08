import { RefreshCw } from 'lucide-react';

export function DiscoveryView() {
    return (
        <div className="text-center py-20">
            <RefreshCw className="w-12 h-12 text-indigo-500 animate-spin mx-auto mb-4" />
            <p className="text-slate-600">Searching for Bridge...</p>
        </div>
    );
}
