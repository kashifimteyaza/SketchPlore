# Custom Tldraw Integration - Implementation Guide

## Overview

SketchPlore features a heavily customized Tldraw integration that extends the base canvas with physics-aware shapes, custom tools, and specialized rendering capabilities. This integration transforms a standard drawing canvas into a sophisticated physics simulation environment.

## Tldraw Architecture Integration

### Core Canvas Components
```
components/canvas/
├── MakeRealCanvas.tsx              # Main physics-aware canvas
├── TldrawCanvasWithMaterialBrush.tsx  # Material brush integration
├── TldrawCanvasWithPhysicsShapes.tsx  # Physics shape utilities
└── PhysicsPreview.tsx              # Real-time physics preview
```

### Custom Shape System
```
lib/shapes/
├── MetallicBallShape.tsx           # Enhanced physics balls
├── PhysicsRectangleShape.tsx       # Rectangular physics bodies
├── PhysicsPolygonShape.tsx         # Multi-sided physics shapes
├── FrictionZoneShape.tsx           # Environmental friction areas
├── WaterZoneShape.tsx              # Water zones with buoyancy
├── WaterBodyShape.tsx              # Additional water physics
├── DottedPathShape.ts              # Constraint connectors
└── index.ts                        # Shape utilities export
```

## 1. Main Canvas Implementation

### MakeRealCanvas.tsx - Core Integration

**Tldraw Editor Setup**:
```typescript
import { Tldraw, TldrawUiMenuGroup, TldrawUiMenuItemProps, useEditor } from 'tldraw'
import { customShapeUtils } from '@/lib/shapes'
import { customTools } from '@/lib/tools'

const customShapeUtils = [
  MetallicBallShapeUtil,
  DottedPathShapeUtil,
  PhysicsRectangleShapeUtil,
  PhysicsPolygonShapeUtil,
  FrictionZoneShapeUtil,
  WaterZoneShapeUtil,
  WaterBodyShapeUtil
]

const customTools = [
  MaterialBrushTool,
  DottedPathTool,
  FrictionBrushTool,
  WaterBrushTool
]
```

**Canvas Configuration**:
```typescript
export default function MakeRealCanvas() {
  const [snapshot, setSnapshot] = useState<any>(null)
  const [isPhysicsMode, setIsPhysicsMode] = useState(false)
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialType>('steel')
  const [selectedShapeType, setSelectedShapeType] = useState<ShapeType>('circle')
  
  return (
    <div className="tldraw-canvas-container">
      <Tldraw
        shapeUtils={customShapeUtils}
        tools={customTools}
        onMount={(editor) => {
          // Custom editor initialization
          initializePhysicsTools(editor)
          configureCustomBehaviors(editor)
        }}
        hideUi={false}
        shareZone={
          <div className="physics-controls">
            <MaterialSelector 
              selectedMaterial={selectedMaterial}
              onMaterialChange={setSelectedMaterial}
            />
            <PhysicsShapeSelector
              selectedShape={selectedShapeType}
              onShapeChange={setSelectedShapeType}
            />
          </div>
        }
      >
        <TldrawUi />
      </Tldraw>
    </div>
  )
}
```

**Custom Tool Initialization**:
```typescript
function initializePhysicsTools(editor: Editor) {
  // Material brush tool configuration
  const materialBrush = editor.getToolById('material-brush')
  if (materialBrush) {
    materialBrush.setMaterial(selectedMaterial)
    materialBrush.setShapeType(selectedShapeType)
  }
  
  // Friction brush configuration
  const frictionBrush = editor.getToolById('friction-brush')
  if (frictionBrush) {
    frictionBrush.setFrictionLevel('medium')
    frictionBrush.setBrushMode('paint-bodies')
  }
  
  // Water brush configuration
  const waterBrush = editor.getToolById('water-brush')
  if (waterBrush) {
    waterBrush.setWaterDepth('medium')
    waterBrush.setBrushSize(30)
  }
}
```

## 2. Custom Shape System

### Base Shape Architecture

