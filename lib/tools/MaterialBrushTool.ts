import { StateNode, TLEventHandlers, TLPointerEventInfo, Editor, type TLShapeId } from 'tldraw'

export class MaterialBrushTool extends StateNode {
  static override id = 'material-brush'
  
  private currentMaterial: 'steel' | 'aluminum' | 'copper' | 'iron' | 'wood' = 'steel'
  private currentShapeType: 'circle' | 'rectangle' | 'polygon' = 'circle'
  private dragStart: { x: number, y: number } | null = null
  private previewShapeId: TLShapeId | null = null

  override onEnter() {
    this.editor.setCursor({ type: 'cross', rotation: 0 })
    console.log('[MATERIAL BRUSH] Tool activated')
  }

  override onExit() {
    this.editor.setCursor({ type: 'default', rotation: 0 })
    console.log('[MATERIAL BRUSH] Tool deactivated')
  }

  override onPointerDown: TLEventHandlers['onPointerDown'] = (info: TLPointerEventInfo) => {
    const point = this.editor.inputs.currentPagePoint
    
    // Check if we're clicking on an existing shape
    const hitShape = this.editor.getShapeAtPoint(point)
    if (hitShape) {
      // If clicking on an existing shape, switch to select tool and select it
      this.editor.setCurrentTool('select')
      this.editor.setSelectedShapes([hitShape.id])
      return
    }
    
    // Only create new shapes if clicking on empty canvas
    this.dragStart = { x: point.x, y: point.y }
    // Show preview at initial size (0x0)
    this.showPreview(point.x, point.y, 1, 1)
  }

  override onPointerMove: TLEventHandlers['onPointerMove'] = (info: TLPointerEventInfo) => {
    // Only handle move if we're actively creating a shape
    if (!this.dragStart) return
    
    const point = this.editor.inputs.currentPagePoint
    const w = Math.abs(point.x - this.dragStart.x)
    const h = Math.abs(point.y - this.dragStart.y)
    const cx = Math.min(this.dragStart.x, point.x) + w / 2
    const cy = Math.min(this.dragStart.y, point.y) + h / 2
    this.showPreview(cx, cy, w, h)
  }

  override onPointerUp: TLEventHandlers['onPointerUp'] = (info: TLPointerEventInfo) => {
    // Only handle up if we're actively creating a shape
    if (!this.dragStart) return
    
    const point = this.editor.inputs.currentPagePoint
    const w = Math.abs(point.x - this.dragStart.x)
    const h = Math.abs(point.y - this.dragStart.y)
    const cx = Math.min(this.dragStart.x, point.x) + w / 2
    const cy = Math.min(this.dragStart.y, point.y) + h / 2
    if (w > 2 && h > 2) {
      this.createPhysicsShape(cx, cy, w, h)
    }
    this.clearPreview()
    this.dragStart = null
  }

  private showPreview(cx: number, cy: number, w: number, h: number) {
    if (this.previewShapeId) {
      this.editor.deleteShape(this.previewShapeId)
      this.previewShapeId = null
    }
    const id = (`shape:preview-physics-${this.currentShapeType}-` + Date.now()) as TLShapeId
    const materialProperties = this.getMaterialProperties()
    const shapeType = this.getShapeType()
    
    const baseProps = {
      w: Math.max(1, w),
      h: Math.max(1, h),
      material: this.currentMaterial,
      ...materialProperties
    }

    // Add specific properties for different shape types
    const shapeProps = this.currentShapeType === 'polygon' 
      ? { ...baseProps, sides: 6 } // Default to hexagon
      : baseProps
    
    this.editor.createShape({
      id,
      type: shapeType,
      x: cx - w / 2,
      y: cy - h / 2,
      props: shapeProps
    })
    this.previewShapeId = id
  }

  private clearPreview() {
    if (this.previewShapeId) {
      this.editor.deleteShape(this.previewShapeId)
      this.previewShapeId = null
    }
  }

