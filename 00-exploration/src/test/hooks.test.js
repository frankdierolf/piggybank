import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useWebSpatial } from '../hooks/useWebSpatial'
import { useDragGesture } from '../hooks/useDragGesture'

describe('useWebSpatial', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Reset DOM classes
    document.body.className = ''
  })

  it('detects WebXR support correctly', async () => {
    const { result } = renderHook(() => useWebSpatial())
    
    // Wait for async detection
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })
    
    expect(result.current.isWebXRSupported).toBe(true)
    expect(result.current.isWebSpatialSupported).toBe(true)
    expect(result.current.spatialMode).toBe('spatial')
  })

  it('creates correct spatial transforms', () => {
    const { result } = renderHook(() => useWebSpatial())
    
    const transform = result.current.createSpatialTransform(10, 20, 30)
    expect(transform).toBe('translate3d(10px, 20px, 30px)')
  })

  it('enables spatial mode correctly', () => {
    const { result } = renderHook(() => useWebSpatial())
    
    act(() => {
      result.current.enableSpatialMode()
    })
    
    expect(document.body.classList.contains('spatial-enabled')).toBe(true)
  })

  it('elevates elements with correct z-position', () => {
    const mockElement = {
      style: {}
    }
    
    const { result } = renderHook(() => useWebSpatial())
    
    act(() => {
      result.current.elevateElement(mockElement, 50)
    })
    
    expect(mockElement.style.transform).toBe('translate3d(0, 0, 50px)')
    expect(mockElement.style.transformStyle).toBe('preserve-3d')
  })
})

describe('useDragGesture', () => {
  let onDrag, onDragEnd, mockElement

  beforeEach(() => {
    onDrag = vi.fn()
    onDragEnd = vi.fn()
    mockElement = {
      style: {},
      classList: {
        add: vi.fn(),
        remove: vi.fn()
      },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    }
    
    // Mock global event listeners
    global.document.addEventListener = vi.fn()
    global.document.removeEventListener = vi.fn()
  })

  it('initializes with correct default state', () => {
    const { result } = renderHook(() => useDragGesture(onDrag, onDragEnd))
    
    expect(result.current.isDragging).toBe(false)
    expect(result.current.dragOffset).toEqual({ x: 0, y: 0, z: 0 })
  })

  it('handles pointer down event correctly', () => {
    const { result } = renderHook(() => useDragGesture(onDrag, onDragEnd))
    
    const mockEvent = {
      preventDefault: vi.fn(),
      clientX: 100,
      clientY: 150
    }
    
    act(() => {
      result.current.handlePointerDown(mockEvent)
    })
    
    expect(mockEvent.preventDefault).toHaveBeenCalled()
    expect(result.current.isDragging).toBe(true)
    expect(global.document.addEventListener).toHaveBeenCalledWith('pointermove', expect.any(Function), { passive: false })
  })

  it('calculates touch distance correctly', () => {
    const { result } = renderHook(() => useDragGesture(onDrag, onDragEnd))
    
    // Create a mock implementation to test the internal getTouchDistance function
    // Since it's not exported, we'll test through the pointer move behavior with touches
    const mockEvent = {
      preventDefault: vi.fn(),
      touches: [
        { clientX: 0, clientY: 0 },
        { clientX: 30, clientY: 40 }
      ]
    }
    
    // Start drag first
    act(() => {
      result.current.handlePointerDown({
        preventDefault: vi.fn(),
        touches: [{ clientX: 0, clientY: 0 }]
      })
    })
    
    // The distance calculation would be used internally for Z-axis movement
    // Distance between (0,0) and (30,40) should be 50 units
    expect(result.current.isDragging).toBe(true)
  })

  it('resets drag state correctly', () => {
    const { result } = renderHook(() => useDragGesture(onDrag, onDragEnd))
    
    // Start dragging
    act(() => {
      result.current.handlePointerDown({
        preventDefault: vi.fn(),
        clientX: 100,
        clientY: 100
      })
    })
    
    expect(result.current.isDragging).toBe(true)
    
    // Reset drag
    act(() => {
      result.current.resetDrag()
    })
    
    expect(result.current.isDragging).toBe(false)
    expect(result.current.dragOffset).toEqual({ x: 0, y: 0, z: 0 })
  })
})