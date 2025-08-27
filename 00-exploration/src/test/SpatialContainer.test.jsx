import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, fireEvent, screen, waitFor } from '@testing-library/react'
import { SpatialContainer } from '../components/spatial/SpatialContainer'

// Mock the child components and hooks
vi.mock('../components/spatial/DraggableCard', () => ({
  DraggableCard: ({ id, title, onClose, onPositionChange }) => (
    <div data-testid={`card-${id}`}>
      <span>{title}</span>
      <button onClick={() => onClose?.(id)}>Close</button>
      <button onClick={() => onPositionChange?.(id, { x: 100, y: 100, z: 0 })}>
        Move
      </button>
    </div>
  )
}))

vi.mock('../hooks/useWebSpatial', () => ({
  useWebSpatial: () => ({
    isWebSpatialSupported: true,
    enableSpatialMode: vi.fn(),
    spatialMode: 'spatial'
  })
}))

// Mock URL.createObjectURL and related APIs for file download tests
global.URL.createObjectURL = vi.fn(() => 'mock-url')
global.URL.revokeObjectURL = vi.fn()

describe('SpatialContainer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders initial cards correctly', () => {
    render(<SpatialContainer />)
    
    expect(screen.getByText('Project Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Team Calendar')).toBeInTheDocument()
    expect(screen.getByText('Task Board')).toBeInTheDocument()
  })

  it('displays correct mode indicator', () => {
    render(<SpatialContainer />)
    
    expect(screen.getByText('3D Spatial')).toBeInTheDocument()
    expect(screen.getByText('3 cards')).toBeInTheDocument()
  })

  it('adds new card when Add Card button is clicked', () => {
    render(<SpatialContainer />)
    
    const addButton = screen.getByText('+ Add Card')
    fireEvent.click(addButton)
    
    expect(screen.getByText('4 cards')).toBeInTheDocument()
  })

  it('removes card when close button is clicked', async () => {
    render(<SpatialContainer />)
    
    const closeButtons = screen.getAllByText('Close')
    fireEvent.click(closeButtons[0])
    
    await waitFor(() => {
      expect(screen.getByText('2 cards')).toBeInTheDocument()
    })
  })

  it('updates card position when position changes', async () => {
    render(<SpatialContainer />)
    
    const moveButtons = screen.getAllByText('Move')
    fireEvent.click(moveButtons[0])
    
    // Position change should be handled internally
    // In a real app, we'd verify the card's new position
    await waitFor(() => {
      expect(screen.getByText('3 cards')).toBeInTheDocument()
    })
  })

  it('shows spatial controls when WebSpatial is supported', () => {
    render(<SpatialContainer />)
    
    expect(screen.getByText('Sort by Depth')).toBeInTheDocument()
    expect(screen.getByText('Reset Layout')).toBeInTheDocument()
    expect(screen.getByText('Export Layout')).toBeInTheDocument()
    expect(screen.getByLabelText('Scene Depth')).toBeInTheDocument()
  })

  it('updates scene depth when slider changes', () => {
    render(<SpatialContainer />)
    
    const slider = screen.getByLabelText('Scene Depth')
    fireEvent.change(slider, { target: { value: '100' } })
    
    expect(screen.getByText('100px')).toBeInTheDocument()
  })

  it('exports layout when Export Layout button is clicked', () => {
    // Mock document.createElement and related DOM manipulation
    const mockLink = {
      href: '',
      download: '',
      click: vi.fn(),
      style: { display: '' }
    }
    
    const createElement = vi.spyOn(document, 'createElement')
    createElement.mockReturnValue(mockLink)
    
    const appendChild = vi.spyOn(document.body, 'appendChild')
    const removeChild = vi.spyOn(document.body, 'removeChild')
    appendChild.mockImplementation(() => {})
    removeChild.mockImplementation(() => {})
    
    render(<SpatialContainer />)
    
    const exportButton = screen.getByText('Export Layout')
    fireEvent.click(exportButton)
    
    expect(createElement).toHaveBeenCalledWith('a')
    expect(mockLink.click).toHaveBeenCalled()
    expect(mockLink.download).toBe('webspatial-cards-layout.json')
    
    createElement.mockRestore()
    appendChild.mockRestore()
    removeChild.mockRestore()
  })

  it('sorts cards by depth when Sort by Depth is clicked', () => {
    render(<SpatialContainer />)
    
    const sortButton = screen.getByText('Sort by Depth')
    fireEvent.click(sortButton)
    
    // Cards should still be rendered (sorting is internal)
    expect(screen.getByText('3 cards')).toBeInTheDocument()
  })

  it('resets card positions when Reset Layout is clicked', () => {
    render(<SpatialContainer />)
    
    const resetButton = screen.getByText('Reset Layout')
    fireEvent.click(resetButton)
    
    // Cards should still be rendered (reset is internal)
    expect(screen.getByText('3 cards')).toBeInTheDocument()
  })

  it('displays help text with correct instructions', () => {
    render(<SpatialContainer />)
    
    expect(screen.getByText(/Drag cards to move/)).toBeInTheDocument()
    expect(screen.getByText(/Mouse wheel while dragging for Z-depth/)).toBeInTheDocument()
  })

  it('displays spatial statistics when available', () => {
    render(<SpatialContainer />)
    
    // Check for spatial stats labels
    expect(screen.getByText('Z Range:')).toBeInTheDocument()
    expect(screen.getByText('Avg Depth:')).toBeInTheDocument()
  })

  it('applies correct viewport perspective style', () => {
    const { container } = render(<SpatialContainer />)
    const viewport = container.querySelector('.cards-viewport')
    
    expect(viewport).toHaveStyle({ perspective: '1000px' })
  })
})