import { useRef, useCallback, useState, useEffect } from 'react'

export function useDragGesture(onDrag, onDragEnd) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0, z: 0 })
  const initialPosition = useRef({ x: 0, y: 0 })
  const initialTouchDistance = useRef(0)
  const elementRef = useRef(null)
  
  const handlePointerDown = useCallback((event) => {
    event.preventDefault()
    setIsDragging(true)
    
    // Store initial pointer position
    initialPosition.current = {
      x: event.clientX || event.touches?.[0]?.clientX || 0,
      y: event.clientY || event.touches?.[0]?.clientY || 0
    }
    
    // For touch devices, store initial distance for pinch-to-zoom Z-axis movement
    if (event.touches && event.touches.length === 2) {
      initialTouchDistance.current = getTouchDistance(event.touches)
    }
    
    // Add global listeners for drag
    document.addEventListener('pointermove', handlePointerMove, { passive: false })
    document.addEventListener('pointerup', handlePointerUp, { passive: false })
    document.addEventListener('touchmove', handlePointerMove, { passive: false })
    document.addEventListener('touchend', handlePointerUp, { passive: false })
    
    // Add visual feedback
    if (elementRef.current) {
      elementRef.current.style.cursor = 'grabbing'
      elementRef.current.classList.add('dragging')
    }
  }, [])
  
  const handlePointerMove = useCallback((event) => {
    if (!isDragging) return
    
    event.preventDefault()
    
    const currentX = event.clientX || event.touches?.[0]?.clientX || 0
    const currentY = event.clientY || event.touches?.[0]?.clientY || 0
    
    const deltaX = currentX - initialPosition.current.x
    const deltaY = currentY - initialPosition.current.y
    
    // Calculate spatial Z movement based on gesture
    let deltaZ = 0
    
    // Two-finger pinch/zoom for Z-axis movement (touch devices)
    if (event.touches && event.touches.length === 2) {
      const currentDistance = getTouchDistance(event.touches)
      const distanceDelta = currentDistance - initialTouchDistance.current
      deltaZ = distanceDelta * 0.5 // Scale factor for Z-axis movement
    }
    
    // Mouse wheel for Z-axis movement (desktop)
    // Note: This would need to be handled separately via wheel event listener
    
    const newOffset = { x: deltaX, y: deltaY, z: deltaZ }
    setDragOffset(newOffset)
    
    if (onDrag) {
      onDrag(newOffset)
    }
  }, [isDragging, onDrag])
  
  const handlePointerUp = useCallback((event) => {
    setIsDragging(false)
    
    // Clean up listeners
    document.removeEventListener('pointermove', handlePointerMove)
    document.removeEventListener('pointerup', handlePointerUp)
    document.removeEventListener('touchmove', handlePointerMove)
    document.removeEventListener('touchend', handlePointerUp)
    
    // Remove visual feedback
    if (elementRef.current) {
      elementRef.current.style.cursor = 'grab'
      elementRef.current.classList.remove('dragging')
    }
    
    if (onDragEnd) {
      onDragEnd(dragOffset)
    }
  }, [dragOffset, onDragEnd, handlePointerMove])
  
  const handleWheel = useCallback((event) => {
    if (isDragging) {
      event.preventDefault()
      
      // Use wheel delta for Z-axis movement
      const deltaZ = -event.deltaY * 0.1 // Scale wheel movement
      const newOffset = { ...dragOffset, z: dragOffset.z + deltaZ }
      
      setDragOffset(newOffset)
      
      if (onDrag) {
        onDrag(newOffset)
      }
    }
  }, [isDragging, dragOffset, onDrag])
  
  // Set up wheel event listener for Z-axis control
  useEffect(() => {
    const element = elementRef.current
    if (element) {
      element.addEventListener('wheel', handleWheel, { passive: false })
      
      return () => {
        element.removeEventListener('wheel', handleWheel)
      }
    }
  }, [handleWheel])
  
  const getTouchDistance = (touches) => {
    if (touches.length < 2) return 0
    
    const touch1 = touches[0]
    const touch2 = touches[1]
    
    return Math.sqrt(
      Math.pow(touch2.clientX - touch1.clientX, 2) +
      Math.pow(touch2.clientY - touch1.clientY, 2)
    )
  }
  
  const resetDrag = useCallback(() => {
    setDragOffset({ x: 0, y: 0, z: 0 })
    setIsDragging(false)
  }, [])
  
  return {
    isDragging,
    dragOffset,
    handlePointerDown,
    resetDrag,
    elementRef
  }
}