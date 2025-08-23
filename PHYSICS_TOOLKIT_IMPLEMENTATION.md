# Physics Toolkit Implementation - Comprehensive Guide

## Overview

SketchPlore features a comprehensive physics toolkit that goes beyond simple material brushes. The system includes environmental effects, multi-tool physics painting, and sophisticated Matter.js integration for realistic physics simulations.

## Physics Tools Architecture

### Core Tools Structure
```
lib/tools/
├── MaterialBrushTool.ts         # Enhanced multi-shape material brush
├── FrictionBrushTool.ts         # Environmental friction painting
├── WaterBrushTool.ts           # Water zones and buoyancy effects
├── WaterBodyTool.ts            # Additional water manipulation
├── DottedPathTool.ts           # Constraint connectors
└── index.ts                    # Tool exports

lib/shapes/
├── MetallicBallShape.tsx       # Enhanced metallic physics balls
├── PhysicsRectangleShape.tsx   # Rectangular physics bodies
├── PhysicsPolygonShape.tsx     # Multi-sided physics shapes
├── FrictionZoneShape.tsx       # Environmental friction areas
├── WaterZoneShape.tsx          # Buoyancy zones
├── WaterBodyShape.tsx          # Additional water physics
├── DottedPathShape.ts          # Constraint connectors
└── index.ts                    # Shape exports
```

## 1. Enhanced Material Brush Tool

### Implementation: `lib/tools/MaterialBrushTool.ts`

**Multi-Shape Support**: 
- Circle (Bodies.circle) - Original metallic balls
- Rectangle (Bodies.rectangle) - Stable blocks and platforms
- Polygon (Bodies.polygon) - Multi-sided shapes (hexagons)

**Material System**:
```typescript
private currentMaterial: 'steel' | 'aluminum' | 'copper' | 'iron' | 'wood' = 'steel'
private currentShapeType: 'circle' | 'rectangle' | 'polygon' = 'circle'

// Material properties mapping
private getMaterialProperties() {
  const materials = {
    steel: { density: 7.8, restitution: 0.3, friction: 0.8, color: '#C0C0C0' },
    aluminum: { density: 2.7, restitution: 0.4, friction: 0.6, color: '#A8A8A8' },
    copper: { density: 8.9, restitution: 0.2, friction: 0.9, color: '#B87333' },
    iron: { density: 7.9, restitution: 0.25, friction: 0.85, color: '#646464' },
    wood: { density: 0.6, restitution: 0.4, friction: 0.7, color: '#8B4513' }
  }
  return materials[this.currentMaterial]
}
```

**Shape Type Detection**:
```typescript
private getShapeType(): string {
  const shapeTypeMap = {
    circle: 'metallic-ball',
    rectangle: 'physics-rectangle', 
    polygon: 'physics-polygon'
  }
  return shapeTypeMap[this.currentShapeType]
}
```

**Key Features**:
- Drag-based shape creation with live preview
- Dynamic material and shape switching
- Click-to-select existing shapes behavior
- Physics property integration

## 2. Friction Brush Tool

### Implementation: `lib/tools/FrictionBrushTool.ts`

**Friction Level System**:
```typescript
type FrictionLevel = 'light' | 'medium' | 'heavy'
type BrushMode = 'paint-bodies' | 'create-zones'

private frictionValues = {
  light: {
    friction: 0.1,
    frictionAir: 0.01,
    frictionStatic: 0.2,
    color: 'rgba(135, 206, 235, 0.3)', // Light blue
    thickness: 2
  },
  medium: {
    friction: 0.5,
    frictionAir: 0.05,
    frictionStatic: 0.5,
    color: 'rgba(255, 165, 0, 0.4)', // Orange
    thickness: 4
  },
  heavy: {
    friction: 0.9,
    frictionAir: 0.1,
    frictionStatic: 0.8,
    color: 'rgba(178, 34, 34, 0.5)', // Dark red
    thickness: 6
  }
}
```

**Dual Mode Operation**:

1. **Paint Bodies Mode**: Directly applies friction to existing physics objects
2. **Create Zones Mode**: Creates environmental friction zones that affect all objects within

