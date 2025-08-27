import React, { useState, useCallback, useEffect } from 'react'
import { DraggableCard } from './DraggableCard'
import { useWebSpatial } from '../../hooks/useWebSpatial'
import './SpatialContainer.css'

export function SpatialContainer() {
  const { isWebSpatialSupported, enableSpatialMode, spatialMode } = useWebSpatial()
  const [cards, setCards] = useState([
    {
      id: 'card-1',
      title: 'Project Dashboard',
      content: 'Real-time project metrics and status updates for the current sprint.',
      position: { x: 100, y: 100, z: 0 }
    },
    {
      id: 'card-2',
      title: 'Team Calendar',
      content: 'Upcoming meetings, deadlines, and important team events.',
      position: { x: 450, y: 150, z: -50 }
    },
    {
      id: 'card-3',
      title: 'Task Board',
      content: 'Current sprint tasks, assignments, and progress tracking.',
      position: { x: 250, y: 300, z: -100 }
    }
  ])
  
  const [nextCardId, setNextCardId] = useState(4)
  const [sceneDepth, setSceneDepth] = useState(0)
  
  useEffect(() => {
    if (isWebSpatialSupported) {
      enableSpatialMode()
    }
  }, [isWebSpatialSupported, enableSpatialMode])
  
  const handleCardPositionChange = useCallback((cardId, newPosition) => {
    setCards(prevCards => 
      prevCards.map(card => 
        card.id === cardId 
          ? { ...card, position: newPosition }
          : card
      )
    )
  }, [])
  
  const addNewCard = () => {
    const titles = [
      'New Task', 'Notes', 'Research', 'Ideas', 'Documentation', 
      'Quick Notes', 'Brainstorm', 'Action Items', 'References'
    ]
    
    const contents = [
      'Click to edit this content...',
      'Add your notes here',
      'Research findings and links',
      'Brainstorm new ideas',
      'Important documentation'
    ]
    
    const newCard = {
      id: `card-${nextCardId}`,
      title: titles[Math.floor(Math.random() * titles.length)],
      content: contents[Math.floor(Math.random() * contents.length)],
      position: { 
        x: Math.random() * 400 + 100, 
        y: Math.random() * 300 + 100, 
        z: isWebSpatialSupported ? (Math.random() * 200 - 100) : 0 
      }
    }
    
    setCards([...cards, newCard])
    setNextCardId(prev => prev + 1)
  }
  
  const closeCard = useCallback((cardId) => {
    setCards(prevCards => prevCards.filter(card => card.id !== cardId))
  }, [])
  
  const minimizeCard = useCallback((cardId, isMinimized) => {
    console.log(`Card ${cardId} ${isMinimized ? 'minimized' : 'maximized'}`)
  }, [])
  
  const sortCardsByDepth = () => {
    if (isWebSpatialSupported) {
      setCards(prevCards => {
        const sorted = [...prevCards].sort((a, b) => b.position.z - a.position.z)
        
        // Redistribute Z positions evenly
        sorted.forEach((card, index) => {
          card.position.z = (sorted.length - index - 1) * -50
        })
        
        return sorted
      })
    }
  }
  
  const resetPositions = () => {
    const positions = [
      { x: 100, y: 100, z: 0 },
      { x: 450, y: 150, z: -50 },
      { x: 250, y: 300, z: -100 },
      { x: 600, y: 200, z: -150 },
      { x: 150, y: 400, z: -200 }
    ]
    
    setCards(prevCards =>
      prevCards.map((card, index) => ({
        ...card,
        position: positions[index % positions.length]
      }))
    )
  }
  
  const handleSceneDepthChange = (depth) => {
    setSceneDepth(depth)
    const viewport = document.querySelector('.cards-viewport')
    if (viewport && isWebSpatialSupported) {
      viewport.style.perspective = `${1000 + parseInt(depth)}px`
    }
  }
  
  const exportPositions = () => {
    const positions = cards.map(card => ({
      id: card.id,
      title: card.title,
      position: card.position
    }))
    
    console.log('Card positions:', positions)
    
    // Create downloadable JSON file
    const dataStr = JSON.stringify(positions, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'webspatial-cards-layout.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
  
  const getSpatialStats = () => {
    if (!isWebSpatialSupported || cards.length === 0) return null
    
    const zPositions = cards.map(card => card.position.z)
    const minZ = Math.min(...zPositions)
    const maxZ = Math.max(...zPositions)
    const avgZ = zPositions.reduce((sum, z) => sum + z, 0) / zPositions.length
    
    return { minZ, maxZ, avgZ, range: maxZ - minZ }
  }
  
  const spatialStats = getSpatialStats()
  
  return (
    <div className={`spatial-container ${isWebSpatialSupported ? 'spatial-mode' : 'flat-mode'}`}>
      <div className="container-controls">
        <button onClick={addNewCard} className="add-card-btn">
          + Add Card
        </button>
        
        {isWebSpatialSupported && (
          <>
            <button onClick={sortCardsByDepth} className="sort-depth-btn">
              Sort by Depth
            </button>
            <button onClick={resetPositions} className="reset-btn">
              Reset Layout
            </button>
            <button onClick={exportPositions} className="export-btn">
              Export Layout
            </button>
          </>
        )}
        
        <div className="mode-indicator">
          <span className="mode-text">
            {spatialMode === 'spatial' ? '3D Spatial' : 
             spatialMode === '2d-enhanced' ? '2D Enhanced' : '2D Fallback'}
          </span>
          <span className="card-count">{cards.length} cards</span>
        </div>
      </div>
      
      <div className="cards-viewport" style={{ perspective: isWebSpatialSupported ? '1000px' : 'none' }}>
        {cards.map(card => (
          <DraggableCard
            key={card.id}
            id={card.id}
            title={card.title}
            content={card.content}
            initialPosition={card.position}
            onPositionChange={handleCardPositionChange}
            onClose={closeCard}
            onMinimize={minimizeCard}
          />
        ))}
      </div>
      
      {isWebSpatialSupported && (
        <div className="spatial-controls">
          <div className="control-group">
            <label htmlFor="depth-slider">Scene Depth</label>
            <input 
              id="depth-slider"
              type="range" 
              min="-500" 
              max="500" 
              value={sceneDepth}
              onChange={(e) => handleSceneDepthChange(e.target.value)}
              className="depth-slider"
            />
            <span className="depth-value">{sceneDepth}px</span>
          </div>
          
          {spatialStats && (
            <div className="spatial-stats">
              <div className="stat">
                <label>Z Range:</label>
                <span>{Math.round(spatialStats.range)}px</span>
              </div>
              <div className="stat">
                <label>Avg Depth:</label>
                <span>{Math.round(spatialStats.avgZ)}px</span>
              </div>
            </div>
          )}
        </div>
      )}
      
      <div className="help-text">
        <p>
          <strong>How to use:</strong> Drag cards to move • 
          {isWebSpatialSupported ? ' Mouse wheel while dragging for Z-depth • Two-finger pinch on touch devices' : ' Works in 2D mode'}
        </p>
      </div>
    </div>
  )
}