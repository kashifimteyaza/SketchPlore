# Matter.js Export System - Implementation Guide

## Overview

SketchPlore's Matter.js export system is a sophisticated conversion engine that transforms Tldraw canvas sketches into fully functional physics simulations. The system handles complex physics body creation, constraint generation, environmental effects, and real-time physics preview capabilities.

## Export System Architecture

### Core Export Components
```
lib/export/
├── exportToMatter.ts           # Main export orchestrator
├── exportToHTML.ts             # HTML generation with embedded physics
├── bodyCreators.ts             # Physics body creation utilities
├── constraintHandlers.ts       # Constraint and connection logic
├── environmentalEffects.ts     # Friction zones, water zones
├── materialProperties.ts       # Material property definitions
└── physicsRenderer.ts          # Canvas rendering utilities
```

### Matter.js Integration Flow
```
Tldraw Shapes → Shape Analysis → Physics Body Creation → Constraint Generation → Environmental Effects → HTML Export
```

## 1. Main Export Orchestrator

### exportToMatter.ts - Core Engine

**Primary Export Function**:
```typescript
export function exportToMatter(
  shapes: any[], 
  engine?: any, 
  world?: any, 
  Bodies?: any, 
  Composite?: any, 
  Matter?: any
) {
  const exportResult = {
    bodies: [] as any[],
    constraints: [] as any[],
    anchorMap: {} as { [key: string]: any },
    frictionZones: [] as any[],
    waterZones: [] as any[],
    staticBodies: [] as any[],
    metadata: {
      totalBodies: 0,
      totalConstraints: 0,
      environmentalZones: 0,
      exportTimestamp: new Date().toISOString()
    }
  }

  // Sort shapes by processing priority
  const sortedShapes = sortShapesByPriority(shapes)
  
  // Process each shape type
  sortedShapes.forEach(shape => {
    try {
      switch (shape.type) {
        case 'metallic-ball':
          exportResult.bodies.push(createMetallicBall(shape, Bodies))
          break
          
        case 'physics-rectangle':
          exportResult.bodies.push(createPhysicsRectangle(shape, Bodies))
          break
          
        case 'physics-polygon':
          exportResult.bodies.push(createPhysicsPolygon(shape, Bodies))
          break
          
        case 'friction-zone':
          exportResult.frictionZones.push(createFrictionZone(shape))
          break
          
        case 'water-zone':
          exportResult.waterZones.push(createWaterZone(shape))
          break
          
        case 'water-body':
          exportResult.bodies.push(createWaterBody(shape, Bodies))
          break
          
        case 'dotted-path':
          const constraints = createConstraintPath(shape, exportResult.anchorMap, Bodies)
          exportResult.constraints.push(...constraints)
          break
          
        case 'draw':
          // Convert freehand drawings to static collision bodies
          const staticBody = convertDrawingToStaticBody(shape, Bodies)
          if (staticBody) exportResult.staticBodies.push(staticBody)
          break
          
        default:
          console.warn(`Unsupported shape type for physics export: ${shape.type}`)
      }
    } catch (error) {
      console.error(`Error processing shape ${shape.id}:`, error)
    }
  })
  
  // Update metadata
  exportResult.metadata.totalBodies = exportResult.bodies.length
  exportResult.metadata.totalConstraints = exportResult.constraints.length
  exportResult.metadata.environmentalZones = 
    exportResult.frictionZones.length + exportResult.waterZones.length
  
  return exportResult
}
```

**Shape Priority Sorting**:
```typescript
function sortShapesByPriority(shapes: any[]): any[] {
  const priorityOrder = {
    'draw': 1,           // Static collision bodies first
    'metallic-ball': 2,  // Physics bodies second
    'physics-rectangle': 2,
    'physics-polygon': 2,
    'water-body': 2,
    'friction-zone': 3,  // Environmental zones third
    'water-zone': 3,
    'dotted-path': 4     // Constraints last
  }
  
  return shapes.sort((a, b) => {
    const priorityA = priorityOrder[a.type] || 999
    const priorityB = priorityOrder[b.type] || 999
    return priorityA - priorityB
  })
}
```