**Zone Creation Logic**:
```typescript
// Create friction zone during drag
if (this.brushMode === 'create-zones') {
  const zoneId = createShapeId()
  this.editor.createShape({
    id: zoneId,
    type: 'friction-zone',
    x: Math.min(this.dragStart.x, point.x),
    y: Math.min(this.dragStart.y, point.y),
    props: {
      w: Math.abs(point.x - this.dragStart.x),
      h: Math.abs(point.y - this.dragStart.y),
      frictionLevel: this.frictionLevel,
      friction: frictionData.friction,
      frictionAir: frictionData.frictionAir,
      frictionStatic: frictionData.frictionStatic
    }
  })
}
```

### Friction Zone Shape: `lib/shapes/FrictionZoneShape.tsx`

**Visual Rendering**:
```typescript
component(shape: FrictionZoneShape) {
  const { w, h, frictionLevel, friction } = shape.props
  const isSelected = this.editor.getSelectedShapeIds().includes(shape.id)
  
  // Color coding based on friction level
  const colors = {
    light: { bg: 'rgba(135, 206, 235, 0.3)', border: '#87CEEB' },
    medium: { bg: 'rgba(255, 165, 0, 0.4)', border: '#FFA500' },
    heavy: { bg: 'rgba(178, 34, 34, 0.5)', border: '#B22222' }
  }
  
  return (
    <HTMLContainer>
      <div style={{
        width: w,
        height: h,
        backgroundColor: colors[frictionLevel].bg,
        border: `2px ${isSelected ? 'solid' : 'dashed'} ${colors[frictionLevel].border}`,
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
      }}>
        {/* Friction indicator */}
        <div className="friction-indicator">
          <strong>{frictionLevel.toUpperCase()}</strong>
          <div>μ = {friction}</div>
        </div>
      </div>
    </HTMLContainer>
  )
}
```

## 3. Water Brush Tool

### Implementation: `lib/tools/WaterBrushTool.ts`

**Water Depth System**:
```typescript
export type WaterDepth = 'shallow' | 'medium' | 'deep'
export type WaterBrushMode = 'create-zones' | 'paint-bodies'

getWaterProperties(depth: WaterDepth) {
  switch (depth) {
    case 'shallow':
      return { density: 0.8, buoyancy: 0.008, viscosity: 0.01 }
    case 'medium':
      return { density: 1.0, buoyancy: 0.016, viscosity: 0.02 }
    case 'deep':
      return { density: 1.2, buoyancy: 0.024, viscosity: 0.04 }
  }
}
```

**Water Zone Creation**:
```typescript
private createWaterZone(startPoint: { x: number; y: number }, endPoint: { x: number; y: number }) {
  const waterProps = this.getWaterProperties(this.waterDepth)
  const zoneId = createShapeId()
  
  this.editor.createShape({
    id: zoneId,
    type: 'water-zone',
    x: Math.min(startPoint.x, endPoint.x),
    y: Math.min(startPoint.y, endPoint.y),
    props: {
      w: Math.abs(endPoint.x - startPoint.x),
      h: Math.abs(endPoint.y - startPoint.y),
      waterDepth: this.waterDepth,
      density: waterProps.density,
      buoyancy: waterProps.buoyancy,
      viscosity: waterProps.viscosity
    }
  })
}
```

### Water Zone Shape: `lib/shapes/WaterZoneShape.tsx`

