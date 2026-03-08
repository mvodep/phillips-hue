import React, { useState, useMemo } from 'react';
import { useHue } from './hooks/useHue';

// Components
import { Navbar } from './components/Navbar';
import { DiscoveryView } from './components/DiscoveryView';
import { ManualIpView } from './components/ManualIpView';
import { LinkingView } from './components/LinkingView';
import { RoomFilter } from './components/RoomFilter';
import { RoomControls } from './components/RoomControls';
import { LightCard } from './components/LightCard';

function App() {
    const {
        step, bridgeIp, error, lights, groups, scenes,
        loading, linkProgress, activeSceneId,
        handleManualIp, toggleLight, setBrightness,
        toggleGroup, setGroupBrightness, activateScene, stopScene, resetConnection, refresh
    } = useHue();

    const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

    // Derived state
    const lightsWithRoomIds = useMemo(() => {
        const mapping: Record<string, string> = {};
        Object.entries(groups).forEach(([groupId, group]) => {
            if (group.type === 'Room' || group.type === 'Zone') {
                group.lights.forEach(lightId => {
                    mapping[lightId] = groupId;
                });
            }
        });
        return mapping;
    }, [groups]);

    const availableRooms = useMemo(() => {
        return Object.entries(groups)
            .filter(([_, g]) => g.type === 'Room' || g.type === 'Zone')
            .map(([id, g]) => ({ id, name: g.name }))
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [groups]);

    const filteredLights = useMemo(() => {
        if (!selectedRoomId) return Object.entries(lights);
        return Object.entries(lights).filter(([id]) => lightsWithRoomIds[id] === selectedRoomId);
    }, [lights, selectedRoomId, lightsWithRoomIds]);

    const selectedGroup = selectedRoomId ? groups[selectedRoomId] : null;

    const roomScenes = useMemo(() => {
        if (!selectedRoomId) return [];
        return Object.entries(scenes)
            .filter(([_, s]) => s.group === selectedRoomId && s.type === 'GroupScene')
            .map(([id, s]) => ({ id, ...s }));
    }, [scenes, selectedRoomId]);

    const roomAnyOn = useMemo(() => {
        if (!selectedGroup) return false;
        return selectedGroup.lights.some(id => lights[id]?.state.on);
    }, [selectedGroup, lights]);

    const handleExit = () => {
        try {
            // @ts-ignore
            const { ipcRenderer } = window.require('electron');
            ipcRenderer.send('app-quit');
        } catch (e) {
            console.error('Electron IPC not available', e);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-amber-50 text-slate-900 font-sans">
            {/* Draggable Top Strip */}
            <div 
                className="fixed top-0 left-0 right-0 h-4 z-50 pointer-events-none"
                style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
            />

            <div className="max-w-6xl mx-auto p-8 pt-12">
                <Navbar 
                    onExit={handleExit}
                    onRefresh={refresh}
                    onReset={resetConnection}
                    showReset={step === 'dashboard'}
                    refreshing={loading && step === 'dashboard'}
                />

                {loading && step === 'discovery' && <DiscoveryView />}

                {step === 'manual-ip' && (
                    <ManualIpView 
                        initialIp={bridgeIp} 
                        onConnect={handleManualIp} 
                    />
                )}

                {step === 'link' && (
                    <LinkingView 
                        bridgeIp={bridgeIp} 
                        progress={linkProgress} 
                        error={error} 
                        onRetry={() => resetConnection()}
                    />
                )}

                {step === 'dashboard' && (
                    <div>
                        <RoomFilter 
                            rooms={availableRooms}
                            selectedId={selectedRoomId}
                            onSelect={setSelectedRoomId}
                        />

                        {selectedRoomId && selectedGroup && (
                            <RoomControls 
                                group={selectedGroup}
                                groupId={selectedRoomId}
                                scenes={roomScenes}
                                activeSceneId={activeSceneId}
                                isOn={roomAnyOn}
                                onToggle={toggleGroup}
                                onBrightnessChange={setGroupBrightness}
                                onActivateScene={activateScene}
                                onStopScene={stopScene}
                                isPlugGroup={selectedGroup.lights.every(id => lights[id]?.type === 'On/Off plug-in unit')}
                            />
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredLights.map(([id, light]) => (
                                <LightCard 
                                    key={id}
                                    id={id}
                                    light={light}
                                    onToggle={toggleLight}
                                    onBrightnessChange={setBrightness}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;
