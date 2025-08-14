import React from 'react'
import { TLBaseShape, ShapeUtil, HTMLContainer, Rectangle2d } from 'tldraw'

// Define the metallic ball shape type
export type MetallicBallShape = TLBaseShape<
  'metallic-ball',
  {
    w: number
    h: number
    material: 'steel' | 'aluminum' | 'copper' | 'iron' | 'wood'
    density: number
    restitution: number
    friction: number
    frictionAir?: number
    frictionStatic?: number
    frictionLevel?: 'light' | 'medium' | 'heavy'
  }
>

// Shape utility class
export class MetallicBallShapeUtil extends ShapeUtil<MetallicBallShape> {
  static override type = 'metallic-ball' as const

  // Enable resize capability
  override canResize = () => true

  // Default properties for a steel ball
  getDefaultProps(): MetallicBallShape['props'] {
    return {
      w: 40,
      h: 40,
      material: 'steel',
      density: 7.8, // g/cm³
      restitution: 0.3,
      friction: 0.8,
    }
  }

  // Define the shape's geometry for hit testing and bounds
  getGeometry(shape: MetallicBallShape) {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.h,
      isFilled: true,
    })
  }

  // Render the metallic ball with realistic appearance
  component(shape: MetallicBallShape) {
  const { w, h, material, frictionLevel } = shape.props
  const isSelected = this.editor.getSelectedShapeIds().includes(shape.id)
    
    const materialColors = {
      steel: '#C0C0C0',
      aluminum: '#A8A8A8',
      copper: '#B87333',
      iron: '#646464',
      wood: '#8B4513'
    }

    // Friction overlay colors
    const frictionColors = {
      light: 'rgba(135, 206, 235, 0.3)',
      medium: 'rgba(255, 165, 0, 0.4)',
      heavy: 'rgba(178, 34, 34, 0.5)'
    }

    const materialProperties = {
      steel: { density: '7.8 g/cm³', symbol: 'Fe' },
      aluminum: { density: '2.7 g/cm³', symbol: 'Al' },
      copper: { density: '8.9 g/cm³', symbol: 'Cu' },
      iron: { density: '7.9 g/cm³', symbol: 'Fe' },
      wood: { density: '0.6 g/cm³', symbol: 'W' }
    }

    // Different styling for wood vs metals
    const isWood = material === 'wood'
    const frictionColor = frictionLevel ? frictionColors[frictionLevel] : null
    
    const getBackgroundStyle = () => {
      if (isWood) {
        // Wood texture - matte brown with subtle wood grain pattern
        return {
          background: `
            linear-gradient(45deg, #8B4513 25%, transparent 25%), 
            linear-gradient(-45deg, #8B4513 25%, transparent 25%), 
            linear-gradient(45deg, transparent 75%, #A0522D 75%), 
            linear-gradient(-45deg, transparent 75%, #A0522D 75%),
            radial-gradient(circle, #654321, #8B4513)
          `,
          backgroundSize: '4px 4px, 4px 4px, 4px 4px, 4px 4px, 100% 100%',
          backgroundPosition: '0 0, 0 2px, 2px -2px, -2px 0px, center'
        }
      } else {
        // Metallic shine for metals
        return {
          background: `radial-gradient(circle at 30% 30%, ${materialColors[material]}ee, ${materialColors[material]}aa, ${materialColors[material]}66)`
        }
      }
    }

    return (
  <HTMLContainer>
        <div
          style={{
            width: w,
            height: h,
            borderRadius: '50%',
            ...getBackgroundStyle(),
            border: `2px solid ${materialColors[material]}`,
            boxShadow: isWood ? '2px 2px 8px rgba(0,0,0,0.3)' : '3px 3px 12px rgba(0,0,0,0.4)',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Metallic shine effect - only for metals */}
          {!isWood && (
            <div
              style={{
                position: 'absolute',
                top: '15%',
                left: '20%',
                width: '25%',
                height: '25%',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.7)',
                filter: 'blur(3px)',
              }}
            />
          )}
          
          {/* Material label */}
          <div
            style={{
              fontSize: '8px',
              fontWeight: 'bold',
              color: 'rgba(0,0,0,0.8)',
              textAlign: 'center',
              textShadow: '1px 1px 2px rgba(255,255,255,0.5)',
            }}
          >
            {materialProperties[material].symbol}
            {frictionLevel && (
              <div style={{ 
                fontSize: '6px', 
                opacity: 0.8,
                color: frictionLevel === 'heavy' ? '#fff' : '#333',
                marginTop: '1px'
              }}>
                {frictionLevel.toUpperCase()}
              </div>
            )}
          </div>
          
          {/* Density indicator */}
          <div
            style={{
              position: 'absolute',
              bottom: '2px',
              right: '4px',
              fontSize: '6px',
              color: 'rgba(0,0,0,0.6)',
              fontWeight: 'bold',
            }}
          >
            {material.charAt(0).toUpperCase()}
          </div>

          {/* Friction overlay effect */}
          {frictionColor && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: '50%',
                backgroundColor: frictionColor,
                pointerEvents: 'none',
                mixBlendMode: 'multiply'
              }}
            />
          )}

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
                  this.editor.updateShape({ id: shape.id, type: 'metallic-ball', rotation: angle } as any)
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
  indicator(shape: MetallicBallShape) {
    const { w, h } = shape.props
    const centerX = w / 2
    const centerY = h / 2
    const radius = Math.min(w, h) / 2
    const rotationHandleDistance = 30 // Distance above the shape
    const rotationHandleSize = 8 // Size of the rotation handle circle
    
    return (
      <g>
        {/* Selection outline (circle) */}
        <circle
          cx={centerX}
          cy={centerY}
          r={radius}
          fill="none"
          stroke="var(--color-selected)"
          strokeWidth="2"
          strokeDasharray="4 2"
        />
        
        {/* Rotation handle line */}
        <line
          x1={centerX}
          y1={0}
          x2={centerX}
          y2={-rotationHandleDistance}
          stroke="var(--color-selected)"
          strokeWidth="1"
        />
        
        {/* Rotation handle circle */}
        <circle
          cx={centerX}
          cy={-rotationHandleDistance}
          r={rotationHandleSize}
          fill="white"
          stroke="var(--color-selected)"
          strokeWidth="2"
          style={{ cursor: 'grab' }}
        />
        
        {/* Small rotation icon inside the circle */}
        <g transform={`translate(${centerX}, ${-rotationHandleDistance})`}>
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
