
// This module implements enhanced physics grammar recognition for shapes
export interface PhysicsGrammarElement {
  type: string
  description: string
  matterJsCode: string
  properties: any
  confidence: number
}
export function recognizePhysicsGrammar(shapes: any[]): PhysicsGrammarElement[] {
  console.log("[GRAMMAR] Starting enhanced physics grammar recognition...")
  console.log("[GRAMMAR] 🔍 DEBUG: Received shapes:", shapes.length)
  
  // Debug each shape in detail
  shapes.forEach((shape, i) => {
    console.log(`[GRAMMAR] 📊 Shape ${i}:`, {
      id: shape.id,
      type: shape.type,
      geo: shape.props?.geo,
      hasProps: !!shape.props,
      propsKeys: shape.props ? Object.keys(shape.props) : [],
      position: { x: shape.x, y: shape.y },
      dimensions: { w: shape.props?.w, h: shape.props?.h },
      fullShape: shape
    })
  })
  
  const elements: PhysicsGrammarElement[] = []

  shapes.forEach((shape, index) => {
    console.log(`[GRAMMAR] Analyzing shape ${index}:`, shape.type, shape.props?.geo)

    // Detect hand-drawn shapes first
    const handDrawnElement = detectHandDrawnPhysics(shape, index)
    if (handDrawnElement) {
      elements.push(handDrawnElement)
      console.log(`[GRAMMAR] ✅ Hand-drawn physics detected: ${handDrawnElement.type}`)
    }

    // Then detect geometric shapes
    const geometricElement = interpretShapeAsPhysics(shape, index)
    if (geometricElement) {
      elements.push(geometricElement)
      console.log(`[GRAMMAR] ✅ Geometric physics detected: ${geometricElement.type}`)
    } else {
      console.log(`[GRAMMAR] ❌ No geometric physics detected for shape ${index}`)
    }
  })

  // Analyze spatial relationships for complex physics
  const relationships = analyzeShapeRelationships(shapes)
  elements.push(...relationships)

  console.log(`[GRAMMAR] 🎯 Recognition complete. Found ${elements.length} physics elements`)
  console.log(`[GRAMMAR] 📋 Elements:`, elements.map(e => e.type))
  return elements
}

