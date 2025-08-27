import { useState, useRef } from 'react'
import { useWebSpatial, useDrag } from './hooks'

export function DraggableCard({ id, title, content, initialX = 0, initialY = 0, onRemove }) {
  const [position, setPosition] = useState({ x: initialX, y: initialY })
  const startPositionRef = useRef({ x: initialX, y: initialY })
  const { isSupported, mode } = useWebSpatial()
  
  const { isDragging, handleMouseDown } = useDrag((deltaX, deltaY) => {
    setPosition({
      x: startPositionRef.current.x + deltaX,
      y: startPositionRef.current.y + deltaY
    })
  })

  const handleDragStart = (e) => {
    // Store starting position when drag begins
    startPositionRef.current = { ...position }
    handleMouseDown(e)
  }

  return (
    <div
      className={`card ${isDragging ? 'dragging' : ''} ${isSupported ? 'spatial' : ''}`}
      style={{
        position: 'absolute',
        left: `${position.x}px`,
        top: `${position.y}px`,
        cursor: isDragging ? 'grabbing' : 'grab'
      }}
      onMouseDown={handleDragStart}
    >
      <div className="card-header">
        <h3>{title}</h3>
        <button className="close-btn" onClick={onRemove}>×</button>
      </div>
      <div className="card-content">
        {content}
      </div>
      {isSupported && (
        <div className="spatial-badge">{mode}</div>
      )}
    </div>
  )
}