## 2. Physics Body Creation System

### bodyCreators.ts - Advanced Body Generation

**Metallic Ball Creation**:
```typescript
export function createMetallicBall(shape: any, Bodies: any) {
  const radius = Math.min(shape.props.w, shape.props.h) / 2
  const centerX = shape.x + shape.props.w / 2
  const centerY = shape.y + shape.props.h / 2
  
  // Get material properties
  const material = shape.props.material || 'steel'
  const materialProps = getMaterialProperties(material)
  
  // Calculate realistic mass based on volume and density
  const volume = (4/3) * Math.PI * Math.pow(radius, 3) // Sphere volume
  const mass = materialProps.density * volume * 0.001 // Convert to kg
  
  const body = Bodies.circle(centerX, centerY, radius, {
    density: materialProps.density,
    friction: materialProps.friction,
    frictionStatic: materialProps.frictionStatic,
    frictionAir: materialProps.frictionAir,
    restitution: materialProps.restitution,
    
    // Visual properties
    render: {
      fillStyle: materialProps.color,
      strokeStyle: darkenColor(materialProps.color, 30),
      lineWidth: 2,
      sprite: {
        texture: getMaterialTexture(material),
        xScale: 1,
        yScale: 1
      }
    },
    
    // Custom physics properties
    label: `metallic-ball-${material}`,
    customData: {
      shapeId: shape.id,
      material: material,
      originalRadius: radius,
      mass: mass,
      surfaceArea: 4 * Math.PI * Math.pow(radius, 2)
    }
  })
  
  // Add temperature effects if specified
  if (shape.props.temperature) {
    applyTemperatureEffects(body, shape.props.temperature, material)
  }
  
  return body
}
```

**Physics Rectangle Creation**:
```typescript
export function createPhysicsRectangle(shape: any, Bodies: any) {
  const centerX = shape.x + shape.props.w / 2
  const centerY = shape.y + shape.props.h / 2
  
  const material = shape.props.material || 'steel'
  const materialProps = getMaterialProperties(material)
  
  // Calculate mass for rectangular body
  const volume = shape.props.w * shape.props.h * (shape.props.depth || 10) // Assume 10px depth
  const mass = materialProps.density * volume * 0.000001 // Convert to kg
  
  const body = Bodies.rectangle(centerX, centerY, shape.props.w, shape.props.h, {
    density: materialProps.density,
    friction: materialProps.friction,
    frictionStatic: materialProps.frictionStatic,
    frictionAir: materialProps.frictionAir,
    restitution: materialProps.restitution,
    
    render: {
      fillStyle: materialProps.color,
      strokeStyle: darkenColor(materialProps.color, 30),
      lineWidth: 2
    },
    
    label: `physics-rectangle-${material}`,
    customData: {
      shapeId: shape.id,
      material: material,
      dimensions: { w: shape.props.w, h: shape.props.h },
      mass: mass,
      surfaceArea: 2 * (shape.props.w * shape.props.h)
    }
  })
  
  // Apply rotation if specified
  if (shape.rotation && shape.rotation !== 0) {
    Body.setAngle(body, shape.rotation)
  }
  
  return body
}
```

**Advanced Polygon Creation**:
```typescript
export function createPhysicsPolygon(shape: any, Bodies: any) {
  const centerX = shape.x + shape.props.w / 2
  const centerY = shape.y + shape.props.h / 2
  const sides = shape.props.sides || 6
  const radius = Math.min(shape.props.w, shape.props.h) / 2
  
  const material = shape.props.material || 'steel'
  const materialProps = getMaterialProperties(material)
  
  // Calculate polygon area for mass calculation
  const area = 0.5 * sides * Math.pow(radius, 2) * Math.sin(2 * Math.PI / sides)
  const volume = area * (shape.props.depth || 10)
  const mass = materialProps.density * volume * 0.000001
  
  const body = Bodies.polygon(centerX, centerY, sides, radius, {
    density: materialProps.density,
    friction: materialProps.friction,
    frictionStatic: materialProps.frictionStatic,
    frictionAir: materialProps.frictionAir,
    restitution: materialProps.restitution,
    
    render: {
      fillStyle: materialProps.color,
      strokeStyle: darkenColor(materialProps.color, 30),
      lineWidth: 2
    },
    
    label: `physics-polygon-${sides}-${material}`,
    customData: {
      shapeId: shape.id,
      material: material,
      sides: sides,
      radius: radius,
      mass: mass,
      area: area
    }
  })
  
  return body
}
```