**Advanced Water Rendering**:
```typescript
component(shape: WaterZoneShape) {
  const bounds = this.editor.getShapeGeometry(shape).bounds
  const { waterDepth, density, buoyancy } = shape.props
  
  // Depth-based styling
  const waterColors = {
    shallow: { bg: 'rgba(135, 206, 235, 0.4)', border: '#87CEEB' },
    medium: { bg: 'rgba(70, 130, 180, 0.5)', border: '#4682B4' },
    deep: { bg: 'rgba(25, 25, 112, 0.6)', border: '#191970' }
  }
  
  return (
    <HTMLContainer>
      <div style={{
        width: bounds.width,
        height: bounds.height,
        background: `linear-gradient(180deg, 
          ${waterColors[waterDepth].bg} 0%, 
          ${waterColors[waterDepth].bg.replace('0.', '0.8')} 100%)`,
        border: `2px solid ${waterColors[waterDepth].border}`,
        borderRadius: '12px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Water wave effect */}
        <div className="water-waves">
          <svg width="100%" height="20" style={{ position: 'absolute', top: 0 }}>
            <path
              d="M0,10 Q25,5 50,10 T100,10 T150,10 T200,10 V0 H0 Z"
              fill={waterColors[waterDepth].border}
              opacity="0.3"
            />
          </svg>
        </div>
        
        {/* Water properties display */}
        <div className="water-info">
          <strong>{waterDepth.toUpperCase()} WATER</strong>
          <div>Density: {density}</div>
          <div>Buoyancy: {buoyancy}</div>
        </div>
      </div>
    </HTMLContainer>
  )
}
```

## 4. Advanced Matter.js Export System

### Implementation: `lib/export/exportToMatter.ts`

**Comprehensive Physics Export**:
```typescript
export function exportToMatter(shapes: any[], engine?: any, world?: any, Bodies?: any, Composite?: any, Matter?: any) {
  const bodies: any[] = []
  const constraints: any[] = []
  const anchorMap: { [key: string]: any } = {}
  const frictionZones: any[] = []
  const waterZones: any[] = []
  
  shapes.forEach(shape => {
    // Handle different shape types
    switch (shape.type) {
      case 'metallic-ball':
        bodies.push(createMetallicBall(shape))
        break
      case 'physics-rectangle':
        bodies.push(createPhysicsRectangle(shape))
        break
      case 'physics-polygon':
        bodies.push(createPhysicsPolygon(shape))
        break
      case 'friction-zone':
        frictionZones.push(createFrictionZone(shape))
        break
      case 'water-zone':
        waterZones.push(createWaterZone(shape))
        break
      case 'dotted-path':
        constraints.push(...createConstraintPath(shape))
        break
    }
  })
  
  return { bodies, constraints, frictionZones, waterZones, anchorMap }
}
```

**Friction Zone Processing**:
```typescript
function createFrictionZone(shape: any) {
  return {
    id: `friction_zone_${shape.id}`,
    bounds: {
      x: shape.x,
      y: shape.y,
      width: shape.props.w,
      height: shape.props.h
    },
    properties: {
      friction: shape.props.friction,
      frictionAir: shape.props.frictionAir,
      frictionStatic: shape.props.frictionStatic,
      level: shape.props.frictionLevel
    },
    affectedBodies: [] // Populated during physics simulation
  }
}
```

**Water Zone Processing**:
```typescript
function createWaterZone(shape: any) {
  return {
    id: `water_zone_${shape.id}`,
    bounds: {
      x: shape.x,
      y: shape.y,
      width: shape.props.w,
      height: shape.props.h
    },
    properties: {
      density: shape.props.density,
      buoyancy: shape.props.buoyancy,
      viscosity: shape.props.viscosity,
      depth: shape.props.waterDepth
    },
    buoyancyForce: calculateBuoyancyForce(shape.props)
  }
}
```

## 5. UI Integration Components

### Friction Brush Selector: `components/ui/FrictionBrushSelector.tsx`

**Comprehensive Controls**:
```typescript
interface FrictionBrushSelectorProps {
  selectedLevel: 'light' | 'medium' | 'heavy'
  onLevelChange: (level: 'light' | 'medium' | 'heavy') => void
  brushSize: number
  onBrushSizeChange: (size: number) => void
  brushMode?: 'paint-bodies' | 'create-zones'
  onBrushModeChange?: (mode: 'paint-bodies' | 'create-zones') => void
}
```

**Visual Friction Level Display**:
- Color-coded friction levels with live preview
- Adjustable brush size with visual indicator
- Mode switching between body painting and zone creation
- Real-time physics property display

### Water Brush Selector: `components/ui/WaterBrushSelector.tsx`

