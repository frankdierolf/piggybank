# 🔧 Technical Architecture - Piggy Bank WebSpatial

**Deep dive into implementation details and technical decisions**

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Piggy Bank WebSpatial                    │
├─────────────────────────────────────────────────────────────┤
│  Spatial UI Layer (WebXR/WebSpatial)                      │
│  ├── Draggable Cards    ├── 3D Piggy Model                │
│  ├── Spatial Controls   └── Hand Tracking                 │
├─────────────────────────────────────────────────────────────┤
│  Application Layer                                          │
│  ├── State Management   ├── Animation Engine              │
│  ├── Crypto Integration └── Visual Feedback               │
├─────────────────────────────────────────────────────────────┤
│  WebXR Foundation                                          │
│  ├── Three.js           ├── WebSpatial SDK                │
│  ├── GLTF Loader        └── OrbitControls                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎮 Current Implementation (01-demo)

### Core Technologies
```javascript
// Primary Stack
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
```

### Key Components

#### **1. Spatial Card System**
```javascript
// Draggable card with 3D positioning
const card = document.getElementById('piggyCard');
let isDragging = false;
let dragOffset = { x: 0, y: 0 };

function startDrag(e) {
    // Touch and mouse event handling
    // Prevents dragging on interactive elements
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'CANVAS') return;
    
    isDragging = true;
    // Calculate offset for smooth dragging
}
```

#### **2. 3D Piggy Model Integration**
```javascript
// GLTF model loading with dynamic scaling
const loader = new GLTFLoader();
loader.load('./piggy_bank.glb', (gltf) => {
    piggyModel = gltf.scene;
    
    // Auto-centering and scaling
    const box = new THREE.Box3().setFromObject(piggyModel);
    const center = box.getCenter(new THREE.Vector3());
    piggyModel.position.sub(center);
    
    // Dynamic scale based on savings amount
    const growthFactor = 1 + (piggyDots * 0.2);
});
```

#### **3. Visual Feedback System**
```javascript
// Smooth scaling animations
function updatePiggySize() {
    const duration = 500;
    const startScale = { ...piggyModel.scale };
    const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
    
    // Animated scaling based on savings
}
```

---

## 🚀 WebSpatial Integration Plan

### Phase 1: WebXR Foundation
```javascript
// WebSpatial SDK integration
import { WebSpatialScene } from '@webspatial/sdk';

const spatialScene = new WebSpatialScene({
    container: document.getElementById('sceneContainer'),
    enableHandTracking: true,
    enablePassthrough: true
});

// Spatial card positioning
spatialScene.createSpatialElement({
    element: piggyCard,
    position: { x: 0, y: 0, z: -2 },
    interactive: true,
    draggable: true
});
```

### Phase 2: Enhanced Interactions
```javascript
// Hand tracking for natural interactions
spatialScene.onHandGesture('pinch', (hand) => {
    if (hand.intersects(piggyModel)) {
        // Trigger fund action with gesture
        fund();
        // Haptic feedback
        hand.vibrate(50);
    }
});

// Spatial UI panels
const controlPanel = spatialScene.createPanel({
    width: 300,
    height: 200,
    position: { x: 0.5, y: 0, z: -1.5 }
});
```

---

## 💰 Crypto Integration Architecture

### Wallet Connection Layer
```javascript
// Web3 wallet integration
import { ethers } from 'ethers';
import { WalletConnectProvider } from '@walletconnect/web3-provider';

class CryptoWallet {
    constructor() {
        this.provider = null;
        this.signer = null;
        this.connectedWallet = null;
    }
    
    async connect() {
        // MetaMask detection
        if (window.ethereum) {
            this.provider = new ethers.providers.Web3Provider(window.ethereum);
        } else {
            // WalletConnect fallback
            this.provider = new WalletConnectProvider({
                rpc: { 1: "https://mainnet.infura.io/v3/..." }
            });
        }
        
        await this.provider.send("eth_requestAccounts", []);
        this.signer = this.provider.getSigner();
    }
}
```

### Smart Contract Integration
```solidity
// Savings contract (future implementation)
pragma solidity ^0.8.0;

contract PiggyBankSavings {
    mapping(address => uint256) public savings;
    mapping(address => uint256) public interestEarned;
    
    function deposit() external payable {
        savings[msg.sender] += msg.value;
        // Calculate interest
    }
    
    function withdraw(uint256 amount) external {
        require(savings[msg.sender] >= amount);
        savings[msg.sender] -= amount;
        payable(msg.sender).transfer(amount);
    }
}
```

