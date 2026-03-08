import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Store trusted Hue Bridge IPs
let trustedIps = new Set();
const WHITELISTED_IPS = ['127.0.0.1', 'localhost']; // Always trust localhost

const CONFIG_PATH = path.join(app.getPath('userData'), 'hue-config.json');

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const data = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
      if (data.bridgeIp) {
        trustedIps.add(data.bridgeIp);
      }
      return data;
    }
  } catch (e) {
    console.error('Failed to load config:', e);
  }
  return {};
}

function saveConfig(config) {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  } catch (e) {
    console.error('Failed to save config:', e);
  }
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    frame: false, // Frameless window
    autoHideMenuBar: true, // Hide default menu
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // For simple apps/demos. Consider true + preload for production security.
      webSecurity: false, // Allow CORS for local network Hue Bridge
    },
  });





  // Ignore certificate errors for trusted Hue Bridge IPs
  mainWindow.webContents.session.setCertificateVerifyProc((request, callback) => {
    const { hostname } = request;
    
    // Check if hostname is in our trusted list
    if (trustedIps.has(hostname) || WHITELISTED_IPS.includes(hostname)) {
      callback(0); // Success/Trust
    } else {
      callback(-3); // Use default verification failure
    }
  });

  const isDev = process.env.NODE_ENV === 'development';

  if (isDev) {
    mainWindow.loadURL('http://localhost:3016');
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load the index.html from the dist folder
    // Assuming structure: dist/index.html and dist-electron/main.js (or similar)
    // Adjust path based on where main.js ends up relative to index.html
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// Ensure first-run trust
loadConfig();

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });

  // IPC handlers
  ipcMain.on('app-quit', () => {
    app.quit();
  });

  ipcMain.handle('get-config', () => {
    return loadConfig();
  });

  ipcMain.on('save-config', (event, config) => {
    saveConfig(config);
  });

  // Trust a new IP (called from renderer when user connects/discovers)
  ipcMain.on('trust-ip', (event, ip) => {
      console.log('Trusting manual IP:', ip);
      trustedIps.add(ip);
      // Also whitelist in session immediately if possible, though cert verification callback handles it dynamically
  });

  // SSDP Discovery Handler (Robust Implementation)
  ipcMain.on('start-discovery', async (event) => {
    console.log('Starting Robust SSDP Discovery...');
    try {
      const { net } = await import('electron');
      // Dynamic import for node-ssdp
      const ssdp = await import('node-ssdp');
      const Client = ssdp.default.Client;
      
      // Create client - we search for ssdp:all to catch everything and filter manually
      const client = new Client();

      client.on('response', (headers, statusCode, rinfo) => {
        // Log everything for debugging
        // console.log('SSDP Response from:', rinfo.address, headers);

        // Check for Hue Bridge signature in SERVER header
        // Example: FreeRTOS/6.0.5, UPnP/1.0, IpBridge/0.1
        const server = headers['server'] || headers['SERVER'];
        const hueId = headers['hue-bridgeid'] || headers['HUE-BRIDGEID'];

        if ((server && server.includes('IpBridge')) || hueId) {
            const ip = rinfo.address;
            console.log('Potential Hue Bridge found at:', ip);

            // Optional: Verify via description.xml to be 100% sure
            // But for now, if it says IpBridge, it's 99% a Hue Bridge
            
            if (ip) {
                trustedIps.add(ip);
                event.sender.send('bridge-found', { 
                    id: hueId || 'pre-v2', 
                    internalipaddress: ip 
                });
            }
        }
      });

      // Send the M-SEARCH packet
      client.search('ssdp:all');

      // Also try specific Hue URN
      setTimeout(() => {
         client.search('urn:schemas-upnp-org:device:basic:1');
      }, 1000);

      // Stop after 5 seconds
      setTimeout(() => {
          console.log('Stopping SSDP Discovery...');
          client.stop();
      }, 5000);

    } catch (err) {
      console.error('SSDP Discovery failed:', err);
      event.sender.send('discovery-error', err.message);
    }
  });

  // Clear trusted IPs (called on factory reset)
  ipcMain.on('clear-trust', () => {
      console.log('Clearing trusted IPs...');
      trustedIps.clear();
  });

});

app.on('window-all-closed', () => {
    app.quit();
});
