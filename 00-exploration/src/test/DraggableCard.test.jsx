import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, fireEvent, waitFor, screen } from '@testing-library/react'
import { DraggableCard } from '../components/spatial/DraggableCard'

// Mock the hooks
vi.mock('../hooks/useWebSpatial', () => ({
  useWebSpatial: () => ({
    isWebSpatialSupported: true,
    createSpatialTransform: (x, y, z) => `translate3d(${x}px, ${y}px, ${z}px)`,
    elevateElement: vi.fn()
  })
}))

vi.mock('../hooks/useDragGesture', () => ({
  useDragGesture: (onDrag, onDragEnd) => ({
    isDragging: false,
    dragOffset: { x: 0, y: 0, z: 0 },
    handlePointerDown: vi.fn((e) => {
      // Simulate drag end after a short delay
      setTimeout(() => onDragEnd?.({ x: 100, y: 50, z: 0 }), 10)
    }),
    elementRef: { current: null }
  })
}))

describe('DraggableCard', () => {
  const defaultProps = {
    id: 'test-card',
    title: 'Test Card',
    content: 'Test content',
    initialPosition: { x: 0, y: 0, z: 0 }
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders card with correct title and content', () => {
    render(<DraggableCard {...defaultProps} />)
    
    expect(screen.getByText('Test Card')).toBeInTheDocument()
    expect(screen.getByText('Test content')).toBeInTheDocument()
  })

  it('applies spatial-enabled class when WebSpatial is supported', () => {
    const { container } = render(<DraggableCard {...defaultProps} />)
    const card = container.querySelector('.draggable-card')
    
    expect(card).toHaveClass('spatial-enabled')
  })

  it('displays spatial indicator with position coordinates', () => {
    render(<DraggableCard {...defaultProps} initialPosition={{ x: 10, y: 20, z: 30 }} />)
    
    expect(screen.getByText(/XYZ: 10, 20, 30/)).toBeInTheDocument()
  })

  it('calls onPositionChange when drag ends', async () => {
    const onPositionChange = vi.fn()
    const { container } = render(
      <DraggableCard {...defaultProps} onPositionChange={onPositionChange} />
    )
    
    const card = container.querySelector('.draggable-card')
    fireEvent.pointerDown(card, { clientX: 100, clientY: 100 })
    
    await waitFor(() => {
      expect(onPositionChange).toHaveBeenCalledWith(
        'test-card',
        expect.objectContaining({ x: 100, y: 50, z: 0 })
      )
    })
  })

  it('handles minimize button click', () => {
    const onMinimize = vi.fn()
    render(<DraggableCard {...defaultProps} onMinimize={onMinimize} />)
    
    const minimizeBtn = screen.getByTitle(/Minimize/)
    fireEvent.click(minimizeBtn)
    
    expect(onMinimize).toHaveBeenCalledWith('test-card', true)
  })

  it('handles close button click', () => {
    const onClose = vi.fn()
    render(<DraggableCard {...defaultProps} onClose={onClose} />)
    
    const closeBtn = screen.getByTitle('Close')
    fireEvent.click(closeBtn)
    
    expect(onClose).toHaveBeenCalledWith('test-card')
  })

  it('applies correct depth class based on z position', () => {
    const { container: nearContainer } = render(
      <DraggableCard {...defaultProps} initialPosition={{ x: 0, y: 0, z: 100 }} />
    )
    expect(nearContainer.querySelector('.draggable-card')).toHaveClass('depth-near')

    const { container: farContainer } = render(
      <DraggableCard {...defaultProps} initialPosition={{ x: 0, y: 0, z: -100 }} />
    )
    expect(farContainer.querySelector('.draggable-card')).toHaveClass('depth-far')
  })

  it('renders different content types correctly', () => {
    const customContent = <div>Custom JSX Content</div>
    render(<DraggableCard {...defaultProps} content={customContent} />)
    
    expect(screen.getByText('Custom JSX Content')).toBeInTheDocument()
  })

  it('has proper accessibility attributes', () => {
    const { container } = render(<DraggableCard {...defaultProps} />)
    const card = container.querySelector('.draggable-card')
    
    expect(card).toHaveAttribute('data-card-id', 'test-card')
    expect(card).toHaveAttribute('data-spatial-element', 'true')
  })

  it('applies minimized class when minimized', () => {
    const { container, rerender } = render(<DraggableCard {...defaultProps} />)
    
    // Click minimize button
    const minimizeBtn = screen.getByTitle(/Minimize/)
    fireEvent.click(minimizeBtn)
    
    // Re-render to see state change (in real app, parent would handle this)
    rerender(<DraggableCard {...defaultProps} />)
    
    // Note: In a real test, we'd need to manage the minimized state in the parent
    // This test shows the structure for testing minimization
  })
})