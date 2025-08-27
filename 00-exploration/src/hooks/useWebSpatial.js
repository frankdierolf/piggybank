import { useEffect, useState } from 'react'

export function useWebSpatial() {
  const [isWebSpatialSupported, setIsWebSpatialSupported] = useState(false)
  const [isWebXRSupported, setIsWebXRSupported] = useState(false)
  const [spatialMode, setSpatialMode] = useState('2d')
  
  useEffect(() => {
    const checkSupport = async () => {
      // Check for WebXR support (which is the current standard for spatial web)
      if ('xr' in navigator) {
        setIsWebXRSupported(true)
        
        try {
          // Check if XR session is supported (immersive-vr or immersive-ar)
          const isVRSupported = await navigator.xr.isSessionSupported('immersive-vr')
          const isARSupported = await navigator.xr.isSessionSupported('immersive-ar')
          
          if (isVRSupported || isARSupported) {
            setIsWebSpatialSupported(true)
            setSpatialMode('spatial')
          } else {
            setSpatialMode('2d-enhanced')
          }
        } catch (e) {
          console.log('WebXR not available, using 2D mode')
          setSpatialMode('2d-enhanced')
        }
      }
      
      // Fallback check for any potential WebSpatial API (future-proofing)
      if ('webspatial' in window) {
        setIsWebSpatialSupported(true)
        const isSpatialDevice = await window.webspatial.checkSpatialCapability?.()
        setSpatialMode(isSpatialDevice ? 'spatial' : '2d-enhanced')
      }
    }
    
    checkSupport()
  }, [])
  
  const enableSpatialMode = () => {
    if (isWebSpatialSupported || isWebXRSupported) {
      document.body.classList.add('spatial-enabled')
      
      // Initialize WebSpatial context if available
      if (window.webspatial?.initializeSpatialContext) {
        window.webspatial.initializeSpatialContext()
      }
      
      // Initialize WebXR polyfill if needed
      if (window.WebXRPolyfill) {
        new window.WebXRPolyfill()
      }
    }
  }
  
  const elevateElement = (element, zPosition, currentX = 0, currentY = 0) => {
    if ((isWebSpatialSupported || isWebXRSupported) && element) {
      element.style.transform = `translate3d(${currentX}px, ${currentY}px, ${zPosition}px)`
      element.style.transformStyle = 'preserve-3d'
    }
  }
  
  const createSpatialTransform = (x, y, z) => {
    if (isWebSpatialSupported || isWebXRSupported) {
      return `translate3d(${x}px, ${y}px, ${z}px)`
    }
    return `translate(${x}px, ${y}px)`
  }
  
  return {
    isWebSpatialSupported: isWebSpatialSupported || isWebXRSupported,
    isWebXRSupported,
    spatialMode,
    enableSpatialMode,
    elevateElement,
    createSpatialTransform
  }
}