function detectHandDrawnPhysics(shape: any, index: number): PhysicsGrammarElement | null {
  const { type, props, x, y } = shape

  // Detect hand-drawn elements (draw type in tldraw)
  if (type === "draw") {
    const segments = shape.props?.segments || []
    const points = segments.flatMap((seg: any) => seg.points || [])

    if (points.length > 0) {
      // Analyze the drawing pattern
      const pattern = analyzeDrawingPattern(points)

      if (pattern === "zigzag") {
        return {
          type: "damping_friction",
          description: "Hand-drawn zigzag lines create friction/damping in gameplay",
          matterJsCode: `Bodies.rectangle(${x}, ${y}, 100, 20, { 
            frictionAir: 0.1, 
            friction: 0.8,
            render: { fillStyle: '${props.color || "#8b4513"}' }
          })`,
          properties: {
            frictionAir: 0.1,
            friction: 0.8,
            isDamping: true,
          },
          confidence: 85,
        }
      } else if (pattern === "wavy") {
        return {
          type: "hanging_rope",
          description: "Hand-drawn wavy line creates hanging rope constraint",
          matterJsCode: `Constraint.create({
            pointA: { x: ${x}, y: ${y} },
            pointB: { x: ${x + 100}, y: ${y + 100} },
            length: 100,
            stiffness: 0.8,
            render: { visible: true, strokeStyle: '${props.color || "#654321"}' }
          })`,
          properties: {
            isRope: true,
            stiffness: 0.8,
          },
          confidence: 80,
        }
      } else if (pattern === "spiral") {
        return {
          type: "rotational_motion",
          description: "Hand-drawn spiral introduces rotational motion",
          matterJsCode: `Bodies.circle(${x}, ${y}, 30, {
            angularVelocity: 0.1,
            render: { fillStyle: '${props.color || "#9b59b6"}' }
          })`,
          properties: {
            angularVelocity: 0.1,
            isRotational: true,
          },
          confidence: 90,
        }
      } else if (pattern === "rough_circle") {
        return {
          type: "bouncing_ball",
          description: "Hand-drawn circle creates bouncing ball physics",
          matterJsCode: `Bodies.circle(${x + 50}, ${y + 50}, 25, {
            restitution: 0.8,
            friction: 0.1,
            render: { fillStyle: '${props.color || "#e74c3c"}' }
          })`,
          properties: {
            restitution: 0.8,
            friction: 0.1,
            isBall: true,
          },
          confidence: 85,
        }
      } else if (pattern === "rough_rectangle") {
        return {
          type: "physics_box",
          description: "Hand-drawn rectangle creates physics box",
          matterJsCode: `Bodies.rectangle(${x + 50}, ${y + 25}, 100, 50, {
            restitution: 0.3,
            friction: 0.8,
            render: { fillStyle: '${props.color || "#3498db"}' }
          })`,
          properties: {
            restitution: 0.3,
            friction: 0.8,
            isBox: true,
          },
          confidence: 80,
        }
      }
    }
  }

  // Detect arrow shapes for force direction
  if (type === "arrow") {
    return {
      type: "force_direction",
      description: "Arrow indicates force direction and magnitude",
      matterJsCode: `// Apply force in direction: angle ${shape.rotation || 0}
Body.applyForce(targetBody, targetBody.position, {
  x: Math.cos(${shape.rotation || 0}) * 0.01,
  y: Math.sin(${shape.rotation || 0}) * 0.01
})`,
      properties: {
        forceDirection: shape.rotation || 0,
        forceMagnitude: 0.01,
        isForce: true,
      },
      confidence: 95,
    }
  }

  return null
}

function analyzeDrawingPattern(points: any[]): string {
  if (points.length < 3) return "unknown"

  // Calculate direction changes to detect patterns
  const directionChanges = []
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1]
    const curr = points[i]
    const next = points[i + 1]

    const angle1 = Math.atan2(curr.y - prev.y, curr.x - prev.x)
    const angle2 = Math.atan2(next.y - curr.y, next.x - curr.x)
    const angleDiff = Math.abs(angle2 - angle1)

    directionChanges.push(angleDiff)
  }

  const avgDirectionChange = directionChanges.reduce((a, b) => a + b, 0) / directionChanges.length
  const maxDirectionChange = Math.max(...directionChanges)

  // Pattern detection based on direction changes
  if (avgDirectionChange > 1.5 && directionChanges.length > 5) {
    return "zigzag"
  } else if (avgDirectionChange > 0.8 && avgDirectionChange < 1.5) {
    return "wavy"
  } else if (maxDirectionChange > 3 && points.length > 10) {
    return "spiral"
  } else if (isRoughlyCircular(points)) {
    return "rough_circle"
  } else if (isRoughlyRectangular(points)) {
    return "rough_rectangle"
  }

  return "freeform"
}

function isRoughlyCircular(points: any[]): boolean {
  if (points.length < 8) return false

  // Calculate center
  const centerX = points.reduce((sum, p) => sum + p.x, 0) / points.length
  const centerY = points.reduce((sum, p) => sum + p.y, 0) / points.length

  // Calculate distances from center
  const distances = points.map((p) => Math.sqrt(Math.pow(p.x - centerX, 2) + Math.pow(p.y - centerY, 2)))

  const avgDistance = distances.reduce((a, b) => a + b, 0) / distances.length
  const variance = distances.reduce((sum, d) => sum + Math.pow(d - avgDistance, 2), 0) / distances.length

  // If variance is low relative to average distance, it's roughly circular
  return variance < avgDistance * 0.3
}

