import React from 'react'
import { TLBaseShape, ShapeUtil, HTMLContainer, Rectangle2d } from 'tldraw'

// Define the friction zone shape type
export type FrictionZoneShape = TLBaseShape<
  'friction-zone',
  {
    w: number
    h: number
    frictionLevel: 'light' | 'medium' | 'heavy'
    friction: number
    frictionAir: number
    frictionStatic: number
  }
>

// Shape utility class for environmental friction zones
export class FrictionZoneShapeUtil extends ShapeUtil<FrictionZoneShape> {
  static override type = 'friction-zone' as const

  // Enable resize capability
  override canResize = () => true

  // Default properties for friction zones
  getDefaultProps(): FrictionZoneShape['props'] {
    return {
      w: 100,
      h: 100,
      frictionLevel: 'medium',
      friction: 0.6,
      frictionAir: 0.02,
      frictionStatic: 1.0,
    }
  }

  // Define the shape's geometry for hit testing and bounds
  getGeometry(shape: FrictionZoneShape) {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.h,
      isFilled: true,
    })
  }

  // Render the friction zone with visual damping effect
  component(shape: FrictionZoneShape) {
    const { w, h, frictionLevel, friction } = shape.props
    const isSelected = this.editor.getSelectedShapeIds().includes(shape.id)
    
    // Color coding based on friction level
    const frictionColors = {
      light: { color: '#87CEEB', opacity: 0.3, name: 'Light Friction' },
      medium: { color: '#FFA500', opacity: 0.4, name: 'Medium Friction' },
      heavy: { color: '#B22222', opacity: 0.5, name: 'Heavy Friction' }
    }

    const colorConfig = frictionColors[frictionLevel]
    
    return (
      <HTMLContainer>
        <div
          style={{
            width: w,
            height: h,
            position: 'relative',
            backgroundColor: colorConfig.color,
            opacity: colorConfig.opacity,
            border: isSelected ? '2px dashed #333' : '1px dashed rgba(0,0,0,0.3)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '10px',
            fontWeight: 'bold',
            color: '#333',
            textShadow: '1px 1px 2px rgba(255,255,255,0.8)',
            backgroundImage: `
              repeating-linear-gradient(
                45deg,
                transparent,
                transparent 10px,
                rgba(255,255,255,0.1) 10px,
                rgba(255,255,255,0.1) 20px
              )
            `,
            cursor: 'move'
          }}
        >
          <div style={{ textAlign: 'center', lineHeight: '1.2' }}>
            <div style={{ fontSize: '8px', opacity: 0.9 }}>
              FRICTION ZONE
            </div>
            <div style={{ fontSize: '7px', opacity: 0.8 }}>
              {colorConfig.name}
            </div>
            <div style={{ fontSize: '6px', opacity: 0.7 }}>
              μ={friction.toFixed(2)}
            </div>
          </div>

          {/* Interactive rotation handle overlay (only when selected) */}
          {isSelected && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: -30,
                transform: 'translateX(-50%)',
                width: 16,
                height: 16,
                borderRadius: 999,
                background: '#fff',
                border: '2px solid var(--color-selected)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
                cursor: 'grab',
                zIndex: 1,
              }}
              onPointerDown={(e) => {
                e.preventDefault()
                e.stopPropagation()
                const onMove = () => {
                  const bounds = this.editor.getShapePageBounds(shape.id)
                  if (!bounds) return
                  const center = bounds.center
                  const pt = this.editor.inputs.currentPagePoint
                  const angle = Math.atan2(pt.y - center.y, pt.x - center.x)
                  this.editor.updateShape({ id: shape.id, type: 'friction-zone', rotation: angle } as any)
                }
                const onUp = () => {
                  window.removeEventListener('pointermove', onMove)
                  window.removeEventListener('pointerup', onUp)
                }
                window.addEventListener('pointermove', onMove)
                window.addEventListener('pointerup', onUp)
              }}
              title="Rotate"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 7A3 3 0 1 0 7 3" stroke="var(--color-selected)" strokeWidth="1"/>
                <path d="M6 2 L7 3 L6 4" stroke="var(--color-selected)" strokeWidth="1"/>
              </svg>
            </div>
          )}
        </div>
      </HTMLContainer>
    )
  }

  // Selection indicator with rotation handle
  indicator(shape: FrictionZoneShape) {
    const { w, h } = shape.props
    const rotationHandleDistance = 30
    const rotationHandleSize = 8
    
    return (
      <g>
        {/* Selection outline */}
        <rect
          width={w}
          height={h}
          fill="none"
          stroke="var(--color-selected)"
          strokeWidth="2"
          strokeDasharray="8 4"
        />
        
        {/* Rotation handle line */}
        <line
          x1={w / 2}
          y1={0}
          x2={w / 2}
          y2={-rotationHandleDistance}
          stroke="var(--color-selected)"
          strokeWidth="1"
        />
        
        {/* Rotation handle circle */}
        <circle
          cx={w / 2}
          cy={-rotationHandleDistance}
          r={rotationHandleSize}
          fill="white"
          stroke="var(--color-selected)"
          strokeWidth="2"
          style={{ cursor: 'grab' }}
        />
        
        {/* Small rotation icon inside the circle */}
        <g transform={`translate(${w / 2}, ${-rotationHandleDistance})`}>
          <path
            d="M -3 -2 A 3 3 0 1 1 3 -2"
            fill="none"
            stroke="var(--color-selected)"
            strokeWidth="1"
          />
          <path
            d="M 2 -3 L 3 -2 L 2 -1"
            fill="none"
            stroke="var(--color-selected)"
            strokeWidth="1"
          />
        </g>
      </g>
    )
  }
}
