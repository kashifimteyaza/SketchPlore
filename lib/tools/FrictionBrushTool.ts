import { StateNode, TLEventHandlers, TLPointerEventInfo, createShapeId } from 'tldraw'

type FrictionLevel = 'light' | 'medium' | 'heavy'
type BrushMode = 'paint-bodies' | 'create-zones'

export class FrictionBrushTool extends StateNode {
  static override id = 'friction-brush'
  
  private frictionLevel: FrictionLevel = 'medium'
  private brushSize: number = 30
  private brushMode: BrushMode = 'paint-bodies'
  private isDrawing: boolean = false
  private dragStart: { x: number; y: number } | null = null
  
  // Friction values for different levels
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

  // Set friction level from UI
  setFrictionLevel(level: FrictionLevel) {
    this.frictionLevel = level
    console.log(`Friction brush level changed to: ${level}`)
  }

  // Set brush size
  setBrushSize(size: number) {
    this.brushSize = Math.max(10, Math.min(100, size))
    console.log(`Friction brush size changed to: ${this.brushSize}`)
  }

  // Set brush mode
  setBrushMode(mode: BrushMode) {
    this.brushMode = mode
    console.log(`Friction brush mode changed to: ${mode}`)
  }

  override onEnter = () => {
    this.editor.setCursor({ type: 'cross', rotation: 0 })
    console.log('Friction Brush Tool activated')
  }

  override onExit = () => {
    this.clearPreview()
    this.isDrawing = false
    this.dragStart = null
  }

  override onPointerDown: TLEventHandlers['onPointerDown'] = (info: TLPointerEventInfo) => {
    if (info.target === 'canvas') {
      const point = this.editor.inputs.currentPagePoint
      
      if (this.brushMode === 'paint-bodies') {
        // Body painting mode - apply friction to existing shapes
        this.isDrawing = true
        this.applyFrictionAtPoint(point.x, point.y)
        this.showFrictionEffect(point.x, point.y)
      } else {
        // Environmental zone creation mode - start dragging to create zone
        this.dragStart = { x: point.x, y: point.y }
        this.showZonePreview(point.x, point.y, 1, 1)
      }
    }
  }

  override onPointerMove: TLEventHandlers['onPointerMove'] = (info: TLPointerEventInfo) => {
    const point = this.editor.inputs.currentPagePoint
    
    if (this.brushMode === 'paint-bodies') {
      if (this.isDrawing && info.target === 'canvas') {
        // Apply friction while dragging
        this.applyFrictionAtPoint(point.x, point.y)
        this.showFrictionEffect(point.x, point.y)
      } else {
        // Show brush preview
        this.showBrushPreview(point.x, point.y)
      }
    } else {
      // Environmental zone mode
      if (this.dragStart) {
        // Update zone preview while dragging
        const w = Math.abs(point.x - this.dragStart.x)
        const h = Math.abs(point.y - this.dragStart.y)
        const cx = Math.min(this.dragStart.x, point.x) + w / 2
        const cy = Math.min(this.dragStart.y, point.y) + h / 2
        this.showZonePreview(cx, cy, w, h)
      }
    }
  }

  override onPointerUp: TLEventHandlers['onPointerUp'] = () => {
    if (this.brushMode === 'paint-bodies') {
      this.isDrawing = false
      this.clearPreview()
    } else {
      // Environmental zone mode - create the friction zone
      if (this.dragStart) {
        const point = this.editor.inputs.currentPagePoint
        const w = Math.abs(point.x - this.dragStart.x)
        const h = Math.abs(point.y - this.dragStart.y)
        
        if (w > 10 && h > 10) { // Minimum zone size
          this.createFrictionZone(this.dragStart.x, this.dragStart.y, w, h)
        }
        
        this.dragStart = null
        this.clearPreview()
      }
    }
  }

