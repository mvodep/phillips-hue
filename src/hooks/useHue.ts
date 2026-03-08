import { useState, useEffect, useCallback, useRef } from 'react';
import type { Bridge, Light, Group, Scene, Step } from '../types/hue';
import { hueService } from '../services/hueService';

export function useHue() {
    const [step, setStep] = useState<Step>('discovery');
    const [bridgeIp, setBridgeIp] = useState<string>('');
    const [username, setUsername] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [lights, setLights] = useState<Record<string, Light>>({});
    const [groups, setGroups] = useState<Record<string, Group>>({});
    const [scenes, setScenes] = useState<Record<string, Scene>>({});
    const [loading, setLoading] = useState(false);
    const [linkProgress, setLinkProgress] = useState(0);
    const [activeSceneId, setActiveSceneId] = useState<string | null>(null);

    const debounceRefs = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

    // IPC Helpers
    const getIpc = () => {
        try {
            // @ts-ignore
            return window.require('electron').ipcRenderer;
        } catch (e) {
            return null;
        }
    };

    const trustIp = useCallback((ip: string) => {
        getIpc()?.send('trust-ip', ip);
    }, []);

    const clearTrust = useCallback(() => {
        getIpc()?.send('clear-trust');
    }, []);

    // Actions
    const discoverBridge = useCallback(async () => {
        setLoading(true);
        setError('');
        const ipc = getIpc();
        if (!ipc) {
            setError('Native discovery failed. Please use Manual IP.');
            setLoading(false);
            return;
        }

        let timeoutId: any = null;

        const handleBridgeFound = (_event: any, bridge: Bridge) => {
            console.log('Discovery found bridge:', bridge);
            if (bridge?.internalipaddress) {
                if (timeoutId) clearTimeout(timeoutId);
                setBridgeIp(bridge.internalipaddress);
                trustIp(bridge.internalipaddress);
                setStep('link');
                setLoading(false);
                ipc.removeListener('bridge-found', handleBridgeFound);
            }
        };

        ipc.on('bridge-found', handleBridgeFound);
        ipc.send('start-discovery');

        timeoutId = setTimeout(() => {
            setStep(prev => {
                if (prev === 'discovery') {
                    setLoading(false);
                    ipc.removeListener('bridge-found', handleBridgeFound);
                    return 'manual-ip';
                }
                return prev;
            });
        }, 5000);
    }, [trustIp]);

    const fetchData = useCallback(async (ip: string, user: string) => {
        setLoading(true);
        try {
            const data = await hueService.fetchV1Data(ip, user);
            setLights(data.lights);
            setGroups(data.groups);
            setScenes(data.scenes);
            
            // Hydrate V2 IDs
            try {
                const v2 = await hueService.fetchV2Resources(ip, user);
                const groupsV2 = [...v2.rooms, ...v2.zones];
                
                const v1ToV2GroupMap: Record<string, string> = {};
                Object.entries(data.groups).forEach(([id, group]: [string, any]) => {
                    const match = groupsV2.find((g: any) => g.metadata.name === group.name);
                    if (match) v1ToV2GroupMap[id] = match.id;
                });

                const updatedScenes = { ...data.scenes };
                Object.entries(updatedScenes).forEach(([id, scene]: [string, any]) => {
                    const v2GroupId = v1ToV2GroupMap[scene.group];
                    if (v2GroupId) {
                        const match = v2.scenes.find((s: any) => 
                            s.metadata.name === scene.name && s.group.rid === v2GroupId
                        );
                        if (match) updatedScenes[id].v2_id = match.id;
                    }
                });
                setScenes(updatedScenes);
            } catch (e) {
                console.warn('V2 Hydration failed', e);
            }
        } catch (err) {
            setError('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    }, []);

    const toggleLight = async (id: string, currentState: boolean) => {
        const nextState = !currentState;
        setLights(prev => ({
            ...prev,
            [id]: { ...prev[id], state: { ...prev[id].state, on: nextState } }
        }));

        const success = await hueService.toggleLight(bridgeIp, username, id, nextState);
        if (!success) fetchData(bridgeIp, username);
    };

    const setBrightness = async (id: string, bri: number) => {
        setLights(prev => ({
            ...prev,
            [id]: { ...prev[id], state: { ...prev[id].state, bri, on: true } }
        }));

        if (debounceRefs.current[id]) clearTimeout(debounceRefs.current[id]);
        debounceRefs.current[id] = setTimeout(async () => {
            await hueService.setBrightness(bridgeIp, username, id, bri);
            delete debounceRefs.current[id];
        }, 300);
    };

    const toggleGroup = async (groupId: string, currentState: boolean) => {
        const nextState = !currentState;
        setGroups(prev => ({
            ...prev,
            [groupId]: {
                ...prev[groupId],
                action: { ...prev[groupId].action, on: nextState, bri: prev[groupId].action?.bri || 0 }
            }
        }));

        const groupLights = groups[groupId]?.lights || [];
        setLights(prev => {
            const next = { ...prev };
            groupLights.forEach(lid => { if (next[lid]) next[lid] = { ...next[lid], state: { ...next[lid].state, on: nextState } } });
            return next;
        });

        const success = await hueService.toggleGroup(bridgeIp, username, groupId, nextState);
        if (!success) fetchData(bridgeIp, username);
    };

    const setGroupBrightness = async (groupId: string, bri: number) => {
        const groupLights = groups[groupId]?.lights || [];
        setLights(prev => {
            const next = { ...prev };
            groupLights.forEach(lid => { if (next[lid]) next[lid] = { ...next[lid], state: { ...next[lid].state, bri, on: true } } });
            return next;
        });

        setGroups(prev => ({
            ...prev,
            [groupId]: { ...prev[groupId], action: { ...prev[groupId].action, bri, on: true } }
        }));

        const dKey = `group-${groupId}`;
        if (debounceRefs.current[dKey]) clearTimeout(debounceRefs.current[dKey]);
        debounceRefs.current[dKey] = setTimeout(async () => {
            await hueService.setGroupBrightness(bridgeIp, username, groupId, bri);
            delete debounceRefs.current[dKey];
        }, 300);
    };

    const activateScene = async (sceneId: string) => {
        const scene = scenes[sceneId];
        if (!scene?.v2_id) return;

        try {
            await hueService.activateScene(bridgeIp, username, scene.v2_id);
            setActiveSceneId(sceneId);
            setTimeout(() => fetchData(bridgeIp, username), 1000);
        } catch (e) {
            console.error(e);
        }
    };

    const stopScene = async (sceneId: string) => {
        const scene = scenes[sceneId];
        if (!scene?.v2_id) return;
        try {
            await hueService.stopScene(bridgeIp, username, scene.v2_id);
            setActiveSceneId(null);
        } catch (e) {
            console.error(e);
        }
    };

    const refresh = useCallback(async () => {
        if (bridgeIp && username) {
            await fetchData(bridgeIp, username);
        }
    }, [bridgeIp, username, fetchData]);

    const resetConnection = useCallback(() => {
        getIpc()?.send('save-config', { bridgeIp: '', username: '' });
        setBridgeIp('');
        setUsername('');
        clearTrust();
        setStep('discovery');
        discoverBridge();
    }, [clearTrust, discoverBridge]);

    const handleManualIp = (ip: string) => {
        getIpc()?.send('save-config', { bridgeIp: ip });
        setBridgeIp(ip);
        trustIp(ip);
        setStep('link');
    };

    // Auto-init
    useEffect(() => {
        const init = async () => {
            const ipc = getIpc();
            if (!ipc) {
                discoverBridge();
                return;
            }

            const config = await ipc.invoke('get-config');
            const storedIp = config?.bridgeIp;
            const storedUser = config?.username;

            if (storedIp && storedUser) {
                setBridgeIp(storedIp);
                setUsername(storedUser);
                trustIp(storedIp);
                setStep('dashboard');
                fetchData(storedIp, storedUser);
            } else if (storedIp) {
                setBridgeIp(storedIp);
                trustIp(storedIp);
                setStep('link');
            } else {
                discoverBridge();
            }
        };
        init();
    }, [discoverBridge, trustIp, fetchData]);

    // Linking interval
    useEffect(() => {
        let interval: any;
        if (step === 'link') {
            let attempts = 0;
            interval = setInterval(async () => {
                attempts++;
                setLinkProgress(Math.min((attempts / 30) * 100, 95));
                try {
                    const data = await hueService.linkBridge(bridgeIp);
                    if (data[0]?.success) {
                        const user = data[0].success.username;
                        setUsername(user);
                        getIpc()?.send('save-config', { bridgeIp, username: user });
                        setStep('dashboard');
                        clearInterval(interval);
                        fetchData(bridgeIp, user);
                    }
                } catch (e) {
                    setError('Could not connect to bridge at ' + bridgeIp);
                }
            }, 2000);
        }
        return () => clearInterval(interval);
    }, [step, bridgeIp, fetchData]);

    return {
        step, setStep, bridgeIp, setBridgeIp, username, error, lights, groups, scenes,
        loading, linkProgress, activeSceneId,
        discoverBridge, handleManualIp, toggleLight, setBrightness,
        toggleGroup, setGroupBrightness, activateScene, stopScene, resetConnection, refresh
    };
}