## 3. Constraint System

### constraintHandlers.ts - Advanced Connections

**Dotted Path Constraint Creation**:
```typescript
export function createConstraintPath(shape: any, anchorMap: any, Bodies: any) {
  const constraints: any[] = []
  const path = shape.props.segments || []
  
  if (path.length < 2) return constraints
  
  for (let i = 0; i < path.length - 1; i++) {
    const startPoint = path[i]
    const endPoint = path[i + 1]
    
    // Find or create anchor bodies at connection points
    const startAnchor = getOrCreateAnchor(startPoint, anchorMap, Bodies)
    const endAnchor = getOrCreateAnchor(endPoint, anchorMap, Bodies)
    
    // Calculate constraint properties
    const distance = Math.sqrt(
      Math.pow(endPoint.x - startPoint.x, 2) + 
      Math.pow(endPoint.y - startPoint.y, 2)
    )
    
    const constraintType = shape.props.constraintType || 'rope'
    const constraintProps = getConstraintProperties(constraintType)
    
    const constraint = Constraint.create({
      bodyA: startAnchor,
      bodyB: endAnchor,
      length: distance * constraintProps.lengthMultiplier,
      stiffness: constraintProps.stiffness,
      damping: constraintProps.damping,
      
      render: {
        visible: true,
        lineWidth: constraintProps.lineWidth,
        strokeStyle: constraintProps.color,
        type: constraintProps.renderType
      },
      
      label: `constraint-${constraintType}-${i}`,
      customData: {
        shapeId: shape.id,
        constraintType: constraintType,
        segmentIndex: i,
        originalLength: distance
      }
    })
    
    constraints.push(constraint)
  }
  
  return constraints
}
```

**Constraint Property Definitions**:
```typescript
function getConstraintProperties(type: string) {
  const constraintTypes = {
    rope: {
      stiffness: 0.8,
      damping: 0.1,
      lengthMultiplier: 1.0,
      lineWidth: 3,
      color: '#8B4513',
      renderType: 'line'
    },
    chain: {
      stiffness: 0.9,
      damping: 0.05,
      lengthMultiplier: 1.0,
      lineWidth: 4,
      color: '#696969',
      renderType: 'line'
    },
    spring: {
      stiffness: 0.3,
      damping: 0.2,
      lengthMultiplier: 0.8,
      lineWidth: 2,
      color: '#FF6347',
      renderType: 'spring'
    },
    rigid: {
      stiffness: 1.0,
      damping: 0.01,
      lengthMultiplier: 1.0,
      lineWidth: 5,
      color: '#2F4F4F',
      renderType: 'line'
    }
  }
  
  return constraintTypes[type] || constraintTypes.rope
}
```

## 4. Environmental Effects System

### environmentalEffects.ts - Advanced Environmental Physics

