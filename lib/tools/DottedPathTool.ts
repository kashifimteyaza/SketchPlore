import { StateNode, TLEventHandlers, TLPointerEventInfo, type TLShapeId } from 'tldraw'

export class DottedPathTool extends StateNode {
  static override id = 'dotted-path'

  private points: { x: number; y: number }[] = []
  private isDrawing = false
  private previewShapeId: TLShapeId | null = null

  override onEnter() {
    this.editor.setCursor({ type: 'cross', rotation: 0 })
  }

  override onExit() {
    this.editor.setCursor({ type: 'default', rotation: 0 })
    this.clearPreview()
  }

  override onPointerDown: TLEventHandlers['onPointerDown'] = (info: TLPointerEventInfo) => {
    const point = this.editor.inputs.currentPagePoint
    this.isDrawing = true
    this.points = [ { x: point.x, y: point.y } ]
    this.showPreview()
  }

  override onPointerMove: TLEventHandlers['onPointerMove'] = (info: TLPointerEventInfo) => {
    if (!this.isDrawing) return
    const point = this.editor.inputs.currentPagePoint
    this.points.push({ x: point.x, y: point.y })
    this.showPreview()
  }

  override onPointerUp: TLEventHandlers['onPointerUp'] = (info: TLPointerEventInfo) => {
    if (!this.isDrawing) return
    this.isDrawing = false
    if (this.points.length > 1) {
      this.editor.createShape({
        type: 'dotted-path',
        x: this.points[0].x,
        y: this.points[0].y,
        props: {
          points: this.points.map(pt => ({ x: pt.x - this.points[0].x, y: pt.y - this.points[0].y })),
          hasArrow: true
        }
      })
    }
    this.points = []
    this.clearPreview()
  }

  private showPreview() {
    this.clearPreview()
    if (this.points.length > 1) {
      const id = ("shape:preview-dotted-path-" + Date.now()) as TLShapeId
      this.editor.createShape({
        id,
        type: 'dotted-path',
        x: this.points[0].x,
        y: this.points[0].y,
        props: {
          points: this.points.map(pt => ({ x: pt.x - this.points[0].x, y: pt.y - this.points[0].y })),
          hasArrow: true
        }
      })
      this.previewShapeId = id
    }
  }

  private clearPreview() {
    if (this.previewShapeId) {
      this.editor.deleteShape(this.previewShapeId)
      this.previewShapeId = null
    }
  }
}

export default DottedPathTool