  private createPhysicsShape(cx: number, cy: number, w: number = 40, h: number = 40) {
    const materialProperties = this.getMaterialProperties()
    
    // Use appropriate shape type based on currentShapeType
    const shapeType = this.getShapeType()
    
    const baseProps = {
      w: Math.max(1, w),
      h: Math.max(1, h),
      material: this.currentMaterial,
      ...materialProperties
    }

    // Add specific properties for different shape types
    const shapeProps = this.currentShapeType === 'polygon' 
      ? { ...baseProps, sides: 6 } // Default to hexagon
      : baseProps

    this.editor.createShape({
      type: shapeType,
      x: cx - w / 2,
      y: cy - h / 2,
      props: shapeProps
    })
    console.log(`[MATERIAL BRUSH] Created ${this.currentMaterial} ${this.currentShapeType} at (${cx}, ${cy}) with size ${w}x${h}`)
  }

  private getShapeType(): string {
    const shapeTypeMap = {
      circle: 'metallic-ball',
      rectangle: 'physics-rectangle',
      polygon: 'physics-polygon'
    }
    return shapeTypeMap[this.currentShapeType]
  }

  private getMaterialProperties() {
    const materialProperties = {
      steel: { density: 7.8, restitution: 0.3, friction: 0.8 },
      aluminum: { density: 2.7, restitution: 0.4, friction: 0.6 },
      copper: { density: 8.9, restitution: 0.2, friction: 0.9 },
      iron: { density: 7.9, restitution: 0.25, friction: 0.85 },
      wood: { density: 0.6, restitution: 0.5, friction: 0.4 }
    }
    return materialProperties[this.currentMaterial]
  }

  // Method to change material type
  setMaterial(material: 'steel' | 'aluminum' | 'copper' | 'iron' | 'wood') {
    this.currentMaterial = material
    console.log(`[MATERIAL BRUSH] Switched to ${material}`)
  }

  // Method to change shape type
  setShapeType(shapeType: 'circle' | 'rectangle' | 'polygon') {
    this.currentShapeType = shapeType
    console.log(`[MATERIAL BRUSH] Switched to ${shapeType} shape`)
  }

  getCurrentMaterial() {
    return this.currentMaterial
  }

  getCurrentShapeType() {
    return this.currentShapeType
  }

  // Get material properties for display
  getMaterialInfo() {
    const materialInfo = {
      steel: { 
        name: 'Steel', 
        density: '7.8 g/cm³', 
        description: 'High friction, medium bounce',
        color: '#C0C0C0'
      },
      aluminum: { 
        name: 'Aluminum', 
        density: '2.7 g/cm³', 
        description: 'Light weight, good bounce',
        color: '#A8A8A8'
      },
      copper: { 
        name: 'Copper', 
        density: '8.9 g/cm³', 
        description: 'Heavy, very high friction',
        color: '#B87333'
      },
      iron: { 
        name: 'Iron', 
        density: '7.9 g/cm³', 
        description: 'Heavy, high friction',
        color: '#646464'
      },
      wood: { 
        name: 'Wood', 
        density: '0.6 g/cm³', 
        description: 'Light, bouncy, low friction',
        color: '#8B4513'
      }
    }
    
    return materialInfo[this.currentMaterial]
  }

  // Get shape type information for display
  getShapeInfo() {
    const shapeInfo = {
      circle: {
        name: 'Circle',
        description: 'Uniform rolling, good for balls and wheels',
        matterMethod: 'Bodies.circle'
      },
      rectangle: {
        name: 'Rectangle',
        description: 'Stable base, good for blocks and platforms',
        matterMethod: 'Bodies.rectangle'
      },
      polygon: {
        name: 'Polygon',
        description: 'Custom shape with multiple sides',
        matterMethod: 'Bodies.polygon'
      }
    }
    
    return shapeInfo[this.currentShapeType]
  }
}