  // Apply friction to shapes at the given point (body painting mode)
  private applyFrictionAtPoint(x: number, y: number) {
    const shapes = this.editor.getCurrentPageShapes()
    const frictionConfig = this.frictionValues[this.frictionLevel]
    
    shapes.forEach(shape => {
      // Check if shape is within brush radius
      const bounds = this.editor.getShapePageBounds(shape.id)
      if (!bounds) return
      
      const distance = Math.sqrt(
        Math.pow(bounds.center.x - x, 2) + Math.pow(bounds.center.y - y, 2)
      )
      
      if (distance <= this.brushSize) {
        // Apply friction to physics shapes
        if (shape.type === 'physics-rectangle' || 
            shape.type === 'physics-polygon' || 
            shape.type === 'metallic-ball') {
          
          this.editor.updateShape({
            id: shape.id,
            type: shape.type,
            props: {
              ...shape.props,
              friction: frictionConfig.friction,
              frictionAir: frictionConfig.frictionAir,
              frictionStatic: frictionConfig.frictionStatic,
              // Add visual indicator
              frictionLevel: this.frictionLevel
            }
          } as any)
          
          console.log(`Applied ${this.frictionLevel} friction to shape ${shape.id}`)
        }
      }
    })
  }

  // Create environmental friction zone
  private createFrictionZone(startX: number, startY: number, width: number, height: number) {
    const frictionConfig = this.frictionValues[this.frictionLevel]
    
    const x = Math.min(startX, startX + width)
    const y = Math.min(startY, startY + height)
    
    try {
      this.editor.createShape({
        id: createShapeId(),
        type: 'friction-zone',
        x: x,
        y: y,
        props: {
          w: Math.abs(width),
          h: Math.abs(height),
          frictionLevel: this.frictionLevel,
          friction: frictionConfig.friction,
          frictionAir: frictionConfig.frictionAir,
          frictionStatic: frictionConfig.frictionStatic
        }
      } as any)
      
      console.log(`Created ${this.frictionLevel} friction zone: ${width}x${height}`)
    } catch (e) {
      console.warn('Could not create friction zone:', e)
    }
  }

  // Show visual friction effect on canvas (body painting mode)
  private showFrictionEffect(x: number, y: number) {
    const frictionConfig = this.frictionValues[this.frictionLevel]
    
    // Create a temporary visual effect shape
    const effectId = `friction-effect-${Date.now()}`
    
    try {
      this.editor.createShape({
        id: effectId as any,
        type: 'draw',
        x: x - this.brushSize / 2,
        y: y - this.brushSize / 2,
        props: {
          segments: [{
            type: 'free',
            points: this.generateCirclePoints(this.brushSize / 2)
          }],
          color: this.frictionLevel === 'light' ? 'blue' : 
                 this.frictionLevel === 'medium' ? 'orange' : 'red',
          size: frictionConfig.thickness,
          opacity: 0.6
        }
      })
      
      // Remove effect after short delay
      setTimeout(() => {
        try {
          this.editor.deleteShape(effectId as any)
        } catch (e) {
          // Shape may already be deleted
        }
      }, 500)
    } catch (e) {
      console.warn('Could not create friction effect:', e)
    }
  }

  // Show brush preview cursor (body painting mode)
  private showBrushPreview(x: number, y: number) {
    this.editor.setCursor({
      type: 'cross',
      rotation: 0
    })
  }

  // Show zone preview while dragging (environmental mode)
  private showZonePreview(x: number, y: number, w: number, h: number) {
    // For now, just update cursor - could add visual preview later
    this.editor.setCursor({
      type: 'cross',
      rotation: 0
    })
  }

  // Generate circle points for brush effect
  private generateCirclePoints(radius: number) {
    const points = []
    const numPoints = 16
    
    for (let i = 0; i <= numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2
      points.push({
        x: Math.cos(angle) * radius + radius,
        y: Math.sin(angle) * radius + radius,
        z: 0.5
      })
    }
    
    return points
  }

  private clearPreview() {
    // Clear any preview effects
    this.editor.setCursor({ type: 'cross', rotation: 0 })
  }
}
