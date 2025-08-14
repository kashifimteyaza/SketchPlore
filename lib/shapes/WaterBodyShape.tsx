import {
  BaseBoxShapeUtil,
  DefaultColorStyle,
  HTMLContainer,
  Rectangle2d,
  TLBaseShape,
  TLDefaultColorStyle,
  resizeBox,
  T
} from 'tldraw'
import { useState, useEffect } from 'react'

// Define water body properties
export type WaterBodyLevel = 'light' | 'normal' | 'heavy'

export type WaterBodyShape = TLBaseShape<
  'water-body',
  {
    w: number
    h: number
    waterLevel: WaterBodyLevel
    density: number
    viscosity: number
    buoyancy: number
    color: TLDefaultColorStyle
  }
>

export class WaterBodyShapeUtil extends BaseBoxShapeUtil<WaterBodyShape> {
  static override type = 'water-body' as const

  getDefaultProps(): WaterBodyShape['props'] {
    return {
      w: 200,
      h: 150,
      waterLevel: 'normal',
      density: 1.0,
      viscosity: 0.5,
      buoyancy: 0.8,
      color: 'blue'
    }
  }

  getGeometry(shape: WaterBodyShape) {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.h,
      isFilled: true
    })
  }

  component(shape: WaterBodyShape) {
    const bounds = this.editor.getShapeGeometry(shape).bounds
    const [animationOffset, setAnimationOffset] = useState(0)

    // Water animation effect
    useEffect(() => {
      const interval = setInterval(() => {
        setAnimationOffset(prev => (prev + 1) % 60)
      }, 100)
      return () => clearInterval(interval)
    }, [])

    // Water level configurations
    const waterConfigs = {
      light: {
        color: '#E0F6FF',
        borderColor: '#87CEEB',
        label: 'Light Water',
        opacity: 0.4,
        density: 0.5,
        viscosity: 0.3,
        buoyancy: 0.9
      },
      normal: {
        color: '#4A90E2',
        borderColor: '#2E5BBA',
        label: 'Normal Water',
        opacity: 0.6,
        density: 1.0,
        viscosity: 0.5,
        buoyancy: 0.8
      },
      heavy: {
        color: '#1E3A8A',
        borderColor: '#1E40AF',
        label: 'Heavy Water',
        opacity: 0.8,
        density: 2.0,
        viscosity: 0.8,
        buoyancy: 0.6
      }
    }

    const config = waterConfigs[shape.props.waterLevel]

    // Generate wave SVG path
    const generateWavePath = (width: number, amplitude: number, frequency: number, offset: number) => {
      const points = []
      const steps = Math.max(20, width / 5)
      
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * width
        const y = amplitude * Math.sin(((x / width) * frequency * 2 * Math.PI) + (offset * 0.1))
        points.push(`${x},${y}`)
      }
      
      return `M0,0 L${points.join(' L')} L${width},0 Z`
    }

    return (
      <HTMLContainer>
        <div
          style={{
            width: bounds.width,
            height: bounds.height,
            position: 'relative',
            overflow: 'hidden',
            borderRadius: '8px',
            border: `3px solid ${config.borderColor}`,
            backgroundColor: config.color,
            opacity: config.opacity
          }}
        >
          {/* Water wave animation layers */}
          <svg
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none'
            }}
            viewBox={`0 0 ${bounds.width} ${bounds.height}`}
          >
            {/* Background water fill */}
            <rect
              width={bounds.width}
              height={bounds.height}
              fill={config.color}
              opacity={0.3}
            />
            
            {/* Animated wave layers */}
            {[0, 1, 2].map((layer) => (
              <path
                key={layer}
                d={generateWavePath(
                  bounds.width,
                  3 + layer,
                  2 + layer * 0.5,
                  animationOffset + layer * 20
                )}
                fill={config.borderColor}
                opacity={0.3 - layer * 0.05}
                transform={`translate(0, ${10 + layer * 8})`}
              />
            ))}
            
            {/* Water surface highlights */}
            <ellipse
              cx={bounds.width * 0.3}
              cy={bounds.height * 0.2}
              rx={bounds.width * 0.15}
              ry={bounds.height * 0.08}
              fill="white"
              opacity={0.2}
            />
            <ellipse
              cx={bounds.width * 0.7}
              cy={bounds.height * 0.15}
              rx={bounds.width * 0.1}
              ry={bounds.height * 0.05}
              fill="white"
              opacity={0.15}
            />
          </svg>

          {/* Water level indicator */}
          <div
            style={{
              position: 'absolute',
              top: '8px',
              left: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              padding: '4px 8px',
              borderRadius: '12px',
              fontSize: '10px',
              fontWeight: 'bold',
              color: config.borderColor,
              border: `1px solid ${config.borderColor}`,
              zIndex: 10
            }}
          >
            💧 {config.label}
          </div>

          {/* Physics properties indicator */}
          <div
            style={{
              position: 'absolute',
              bottom: '8px',
              right: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              padding: '4px 6px',
              borderRadius: '8px',
              fontSize: '8px',
              color: config.borderColor,
              border: `1px solid ${config.borderColor}`,
              zIndex: 10
            }}
          >
            <div>D: {config.density}</div>
            <div>V: {config.viscosity}</div>
            <div>B: {config.buoyancy}</div>
          </div>

          {/* Rotation handle */}
          <div
            style={{
              position: 'absolute',
              top: '-12px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '16px',
              height: '16px',
              backgroundColor: config.borderColor,
              border: '2px solid white',
              borderRadius: '50%',
              cursor: 'grab',
              zIndex: 20,
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
            }}
            onPointerDown={(e) => {
              e.stopPropagation()
              this.handleRotationStart(shape, e)
            }}
          />
        </div>
      </HTMLContainer>
    )
  }

  private handleRotationStart = (shape: WaterBodyShape, e: React.PointerEvent) => {
    const handlePointerMove = (e: PointerEvent) => {
      const bounds = this.editor.getShapePageBounds(shape)
      if (!bounds) return

      const center = bounds.center
      const angle = Math.atan2(e.clientY - center.y, e.clientX - center.x)
      
      this.editor.updateShape({
        ...shape,
        rotation: angle
      })
    }

    const handlePointerUp = () => {
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerup', handlePointerUp)
    }

    document.addEventListener('pointermove', handlePointerMove)
    document.addEventListener('pointerup', handlePointerUp)
  }

  indicator(shape: WaterBodyShape) {
    const bounds = this.editor.getShapeGeometry(shape).bounds
    const config = {
      light: '#87CEEB',
      normal: '#2E5BBA', 
      heavy: '#1E40AF'
    }[shape.props.waterLevel]

    return (
      <rect
        width={bounds.width}
        height={bounds.height}
        fill="none"
        stroke={config}
        strokeWidth={2}
        strokeDasharray="4 4"
        rx={8}
      />
    )
  }

  override canResize = () => true

  override onResize = (shape: WaterBodyShape, info: any) => {
    return resizeBox(shape, info)
  }

  override onDoubleClick = (shape: WaterBodyShape) => {
    // Cycle through water levels on double click
    const levels: WaterBodyLevel[] = ['light', 'normal', 'heavy']
    const currentIndex = levels.indexOf(shape.props.waterLevel)
    const nextLevel = levels[(currentIndex + 1) % levels.length]
    
    const configs = {
      light: { density: 0.5, viscosity: 0.3, buoyancy: 0.9 },
      normal: { density: 1.0, viscosity: 0.5, buoyancy: 0.8 },
      heavy: { density: 2.0, viscosity: 0.8, buoyancy: 0.6 }
    }

    this.editor.updateShape({
      ...shape,
      props: {
        ...shape.props,
        waterLevel: nextLevel,
        ...configs[nextLevel]
      }
    })
  }
}