**Friction Zone Implementation**:
```typescript
export function createFrictionZone(shape: any) {
  const zone = {
    id: `friction_zone_${shape.id}`,
    type: 'friction-zone',
    bounds: {
      x: shape.x,
      y: shape.y,
      width: shape.props.w,
      height: shape.props.h
    },
    properties: {
      friction: shape.props.friction || 0.5,
      frictionAir: shape.props.frictionAir || 0.01,
      frictionStatic: shape.props.frictionStatic || 0.5,
      level: shape.props.frictionLevel || 'medium'
    },
    affectedBodies: new Set(),
    
    // Apply friction effect to body
    applyEffect: (body: any) => {
      if (zone.isBodyInZone(body)) {
        const originalFriction = body.customData?.originalFriction || body.friction
        const originalFrictionAir = body.customData?.originalFrictionAir || body.frictionAir
        
        // Store original values if not already stored
        if (!body.customData?.originalFriction) {
          body.customData = body.customData || {}
          body.customData.originalFriction = body.friction
          body.customData.originalFrictionAir = body.frictionAir
          body.customData.originalFrictionStatic = body.frictionStatic
        }
        
        // Apply zone friction
        Body.set(body, {
          friction: zone.properties.friction,
          frictionAir: zone.properties.frictionAir,
          frictionStatic: zone.properties.frictionStatic
        })
        
        zone.affectedBodies.add(body.id)
        
        // Add visual effect
        zone.addVisualEffect(body)
      } else if (zone.affectedBodies.has(body.id)) {
        // Restore original friction when leaving zone
        zone.removeEffect(body)
      }
    },
    
    removeEffect: (body: any) => {
      if (body.customData?.originalFriction !== undefined) {
        Body.set(body, {
          friction: body.customData.originalFriction,
          frictionAir: body.customData.originalFrictionAir,
          frictionStatic: body.customData.originalFrictionStatic
        })
      }
      
      zone.affectedBodies.delete(body.id)
      zone.removeVisualEffect(body)
    },
    
    isBodyInZone: (body: any) => {
      const bodyBounds = body.bounds
      return (
        bodyBounds.min.x < zone.bounds.x + zone.bounds.width &&
        bodyBounds.max.x > zone.bounds.x &&
        bodyBounds.min.y < zone.bounds.y + zone.bounds.height &&
        bodyBounds.max.y > zone.bounds.y
      )
    },
    
    addVisualEffect: (body: any) => {
      // Add friction particles or visual indicators
      if (body.render) {
        body.render.strokeStyle = zone.getFrictionColor()
        body.render.lineWidth = 3
      }
    },
    
    removeVisualEffect: (body: any) => {
      // Restore original visual appearance
      if (body.customData?.originalStrokeStyle) {
        body.render.strokeStyle = body.customData.originalStrokeStyle
        body.render.lineWidth = body.customData.originalLineWidth || 2
      }
    },
    
    getFrictionColor: () => {
      const colors = {
        light: '#87CEEB',
        medium: '#FFA500',
        heavy: '#B22222'
      }
      return colors[zone.properties.level] || colors.medium
    }
  }
  
  return zone
}
```

