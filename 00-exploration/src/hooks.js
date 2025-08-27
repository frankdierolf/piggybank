import { useState, useCallback, useRef } from 'react'

// Safe WebSpatial SDK initialization with fallback
let spatialInstance = null
let webSpatialAvailable = false

// Initialize WebSpatial SDK only in browser environment and when runtime is available
if (typeof window !== 'undefined') {
  const hasWebSpatialRuntime = (
    window.__WebSpatialData || 
    window.webkit || 
    window.WebSpatailNativeVersion
  )
  
  if (hasWebSpatialRuntime) {
    try {
      // Only import and initialize if we have the native runtime
      import('@webspatial/core-sdk').then(({ Spatial }) => {
        spatialInstance = new Spatial()
        
        // Safely check support
        if (spatialInstance && typeof spatialInstance.isSupported === 'function') {
          try {
            webSpatialAvailable = spatialInstance.isSupported()
            
            // Assign to navigator.spatial to match WebXR pattern
            if (webSpatialAvailable && typeof navigator !== 'undefined') {
              navigator.spatial = spatialInstance
            }
          } catch (supportError) {
            console.log('WebSpatial isSupported check failed:', supportError)
            webSpatialAvailable = false
          }
        }
      }).catch(error => {
        console.log('WebSpatial SDK dynamic import failed:', error)
        webSpatialAvailable = false
      })
    } catch (error) {
      console.log('WebSpatial SDK initialization failed:', error)
      webSpatialAvailable = false
    }
  } else {
    console.log('WebSpatial: Native runtime not detected (no webkit/WebSpatialData), using fallback detection')
  }
}

// Enhanced spatial detection with proper WebSpatial SDK support
export function useWebSpatial() {
  const hasWebXR = 'xr' in navigator
  const hasWebSpatial = webSpatialAvailable
  
  // Determine the primary spatial capability
  let mode = '2d'
  if (hasWebSpatial) {
    mode = 'webspatial'
  } else if (hasWebXR) {
    mode = 'webxr'
  }
  
  return {
    isSupported: hasWebXR || hasWebSpatial,
    mode,
    // Additional info for debugging
    spatialSDK: spatialInstance,
    spatialVersion: spatialInstance?.getClientVersion?.() || 'unknown',
    webSpatialRuntime: !!(typeof window !== 'undefined' && (
      window.__WebSpatialData || 
      window.webkit || 
      window.WebSpatailNativeVersion
    ))
  }
}

// Clean and simple drag functionality
export function useDrag(onDrag) {
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const elementRef = useRef(null)

  const handleMouseDown = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
    
    // Store initial mouse position
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY
    }

    const handleMouseMove = (e) => {
      const deltaX = e.clientX - dragStartRef.current.x
      const deltaY = e.clientY - dragStartRef.current.y
      if (onDrag) {
        onDrag(deltaX, deltaY)
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [onDrag])

  return {
    isDragging,
    handleMouseDown,
    elementRef
  }
}