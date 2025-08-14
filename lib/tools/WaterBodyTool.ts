import { StateNode, TLEventHandlers, TLInterruptEvent, createShapeId, TLShapeId } from 'tldraw'
import { WaterBodyShape, WaterBodyLevel } from '../shapes/WaterBodyShape'

export class WaterBodyTool extends StateNode {
  static override id = 'water-body'
  static override initial = 'idle'

  private waterLevel: WaterBodyLevel = 'normal'
  private isCreating = false
  private creatingShapeId: TLShapeId | null = null

  setWaterLevel(level: WaterBodyLevel) {
    this.waterLevel = level
  }

  override onEnter = () => {
    this.editor.setCursor({ type: 'cross', rotation: 0 })
  }

  override onExit = () => {
    this.editor.setCursor({ type: 'default', rotation: 0 })
    this.isCreating = false
    this.creatingShapeId = null
  }

  override onPointerDown: TLEventHandlers['onPointerDown'] = (info) => {
    if (this.editor.getInstanceState().isReadonly) return
    if (info.target === 'canvas' || (info.shape && this.editor.isShapeOfType<WaterBodyShape>(info.shape, 'water-body'))) {
      this.createWaterBody(info)
    }
  }

  override onPointerMove: TLEventHandlers['onPointerMove'] = (info) => {
    if (this.isCreating && this.creatingShapeId) {
      this.updateWaterBodySize(info)
    }
  }

  override onPointerUp: TLEventHandlers['onPointerUp'] = () => {
    if (this.isCreating) {
      this.completeWaterBodyCreation()
    }
  }

  override onInterrupt: TLInterruptEvent = () => {
    this.isCreating = false
    if (this.creatingShapeId) {
      this.editor.deleteShape(this.creatingShapeId as TLShapeId)
      this.creatingShapeId = null
    }
  }

  private createWaterBody = (info: any) => {
    const { x, y } = this.editor.screenToPage({ x: info.point.x, y: info.point.y })
    
    this.creatingShapeId = createShapeId() as TLShapeId
    this.isCreating = true

    // Get water properties based on level
    const waterConfigs = {
      light: { density: 0.5, viscosity: 0.3, buoyancy: 0.9 },
      normal: { density: 1.0, viscosity: 0.5, buoyancy: 0.8 },
      heavy: { density: 2.0, viscosity: 0.8, buoyancy: 0.6 }
    }

    const config = waterConfigs[this.waterLevel]

    const shape: WaterBodyShape = {
      id: this.creatingShapeId as TLShapeId,
      type: 'water-body',
      x,
      y,
      rotation: 0,
      index: this.editor.getHighestIndexForParent(this.editor.getCurrentPageId()),
      parentId: this.editor.getCurrentPageId(),
      isLocked: false,
      opacity: 1,
      meta: {},
      props: {
        w: 20,
        h: 20,
        waterLevel: this.waterLevel,
        density: config.density,
        viscosity: config.viscosity,
        buoyancy: config.buoyancy,
        color: 'blue'
      },
      typeName: 'shape'
    }

    this.editor.createShape(shape)
  }

  private updateWaterBodySize = (info: any) => {
    if (!this.creatingShapeId) return

    const shape = this.editor.getShape(this.creatingShapeId as TLShapeId) as WaterBodyShape
    if (!shape) return

    const { x, y } = this.editor.screenToPage({ x: info.point.x, y: info.point.y })
    
    const width = Math.abs(x - shape.x)
    const height = Math.abs(y - shape.y)
    
    // Minimum size constraints
    const minSize = 30
    const finalWidth = Math.max(width, minSize)
    const finalHeight = Math.max(height, minSize)

    // Adjust position if dragging in negative direction
    const finalX = x < shape.x ? x : shape.x
    const finalY = y < shape.y ? y : shape.y

    this.editor.updateShape({
      ...shape,
      x: finalX,
      y: finalY,
      props: {
        ...shape.props,
        w: finalWidth,
        h: finalHeight
      }
    })
  }

  private completeWaterBodyCreation = () => {
    this.isCreating = false
    
    if (this.creatingShapeId) {
      const shape = this.editor.getShape(this.creatingShapeId as TLShapeId) as WaterBodyShape
      if (shape) {
        // Ensure minimum size
        if (shape.props.w < 50 || shape.props.h < 50) {
          this.editor.updateShape({
            ...shape,
            props: {
              ...shape.props,
              w: Math.max(shape.props.w, 100),
              h: Math.max(shape.props.h, 80)
            }
          })
        }
        
        // Select the created shape
        this.editor.setSelectedShapes([this.creatingShapeId as TLShapeId])
        
        console.log(`[WATER] Created ${this.waterLevel} water body:`, {
          density: shape.props.density,
          viscosity: shape.props.viscosity,
          buoyancy: shape.props.buoyancy,
          size: `${shape.props.w}x${shape.props.h}`
        })
      }
      
      this.creatingShapeId = null
    }
  }

  // Tool configuration
  static override children = () => [Idle]
}

class Idle extends StateNode {
  static override id = 'idle'

  override onPointerDown: TLEventHandlers['onPointerDown'] = (info) => {
    this.parent.onPointerDown?.(info)
  }

  override onPointerMove: TLEventHandlers['onPointerMove'] = (info) => {
    this.parent.onPointerMove?.(info)
  }

  override onPointerUp: TLEventHandlers['onPointerUp'] = (info) => {
    this.parent.onPointerUp?.(info)
  }
}