**Water Zone Implementation**:
```typescript
export function createWaterZone(shape: any) {
  const zone = {
    id: `water_zone_${shape.id}`,
    type: 'water-zone',
    bounds: {
      x: shape.x,
      y: shape.y,
      width: shape.props.w,
      height: shape.props.h
    },
    properties: {
      density: shape.props.density || 1.0,
      buoyancy: shape.props.buoyancy || 0.016,
      viscosity: shape.props.viscosity || 0.02,
      depth: shape.props.waterDepth || 'medium'
    },
    submergedBodies: new Map(),
    
    applyBuoyancy: (body: any, engine: any) => {
      if (zone.isBodyInWater(body)) {
        const submergedVolume = zone.calculateSubmergedVolume(body)
        const buoyancyForce = zone.calculateBuoyancyForce(submergedVolume)
        
        // Apply upward buoyancy force
        Body.applyForce(body, body.position, {
          x: 0,
          y: -buoyancyForce
        })
        
        // Apply water resistance (viscosity)
        const resistance = zone.calculateResistance(body)
        Body.applyForce(body, body.position, {
          x: -body.velocity.x * resistance,
          y: -body.velocity.y * resistance
        })
        
        zone.submergedBodies.set(body.id, {
          submergedVolume: submergedVolume,
          entryTime: Date.now(),
          waveEffect: zone.createWaveEffect(body)
        })
        
        zone.addWaterVisualEffect(body)
      } else if (zone.submergedBodies.has(body.id)) {
        zone.submergedBodies.delete(body.id)
        zone.removeWaterVisualEffect(body)
      }
    },
    
    calculateSubmergedVolume: (body: any) => {
      // Calculate what percentage of the body is underwater
      const bodyBounds = body.bounds
      const waterSurface = zone.bounds.y
      const waterBottom = zone.bounds.y + zone.bounds.height
      
      let submergedHeight = 0
      if (bodyBounds.max.y > waterSurface) {
        submergedHeight = Math.min(
          bodyBounds.max.y - Math.max(bodyBounds.min.y, waterSurface),
          waterBottom - waterSurface
        )
      }
      
      const bodyHeight = bodyBounds.max.y - bodyBounds.min.y
      const submergedRatio = submergedHeight / bodyHeight
      
      // Estimate body volume based on shape
      let volume = 0
      if (body.label.includes('circle')) {
        const radius = Math.sqrt(body.area / Math.PI)
        volume = (4/3) * Math.PI * Math.pow(radius, 3)
      } else {
        volume = body.area * 10 // Assume 10px depth for 2D shapes
      }
      
      return volume * submergedRatio
    },
    
    calculateBuoyancyForce: (submergedVolume: number) => {
      // F_buoyancy = ρ_fluid × g × V_submerged
      const gravity = 0.001 // Adjusted for Matter.js scale
      return zone.properties.density * gravity * submergedVolume * zone.properties.buoyancy
    },
    
    calculateResistance: (body: any) => {
      const velocity = Math.sqrt(body.velocity.x ** 2 + body.velocity.y ** 2)
      return zone.properties.viscosity * velocity * 0.01
    },
    
    isBodyInWater: (body: any) => {
      const bodyBounds = body.bounds
      return (
        bodyBounds.min.x < zone.bounds.x + zone.bounds.width &&
        bodyBounds.max.x > zone.bounds.x &&
        bodyBounds.min.y < zone.bounds.y + zone.bounds.height &&
        bodyBounds.max.y > zone.bounds.y
      )
    },
    
    createWaveEffect: (body: any) => {
      // Create ripple effect when body enters water
      return {
        ripples: [],
        splashParticles: [],
        timestamp: Date.now()
      }
    },
    
    addWaterVisualEffect: (body: any) => {
      // Add blue tint and water droplets
      if (body.render) {
        body.render.fillStyle = zone.addWaterTint(body.render.fillStyle)
      }
    },
    
    removeWaterVisualEffect: (body: any) => {
      // Restore original color
      if (body.customData?.originalFillStyle) {
        body.render.fillStyle = body.customData.originalFillStyle
      }
    },
    
    addWaterTint: (originalColor: string) => {
      // Add blue tint to show water interaction
      return blendColors(originalColor, '#4682B4', 0.3)
    }
  }
  
  return zone
}
```

## 5. Material Properties System

### materialProperties.ts - Realistic Physics Materials