function isRoughlyRectangular(points: any[]): boolean {
  if (points.length < 4) return false

  // Find bounding box
  const minX = Math.min(...points.map((p) => p.x))
  const maxX = Math.max(...points.map((p) => p.x))
  const minY = Math.min(...points.map((p) => p.y))
  const maxY = Math.max(...points.map((p) => p.y))

  // Check if most points are near the edges
  let edgePoints = 0
  const tolerance = 10

  points.forEach((p) => {
    if (
      Math.abs(p.x - minX) < tolerance ||
      Math.abs(p.x - maxX) < tolerance ||
      Math.abs(p.y - minY) < tolerance ||
      Math.abs(p.y - maxY) < tolerance
    ) {
      edgePoints++
    }
  })

  return edgePoints / points.length > 0.7
}

function interpretShapeAsPhysics(shape: any, index: number): PhysicsGrammarElement | null {
  const { type, props, x, y } = shape
  
  console.log(`[GRAMMAR] 🔬 interpretShapeAsPhysics for shape ${index}:`)
  console.log(`[GRAMMAR]    type: "${type}"`)
  console.log(`[GRAMMAR]    props?.geo: "${props?.geo}"`)
  console.log(`[GRAMMAR]    props:`, props)

  // Handle custom metallic ball shapes FIRST
  if (type === "metallic-ball") {
    console.log(`[GRAMMAR] ✅ Detected custom metallic ball - ${props.material}`)
    
    const centerX = x + (props.w || 40) / 2
    const centerY = y + (props.h || 40) / 2
    const radius = Math.min(props.w || 40, props.h || 40) / 2
    
    const materialColors: { [key: string]: string } = {
      steel: '#C0C0C0',
      aluminum: '#A8A8A8',
      copper: '#B87333',
      iron: '#646464',
      wood: '#8B4513'
    }
    
    const materialColor = materialColors[props.material] || '#C0C0C0'
    
    return {
      type: "metallic_ball",
      description: `${props.material} ball with realistic material properties (density: ${props.density} g/cm³, friction: ${props.friction}, bounce: ${props.restitution})`,
      matterJsCode: `Bodies.circle(${centerX}, ${centerY}, ${radius}, {
        density: ${props.density / 1000}, // Scale for Matter.js (convert g/cm³ to Matter.js units)
        restitution: ${props.restitution},
        friction: ${props.friction},
        render: {
          fillStyle: '${materialColor}',
          strokeStyle: '${materialColor}aa',
          lineWidth: 2
        }
      })`,
      properties: {
        material: props.material,
        density: props.density,
        restitution: props.restitution,
        friction: props.friction,
        isMetallicBall: true,
        radius: radius,
        realWorldDensity: `${props.density} g/cm³`,
        physicsType: 'realistic_metal'
      },
      confidence: 98
    }
  }

  // Handle custom physics rectangle shapes
  if (type === "physics-rectangle") {
    console.log(`[GRAMMAR] ✅ Detected custom physics rectangle - ${props.material}`)
    
    const centerX = x + (props.w || 40) / 2
    const centerY = y + (props.h || 40) / 2
    
    const materialColors: { [key: string]: string } = {
      steel: '#C0C0C0',
      aluminum: '#A8A8A8',
      copper: '#B87333',
      iron: '#646464',
      wood: '#8B4513'
    }
    
    const materialColor = materialColors[props.material] || '#C0C0C0'
    
    return {
      type: "physics_rectangle",
      description: `${props.material} rectangle with realistic material properties (density: ${props.density} g/cm³, friction: ${props.friction}, bounce: ${props.restitution})`,
      matterJsCode: `Bodies.rectangle(${centerX}, ${centerY}, ${props.w || 40}, ${props.h || 40}, {
        density: ${props.density / 1000}, // Scale for Matter.js (convert g/cm³ to Matter.js units)
        restitution: ${props.restitution},
        friction: ${props.friction},
        render: {
          fillStyle: '${materialColor}',
          strokeStyle: '${materialColor}aa',
          lineWidth: 2
        }
      })`,
      properties: {
        material: props.material,
        density: props.density,
        restitution: props.restitution,
        friction: props.friction,
        isPhysicsRectangle: true,
        width: props.w || 40,
        height: props.h || 40,
        realWorldDensity: `${props.density} g/cm³`,
        physicsType: 'realistic_metal'
      },
      confidence: 98
    }
  }

  // Handle custom physics polygon shapes
  if (type === "physics-polygon") {
    console.log(`[GRAMMAR] ✅ Detected custom physics polygon - ${props.material} (${props.sides} sides)`)
    
    const centerX = x + (props.w || 40) / 2
    const centerY = y + (props.h || 40) / 2
    const radius = Math.min(props.w || 40, props.h || 40) / 2
    const sides = props.sides || 6
    
    const materialColors: { [key: string]: string } = {
      steel: '#C0C0C0',
      aluminum: '#A8A8A8',
      copper: '#B87333',
      iron: '#646464',
      wood: '#8B4513'
    }
    
    const materialColor = materialColors[props.material] || '#C0C0C0'
    
    return {
      type: "physics_polygon",
      description: `${props.material} ${sides}-sided polygon with realistic material properties (density: ${props.density} g/cm³, friction: ${props.friction}, bounce: ${props.restitution})`,
      matterJsCode: `Bodies.polygon(${centerX}, ${centerY}, ${sides}, ${radius}, {
        density: ${props.density / 1000}, // Scale for Matter.js (convert g/cm³ to Matter.js units)
        restitution: ${props.restitution},
        friction: ${props.friction},
        render: {
          fillStyle: '${materialColor}',
          strokeStyle: '${materialColor}aa',
          lineWidth: 2
        }
      })`,
      properties: {
        material: props.material,
        density: props.density,
        restitution: props.restitution,
        friction: props.friction,
        isPhysicsPolygon: true,
        sides: sides,
        radius: radius,
        realWorldDensity: `${props.density} g/cm³`,
        physicsType: 'realistic_metal'
      },
      confidence: 98
    }
  }

  if (type === "geo") {
    console.log(`[GRAMMAR] 🎯 Processing geo shape with geo="${props?.geo}"`)
    
    // CIRCLES AND ELLIPSES
    if (props?.geo === "ellipse" || props?.geo === "circle") {
      console.log(`[GRAMMAR] ✅ Detected circle/ellipse`)
      const radius = Math.min(props.w || 40, props.h || 40) / 2
      const centerX = x + (props.w || 40) / 2
      const centerY = y + (props.h || 40) / 2
      const isBall = centerY < 200

      return {
        type: isBall ? "bouncing_ball" : "wheel",
        description: `Circle interpreted as ${isBall ? "bouncing ball with gravity" : "wheel for rolling"}`,
        matterJsCode: `Bodies.circle(${centerX}, ${centerY}, ${radius}, { 
          restitution: ${isBall ? "0.8" : "0.3"}, 
          friction: ${isBall ? "0.1" : "0.8"}, 
          density: 0.001,
          render: { 
            fillStyle: '${props.color || "#e74c3c"}',
            strokeStyle: '${props.color || "#c0392b"}',
            lineWidth: 2
          }
        })`,
        properties: {
          restitution: isBall ? 0.8 : 0.3,
          friction: isBall ? 0.1 : 0.8,
          density: 0.001,
          isBall,
        },
        confidence: 90,
      }
    } 
    // RECTANGLES
    else if (props?.geo === "rectangle") {
      console.log(`[GRAMMAR] ✅ Detected rectangle`)
      const w = props.w || 50
      const h = props.h || 50
      const centerX = x + w / 2
      const centerY = y + h / 2
      const aspectRatio = w / h

      if (aspectRatio > 3) {
        return {
          type: "platform",
          description: "Long rectangle interpreted as static platform or see-saw plank",
          matterJsCode: `Bodies.rectangle(${centerX}, ${centerY}, ${w}, ${h}, { 
            isStatic: ${centerY > 400 ? "true" : "false"}, 
            friction: 0.9,
            render: { 
              fillStyle: '${props.color || "#8b4513"}',
              strokeStyle: '${props.color || "#654321"}',
              lineWidth: 2
            }
          })`,
          properties: {
            isStatic: centerY > 400,
            friction: 0.9,
            isPlatform: true,
          },
          confidence: 85,
        }
      } else {
        return {
          type: "box",
          description: "Rectangle interpreted as movable box",
          matterJsCode: `Bodies.rectangle(${centerX}, ${centerY}, ${w}, ${h}, { 
            restitution: 0.3, 
            friction: 0.8, 
            density: 0.002,
            render: { 
              fillStyle: '${props.color || "#3498db"}',
              strokeStyle: '${props.color || "#2980b9"}',
              lineWidth: 2
            }
          })`,
          properties: {
            restitution: 0.3,
            friction: 0.8,
            density: 0.002,
          },
          confidence: 80,
        }
      }
    } 
    // TRIANGLES - FIX: TLDraw uses "diamond" not "triangle"!
    else if (props?.geo === "triangle" || props?.geo === "diamond") {
      console.log(`[GRAMMAR] ✅ Detected triangle/diamond - processing as triangle...`)
      
      // 🔺 TRIANGLE DEEP DEBUG - Extract all orientation data
      const w = props.w || 50
      const h = props.h || 50
      const centerX = x + w / 2
      const centerY = y + h / 2
      const rotation = shape.rotation || 0  // Critical: Extract rotation from Tldraw
      const size = Math.min(w, h)
      const color = props.color || "#2c3e50"
      
      console.log(`🔺 TRIANGLE DEEP DEBUG:`)
      console.log(`  - Original shape ID: ${shape.id}`)
      console.log(`  - Position: (${x}, ${y})`)
      console.log(`  - Dimensions: ${w}×${h}px`)
      console.log(`  - Center: (${centerX}, ${centerY})`)
      console.log(`  - Rotation: ${rotation} radians (${(rotation * 180 / Math.PI).toFixed(2)}°)`)
      console.log(`  - Size category: ${size}`)
      console.log(`  - Fill: ${props.fill}`)
      console.log(`  - Full shape:`, JSON.stringify(shape, null, 2))
      
      // Calculate triangle vertices based on actual orientation
      console.log(`🔺 TRIANGLE BOUNDS:`)
      console.log(`  - Top-left: (${x}, ${y})`)
      console.log(`  - Bottom-right: (${x + w}, ${y + h})`)
      console.log(`  - Width: ${w}, Height: ${h}`)
      
      // Calculate triangle vertices for proper orientation
      const halfWidth = w / 2
      const halfHeight = h / 2
      
      // Default triangle vertices (pointing up)
      let vertices = [
        { x: centerX, y: centerY - halfHeight },           // Top point
        { x: centerX - halfWidth, y: centerY + halfHeight }, // Bottom left  
        { x: centerX + halfWidth, y: centerY + halfHeight }  // Bottom right
      ]
      
      // Apply rotation if present
      if (rotation !== 0) {
        console.log(`🔺 TRIANGLE ROTATION: Applying ${rotation} radians rotation`)
        const cos = Math.cos(rotation)
        const sin = Math.sin(rotation)
        
        vertices = vertices.map(vertex => ({
          x: centerX + (vertex.x - centerX) * cos - (vertex.y - centerY) * sin,
          y: centerY + (vertex.x - centerX) * sin + (vertex.y - centerY) * cos
        }))
      }
      
      console.log(`🔺 TRIANGLE VERTICES:`, vertices)
      
      // Create vertices string for Matter.js
      const verticesString = vertices.map(v => `{x: ${v.x.toFixed(2)}, y: ${v.y.toFixed(2)}}`).join(', ')
      
      console.log(`[GRAMMAR] Triangle details: size=${size}, w=${w}, h=${h}, center=(${centerX}, ${centerY})`)

      // SIZE-BASED BEHAVIOR with PROPER ORIENTATION
      if (size > 100) {
        console.log(`[GRAMMAR] Large triangle detected (size=${size})`)
        // LARGE TRIANGLES = MOUNTAIN OBSTACLES with proper orientation
        return {
          type: "mountain_obstacle",
          description: "Large triangle creates mountain/obstacle - objects bounce off dramatically",
          matterJsCode: `Bodies.fromVertices(${centerX}, ${centerY}, [${verticesString}], { 
            isStatic: true,
            restitution: 1.5,
            friction: 0.2,
            render: { 
              fillStyle: '${color}',
              strokeStyle: '#34495e',
              lineWidth: 3
            }
          })`,
          properties: {
            isStatic: true,
            isMountain: true,
            restitution: 1.5,
            size: "large",
          },
          confidence: 92,
        }
      } else if (size < 30) {
        console.log(`[GRAMMAR] Small triangle detected (size=${size})`)
        // SMALL TRIANGLES = PRECISION PIVOTS with proper orientation
        return {
          type: "precision_fulcrum",
          description: "Small triangle creates precise pivot point for delicate balance",
          matterJsCode: `Bodies.fromVertices(${centerX}, ${centerY}, [${verticesString}], { 
            isStatic: true,
            friction: 0.1,
            render: { 
              fillStyle: '${color}',
              strokeStyle: '#1a252f',
              lineWidth: 1
            }
          })`,
          properties: {
            isStatic: true,
            isPrecisionPivot: true,
            friction: 0.1,
            size: "small",
          },
          confidence: 88,
        }
      }

      console.log(`[GRAMMAR] Medium triangle detected (size=${size}) - using default static fulcrum`)
      // Default behavior for medium-sized triangles is a static object with proper orientation
      return {
        type: "fulcrum",
        description: "Triangle interpreted as a static object or fulcrum",
        matterJsCode: `Bodies.fromVertices(${centerX}, ${centerY}, [${verticesString}], { 
          isStatic: true,
          render: { 
            fillStyle: '${color}',
            strokeStyle: '#1a252f',
            lineWidth: 2
          }
        })`,
        properties: {
          isStatic: true,
          isFulcrum: true,
          size: "medium",
        },
        confidence: 85,
      }
    } 
    // HEARTS - Special handling for heart shapes
    else if (props?.geo === "heart") {
      console.log(`[GRAMMAR] ✅ Detected heart shape`)
      const w = props.w || 50
      const h = props.h || 50
      const centerX = x + w / 2
      const centerY = y + h / 2
      const size = Math.min(w, h)
      
      // Hearts should be dynamic objects with heart-like visual rendering
      return {
        type: "bouncing_heart",
        description: "Heart shape interpreted as a bouncy, dynamic object with heart-like appearance",
        matterJsCode: `Bodies.circle(${centerX}, ${centerY}, ${size / 2}, { 
          restitution: 0.6, 
          friction: 0.4, 
          density: 0.0015,
          render: { 
            fillStyle: '${props.color || "#e74c3c"}',
            strokeStyle: '${props.color || "#c0392b"}',
            lineWidth: 2,
            sprite: {
              texture: 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="M${w/4},${h/3} C${w/4},${h/6} ${w/2.4},${h/12} ${w/2},${h/4} C${w/1.7},${h/12} ${3*w/4},${h/6} ${3*w/4},${h/3} C${3*w/4},${h/2} ${w/2},${3*h/4} ${w/2},${h} C${w/2},${3*h/4} ${w/4},${h/2} ${w/4},${h/3} Z" fill="${props.color || "#e74c3c"}"/></svg>'),
              xScale: 1,
              yScale: 1
            }
          }
        })`,
        properties: {
          restitution: 0.6,
          friction: 0.4,
          density: 0.0015,
          isHeart: true,
          isDynamic: true,
        },
        confidence: 90,
      }
    } 
    // CLOUDS - Special handling for cloud shapes
    else if (props?.geo === "cloud") {
      console.log(`[GRAMMAR] ✅ Detected cloud shape`)
      const w = props.w || 60
      const h = props.h || 40
      const centerX = x + w / 2
      const centerY = y + h / 2
      
      // Clouds should be floating, lightweight objects with cloud-like visual rendering
      return {
        type: "floating_cloud",
        description: "Cloud shape interpreted as a lightweight floating object with cloud-like appearance",
        matterJsCode: `Bodies.rectangle(${centerX}, ${centerY}, ${w}, ${h}, { 
          restitution: 0.9, 
          friction: 0.1, 
          density: 0.0005,
          frictionAir: 0.05,
          render: { 
            fillStyle: '${props.color || "#ecf0f1"}',
            strokeStyle: '${props.color || "#bdc3c7"}',
            lineWidth: 1,
            sprite: {
              texture: 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><ellipse cx="${w*0.2}" cy="${h*0.6}" rx="${w*0.15}" ry="${h*0.25}" fill="${props.color || "#ecf0f1"}"/><ellipse cx="${w*0.4}" cy="${h*0.4}" rx="${w*0.2}" ry="${h*0.3}" fill="${props.color || "#ecf0f1"}"/><ellipse cx="${w*0.65}" cy="${h*0.5}" rx="${w*0.25}" ry="${h*0.35}" fill="${props.color || "#ecf0f1"}"/><ellipse cx="${w*0.85}" cy="${h*0.65}" rx="${w*0.12}" ry="${h*0.2}" fill="${props.color || "#ecf0f1"}"/></svg>'),
              xScale: 1,
              yScale: 1
            }
          }
        })`,
        properties: {
          restitution: 0.9,
          friction: 0.1,
          density: 0.0005,
          frictionAir: 0.05,
          isCloud: true,
          isFloating: true,
          isDynamic: true,
        },
        confidence: 88,
      }
    } 
    // OTHER GEOMETRIC SHAPES
    else {
      console.log(`[GRAMMAR] ❌ Unknown geo shape: "${props?.geo}" - treating as obstacle`)
      // Fallback for any other unrecognized geo shapes
      const w = props.w || 50
      const h = props.h || 50
      const centerX = x + w / 2
      const centerY = y + h / 2
      
      return {
        type: "static_obstacle",
        description: `Unrecognized geometric shape (${props?.geo}) interpreted as a static obstacle.`,
        matterJsCode: `Bodies.rectangle(${centerX}, ${centerY}, ${w}, ${h}, { 
          isStatic: true,
          render: { 
            fillStyle: '${props.color || "#7f8c8d"}',
            strokeStyle: '#95a5a6',
            lineWidth: 2
          }
        })`,
        properties: {
          isStatic: true,
          isObstacle: true,
        },
        confidence: 70,
      }
    }
  } else if (type === "line") {
    console.log(`[GRAMMAR] ✅ Detected line`)
    const length = Math.sqrt(Math.pow(props?.w || 100, 2) + Math.pow(props?.h || 0, 2))

    return {
      type: "constraint",
      description: "Line interpreted as rope or rod constraint",
      matterJsCode: `Constraint.create({ 
        pointA: { x: ${x}, y: ${y} }, 
        pointB: { x: ${x + (props?.w || 100)}, y: ${y + (props?.h || 0)} },
        length: ${length},
        stiffness: 0.8,
        render: { 
          visible: true, 
          lineWidth: 3, 
          strokeStyle: '${props?.color || "#333"}' 
        }
      })`,
      properties: {
        length,
        stiffness: 0.8,
        isConstraint: true,
      },
      confidence: 75,
    }
  } else {
    console.log(`[GRAMMAR] ❌ Unknown shape type: "${type}"`)
  }

  console.log(`[GRAMMAR] ❌ No physics element generated for shape ${index}`)
  return null
}

