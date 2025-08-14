import { StateNode, TLEventHandlers, TLPointerEventInfo } from 'tldraw'

export type WaterDepth = 'shallow' | 'medium' | 'deep'
export type WaterBrushMode = 'create-zones' | 'paint-bodies'

export class WaterBrushTool extends StateNode {
  static override id = 'water-brush'
  static override initial = 'idle'

  private brushSize = 30
  private waterDepth: WaterDepth = 'medium'
  private brushMode: WaterBrushMode = 'create-zones'
  private isCreating = false
  private startPoint: { x: number; y: number } | null = null

  override onEnter = () => {
    this.editor.setCursor({ type: 'cross', rotation: 0 })
  }

  override onExit = () => {
    this.editor.setCursor({ type: 'default', rotation: 0 })
  }

  setWaterDepth(depth: WaterDepth) {
    this.waterDepth = depth
  }

  setBrushSize(size: number) {
    this.brushSize = size
  }

  setBrushMode(mode: WaterBrushMode) {
    this.brushMode = mode
  }

  getWaterProperties(depth: WaterDepth) {
    switch (depth) {
      case 'shallow':
        return {
          density: 0.8,
          buoyancy: 0.008,
          viscosity: 0.01
        }
      case 'medium':
        return {
          density: 1.0,
          buoyancy: 0.016,
          viscosity: 0.02
        }
      case 'deep':
        return {
          density: 1.2,
          buoyancy: 0.024,
          viscosity: 0.03
        }
    }
  }

  override onPointerDown: TLEventHandlers['onPointerDown'] = (info: TLPointerEventInfo) => {
    const currentPagePoint = this.editor.inputs.currentPagePoint

    if (this.brushMode === 'create-zones') {
      // Start creating a water zone
      this.isCreating = true
      this.startPoint = { x: currentPagePoint.x, y: currentPagePoint.y }
      
      // Create initial water zone shape
      const waterProperties = this.getWaterProperties(this.waterDepth)
      const shapeId = `shape:${Date.now()}`
      
      this.editor.createShape({
        id: shapeId as any,
        type: 'water-zone',
        x: currentPagePoint.x,
        y: currentPagePoint.y,
        props: {
          w: 10,
          h: 10,
          waterDepth: this.waterDepth,
          density: waterProperties.density,
          buoyancy: waterProperties.buoyancy,
          viscosity: waterProperties.viscosity
        }
      })

      // Store the shape ID for updating during drag
      ;(this as any).currentShapeId = shapeId
    } else if (this.brushMode === 'paint-bodies') {
      // Apply water effects to existing physics shapes
      this.applyWaterEffectsToShapes(currentPagePoint)
    }
  }

  override onPointerMove: TLEventHandlers['onPointerMove'] = (info: TLPointerEventInfo) => {
    if (!this.isCreating || !this.startPoint || this.brushMode !== 'create-zones') return

    const currentPagePoint = this.editor.inputs.currentPagePoint
    const shapeId = (this as any).currentShapeId

    if (!shapeId) return

    // Calculate dimensions for the water zone
    const width = Math.abs(currentPagePoint.x - this.startPoint.x)
    const height = Math.abs(currentPagePoint.y - this.startPoint.y)
    const x = Math.min(this.startPoint.x, currentPagePoint.x)
    const y = Math.min(this.startPoint.y, currentPagePoint.y)

    // Update the water zone shape
    this.editor.updateShape({
      id: shapeId,
      type: 'water-zone',
      x,
      y,
      props: {
        w: Math.max(width, 10),
        h: Math.max(height, 10)
      }
    })
  }

  override onPointerUp: TLEventHandlers['onPointerUp'] = () => {
    this.isCreating = false
    this.startPoint = null
    ;(this as any).currentShapeId = null
  }

  private applyWaterEffectsToShapes(point: { x: number; y: number }) {
    // Find shapes within brush radius
    const shapesInRadius = this.editor.getCurrentPageShapes().filter(shape => {
      const bounds = this.editor.getShapePageBounds(shape)
      if (!bounds) return false

      const distance = Math.sqrt(
        Math.pow(bounds.center.x - point.x, 2) + 
        Math.pow(bounds.center.y - point.y, 2)
      )
      
      return distance <= this.brushSize && this.isPhysicsShape(shape.type)
    })

    // Apply water effects to physics shapes
    shapesInRadius.forEach(shape => {
      const waterProperties = this.getWaterProperties(this.waterDepth)
      
      // Add water visual effects by updating shape properties
      if (shape.type === 'physics-rectangle' || shape.type === 'physics-polygon' || shape.type === 'metallic-ball') {
        this.editor.updateShape({
          id: shape.id,
          type: shape.type as any,
          props: {
            ...shape.props,
            // Add water-related properties to physics shapes
            waterEffects: {
              density: waterProperties.density,
              buoyancy: waterProperties.buoyancy,
              viscosity: waterProperties.viscosity,
              isSubmerged: true,
              waterDepth: this.waterDepth
            },
            // Add visual water overlay
            hasWaterOverlay: true,
            waterDepth: this.waterDepth
          }
        })
      }
    })

    console.log(`[WATER BRUSH] Applied ${this.waterDepth} water effects to ${shapesInRadius.length} shapes`)
  }

  private isPhysicsShape(type: string): boolean {
    return ['physics-rectangle', 'physics-polygon', 'metallic-ball'].includes(type)
  }

  // Visual feedback for brush cursor
  onPointerMove_feedback = (info: TLPointerEventInfo) => {
    if (this.brushMode === 'paint-bodies') {
      // Show brush cursor for paint mode
      this.editor.setCursor({ 
        type: 'cross', 
        rotation: 0 
      })
    }
  }

  // Additional state nodes for idle behavior
  static override children = () => [WaterBrushIdle]
}

class WaterBrushIdle extends StateNode {
  static override id = 'idle'

  override onPointerDown: TLEventHandlers['onPointerDown'] = (info) => {
    const parent = this.parent as WaterBrushTool
    parent.onPointerDown?.(info)
  }

  override onPointerMove: TLEventHandlers['onPointerMove'] = (info) => {
    const parent = this.parent as WaterBrushTool
    parent.onPointerMove?.(info)
  }

  override onPointerUp: TLEventHandlers['onPointerUp'] = (info) => {
    const parent = this.parent as WaterBrushTool
    parent.onPointerUp?.(info)
  }
}