**Water Depth Controls**:
```typescript
const waterDepths = [
  {
    depth: 'shallow' as const,
    label: 'Shallow Water',
    color: '#87CEEB',
    description: 'Light buoyancy, minimal resistance',
    density: 0.8,
    buoyancy: 0.008,
    viscosity: 0.01
  },
  // ... medium and deep configurations
]
```

## 6. Canvas Integration

### Main Canvas: `components/canvas/MakeRealCanvas.tsx`

**Tool Integration**:
```typescript
const customShapeUtils = [
  MetallicBallShapeUtil, 
  DottedPathShapeUtil, 
  PhysicsRectangleShapeUtil, 
  PhysicsPolygonShapeUtil, 
  FrictionZoneShapeUtil, 
  WaterZoneShapeUtil
]

const customTools = [
  MaterialBrushTool, 
  DottedPathTool, 
  FrictionBrushTool, 
  WaterBrushTool
]
```

**Tool State Management**:
```typescript
const [frictionLevel, setFrictionLevel] = useState<'light' | 'medium' | 'heavy'>('medium')
const [frictionBrushSize, setFrictionBrushSize] = useState<number>(30)
const [frictionBrushMode, setFrictionBrushMode] = useState<'paint-bodies' | 'create-zones'>('paint-bodies')
const [waterDepth, setWaterDepth] = useState<'shallow' | 'medium' | 'deep'>('medium')
const [waterBrushSize, setWaterBrushSize] = useState<number>(30)
```

## 7. Physics Property Calculations

### Real-World to Matter.js Conversion

**Material Properties**:
```typescript
// Convert real-world density (g/cm³) to Matter.js units
const matterDensity = realWorldDensity * 0.001

// Realistic friction coefficients
const frictionCoefficients = {
  steel_on_steel: 0.8,
  aluminum_on_aluminum: 0.6,
  copper_on_copper: 0.9,
  wood_on_wood: 0.7
}

// Restitution (bounciness) values
const restitutionValues = {
  steel: 0.3,   // Low bounce
  aluminum: 0.4, // Medium bounce
  copper: 0.2,  // Very low bounce
  wood: 0.4     // Medium bounce
}
```

**Environmental Effect Calculations**:
```typescript
// Buoyancy force calculation
function calculateBuoyancyForce(waterProps: any, bodyVolume: number) {
  // F_buoyancy = ρ_fluid × g × V_submerged
  return waterProps.density * 9.81 * bodyVolume * waterProps.buoyancy
}

// Friction zone effect application
function applyFrictionZoneEffect(body: any, zone: any) {
  if (isBodyInZone(body, zone)) {
    body.friction = zone.properties.friction
    body.frictionAir = zone.properties.frictionAir
    body.frictionStatic = zone.properties.frictionStatic
  }
}
```

## 8. Testing and Validation

### Tool Testing Checklist

**Material Brush**:
- ✅ Multi-shape creation (Circle, Rectangle, Polygon)
- ✅ Material switching and property application
- ✅ Visual feedback and live preview
- ✅ Physics property integration

**Friction Brush**:
- ✅ Friction level switching
- ✅ Zone creation vs. body painting modes
- ✅ Visual friction indicators
- ✅ Environmental effect application

**Water Brush**:
- ✅ Water depth configuration
- ✅ Buoyancy zone creation
- ✅ Visual water effects
- ✅ Physics property integration

### Performance Considerations

- **Shape Creation**: Optimized for real-time interaction
- **Environmental Zones**: Efficient collision detection
- **Physics Calculations**: Cached material properties
- **Visual Rendering**: Lightweight SVG and CSS effects

## 9. Future Enhancement Points

1. **Advanced Materials**: Add composite materials and alloys
2. **Temperature Effects**: Thermal expansion and material property changes
3. **Particle Systems**: Dust, sparks, and debris effects
4. **Advanced Water**: Wave simulation and fluid dynamics
5. **Constraint Physics**: Springs, hinges, and complex connections
6. **Sound Integration**: Material-based collision sounds

This comprehensive physics toolkit transforms SketchPlore from a simple sketch tool into a sophisticated physics simulation environment, enabling users to create complex, realistic physics interactions with intuitive brush-based tools.