**Shape Utility Structure**:
```typescript
// lib/shapes/BasePhysicsShape.ts
export abstract class BasePhysicsShapeUtil<T extends TLBaseShape<string, object>> extends BaseBoxShapeUtil<T> {
  static override type = 'physics-base' as const
  
  // Physics-specific properties
  abstract getPhysicsProperties(shape: T): PhysicsProperties
  abstract getMatterJSBody(shape: T): any
  
  // Tldraw integration methods
  getDefaultProps(): T['props'] {
    return {
      w: 100,
      h: 100,
      physics: {
        density: 1.0,
        friction: 0.5,
        restitution: 0.3,
        isStatic: false
      }
    }
  }
  
  // Custom rendering with physics indicators
  component(shape: T) {
    const bounds = this.editor.getShapeGeometry(shape).bounds
    const isSelected = this.editor.getSelectedShapeIds().includes(shape.id)
    
    return (
      <HTMLContainer>
        {this.renderPhysicsShape(shape, bounds, isSelected)}
        {isSelected && this.renderPhysicsIndicators(shape)}
      </HTMLContainer>
    )
  }
  
  abstract renderPhysicsShape(shape: T, bounds: Box, isSelected: boolean): JSX.Element
  abstract renderPhysicsIndicators(shape: T): JSX.Element
}
```

### MetallicBallShape.tsx - Enhanced Implementation

**Advanced Ball Physics**:
```typescript
export class MetallicBallShapeUtil extends BasePhysicsShapeUtil<MetallicBallShape> {
  static override type = 'metallic-ball' as const
  static override props = metallicBallShapeProps
  
  getPhysicsProperties(shape: MetallicBallShape): PhysicsProperties {
    const material = shape.props.material || 'steel'
    const materialProps = getMaterialProperties(material)
    
    return {
      ...materialProps,
      radius: Math.min(shape.props.w, shape.props.h) / 2,
      mass: materialProps.density * Math.PI * Math.pow(this.getRadius(shape), 2)
    }
  }
  
  getMatterJSBody(shape: MetallicBallShape) {
    const props = this.getPhysicsProperties(shape)
    const position = this.getShapeCenter(shape)
    
    return Bodies.circle(position.x, position.y, props.radius, {
      density: props.density,
      friction: props.friction,
      restitution: props.restitution,
      render: {
        fillStyle: props.color,
        strokeStyle: this.getStrokeColor(props.color),
        lineWidth: 2
      }
    })
  }
  
  renderPhysicsShape(shape: MetallicBallShape, bounds: Box, isSelected: boolean) {
    const radius = Math.min(bounds.width, bounds.height) / 2
    const material = shape.props.material || 'steel'
    const materialProps = getMaterialProperties(material)
    
    return (
      <div style={{
        width: bounds.width,
        height: bounds.height,
        position: 'relative'
      }}>
        {/* Main ball rendering */}
        <svg width="100%" height="100%">
          <defs>
            <radialGradient id={`metallic-gradient-${shape.id}`} cx="30%" cy="30%">
              <stop offset="0%" stopColor={this.lightenColor(materialProps.color, 40)} />
              <stop offset="70%" stopColor={materialProps.color} />
              <stop offset="100%" stopColor={this.darkenColor(materialProps.color, 30)} />
            </radialGradient>
            <filter id={`metallic-shadow-${shape.id}`}>
              <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.3"/>
            </filter>
          </defs>
          
          <circle
            cx={bounds.width / 2}
            cy={bounds.height / 2}
            r={radius - 2}
            fill={`url(#metallic-gradient-${shape.id})`}
            stroke={isSelected ? '#0066cc' : this.darkenColor(materialProps.color, 20)}
            strokeWidth={isSelected ? 3 : 1}
            filter={`url(#metallic-shadow-${shape.id})`}
          />
          
          {/* Metallic highlight */}
          <ellipse
            cx={bounds.width / 2 - radius * 0.3}
            cy={bounds.height / 2 - radius * 0.3}
            rx={radius * 0.4}
            ry={radius * 0.2}
            fill={this.lightenColor(materialProps.color, 60)}
            opacity="0.6"
          />
        </svg>
        
        {/* Material label */}
        <div className="material-label">
          {material.toUpperCase()}
        </div>
      </div>
    )
  }
  
  renderPhysicsIndicators(shape: MetallicBallShape) {
    const props = this.getPhysicsProperties(shape)
    
    return (
      <div className="physics-indicators">
        <div className="physics-property">
          <strong>Material:</strong> {shape.props.material}
        </div>
        <div className="physics-property">
          <strong>Density:</strong> {props.density} g/cm³
        </div>
        <div className="physics-property">
          <strong>Mass:</strong> {props.mass.toFixed(2)} kg
        </div>
        <div className="physics-property">
          <strong>Friction:</strong> μ = {props.friction}
        </div>
      </div>
    )
  }
}
```

### PhysicsRectangleShape.tsx - Block Implementation

**Rectangular Physics Bodies**:
```typescript
export class PhysicsRectangleShapeUtil extends BasePhysicsShapeUtil<PhysicsRectangleShape> {
  static override type = 'physics-rectangle' as const
  
