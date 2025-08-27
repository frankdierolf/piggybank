import '@testing-library/jest-dom'

// Mock WebXR API for testing
global.navigator.xr = {
  isSessionSupported: vi.fn((mode) => {
    // Mock support based on mode
    return Promise.resolve(mode === 'immersive-vr' || mode === 'immersive-ar')
  }),
  requestSession: vi.fn(() => {
    return Promise.resolve({
      mode: 'immersive-vr',
      end: vi.fn(() => Promise.resolve()),
      requestReferenceSpace: vi.fn(() => Promise.resolve({})),
      requestAnimationFrame: vi.fn((callback) => {
        callback(0, {
          getViewerPose: vi.fn(() => ({
            transform: {
              position: { x: 0, y: 0, z: 0 },
              orientation: { x: 0, y: 0, z: 0, w: 1 }
            }
          }))
        })
      })
    })
  }),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn()
}

// Mock WebSpatial API for testing (future-proofing)
global.webspatial = {
  checkSpatialCapability: vi.fn(() => Promise.resolve(true)),
  initializeSpatialContext: vi.fn(),
  initialize: vi.fn(() => Promise.resolve()),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn()
}

// Mock WebXR Polyfill
global.WebXRPolyfill = vi.fn()

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// Mock requestAnimationFrame
global.requestAnimationFrame = vi.fn((callback) => {
  return setTimeout(callback, 16)
})

global.cancelAnimationFrame = vi.fn((id) => {
  clearTimeout(id)
})

// Mock performance API
global.performance.now = vi.fn(() => Date.now())

// Mock pointer events
global.PointerEvent = class MockPointerEvent extends Event {
  constructor(type, options = {}) {
    super(type, options)
    this.clientX = options.clientX || 0
    this.clientY = options.clientY || 0
    this.pointerId = options.pointerId || 1
    this.pointerType = options.pointerType || 'mouse'
  }
}

// Mock touch events
global.TouchEvent = class MockTouchEvent extends Event {
  constructor(type, options = {}) {
    super(type, options)
    this.touches = options.touches || []
    this.changedTouches = options.changedTouches || []
    this.targetTouches = options.targetTouches || []
  }
}

// Mock CSS.supports for testing
global.CSS = {
  supports: vi.fn(() => true)
}

// Mock console methods to reduce noise in tests
const originalConsole = { ...console }
global.console = {
  ...originalConsole,
  log: vi.fn(),
  warn: vi.fn(),
  error: originalConsole.error // Keep errors visible for debugging
}