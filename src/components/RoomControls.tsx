import { Power, Sun, Play, Square } from 'lucide-react';
import type { Group, Scene } from '../types/hue';

interface Props {
    group: Group;
    groupId: string;
    scenes: (Scene & { id: string })[];
    activeSceneId: string | null;
    onToggle: (id: string, currentState: boolean) => void;
    onBrightnessChange: (id: string, bri: number) => void;
    onActivateScene: (id: string) => void;
    onStopScene: (id: string) => void;
    isPlugGroup: boolean;
    isOn: boolean;
}

export function RoomControls({ 
    group, 
    groupId, 
    scenes, 
    activeSceneId, 
    onToggle, 
    onBrightnessChange, 
    onActivateScene, 
    onStopScene,
    isPlugGroup,
    isOn
}: Props) {
    const brightness = group.action?.bri || 0;

    const getSliderStyle = (value: number, max: number, colorStart: string, colorEnd: string) => {
        const percentage = (value / max) * 100;
        return {
            background: `linear-gradient(to right, ${colorStart} 0%, ${colorStart} ${percentage}%, ${colorEnd} ${percentage}%, ${colorEnd} 100%)`
        };
    };

    return (
        <div className="mb-8 bg-white/30 backdrop-blur-xl border border-white/40 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <button 
                        onClick={() => onToggle(groupId, isOn)}
                        className={`
                            w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-md p-0
                            ${isOn 
                                ? 'bg-amber-400 text-white hover:bg-amber-500 hover:scale-105 active:scale-95 shadow-amber-200' 
                                : 'bg-slate-200 text-slate-400 hover:bg-slate-300'}
                        `}
                    >
                        <Power className="w-6 h-6" />
                    </button>
                    <h2 className="text-xl font-bold text-slate-800">{group.name}</h2>
                </div>
                
                <div className="w-full md:w-1/3 flex items-center gap-3">
                    {!isPlugGroup && (
                        <>
                            <Sun className="w-4 h-4 text-slate-400" />
                            <input 
                                type="range" 
                                min="1" 
                                max="254" 
                                value={brightness || 128}
                                onChange={(e) => onBrightnessChange(groupId, parseInt(e.target.value))}
                                style={getSliderStyle(brightness || 128, 254, '#fbbf24', '#e2e8f0')}
                                className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-amber-400"
                            />
                            <span className="text-xs font-mono text-slate-400 w-8 text-right">
                                {Math.round(((brightness || 0) / 254) * 100)}%
                            </span>
                        </>
                    )}
                </div>
            </div>

            {scenes.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-4">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Scenes</h3>
                    <div className="flex flex-wrap gap-2">
                        {scenes.map(scene => {
                            const isActive = activeSceneId === scene.id;
                            return (
                                <div key={scene.id} className="relative flex items-center gap-1">
                                    <button
                                        onClick={() => isActive ? onStopScene(scene.id) : onActivateScene(scene.id)}
                                        className={`
                                            px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2
                                            ${isActive 
                                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 ring-2 ring-indigo-100' 
                                                : 'bg-white hover:bg-indigo-50 text-indigo-600 border border-indigo-100'}
                                        `}
                                    >
                                        {isActive ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                                        {scene.name}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