  getMatterJSBody(shape: PhysicsRectangleShape) {
    const center = this.getShapeCenter(shape)
    const props = this.getPhysicsProperties(shape)
    
    return Bodies.rectangle(center.x, center.y, shape.props.w, shape.props.h, {
      density: props.density,
      friction: props.friction,
      restitution: props.restitution,
      render: {
        fillStyle: props.color,
        strokeStyle: this.getStrokeColor(props.color),
        lineWidth: 2
      }
    })
  }
  
  renderPhysicsShape(shape: PhysicsRectangleShape, bounds: Box, isSelected: boolean) {
    const material = shape.props.material || 'steel'
    const materialProps = getMaterialProperties(material)
    
    return (
      <div style={{
        width: bounds.width,
        height: bounds.height,
        backgroundColor: materialProps.color,
        border: `2px solid ${isSelected ? '#0066cc' : this.darkenColor(materialProps.color, 20)}`,
        borderRadius: '4px',
        boxShadow: '2px 2px 4px rgba(0,0,0,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        background: `linear-gradient(135deg, 
          ${this.lightenColor(materialProps.color, 20)} 0%, 
          ${materialProps.color} 50%, 
          ${this.darkenColor(materialProps.color, 20)} 100%)`
      }}>
        <div className="material-texture">
          {/* Texture pattern based on material */}
          {this.renderMaterialTexture(material)}
        </div>
        <div className="shape-label">
          {material.toUpperCase()}
        </div>
      </div>
    )
  }
  
  renderMaterialTexture(material: MaterialType) {
    switch (material) {
      case 'steel':
        return <div className="steel-texture" />
      case 'wood':
        return <div className="wood-grain" />
      case 'aluminum':
        return <div className="aluminum-brushed" />
      default:
        return null
    }
  }
}
```

## 3. Custom Tool Integration

### Material Brush Tool Integration

**Tldraw Tool Implementation**:
```typescript
// lib/tools/MaterialBrushTool.ts
export class MaterialBrushTool extends StateNode {
  static override id = 'material-brush'
  static override initial = 'idle'
  
  private currentMaterial: MaterialType = 'steel'
  private currentShapeType: PhysicsShapeType = 'circle'
  private dragStart: { x: number; y: number } | null = null
  private previewShapeId: TLShapeId | null = null
  
  // Tool state management
  onEnter = () => {
    this.editor.setCursor({ type: 'cross', rotation: 0 })
    this.updateToolbar()
  }
  
  onExit = () => {
    this.clearPreview()
  }
  
  // Mouse interaction handling
  onPointerDown: TLEventHandlers['onPointerDown'] = (info) => {
    if (info.target === 'canvas') {
      this.startDrag(info.point)
    } else if (info.target === 'shape') {
      this.selectExistingShape(info.shape.id)
    }
  }
  
  onPointerMove: TLEventHandlers['onPointerMove'] = (info) => {
    if (this.dragStart) {
      this.updatePreview(info.point)
    }
  }
  
  onPointerUp: TLEventHandlers['onPointerUp'] = (info) => {
    if (this.dragStart) {
      this.createPhysicsShape(info.point)
      this.endDrag()
    }
  }
  
  // Shape creation logic
  private createPhysicsShape(endPoint: { x: number; y: number }) {
    if (!this.dragStart) return
    
    const bounds = {
      x: Math.min(this.dragStart.x, endPoint.x),
      y: Math.min(this.dragStart.y, endPoint.y),
      w: Math.abs(endPoint.x - this.dragStart.x),
      h: Math.abs(endPoint.y - this.dragStart.y)
    }
    
    // Minimum size constraint
    if (bounds.w < 10 || bounds.h < 10) return
    
    const shapeId = createShapeId()
    const shapeType = this.getShapeType()
    
    this.editor.createShape({
      id: shapeId,
      type: shapeType,
      x: bounds.x,
      y: bounds.y,
      props: {
        w: bounds.w,
        h: bounds.h,
        material: this.currentMaterial,
        ...this.getShapeSpecificProps()
      }
    })
    
    // Select the created shape
    this.editor.setSelectedShapes([shapeId])
  }
  
  // Tool configuration methods
  setMaterial(material: MaterialType) {
    this.currentMaterial = material
    this.updateToolbar()
  }
  
  setShapeType(shapeType: PhysicsShapeType) {
    this.currentShapeType = shapeType
    this.updateToolbar()
  }
  
  private getShapeType(): string {
    const shapeTypeMap = {
      circle: 'metallic-ball',
      rectangle: 'physics-rectangle',
      polygon: 'physics-polygon'
    }
    return shapeTypeMap[this.currentShapeType]
  }
  
  private getShapeSpecificProps() {
    const materialProps = getMaterialProperties(this.currentMaterial)
    
    return {
      density: materialProps.density,
      friction: materialProps.friction,
      restitution: materialProps.restitution,
      color: materialProps.color
    }
  }
}
```

## 4. UI Control Integration

### Custom Toolbar Integration

**Physics Tool Selectors**:
```typescript
// Material Selector Integration
const MaterialToolbarItem = () => {
  const editor = useEditor()
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialType>('steel')
  
  const handleMaterialChange = (material: MaterialType) => {
    setSelectedMaterial(material)
    const materialTool = editor.getToolById('material-brush')
    if (materialTool) {
      materialTool.setMaterial(material)
    }
  }
  
  return (
    <TldrawUiMenuGroup id="material-controls">
      <MaterialSelector
        selectedMaterial={selectedMaterial}
        onMaterialChange={handleMaterialChange}
      />
    </TldrawUiMenuGroup>
  )
}

// Physics Shape Selector Integration
const PhysicsShapeToolbarItem = () => {
  const editor = useEditor()
  const [selectedShape, setSelectedShape] = useState<PhysicsShapeType>('circle')
  
  const handleShapeChange = (shape: PhysicsShapeType) => {
    setSelectedShape(shape)
    const materialTool = editor.getToolById('material-brush')
    if (materialTool) {
      materialTool.setShapeType(shape)
    }
  }
  
  return (
    <TldrawUiMenuGroup id="shape-controls">
      <PhysicsShapeSelector
        selectedShape={selectedShape}
        onShapeChange={handleShapeChange}
      />
    </TldrawUiMenuGroup>
  )
}
```

### Custom UI Components

**Tldraw UI Customization**:
```typescript
function TldrawUi() {
  return (
    <TldrawUiContextProvider>
      <div className="tldraw-ui">
        {/* Custom toolbar */}
        <div className="custom-toolbar">
          <MaterialToolbarItem />
          <PhysicsShapeToolbarItem />
          <FrictionBrushControls />
          <WaterBrushControls />
        </div>
        
        {/* Default Tldraw UI elements */}
        <TldrawUiKeyboardShortcuts />
        <TldrawUiCanvasBackground />
        <TldrawUiSelectionBackground />
        <TldrawUiSelectionForeground />
        
        {/* Custom physics preview */}
        <PhysicsPreviewPanel />
      </div>
    </TldrawUiContextProvider>
  )
}
```

## 5. Physics Preview Integration

### Real-Time Physics Preview

**PhysicsPreview.tsx Implementation**:
```typescript
export function PhysicsPreview() {
  const editor = useEditor()
  const [physicsEngine, setPhysicsEngine] = useState<Engine | null>(null)
  const [isPreviewMode, setIsPreviewMode] = useState(false)
  
  useEffect(() => {
    if (isPreviewMode && editor) {
      const shapes = editor.getCurrentPageShapes()
      const physicsData = exportToMatter(shapes)
      
      // Create Matter.js engine
      const engine = Engine.create()
      engine.world.gravity.y = 1
      
      // Add all physics bodies
      physicsData.bodies.forEach(body => {
        Composite.add(engine.world, body)
      })
      
      // Add constraints
      physicsData.constraints.forEach(constraint => {
        Composite.add(engine.world, constraint)
      })
      
      setPhysicsEngine(engine)
      
      // Start physics simulation
      const runner = Runner.create()
      Runner.run(runner, engine)
      
      return () => {
        Runner.stop(runner)
        Engine.clear(engine)
      }
    }
  }, [isPreviewMode, editor])
  
  return (
    <div className="physics-preview">
      <button 
        onClick={() => setIsPreviewMode(!isPreviewMode)}
        className="preview-toggle"
      >
        {isPreviewMode ? 'Stop' : 'Start'} Physics Preview
      </button>
      
      {isPreviewMode && physicsEngine && (
        <div className="preview-overlay">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              pointerEvents: 'none',
              opacity: 0.8,
              zIndex: 1000
            }}
          />
        </div>
      )}
    </div>
  )
}
```

## 6. Event System Integration

### Custom Event Handling

**Physics-Aware Events**:
```typescript
// Custom event handlers for physics interactions
export function setupPhysicsEventHandlers(editor: Editor) {
  // Shape collision detection
  editor.on('shape-change', (changes) => {
    const physicsShapes = changes.filter(isPhysicsShape)
    physicsShapes.forEach(shape => {
      updatePhysicsProperties(shape)
      checkCollisions(shape)
    })
  })
  
  // Tool switching events
  editor.on('tool-change', (toolId) => {
    if (isPhysicsTool(toolId)) {
      enablePhysicsMode(editor)
    } else {
      disablePhysicsMode(editor)
    }
  })
  
  // Custom keyboard shortcuts
  editor.on('key-down', (event) => {
    switch (event.key) {
      case 'm':
        editor.setCurrentTool('material-brush')
        break
      case 'f':
        editor.setCurrentTool('friction-brush')
        break
      case 'w':
        editor.setCurrentTool('water-brush')
        break
      case 'p':
        togglePhysicsPreview()
        break
    }
  })
}
```

## 7. Performance Optimizations

### Rendering Optimizations

**Efficient Shape Rendering**:
```typescript
// Memoized shape components for better performance
export const OptimizedMetallicBall = memo(({ shape, bounds, isSelected }: ShapeProps) => {
  const materialProps = useMemo(() => 
    getMaterialProperties(shape.props.material), 
    [shape.props.material]
  )
  
  const gradientId = useMemo(() => 
    `metallic-gradient-${shape.id}`, 
    [shape.id]
  )
  
  return (
    <svg width="100%" height="100%">
      {/* Optimized SVG rendering */}
    </svg>
  )
})

// Virtual viewport for large canvases
export function useVirtualViewport(editor: Editor) {
  const [visibleShapes, setVisibleShapes] = useState<TLShape[]>([])
  
  useEffect(() => {
    const viewport = editor.getViewportBounds()
    const allShapes = editor.getCurrentPageShapes()
    
    // Only render shapes within viewport bounds
    const visible = allShapes.filter(shape => {
      const shapeBounds = editor.getShapeGeometry(shape).bounds
      return viewport.intersects(shapeBounds)
    })
    
    setVisibleShapes(visible)
  }, [editor])
  
  return visibleShapes
}
```

## 8. Testing Integration Points

### Tldraw Integration Testing

**Key Test Areas**:
```typescript
// Test custom shape creation
describe('Custom Shape Integration', () => {
  test('creates metallic ball with correct properties', () => {
    const editor = createTestEditor()
    const materialTool = new MaterialBrushTool()
    
    materialTool.setMaterial('steel')
    materialTool.setShapeType('circle')
    
    // Simulate drag creation
    materialTool.createPhysicsShape(
      { x: 0, y: 0 }, 
      { x: 100, y: 100 }
    )
    
    const shapes = editor.getCurrentPageShapes()
    expect(shapes).toHaveLength(1)
    expect(shapes[0].type).toBe('metallic-ball')
    expect(shapes[0].props.material).toBe('steel')
  })
})

// Test tool switching
describe('Tool Integration', () => {
  test('switches between physics tools correctly', () => {
    const editor = createTestEditor()
    
    editor.setCurrentTool('material-brush')
    expect(editor.getCurrentToolId()).toBe('material-brush')
    
    editor.setCurrentTool('friction-brush')
    expect(editor.getCurrentToolId()).toBe('friction-brush')
  })
})
```

## 9. Extension Points

### Adding New Physics Tools

**Tool Creation Template**:
```typescript
export class CustomPhysicsTool extends StateNode {
  static override id = 'custom-physics-tool'
  static override initial = 'idle'
  
  // Required Tldraw methods
  onEnter = () => {
    this.editor.setCursor({ type: 'custom-cursor', rotation: 0 })
  }
  
  onPointerDown: TLEventHandlers['onPointerDown'] = (info) => {
    // Custom interaction logic
  }
  
  // Physics-specific methods
  getPhysicsProperties() {
    // Return custom physics properties
  }
  
  createPhysicsBody() {
    // Create Matter.js body
  }
}
```

### Adding New Shape Types

**Shape Creation Template**:
```typescript
export class CustomPhysicsShape extends BasePhysicsShapeUtil<CustomShape> {
  static override type = 'custom-physics-shape' as const
  
  getMatterJSBody(shape: CustomShape) {
    // Return Matter.js body configuration
  }
  
  renderPhysicsShape(shape: CustomShape, bounds: Box, isSelected: boolean) {
    // Return custom rendering JSX
  }
}
```

This comprehensive Tldraw integration transforms the standard drawing canvas into a sophisticated physics simulation environment while maintaining the intuitive drawing experience that makes Tldraw powerful.