**Comprehensive Material Database**:
```typescript
export interface MaterialProperties {
  density: number        // g/cm³
  friction: number       // Coefficient of friction
  frictionStatic: number // Static friction coefficient
  frictionAir: number    // Air resistance
  restitution: number    // Bounciness (0-1)
  color: string         // Visual color
  texture?: string      // Texture file path
  thermalConductivity?: number  // Heat transfer
  meltingPoint?: number         // Temperature at which material changes
  hardness?: number            // Mohs scale or similar
}

export const MATERIAL_DATABASE: Record<string, MaterialProperties> = {
  // Metals
  steel: {
    density: 7.85,
    friction: 0.8,
    frictionStatic: 0.9,
    frictionAir: 0.01,
    restitution: 0.3,
    color: '#C0C0C0',
    texture: '/textures/steel.jpg',
    thermalConductivity: 50,
    meltingPoint: 1538,
    hardness: 5.5
  },
  
  aluminum: {
    density: 2.70,
    friction: 0.6,
    frictionStatic: 0.7,
    frictionAir: 0.008,
    restitution: 0.4,
    color: '#A8A8A8',
    texture: '/textures/aluminum.jpg',
    thermalConductivity: 205,
    meltingPoint: 660,
    hardness: 3.0
  },
  
  copper: {
    density: 8.96,
    friction: 0.9,
    frictionStatic: 1.0,
    frictionAir: 0.012,
    restitution: 0.2,
    color: '#B87333',
    texture: '/textures/copper.jpg',
    thermalConductivity: 385,
    meltingPoint: 1085,
    hardness: 3.0
  },
  
  iron: {
    density: 7.87,
    friction: 0.85,
    frictionStatic: 0.95,
    frictionAir: 0.011,
    restitution: 0.25,
    color: '#646464',
    texture: '/textures/iron.jpg',
    thermalConductivity: 80,
    meltingPoint: 1538,
    hardness: 4.5
  },
  
  // Non-metals
  wood: {
    density: 0.6,
    friction: 0.7,
    frictionStatic: 0.8,
    frictionAir: 0.02,
    restitution: 0.4,
    color: '#8B4513',
    texture: '/textures/wood.jpg',
    thermalConductivity: 0.1,
    meltingPoint: 300, // Combustion point
    hardness: 2.0
  },
  
  rubber: {
    density: 1.5,
    friction: 1.2,
    frictionStatic: 1.4,
    frictionAir: 0.03,
    restitution: 0.8,
    color: '#2F2F2F',
    texture: '/textures/rubber.jpg',
    thermalConductivity: 0.16,
    meltingPoint: 200,
    hardness: 1.5
  },
  
  glass: {
    density: 2.5,
    friction: 0.4,
    frictionStatic: 0.5,
    frictionAir: 0.005,
    restitution: 0.1,
    color: '#E6F3FF',
    texture: '/textures/glass.jpg',
    thermalConductivity: 1.0,
    meltingPoint: 1700,
    hardness: 6.0
  },
  
  // Composites
  carbon_fiber: {
    density: 1.6,
    friction: 0.5,
    frictionStatic: 0.6,
    frictionAir: 0.005,
    restitution: 0.3,
    color: '#1C1C1C',
    texture: '/textures/carbon_fiber.jpg',
    thermalConductivity: 100,
    meltingPoint: 3550,
    hardness: 7.0
  }
}

export function getMaterialProperties(material: string): MaterialProperties {
  return MATERIAL_DATABASE[material] || MATERIAL_DATABASE.steel
}
```

## 6. HTML Export System

### exportToHTML.ts - Complete Physics Simulation Export

