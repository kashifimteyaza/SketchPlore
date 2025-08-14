import {
  BaseBoxShapeUtil,
  DefaultSpinner,
  HTMLContainer,
  Rectangle2d,
  resizeBox,
  TLBaseShape,
  TLResizeInfo
} from 'tldraw'

// Water zone types for different buoyancy effects
export type WaterDepth = 'shallow' | 'medium' | 'deep'

// Define the water zone shape type
export type WaterZoneShape = TLBaseShape<
  'water-zone',
  {
    w: number
    h: number
    waterDepth: WaterDepth
    density: number
    buoyancy: number
    viscosity: number
  }
>

export class WaterZoneShapeUtil extends BaseBoxShapeUtil<WaterZoneShape> {
  static override type = 'water-zone' as const

  getDefaultProps(): WaterZoneShape['props'] {
    return {
      w: 100,
      h: 100,
      waterDepth: 'medium',
      density: 1.0,
      buoyancy: 0.016,
      viscosity: 0.02
    }
  }

  getGeometry(shape: WaterZoneShape) {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.h,
      isFilled: true
    })
  }

  component(shape: WaterZoneShape) {
    const bounds = this.editor.getShapeGeometry(shape).bounds
    const waterConfig = this.getWaterConfig(shape.props.waterDepth)

    return (
      <HTMLContainer
        id={shape.id}
        style={{
          position: 'relative',
          width: bounds.width,
          height: bounds.height,
          pointerEvents: 'all'
        }}
      >
        {/* Water zone background */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: waterConfig.color,
            opacity: waterConfig.opacity,
            border: `2px solid ${waterConfig.borderColor}`,
            borderRadius: '4px',
            overflow: 'hidden'
          }}
        >
          {/* Water surface effect */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '6px',
              background: `linear-gradient(90deg, 
                ${waterConfig.surfaceColor}00 0%, 
                ${waterConfig.surfaceColor}66 25%, 
                ${waterConfig.surfaceColor}99 50%, 
                ${waterConfig.surfaceColor}66 75%, 
                ${waterConfig.surfaceColor}00 100%)`,
              animation: 'waterFlow 3s ease-in-out infinite'
            }}
          />
          
          {/* Bubble effects for deeper water */}
          {shape.props.waterDepth !== 'shallow' && (
            <div
              style={{
                position: 'absolute',
                inset: '10px',
                background: `radial-gradient(circle at 20% 80%, ${waterConfig.bubbleColor}40 2px, transparent 2px),
                           radial-gradient(circle at 60% 60%, ${waterConfig.bubbleColor}30 1px, transparent 1px),
                           radial-gradient(circle at 80% 20%, ${waterConfig.bubbleColor}35 1.5px, transparent 1.5px)`,
                backgroundSize: '40px 40px, 25px 25px, 30px 30px',
                animation: 'bubbleRise 4s linear infinite'
              }}
            />
          )}

          {/* Water depth indicator */}
          <div
            style={{
              position: 'absolute',
              bottom: '4px',
              right: '4px',
              padding: '2px 6px',
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              borderRadius: '3px',
              fontSize: '10px',
              fontWeight: 'bold',
              color: waterConfig.borderColor,
              pointerEvents: 'none'
            }}
          >
            {shape.props.waterDepth.toUpperCase()}
          </div>
        </div>

        {/* Rotation handle for interactive rotation */}
        <div
          style={{
            position: 'absolute',
            top: '-12px',
            right: '-12px',
            width: '20px',
            height: '20px',
            backgroundColor: 'white',
            border: `2px solid ${waterConfig.borderColor}`,
            borderRadius: '50%',
            cursor: 'grab',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '10px',
            color: waterConfig.borderColor,
            fontWeight: 'bold',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            pointerEvents: 'all'
          }}
          onPointerDown={(e) => {
            e.stopPropagation()
            const startRotation = shape.rotation
            const startPoint = this.editor.pageToScreen({ x: e.clientX, y: e.clientY })
            const center = this.editor.getShapePageBounds(shape)!.center

            const handlePointerMove = (moveEvent: PointerEvent) => {
              const currentPoint = this.editor.pageToScreen({ x: moveEvent.clientX, y: moveEvent.clientY })
              const angle = Math.atan2(currentPoint.y - center.y, currentPoint.x - center.x)
              const startAngle = Math.atan2(startPoint.y - center.y, startPoint.x - center.x)
              const deltaAngle = angle - startAngle
              
              this.editor.updateShape({
                id: shape.id,
                type: 'water-zone',
                rotation: startRotation + deltaAngle
              })
            }

            const handlePointerUp = () => {
              window.removeEventListener('pointermove', handlePointerMove)
              window.removeEventListener('pointerup', handlePointerUp)
            }

            window.addEventListener('pointermove', handlePointerMove)
            window.addEventListener('pointerup', handlePointerUp)
          }}
        >
          ↻
        </div>

        <style jsx>{`
          @keyframes waterFlow {
            0%, 100% { transform: translateX(-10px); }
            50% { transform: translateX(10px); }
          }
          
          @keyframes bubbleRise {
            0% { transform: translateY(0px); opacity: 0.6; }
            100% { transform: translateY(-20px); opacity: 0; }
          }
        `}</style>
      </HTMLContainer>
    )
  }

  indicator(shape: WaterZoneShape) {
    const waterConfig = this.getWaterConfig(shape.props.waterDepth)
    return (
      <rect
        width={shape.props.w}
        height={shape.props.h}
        stroke={waterConfig.borderColor}
        strokeWidth={2}
        fill="none"
        strokeDasharray="5,5"
        opacity={0.8}
      />
    )
  }

  override canResize = () => true as const

  override onResize = (shape: WaterZoneShape, info: TLResizeInfo<WaterZoneShape>) => {
    return resizeBox(shape, info)
  }

  private getWaterConfig(depth: WaterDepth) {
    switch (depth) {
      case 'shallow':
        return {
          color: '#87CEEB',
          borderColor: '#4682B4',
          surfaceColor: '#E0F6FF',
          bubbleColor: '#FFFFFF',
          opacity: 0.4,
          density: 0.8,
          buoyancy: 0.008,
          viscosity: 0.01
        }
      case 'medium':
        return {
          color: '#4682B4',
          borderColor: '#2F4F4F',
          surfaceColor: '#B0E0E6',
          bubbleColor: '#FFFFFF',
          opacity: 0.6,
          density: 1.0,
          buoyancy: 0.016,
          viscosity: 0.02
        }
      case 'deep':
        return {
          color: '#191970',
          borderColor: '#000080',
          surfaceColor: '#4169E1',
          bubbleColor: '#ADD8E6',
          opacity: 0.8,
          density: 1.2,
          buoyancy: 0.024,
          viscosity: 0.03
        }
    }
  }

  // Get water properties for physics simulation
  getWaterProperties(shape: WaterZoneShape) {
    const config = this.getWaterConfig(shape.props.waterDepth)
    return {
      density: config.density,
      buoyancy: config.buoyancy,
      viscosity: config.viscosity,
      waterDepth: shape.props.waterDepth
    }
  }
}
