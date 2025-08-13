import { StateNode, TLEventHandlers, TLPointerEventInfo, Editor, type TLShapeId } from 'tldraw'

export class MaterialBrushTool extends StateNode {
  static override id = 'material-brush'
  
  private currentMaterial: 'steel' | 'aluminum' | 'copper' | 'iron' = 'steel'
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
    this.dragStart = { x: point.x, y: point.y }
    // Show preview at initial size (0x0)
    this.showPreview(point.x, point.y, 1, 1)
  }

  override onPointerMove: TLEventHandlers['onPointerMove'] = (info: TLPointerEventInfo) => {
    if (!this.dragStart) return
    const point = this.editor.inputs.currentPagePoint
    const w = Math.abs(point.x - this.dragStart.x)
    const h = Math.abs(point.y - this.dragStart.y)
    const cx = Math.min(this.dragStart.x, point.x) + w / 2
    const cy = Math.min(this.dragStart.y, point.y) + h / 2
    this.showPreview(cx, cy, w, h)
  }

  override onPointerUp: TLEventHandlers['onPointerUp'] = (info: TLPointerEventInfo) => {
    if (!this.dragStart) return
    const point = this.editor.inputs.currentPagePoint
    const w = Math.abs(point.x - this.dragStart.x)
    const h = Math.abs(point.y - this.dragStart.y)
    const cx = Math.min(this.dragStart.x, point.x) + w / 2
    const cy = Math.min(this.dragStart.y, point.y) + h / 2
    if (w > 2 && h > 2) {
      this.createMetallicBall(cx, cy, w, h)
    }
    this.clearPreview()
    this.dragStart = null
  }

  private showPreview(cx: number, cy: number, w: number, h: number) {
    if (this.previewShapeId) {
      this.editor.deleteShape(this.previewShapeId)
      this.previewShapeId = null
    }
    const id = ("shape:preview-metallic-ball-" + Date.now()) as TLShapeId
    const materialProperties = {
      steel: { density: 7.8, restitution: 0.3, friction: 0.8 },
      aluminum: { density: 2.7, restitution: 0.4, friction: 0.6 },
      copper: { density: 8.9, restitution: 0.2, friction: 0.9 },
      iron: { density: 7.9, restitution: 0.25, friction: 0.85 }
    }
    const props = materialProperties[this.currentMaterial]
    this.editor.createShape({
      id,
      type: 'metallic-ball',
      x: cx - w / 2,
      y: cy - h / 2,
      props: {
        w: Math.max(1, w),
        h: Math.max(1, h),
        material: this.currentMaterial,
        ...props
      }
    })
    this.previewShapeId = id
  }

  private clearPreview() {
    if (this.previewShapeId) {
      this.editor.deleteShape(this.previewShapeId)
      this.previewShapeId = null
    }
  }

  private createMetallicBall(cx: number, cy: number, w: number = 40, h: number = 40) {
    const materialProperties = {
      steel: { density: 7.8, restitution: 0.3, friction: 0.8 },
      aluminum: { density: 2.7, restitution: 0.4, friction: 0.6 },
      copper: { density: 8.9, restitution: 0.2, friction: 0.9 },
      iron: { density: 7.9, restitution: 0.25, friction: 0.85 }
    }
    const props = materialProperties[this.currentMaterial]
    this.editor.createShape({
      type: 'metallic-ball',
      x: cx - w / 2,
      y: cy - h / 2,
      props: {
        w: Math.max(1, w),
        h: Math.max(1, h),
        material: this.currentMaterial,
        ...props
      }
    })
    console.log(`[MATERIAL BRUSH] Created ${this.currentMaterial} ball at (${cx}, ${cy}) with size ${w}x${h}`)
  }

  // Method to change material type
  setMaterial(material: 'steel' | 'aluminum' | 'copper' | 'iron') {
    this.currentMaterial = material
    console.log(`[MATERIAL BRUSH] Switched to ${material}`)
  }

  getCurrentMaterial() {
    return this.currentMaterial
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
      }
    }
    
    return materialInfo[this.currentMaterial]
  }
}