**HTML Generation with Embedded Physics**:
```typescript
export function exportToHTML(shapes: any[], title: string = 'Physics Simulation'): string {
  const physicsData = exportToMatter(shapes)
  
  const htmlTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js"></script>
    <style>
        ${generateCSS()}
    </style>
</head>
<body>
    <div id="physics-container">
        <canvas id="physics-canvas"></canvas>
        <div id="controls">
            ${generateControlsHTML()}
        </div>
        <div id="info-panel">
            ${generateInfoPanelHTML(physicsData)}
        </div>
    </div>
    
    <script>
        ${generatePhysicsScript(physicsData)}
    </script>
</body>
</html>`

  return htmlTemplate
}
```

**Physics Script Generation**:
```typescript
function generatePhysicsScript(physicsData: any): string {
  return `
// Matter.js Physics Simulation
const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint, Constraint, Body } = Matter;

// Create engine
const engine = Engine.create();
const world = engine.world;

// Create renderer
const canvas = document.getElementById('physics-canvas');
const render = Render.create({
    element: document.getElementById('physics-container'),
    canvas: canvas,
    engine: engine,
    options: {
        width: 800,
        height: 600,
        wireframes: false,
        background: '#f0f0f0',
        showAngleIndicator: true,
        showVelocity: true,
        showDebug: false
    }
});

// Physics bodies data
const bodiesData = ${JSON.stringify(physicsData.bodies, null, 2)};
const constraintsData = ${JSON.stringify(physicsData.constraints, null, 2)};
const frictionZonesData = ${JSON.stringify(physicsData.frictionZones, null, 2)};
const waterZonesData = ${JSON.stringify(physicsData.waterZones, null, 2)};

// Create physics bodies
const bodies = [];
bodiesData.forEach(bodyData => {
    let body;
    
    switch(bodyData.type) {
        case 'circle':
            body = Bodies.circle(bodyData.x, bodyData.y, bodyData.radius, bodyData.options);
            break;
        case 'rectangle':
            body = Bodies.rectangle(bodyData.x, bodyData.y, bodyData.width, bodyData.height, bodyData.options);
            break;
        case 'polygon':
            body = Bodies.polygon(bodyData.x, bodyData.y, bodyData.sides, bodyData.radius, bodyData.options);
            break;
    }
    
    if (body) {
        bodies.push(body);
    }
});

// Create constraints
const constraints = [];
constraintsData.forEach(constraintData => {
    const constraint = Constraint.create(constraintData);
    constraints.push(constraint);
});

// Add everything to world
Composite.add(world, [...bodies, ...constraints]);

// Create environmental zones
const environmentalZones = {
    friction: frictionZonesData,
    water: waterZonesData
};

// Environmental effects update function
function updateEnvironmentalEffects() {
    bodies.forEach(body => {
        // Check friction zones
        environmentalZones.friction.forEach(zone => {
            if (zone.applyEffect) {
                zone.applyEffect(body);
            }
        });
        
        // Check water zones  
        environmentalZones.water.forEach(zone => {
            if (zone.applyBuoyancy) {
                zone.applyBuoyancy(body, engine);
            }
        });
    });
}

// Add mouse control
const mouse = Mouse.create(render.canvas);
const mouseConstraint = MouseConstraint.create(engine, {
    mouse: mouse,
    constraint: {
        stiffness: 0.2,
        render: {
            visible: false
        }
    }
});

Composite.add(world, mouseConstraint);

// Keep the mouse in sync with rendering
render.mouse = mouse;

// Run the physics engine
const runner = Runner.create();
Runner.run(runner, engine);

// Start rendering
Render.run(render);

// Update environmental effects continuously
setInterval(updateEnvironmentalEffects, 16); // 60 FPS

// Controls
function resetSimulation() {
    // Reset all bodies to original positions
    bodies.forEach((body, index) => {
        const originalData = bodiesData[index];
        Body.setPosition(body, { x: originalData.x, y: originalData.y });
        Body.setVelocity(body, { x: 0, y: 0 });
        Body.setAngle(body, 0);
        Body.setAngularVelocity(body, 0);
    });
}

function toggleGravity() {
    world.gravity.y = world.gravity.y === 0 ? 1 : 0;
}

function addRandomBody() {
    const x = Math.random() * 800;
    const y = 50;
    const radius = 20 + Math.random() * 30;
    
    const newBody = Bodies.circle(x, y, radius, {
        density: 0.001,
        friction: 0.5,
        restitution: 0.8,
        render: {
            fillStyle: '#' + Math.floor(Math.random()*16777215).toString(16)
        }
    });
    
    Composite.add(world, newBody);
    bodies.push(newBody);
}

// Bind control events
document.getElementById('reset-btn').addEventListener('click', resetSimulation);
document.getElementById('gravity-btn').addEventListener('click', toggleGravity);
document.getElementById('add-body-btn').addEventListener('click', addRandomBody);

// Performance monitoring
let lastTime = performance.now();
let frameCount = 0;
let fps = 0;

function updateFPS() {
    frameCount++;
    const currentTime = performance.now();
    
    if (currentTime - lastTime >= 1000) {
        fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
        document.getElementById('fps-counter').textContent = fps + ' FPS';
        frameCount = 0;
        lastTime = currentTime;
    }
    
    requestAnimationFrame(updateFPS);
}

updateFPS();

console.log('Physics simulation loaded successfully!');
console.log('Bodies:', bodies.length);
console.log('Constraints:', constraints.length);
console.log('Environmental zones:', environmentalZones.friction.length + environmentalZones.water.length);
`
}
```

## 7. Advanced Features

### Real-Time Physics Preview

**Live Preview Integration**:
```typescript
export class PhysicsPreviewRenderer {
  private engine: Engine
  private render: Render
  private runner: Runner
  private isRunning: boolean = false
  
