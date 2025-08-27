import React, { useState, useEffect, useRef } from 'react'
import { useWebSpatial } from '../../hooks/useWebSpatial'
import { useDragGesture } from '../../hooks/useDragGesture'
import './DraggableCard.css'

export function DraggableCard({ 
  id, 
  title, 
  content, 
  initialPosition = { x: 0, y: 0, z: 0 },
  onPositionChange,
  onClose,
  onMinimize
}) {
  const [position, setPosition] = useState(initialPosition)
  const [elevation, setElevation] = useState(0)
  const [isMinimized, setIsMinimized] = useState(false)
  const cardRef = useRef(null)
  const { isWebSpatialSupported, createSpatialTransform, elevateElement } = useWebSpatial()
  
  const handleDrag = (offset) => {
    const newPosition = {
      x: initialPosition.x + offset.x,
      y: initialPosition.y + offset.y,
      z: initialPosition.z + offset.z
    }
    setPosition(newPosition)
    updateCardTransform(newPosition)
  }
  
  const handleDragEnd = (finalOffset) => {
    const finalPosition = {
      x: initialPosition.x + finalOffset.x,
      y: initialPosition.y + finalOffset.y,
      z: initialPosition.z + finalOffset.z
    }
    
    // Update the initial position to the new position
    setPosition(finalPosition)
    
    if (onPositionChange) {
      onPositionChange(id, finalPosition)
    }
  }
  
  const { isDragging, dragOffset, handlePointerDown, elementRef } = useDragGesture(
    handleDrag,
    handleDragEnd
  )
  
  const updateCardTransform = (pos, elevationOffset = 0) => {
    if (cardRef.current) {
      const finalZ = pos.z + elevationOffset
      const transform = createSpatialTransform(pos.x, pos.y, finalZ)
      cardRef.current.style.transform = transform
    }
  }
  
  const handleMinimize = () => {
    setIsMinimized(!isMinimized)
    if (onMinimize) {
      onMinimize(id, !isMinimized)
    }
  }
  
  const handleClose = () => {
    if (onClose) {
      onClose(id)
    }
  }
  
  // Set up hover effects for spatial devices
  useEffect(() => {
    if (isWebSpatialSupported && cardRef.current) {
      const card = cardRef.current
      
      const handleMouseEnter = () => {
        setElevation(20)
        updateCardTransform(position, 20)
      }
      
      const handleMouseLeave = () => {
        if (!isDragging) {
          setElevation(0)
          updateCardTransform(position, 0)
        }
      }
      
      card.addEventListener('mouseenter', handleMouseEnter)
      card.addEventListener('mouseleave', handleMouseLeave)
      
      return () => {
        card.removeEventListener('mouseenter', handleMouseEnter)
        card.removeEventListener('mouseleave', handleMouseLeave)
      }
    }
  }, [isWebSpatialSupported, isDragging, position.z, elevateElement])
  
  // Update transform when position changes
  useEffect(() => {
    updateCardTransform(position, elevation)
  }, [position, elevation])
  
  // Set depth-based styling
  const getDepthClass = () => {
    if (!isWebSpatialSupported) return ''
    
    if (position.z > 50) return 'depth-near'
    if (position.z < -50) return 'depth-far'
    return ''
  }
  
  return (
    <div
      ref={(el) => {
        cardRef.current = el
        elementRef.current = el
      }}
      className={`draggable-card ${isDragging ? 'dragging' : ''} ${
        isWebSpatialSupported ? 'spatial-enabled' : ''
      } ${getDepthClass()} ${isMinimized ? 'minimized' : ''}`}
      onPointerDown={handlePointerDown}
      style={{
        position: 'absolute',
        transform: createSpatialTransform(position.x, position.y, position.z),
        cursor: isDragging ? 'grabbing' : 'grab',
        zIndex: isDragging ? 1000 : Math.round(1000 + position.z)
      }}
      data-card-id={id}
      data-spatial-element="true"
      data-depth={getDepthClass().replace('depth-', '') || 'normal'}
    >
      <div className="card-header">
        <h3>{title}</h3>
        <div className="card-controls">
          <button 
            className="minimize-btn"
            onClick={handleMinimize}
            title={isMinimized ? 'Maximize' : 'Minimize'}
          >
            {isMinimized ? '□' : '−'}
          </button>
          <button 
            className="close-btn"
            onClick={handleClose}
            title="Close"
          >
            ×
          </button>
        </div>
      </div>
      
      {!isMinimized && (
        <div className="card-content">
          {typeof content === 'string' ? (
            <p>{content}</p>
          ) : (
            content
          )}
        </div>
      )}
      
      {isWebSpatialSupported && (
        <div className="spatial-indicator">
          <span className="depth-value">
            XYZ: {Math.round(position.x)}, {Math.round(position.y)}, {Math.round(position.z)}
          </span>
          {elevation > 0 && (
            <span className="elevation-value">Hover: +{Math.round(elevation)}</span>
          )}
        </div>
      )}
    </div>
  )
}