function analyzeShapeRelationships(shapes: any[]): PhysicsGrammarElement[] {
  console.log("[GRAMMAR] Analyzing spatial relationships...")
  const elements: PhysicsGrammarElement[] = []

  // Find potential see-saw setups (rectangle above triangle)
  const rectangles = shapes.filter((s) => s.type === "geo" && s.props?.geo === "rectangle")
  const triangles = shapes.filter((s) => s.type === "geo" && s.props?.geo === "triangle")

  rectangles.forEach((rect) => {
    triangles.forEach((triangle) => {
      const rectCenterX = rect.x + (rect.props.w || 50) / 2
      const rectCenterY = rect.y + (rect.props.h || 50) / 2
      const triCenterX = triangle.x + (triangle.props.w || 50) / 2
      const triCenterY = triangle.y + (triangle.props.h || 50) / 2

      const horizontalDistance = Math.abs(rectCenterX - triCenterX)
      const verticalDistance = Math.abs(rectCenterY - triCenterY)

      if (horizontalDistance < 50 && verticalDistance < 100 && rectCenterY < triCenterY) {
        console.log("[GRAMMAR] Detected see-saw configuration!")
        elements.push({
          type: "seesaw_system",
          description: "Rectangle above triangle - see-saw mechanism with hinge point",
          matterJsCode: `
// See-saw constraint (hinge point physics)
Constraint.create({
  bodyA: triangle_body,
  bodyB: rectangle_body,
  pointA: { x: 0, y: -${(triangle.props.h || 30) / 2} },
  pointB: { x: 0, y: 0 },
  length: 0,
  stiffness: 1,
  render: { visible: false }
})`,
          properties: {
            isSeesaw: true,
            pivotPoint: { x: triCenterX, y: triCenterY - (triangle.props.h || 30) / 2 },
          },
          confidence: 95,
        })
      }
    })
  })

  // Find potential pendulum setups - DISABLED to prevent phantom constraints
  // Only enable pendulum detection when explicitly drawn connections exist
  const circles = shapes.filter((s) => s.type === "geo" && s.props?.geo === "ellipse")

  circles.forEach((circle) => {
    const circleCenterX = circle.x + (circle.props.w || 40) / 2
    const circleCenterY = circle.y + (circle.props.h || 40) / 2

    // DISABLED: Auto-pendulum detection causes phantom constraints
    // Check for explicit drawn lines/connections before adding constraints
    const hasExplicitConnection = shapes.some((shape) => {
      // Only create pendulum if there's an actual drawn line (type: "draw" or "line")
      return (shape.type === "draw" || shape.type === "line") && 
             shape.props?.text?.toLowerCase().includes("rope")
    })

    if (hasExplicitConnection) {
      console.log("[GRAMMAR] Detected EXPLICIT pendulum configuration with drawn connection!")
      elements.push({
        type: "pendulum_system",
        description: "Circle with explicitly drawn rope/connection - pendulum mechanism",
        matterJsCode: `
// Pendulum constraint (hanging rope physics)
Constraint.create({
  pointA: { x: ${circleCenterX}, y: ${circleCenterY - 200} },
  pointB: { x: ${circleCenterX}, y: ${circleCenterY} },
  length: 200,
  stiffness: 1,
  render: { 
    visible: true, 
    lineWidth: 3, 
    strokeStyle: '#654321' 
  }
})`,
        properties: {
          isPendulum: true,
          length: 200,
          anchorPoint: { x: circleCenterX, y: circleCenterY - 200 },
        },
        confidence: 85,
      })
    }
  })

  console.log(`[GRAMMAR] Found ${elements.length} spatial relationships`)
  return elements
}