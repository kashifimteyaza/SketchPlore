# Metallic Ball Material Brush - Implementation Guide

## Overview
This implementation creates a custom metallic ball shape with a material brush tool that allows users to create realistic metallic balls with different material properties (steel, aluminum, copper, iron).

## Files Created

### 1. `/lib/shapes/MetallicBallShape.tsx`
- **Purpose**: Defines the custom metallic ball shape for TLDRAW
- **Features**:
  - Four material types: steel, aluminum, copper, iron
  - Realistic visual appearance with metallic gradients
  - Material symbols (Fe, Al, Cu) displayed on balls
  - Physics properties (density, restitution, friction) stored in shape props

### 2. `/lib/tools/MaterialBrushTool.ts`
- **Purpose**: Custom tool for placing metallic balls
- **Features**:
  - Click anywhere to place a metallic ball
  - Switchable material types
  - Realistic material properties applied automatically
  - Cross cursor when active

### 3. `/components/ui/MaterialSelector.tsx`
- **Purpose**: UI component for selecting material types
- **Features**:
  - Visual material buttons with metallic appearance
  - Material properties display (density, friction, etc.)
  - Current material indicator
  - Usage instructions

### 4. `/components/canvas/TldrawCanvasWithMaterialBrush.tsx`
- **Purpose**: Example integration of all components
- **Features**:
  - Complete canvas setup with custom shapes and tools
  - Material selector panel
  - Usage instructions
  - Demonstration of how to control the material brush

## Integration with Physics System

### Grammar Recognition Update
The `interpretShapeAsPhysics` function in `/utils/physics/grammarRecognition.ts` has been updated to detect custom metallic balls:

```typescript
// Handle custom metallic ball shapes FIRST
if (type === "metallic-ball") {
  // Creates realistic Matter.js physics bodies with material properties
  // Converts real-world density (g/cm³) to Matter.js units
  // Applies proper restitution and friction values
}
```

### Physics Properties
Each material has realistic properties:
- **Steel**: Dense (7.8 g/cm³), high friction (0.8), medium bounce (0.3)
- **Aluminum**: Light (2.7 g/cm³), medium friction (0.6), good bounce (0.4)
- **Copper**: Heavy (8.9 g/cm³), very high friction (0.9), low bounce (0.2)
- **Iron**: Dense (7.9 g/cm³), high friction (0.85), low bounce (0.25)

## How to Use

### 1. Basic Setup
```typescript
import { TldrawCanvasWithMaterialBrush } from '@/components/canvas/TldrawCanvasWithMaterialBrush'

export default function App() {
  return <TldrawCanvasWithMaterialBrush />
}
```

### 2. Custom Integration
```typescript
import { Tldraw } from 'tldraw'
import { MetallicBallShapeUtil } from '@/lib/shapes/MetallicBallShape'
import { MaterialBrushTool } from '@/lib/tools/MaterialBrushTool'

const customShapeUtils = [MetallicBallShapeUtil]
const customTools = [MaterialBrushTool]

export function MyCanvas() {
  return (
    <Tldraw
      shapeUtils={customShapeUtils}
      tools={customTools}
      onMount={(editor) => {
        // Canvas ready
      }}
    />
  )
}
```

### 3. Material Control
```typescript
const { setMaterialBrushMaterial } = useMaterialBrushControls()

// Change material programmatically
setMaterialBrushMaterial('copper')
```

## Testing the Implementation

1. **Visual Test**: Metallic balls should appear with realistic metallic gradients and material symbols
2. **Physics Test**: Different materials should behave differently in physics simulations
3. **Tool Test**: Material brush should create balls when clicked
4. **Grammar Test**: Custom metallic balls should be detected by grammar recognition

## Benefits

1. **Realistic Physics**: Each material has scientifically accurate properties
2. **Visual Feedback**: Users can see the material type and properties
3. **Easy to Extend**: Adding new materials is straightforward
4. **Seamless Integration**: Works with existing physics grammar system
5. **Type Safety**: Full TypeScript support with proper typing

## Next Steps

To add more materials:
1. Add new material type to the type union in `MetallicBallShape.tsx`
2. Add material properties in `MaterialBrushTool.ts`
3. Add material colors and info in `MaterialSelector.tsx`
4. Update grammar recognition if needed

To add more custom shapes:
1. Create new shape util following the same pattern
2. Add to shape utils array
3. Update grammar recognition to handle the new shape
4. Create corresponding tools if needed

This creates a solid foundation for realistic material-based physics simulation in your TLDRAW application!
