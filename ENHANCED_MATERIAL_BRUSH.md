# Enhanced Material Brush Tool - Multi-Shape Physics Support

## Overview

The MaterialBrushTool has been enhanced to support multiple Matter.js body types beyond just circles. You can now create various physics shapes with different materials.

## ✨ New Features

### 🔸 Multiple Shape Types
- **Circle** (`Bodies.circle`) - Uniform rolling, perfect for balls and wheels
- **Rectangle** (`Bodies.rectangle`) - Stable base, ideal for blocks and platforms  
- **Polygon** (`Bodies.polygon`) - Multi-sided shapes (default: hexagon)
- **Trapezoid** (`Bodies.trapezoid`) - Angled edges, great for ramps and wedges

### 🔸 Enhanced Tool API
```typescript
// New methods in MaterialBrushTool
tool.setShapeType('rectangle')  // Change shape type
tool.getCurrentShapeType()      // Get current shape
tool.getShapeInfo()            // Get shape details
```

### 🔸 New Shape Components
- `PhysicsRectangleShape` - Dedicated rectangle physics body
- `PhysicsPolygonShape` - Configurable polygon physics body
- Each shape renders with material-specific colors and labels

## 📁 File Structure

```
lib/
├── tools/
│   └── MaterialBrushTool.ts      # Enhanced with shape type support
└── shapes/
    ├── MetallicBallShape.tsx     # Original circle shape
    ├── PhysicsRectangleShape.tsx # New rectangle shape
    ├── PhysicsPolygonShape.tsx   # New polygon shape
    └── index.ts                  # Updated exports

components/
├── ui/
│   ├── MaterialSelector.tsx          # Original material selector
│   └── PhysicsShapeSelector.tsx      # New combined selector
└── canvas/
    ├── TldrawCanvasWithMaterialBrush.tsx    # Original implementation
    └── TldrawCanvasWithPhysicsShapes.tsx    # Enhanced implementation
```

## 🚀 Usage Examples

### Basic Shape Creation
```typescript
import { MaterialBrushTool } from '@/lib/tools'

// Set material and shape type
tool.setMaterial('steel')
tool.setShapeType('rectangle')

// Drag on canvas to create steel rectangle
```

### Using Enhanced Canvas Component
```tsx
import { TldrawCanvasWithPhysicsShapes } from '@/components/canvas/TldrawCanvasWithPhysicsShapes'

export function MyApp() {
  return (
    <TldrawCanvasWithPhysicsShapes />
  )
}
```

### Programmatic Control
```tsx
import { usePhysicsBrushControls } from '@/components/canvas/TldrawCanvasWithPhysicsShapes'

function ControlPanel() {
  const { setMaterial, setShapeType } = usePhysicsBrushControls()
  
  return (
    <div>
      <button onClick={() => setMaterial('aluminum')}>
        Use Aluminum
      </button>
      <button onClick={() => setShapeType('polygon')}>
        Create Polygons
      </button>
    </div>
  )
}
```

## 🎯 Matter.js Integration

Each shape type maps to specific Matter.js body creation methods:

| Shape Type | Matter.js Method | Use Case |
|------------|------------------|----------|
| Circle | `Bodies.circle(x, y, radius)` | Rolling objects, balls, wheels |
| Rectangle | `Bodies.rectangle(x, y, width, height)` | Blocks, platforms, walls |
| Polygon | `Bodies.polygon(x, y, sides, radius)` | Complex shapes, nuts, bolts |
| Trapezoid | `Bodies.trapezoid(x, y, width, height, slope)` | Ramps, wedges, slopes |

## 🎨 UI Components

### PhysicsShapeSelector
A tabbed interface combining material and shape selection:
- **Material Tab**: Choose between Steel, Aluminum, Copper, Iron
- **Shape Tab**: Select Circle, Rectangle, Polygon, or Trapezoid
- **Live Preview**: Shows current selection and Matter.js method

### Features
- Real-time material/shape switching
- Visual icons for each shape type
- Material property display (density, friction, restitution)
- Matter.js method reference
- Usage instructions

## 🔧 Technical Implementation

### Shape Type Detection
```typescript
private getShapeType(): string {
  const shapeTypeMap = {
    circle: 'metallic-ball',
    rectangle: 'physics-rectangle', 
    polygon: 'physics-polygon',
    trapezoid: 'physics-rectangle' // Reuses rectangle for now
  }
  return shapeTypeMap[this.currentShapeType]
}
```

### Dynamic Property Assignment
```typescript
// Add polygon-specific properties
const shapeProps = this.currentShapeType === 'polygon' 
  ? { ...baseProps, sides: 6 } // Default hexagon
  : baseProps
```

### Shape Registration
```typescript
const customShapeUtils = [
  MetallicBallShapeUtil,      // Circle physics bodies
  PhysicsRectangleShapeUtil,  // Rectangle physics bodies  
  PhysicsPolygonShapeUtil     // Polygon physics bodies
]
```

## 🎯 Next Steps

To further enhance the tool, consider:

1. **Trapezoid Shape**: Create dedicated `PhysicsTrapezoidShape` component
2. **Custom Polygons**: Allow users to specify number of sides (3-12)
3. **Compound Shapes**: Support for complex multi-body shapes
4. **Shape Templates**: Predefined shape configurations (gear, star, etc.)
5. **Physics Constraints**: Automatic constraint creation between shapes
6. **Material Editor**: Custom material property editing

## 🐛 Current Limitations

- Trapezoid currently uses rectangle shape (visual only)
- Polygon defaulted to hexagon (6 sides)
- No runtime side count modification for polygons
- Preview shapes use same visual as final shapes

## 📊 Performance Notes

- Each shape type is optimized for its specific use case
- Rectangle shapes have better collision performance than circles for static objects
- Polygon complexity affects physics calculation time
- Material properties are cached for better performance

This enhanced MaterialBrushTool provides a comprehensive physics shape creation system that leverages the full power of Matter.js body types while maintaining an intuitive user interface.
