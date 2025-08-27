import { useState } from 'react'
import { DraggableCard } from './DraggableCard'
import './styles.css'

function App() {
  const [cards, setCards] = useState([
    { id: 1, title: 'Welcome Card', content: 'Drag me around! This is a simple WebSpatial demo.', x: 100, y: 150 },
    { id: 2, title: 'Project Notes', content: 'Click and drag to move cards around the screen.', x: 450, y: 200 },
    { id: 3, title: 'Quick Demo', content: 'Super clean code - check the source!', x: 250, y: 350 }
  ])

  const addCard = () => {
    const newCard = {
      id: Date.now(),
      title: 'New Card',
      content: 'Edit this content...',
      x: Math.random() * 400 + 100,
      y: Math.random() * 300 + 150
    }
    setCards([...cards, newCard])
  }

  const removeCard = (id) => {
    setCards(cards.filter(card => card.id !== id))
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>WebSpatial Draggable Cards</h1>
        <p>Super simple drag and drop - Clean code for learning!</p>
      </header>

      <div className="controls">
        <button className="add-btn" onClick={addCard}>
          + Add Card
        </button>
      </div>

      {cards.map(card => (
        <DraggableCard
          key={card.id}
          id={card.id}
          title={card.title}
          content={card.content}
          initialX={card.x}
          initialY={card.y}
          onRemove={() => removeCard(card.id)}
        />
      ))}
    </div>
  )
}

export default App
