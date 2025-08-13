import React from 'react'
import { TLBaseShape, ShapeUtil, HTMLContainer, Rectangle2d } from 'tldraw'

// Define the metallic ball shape type
export type MetallicBallShape = TLBaseShape<
  'metallic-ball',
  {
    w: number
    h: number
    material: 'steel' | 'aluminum' | 'copper' | 'iron'
    density: number
    restitution: number
    friction: number
  }
>

// Shape utility class
export class MetallicBallShapeUtil extends ShapeUtil<MetallicBallShape> {
  static override type = 'metallic-ball' as const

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
    const { w, h, material } = shape.props
    
    const materialColors = {
      steel: '#C0C0C0',
      aluminum: '#A8A8A8',
      copper: '#B87333',
      iron: '#646464'
    }

    const materialProperties = {
      steel: { density: '7.8 g/cm³', symbol: 'FeC' },
      aluminum: { density: '2.7 g/cm³', symbol: 'Al' },
      copper: { density: '8.9 g/cm³', symbol: 'Cu' },
      iron: { density: '7.9 g/cm³', symbol: 'Fe' }
    }

    return (
      <HTMLContainer>
        <div
          style={{
            width: w,
            height: h,
            borderRadius: '50%',
            background: `radial-gradient(circle at 30% 30%, ${materialColors[material]}ee, ${materialColors[material]}aa, ${materialColors[material]}66)`,
            border: `2px solid ${materialColors[material]}`,
            boxShadow: '3px 3px 12px rgba(0,0,0,0.4)',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Metallic shine effect */}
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
        </div>
      </HTMLContainer>
    )
  }

  // Selection indicator
  indicator(shape: MetallicBallShape) {
    const { w, h } = shape.props
    return (
      <circle
        cx={w / 2}
        cy={h / 2}
        r={Math.min(w, h) / 2}
        fill="none"
        stroke="var(--color-selected)"
        strokeWidth="2"
        strokeDasharray="4 2"
      />
    )
  }
}

// Export the shape utility for registration
export default MetallicBallShapeUtil
