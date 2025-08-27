# WebSpatial Draggable Cards

A modern spatial web application built with React and WebXR technology, featuring draggable cards that work in both 2D and 3D spatial environments.

## Features

- 🎯 **Draggable Cards**: Smooth drag-and-drop functionality with mouse and touch support
- 🌍 **3D Spatial Positioning**: Full 3D positioning with Z-depth control
- 📱 **Progressive Enhancement**: Works perfectly in 2D mode, enhanced in spatial mode
- ⚡ **WebXR Ready**: Built for future WebSpatial/WebXR compatibility
- 🎨 **Modern UI**: Beautiful glassmorphism design with smooth animations
- ♿ **Accessible**: Full keyboard navigation and screen reader support
- 📏 **Responsive**: Works seamlessly across all device sizes

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Modern browser with HTTPS support
- For spatial features: Chrome/Firefox with WebXR support

### Installation

```bash
# Clone and setup
npm install

# Start development server (HTTPS required for WebXR)
npm run dev

# Open https://localhost:3000
```

### Testing

```bash
# Run unit tests
npm test

# Run comprehensive spatial testing
./test-spatial.sh

# Build for production
npm run build
```

## Usage Guide

### Basic Interaction

- **Drag Cards**: Click and drag any card to reposition it
- **Z-Depth Control**: Mouse wheel while dragging (desktop) or two-finger pinch (mobile)
- **Card Controls**: Minimize/maximize and close cards using header buttons

### Spatial Features (When Available)

- **Scene Depth**: Use the depth slider to adjust overall perspective
- **Sort by Depth**: Automatically arrange cards in Z-order
- **Export Layout**: Save current card positions as JSON
- **Reset Layout**: Return to default card arrangement

### Keyboard Navigation

- **Tab**: Navigate between interactive elements
- **Enter/Space**: Activate buttons and controls
- **Arrow Keys**: Fine-tune card positions (when focused)

## Project Structure

```
webspatial-cards/
├── src/
│   ├── components/
│   │   └── spatial/          # Spatial components
│   │       ├── DraggableCard.jsx
│   │       ├── SpatialContainer.jsx
│   │       └── *.css
│   ├── hooks/               # Custom React hooks
│   │   ├── useWebSpatial.js
│   │   └── useDragGesture.js
│   ├── styles/              # Global styles
│   │   ├── global.css
│   │   └── spatial.css
│   └── test/               # Test files
├── public/                 # Static assets
└── vite.config.js         # Build configuration
```

## Architecture

### Progressive Enhancement

The application uses a progressive enhancement approach:

1. **2D Fallback**: Full functionality in standard 2D mode
2. **2D Enhanced**: Additional visual effects when WebXR APIs are detected
3. **3D Spatial**: Full spatial positioning when WebXR/WebSpatial is available

### Key Components

- **SpatialContainer**: Main container managing multiple draggable cards
- **DraggableCard**: Individual card with drag, minimize, and close functionality
- **useWebSpatial**: Hook for detecting and managing spatial capabilities
- **useDragGesture**: Hook for handling complex drag gestures with 3D support

## Development

### Local Development

```bash
# Start with HTTPS (required for WebXR)
npm run dev

# The app will be available at https://localhost:3000
# Accept the self-signed certificate in your browser
```

### Testing with WebXR Emulation

1. Install WebXR API Emulator browser extension
2. Open Developer Tools
3. Enable WebXR tab
4. Select a VR/AR device to emulate
5. Test spatial interactions

### Building for Production

```bash
# Build optimized bundle
npm run build

# Preview production build
npm run preview
```

## Browser Support

### Minimum Requirements
- Chrome 90+, Firefox 88+, Safari 14+
- HTTPS connection required for spatial features

### Optimal Experience
- Chrome/Edge with WebXR flags enabled
- VR/AR headset for full spatial interaction
- High-DPI display for best visual quality

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

---

Built with ❤️ for the spatial web
