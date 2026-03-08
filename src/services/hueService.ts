
export const hueService = {
  // Discovery logic is handled via Electron IPC, but we can't put it here 
  // without 'window.require', so we'll keep that in the hook or a separate util.

  async fetchV1Data(ip: string, username: string) {
    const [lightsRes, groupsRes, scenesRes] = await Promise.all([
      fetch(`http://${ip}/api/${username}/lights`),
      fetch(`http://${ip}/api/${username}/groups`),
      fetch(`http://${ip}/api/${username}/scenes`)
    ]);

    return {
      lights: await lightsRes.json(),
      groups: await groupsRes.json(),
      scenes: await scenesRes.json()
    };
  },

  async fetchV2Resources(ip: string, username: string) {
    const headers = { 'hue-application-key': username };
    const apiBase = `https://${ip}/clip`;

    const [scenesRes, roomsRes, zonesRes] = await Promise.all([
      fetch(`${apiBase}/v2/resource/scene`, { headers }),
      fetch(`${apiBase}/v2/resource/room`, { headers }),
      fetch(`${apiBase}/v2/resource/zone`, { headers })
    ]);

    if (!scenesRes.ok) throw new Error('Failed to fetch V2 resources');

    return {
      scenes: (await scenesRes.json()).data,
      rooms: (await roomsRes.json()).data,
      zones: (await zonesRes.json()).data
    };
  },

  async toggleLight(ip: string, username: string, id: string, on: boolean) {
    const res = await fetch(`http://${ip}/api/${username}/lights/${id}/state`, {
      method: 'PUT',
      body: JSON.stringify({ on }),
    });
    return res.ok;
  },

  async setBrightness(ip: string, username: string, id: string, bri: number) {
    const res = await fetch(`http://${ip}/api/${username}/lights/${id}/state`, {
      method: 'PUT',
      body: JSON.stringify({ bri, on: true }),
    });
    return res.ok;
  },

  async toggleGroup(ip: string, username: string, groupId: string, on: boolean) {
    const res = await fetch(`http://${ip}/api/${username}/groups/${groupId}/action`, {
      method: 'PUT',
      body: JSON.stringify({ on }),
    });
    return res.ok;
  },

  async setGroupBrightness(ip: string, username: string, groupId: string, bri: number) {
    const res = await fetch(`http://${ip}/api/${username}/groups/${groupId}/action`, {
      method: 'PUT',
      body: JSON.stringify({ bri, on: true }),
    });
    return res.ok;
  },

  async activateScene(ip: string, username: string, v2Id: string) {
    const apiBase = `https://${ip}/clip`;
    const headers = {
      'hue-application-key': username,
      'Content-Type': 'application/json'
    };

    // Enable auto_dynamic
    try {
      await fetch(`${apiBase}/v2/resource/scene/${v2Id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ auto_dynamic: true }),
      });
    } catch (e) { /* ignore if not supported */ }

    // Activate
    const res = await fetch(`${apiBase}/v2/resource/scene/${v2Id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        recall: {
          action: 'active',
          duration: 2000,
          dimming: { brightness: 100 }
        }
      }),
    });

    if (!res.ok) throw new Error(`Scene recall failed: ${res.status}`);
    return await res.json();
  },

  async stopScene(ip: string, username: string, v2Id: string) {
    const apiBase = `https://${ip}/clip`;
    const headers = {
      'hue-application-key': username,
      'Content-Type': 'application/json'
    };

    // Disable auto_dynamic
    await fetch(`${apiBase}/v2/resource/scene/${v2Id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ auto_dynamic: false }),
    });

    // Reset to static
    await fetch(`${apiBase}/v2/resource/scene/${v2Id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        recall: {
          action: 'active',
          duration: 1000
        }
      }),
    });
  },

  async linkBridge(ip: string) {
    const response = await fetch(`http://${ip}/api`, {
      method: 'POST',
      body: JSON.stringify({ devicetype: 'hue_app#user' }),
    });
    return await response.json();
  }
};
