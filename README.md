# Philips Hue Control App

A modern, fast desktop application built with React, Vite, and Electron to discover and control your Philips Hue lighting system directly from your computer.

![Philips Hue App Screenshot](./hue1.png)

## Features

- **Automatic Bridge Discovery:** Find your Philips Hue Bridge on the local network automatically using SSDP (`DiscoveryView`).
- **Manual IP Connection:** Connect to a bridge by manually entering its IP address if auto-discovery fails (`ManualIpView`).
- **Room Filtering:** Easily filter and organize your lights by rooms and zones (`RoomFilter`).
- **Light Control:** Toggle lights on and off, adjust brightness, change colors, and manage the state of individual lights (`LightCard`).

## Tech Stack

- **Frontend Framework:** React 19, powered by Vite for lightning-fast HMR
- **Styling:** Tailwind CSS with Lucide React icons
- **Desktop Environment:** Electron & Node.js
- **Language:** TypeScript (Strict Mode)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) installed on your machine
- A Philips Hue Bridge connected to your local network

### Installation & Development

1. Install the project dependencies:
   ```bash
   npm install
   ```

2. Start the Vite development server and launch the Electron app concurrently:
   ```bash
   npm run electron:dev
   ```

### Building for Production

To create a standalone executable for your operating system, run the build command:

```bash
npm run electron:build
```

This will compile the TypeScript, bundle the Vite production build, and generate the final Electron executable via `electron-builder`. The output files will be placed in the `dist_electron` directory.
