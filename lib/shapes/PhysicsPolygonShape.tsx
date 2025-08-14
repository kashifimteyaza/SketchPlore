import {
  BaseBoxShapeUtil,
  TLBaseShape,
  type RecordProps,
  HTMLContainer,
  getDefaultColorTheme,
  Rectangle2d
} from 'tldraw'

// Define the physics polygon shape type
export type PhysicsPolygonShape = TLBaseShape<
  'physics-polygon',
  {
    w: number
    h: number
    sides: number
    material: 'steel' | 'aluminum' | 'copper' | 'iron' | 'wood'
    density: number
    restitution: number
    friction: number
    frictionAir?: number
    frictionStatic?: number
    frictionLevel?: 'light' | 'medium' | 'heavy'
  }
>

export class PhysicsPolygonShapeUtil extends BaseBoxShapeUtil<PhysicsPolygonShape> {
  static override type = 'physics-polygon' as const

  // Enable resize capability
  override canResize = () => true

  // Default properties for new shapes
  getDefaultProps(): PhysicsPolygonShape['props'] {
    return {
      w: 40,
      h: 40,
      sides: 6,
      material: 'steel',
      density: 7.8,
      restitution: 0.3,
      friction: 0.8
    }
  }

  // Get the geometry bounds
  getGeometry(shape: PhysicsPolygonShape) {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.h,
      isFilled: true,
    })
  }

  // Render the shape component
  component(shape: PhysicsPolygonShape) {
    const { w, h, material, sides, frictionLevel } = shape.props
    const isSelected = this.editor.getSelectedShapeIds().includes(shape.id)
    const theme = getDefaultColorTheme({ isDarkMode: this.editor.user.getIsDarkMode() })
    
    // Material colors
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

    const materialColor = materialColors[material]
    const isWood = material === 'wood'
    const frictionColor = frictionLevel ? frictionColors[frictionLevel] : null
    
    // Create polygon path
    const centerX = w / 2
    const centerY = h / 2
    const radius = Math.min(w, h) / 2 - 2
    
    let path = ''
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides - Math.PI / 2
      const x = centerX + radius * Math.cos(angle)
      const y = centerY + radius * Math.sin(angle)
      path += `${i === 0 ? 'M' : 'L'} ${x} ${y} `
    }
    path += 'Z'
    
    return (
      <HTMLContainer
        style={{
          width: w,
          height: h,
          position: 'relative'
        }}
      >
        {/* Wood texture background for wood material */}
        {isWood && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: w,
              height: h,
              background: `
                linear-gradient(45deg, #8B4513 25%, transparent 25%), 
                linear-gradient(-45deg, #8B4513 25%, transparent 25%), 
                linear-gradient(45deg, transparent 75%, #A0522D 75%), 
                linear-gradient(-45deg, transparent 75%, #A0522D 75%),
                #654321
              `,
              backgroundSize: '6px 6px, 6px 6px, 6px 6px, 6px 6px, 100% 100%',
              backgroundPosition: '0 0, 0 3px, 3px -3px, -3px 0px, center',
              clipPath: `polygon(${Array.from({length: sides}, (_, i) => {
                const angle = (i * 2 * Math.PI) / sides - Math.PI / 2
                const x = 50 + (radius / Math.min(w, h) * 100) * Math.cos(angle)
                const y = 50 + (radius / Math.min(w, h) * 100) * Math.sin(angle)
                return `${x}% ${y}%`
              }).join(', ')})`
            }}
          />
        )}
        
        <svg
          width={w}
          height={h}
          style={{
            position: 'absolute',
            top: 0,
            left: 0
          }}
        >
          <path
            d={path}
            fill={isWood ? 'transparent' : materialColor}
            stroke={isWood ? "#654321" : "#333"}
            strokeWidth={2}
            style={{
              filter: 'drop-shadow(inset 0 1px 3px rgba(255,255,255,0.3))'
            }}
          />
        </svg>
        
        {/* Material and shape label */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: '10px',
          fontWeight: 'bold',
          color: isWood ? '#2F1B14' : '#fff',
          textShadow: isWood ? '1px 1px 2px rgba(255,255,255,0.3)' : '1px 1px 2px rgba(0,0,0,0.8)',
          textAlign: 'center',
          lineHeight: '1.2'
        }}>
          <div style={{ opacity: 0.9 }}>
            {material.toUpperCase()}
          </div>
          <div style={{ fontSize: '8px', opacity: 0.7 }}>
            {sides}-GON
          </div>
          {frictionLevel && (
            <div style={{ 
              fontSize: '6px', 
              opacity: 0.8,
              color: frictionLevel === 'heavy' ? '#fff' : '#333',
              marginTop: '2px'
            }}>
              {frictionLevel.toUpperCase()}
            </div>
          )}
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
              backgroundColor: frictionColor,
              clipPath: `polygon(${Array.from({length: sides}, (_, i) => {
                const angle = (i * 2 * Math.PI) / sides - Math.PI / 2
                const x = 50 + (radius / Math.min(w, h) * 100) * Math.cos(angle)
                const y = 50 + (radius / Math.min(w, h) * 100) * Math.sin(angle)
                return `${x}% ${y}%`
              }).join(', ')})`,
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
                this.editor.updateShape({ id: shape.id, type: 'physics-polygon', rotation: angle } as any)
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
      </HTMLContainer>
    )
  }

  // Render indicator (selection outline) with rotation handle
  indicator(shape: PhysicsPolygonShape) {
    const { w, h, sides } = shape.props
    const centerX = w / 2
    const centerY = h / 2
    const radius = Math.min(w, h) / 2
    const rotationHandleDistance = 30 // Distance above the shape
    const rotationHandleSize = 8 // Size of the rotation handle circle
    
    let path = ''
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides - Math.PI / 2
      const x = centerX + radius * Math.cos(angle)
      const y = centerY + radius * Math.sin(angle)
      path += `${i === 0 ? 'M' : 'L'} ${x} ${y} `
    }
    path += 'Z'
    
    return (
      <g>
        {/* Selection outline */}
        <path
          d={path}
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
