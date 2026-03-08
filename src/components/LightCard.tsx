import { Power, Sun } from 'lucide-react';
import type { Light } from '../types/hue';

interface Props {
    id: string;
    light: Light;
    onToggle: (id: string, currentState: boolean) => void;
    onBrightnessChange: (id: string, bri: number) => void;
}

export function LightCard({ id, light, onToggle, onBrightnessChange }: Props) {
    const isPlug = light.type.toLowerCase().includes('plug');
    const brightness = light.state.bri || 0;
    const isOn = light.state.on;

    const getSliderStyle = (value: number, max: number, colorStart: string, colorEnd: string) => {
        const percentage = (value / max) * 100;
        return {
            background: `linear-gradient(to right, ${colorStart} 0%, ${colorStart} ${percentage}%, ${colorEnd} ${percentage}%, ${colorEnd} 100%)`
        };
    };

    return (
        <div 
            className={`
                group relative p-5 rounded-2xl border transition-all duration-300 backdrop-blur-md
                ${isOn 
                    ? 'bg-white/60 border-amber-200/50 shadow-lg shadow-amber-500/5' 
                    : 'bg-white/30 border-white/40 grayscale-[0.5] opacity-80 hover:grayscale-0 hover:opacity-100'}
            `}
        >
            <div className="flex items-center gap-4 mb-4">
                <button 
                    onClick={() => onToggle(id, isOn)}
                    className={`
                        w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-md p-0
                        ${isOn 
                            ? 'bg-amber-400 text-white hover:bg-amber-500 hover:scale-105 active:scale-95 shadow-amber-200' 
                            : 'bg-slate-200 text-slate-400 hover:bg-slate-300'}
                    `}
                >
                    <Power className="w-6 h-6" />
                </button>
                <div>
                    <h3 className="font-semibold text-slate-800 line-clamp-1">{light.name}</h3>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-medium">{light.productname}</p>
                </div>
            </div>

            {!isPlug && (
                <div className="flex items-center gap-3 mt-2">
                    <Sun className={`w-4 h-4 transition-colors ${isOn ? 'text-amber-500' : 'text-slate-300'}`} />
                    <input 
                        type="range" 
                        min="1" 
                        max="254" 
                        value={brightness}
                        onChange={(e) => onBrightnessChange(id, parseInt(e.target.value))}
                        disabled={!isOn}
                        style={getSliderStyle(brightness, 254, isOn ? '#fbbf24' : '#94a3b8', '#e2e8f0')}
                        className={`
                            w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-amber-400 transition-opacity
                            ${!isOn ? 'opacity-30 cursor-not-allowed' : 'opacity-100'}
                        `}
                    />
                    <span className="text-[10px] font-mono font-bold text-slate-400 w-8 text-right">
                        {Math.round((brightness / 254) * 100)}%
                    </span>
                </div>
            )}
        </div>
    );
}