  constructor(canvas: HTMLCanvasElement) {
    this.engine = Engine.create()
    this.render = Render.create({
      canvas: canvas,
      engine: this.engine,
      options: {
        width: canvas.width,
        height: canvas.height,
        wireframes: false,
        background: 'transparent',
        showAngleIndicator: false,
        showVelocity: false
      }
    })
    
    this.runner = Runner.create()
  }
  
  updateFromShapes(shapes: any[]) {
    // Clear existing world
    Composite.clear(this.engine.world, false)
    
    // Convert shapes to physics bodies
    const physicsData = exportToMatter(shapes)
    
    // Add new bodies
    physicsData.bodies.forEach(body => {
      Composite.add(this.engine.world, body)
    })
    
    // Add constraints
    physicsData.constraints.forEach(constraint => {
      Composite.add(this.engine.world, constraint)
    })
    
    // Setup environmental zones
    this.setupEnvironmentalZones(physicsData.frictionZones, physicsData.waterZones)
  }
  
  start() {
    if (!this.isRunning) {
      Runner.run(this.runner, this.engine)
      Render.run(this.render)
      this.isRunning = true
    }
  }
  
  stop() {
    if (this.isRunning) {
      Runner.stop(this.runner)
      Render.stop(this.render)
      this.isRunning = false
    }
  }
  
  private setupEnvironmentalZones(frictionZones: any[], waterZones: any[]) {
    // Create update loop for environmental effects
    const updateEnvironment = () => {
      if (!this.isRunning) return
      
      const allBodies = Composite.allBodies(this.engine.world)
      
      allBodies.forEach(body => {
        frictionZones.forEach(zone => zone.applyEffect?.(body))
        waterZones.forEach(zone => zone.applyBuoyancy?.(body, this.engine))
      })
      
      requestAnimationFrame(updateEnvironment)
    }
    
    updateEnvironment()
  }
}
```

## 8. Performance Optimizations

### Efficient Body Management

**Body Pooling System**:
```typescript
class BodyPool {
  private circleBodies: any[] = []
  private rectangleBodies: any[] = []
  private polygonBodies: any[] = []
  
  getCircleBody(x: number, y: number, radius: number, options: any) {
    let body = this.circleBodies.pop()
    
    if (!body) {
      body = Bodies.circle(x, y, radius, options)
    } else {
      Body.setPosition(body, { x, y })
      Body.setAngle(body, 0)
      Body.setVelocity(body, { x: 0, y: 0 })
      // Update properties
      Object.assign(body, options)
    }
    
    return body
  }
  
  recycleBody(body: any) {
    // Reset body state
    Body.setPosition(body, { x: 0, y: 0 })
    Body.setVelocity(body, { x: 0, y: 0 })
    Body.setAngle(body, 0)
    Body.setAngularVelocity(body, 0)
    
    // Return to appropriate pool
    if (body.circleRadius) {
      this.circleBodies.push(body)
    } else if (body.vertices.length === 4) {
      this.rectangleBodies.push(body)
    } else {
      this.polygonBodies.push(body)
    }
  }
}
```

### Memory Management

**Cleanup Utilities**:
```typescript
export function cleanupPhysicsSimulation(engine: Engine) {
  // Remove all bodies
  const allBodies = Composite.allBodies(engine.world)
  Composite.remove(engine.world, allBodies)
  
  // Remove all constraints
  const allConstraints = Composite.allConstraints(engine.world)
  Composite.remove(engine.world, allConstraints)
  
  // Clear engine
  Engine.clear(engine)
  
  // Force garbage collection if available
  if (window.gc) {
    window.gc()
  }
}
```

This comprehensive Matter.js export system transforms SketchPlore sketches into sophisticated physics simulations with realistic material properties, environmental effects, and advanced constraint systems.