---

## 🎨 Visual System Design

### Scaling Algorithm
```javascript
// Visual growth calculation
function calculatePiggyScale(savingsAmount) {
    const baseScale = 1.0;
    const growthRate = 0.2; // 20% growth per unit
    const maxScale = 3.0;   // Cap growth for UX
    
    const scale = Math.min(
        baseScale + (savingsAmount * growthRate),
        maxScale
    );
    
    return {
        x: scale,
        y: scale, 
        z: scale
    };
}
```

### Animation System
```javascript
// Smooth animations with easing
class AnimationManager {
    static easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }
    
    static animateScale(object, targetScale, duration = 500) {
        const startScale = { ...object.scale };
        const startTime = Date.now();
        
        function animate() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = this.easeOutCubic(progress);
            
            // Apply interpolated scaling
            object.scale.lerp(targetScale, easeProgress);
            
            if (progress < 1) requestAnimationFrame(animate);
        }
        
        animate();
    }
}
```

---

## 📱 Progressive Enhancement Strategy

### Device Detection & Adaptation
```javascript
// Feature detection for spatial capabilities
class DeviceCapabilities {
    static async detect() {
        const capabilities = {
            webxr: 'xr' in navigator,
            handTracking: false,
            spatialAudio: 'spatialAudio' in AudioContext.prototype,
            haptics: 'vibrate' in navigator
        };
        
        if (capabilities.webxr) {
            const session = await navigator.xr?.isSessionSupported('immersive-vr');
            capabilities.immersiveVR = !!session;
        }
        
        return capabilities;
    }
}

// Adaptive rendering
async function initializeApp() {
    const capabilities = await DeviceCapabilities.detect();
    
    if (capabilities.webxr) {
        // Full spatial experience
        await initializeSpatialMode();
    } else {
        // Fallback to 2D with 3D elements
        await initialize2DMode();
    }
}
```

### Performance Optimization
```javascript
// Level of detail (LOD) for 3D models
class LODManager {
    static updateLOD(camera, objects) {
        objects.forEach(obj => {
            const distance = camera.position.distanceTo(obj.position);
            
            if (distance > 10) {
                obj.geometry = lowPolyGeometry;
            } else if (distance > 5) {
                obj.geometry = mediumPolyGeometry;  
            } else {
                obj.geometry = highPolyGeometry;
            }
        });
    }
}
```

---

## 🔒 Security Considerations

### Crypto Security
- **Private Key Management**: Never store private keys client-side
- **Transaction Validation**: Always validate on-chain before UI updates
- **Smart Contract Audits**: Third-party security audits before mainnet
- **Rate Limiting**: Prevent excessive transactions

### WebXR Security
- **Permission Model**: Request minimal necessary permissions
- **Data Privacy**: No sensitive data in spatial tracking
- **Cross-Origin**: Proper CORS configuration for 3D assets
- **Input Validation**: Sanitize all spatial interaction inputs

---

## 📊 Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Frame Rate** | 60fps | Spatial rendering |
| **Load Time** | <2s | Initial piggy model |
| **Memory Usage** | <100MB | Peak 3D memory |
| **Bundle Size** | <500KB | Compressed JS |
| **Transaction Speed** | <5s | Crypto operations |

---

## 🧪 Testing Strategy

### Automated Testing
```javascript
// Jest + WebXR testing
describe('Spatial Piggy Interactions', () => {
    test('should grow piggy on fund action', async () => {
        const initialScale = piggyModel.scale.x;
        await fund();
        expect(piggyModel.scale.x).toBeGreaterThan(initialScale);
    });
    
    test('should handle WebXR session gracefully', async () => {
        const session = await startWebXRSession();
        expect(session).toBeDefined();
    });
});
```

### Manual Testing Checklist
- [ ] **Cross-Platform**: iOS/Android WebXR compatibility
- [ ] **Gesture Recognition**: Hand tracking accuracy
- [ ] **Performance**: 60fps on target devices  
- [ ] **Accessibility**: Screen reader compatibility
- [ ] **Crypto Integration**: Multi-wallet support

---

*Building the future of spatial finance, one piggy at a time! 🐷⚡*