export interface Bridge {
  id: string;
  internalipaddress: string;
}

export interface Group {
    name: string;
    lights: string[];
    type: string;
    action?: {
        on: boolean;
        bri: number;
    };
    state?: {
        any_on: boolean;
        all_on: boolean;
    };
}

export interface Scene {
    name: string;
    group: string;
    type: string;
    v2_id?: string;
}

export interface Light {
  state: {
    on: boolean;
    bri: number;
    hue: number;
    sat: number;
    effect: string;
    xy: [number, number];
    ct: number;
    alert: string;
    colormode: string;
    mode: string;
    reachable: boolean;
  };
  productname: string;
  name: string;
  uniqueid: string;
  type: string;
}

export type Step = 'discovery' | 'manual-ip' | 'link' | 'dashboard';
