import React from 'react'

type WaterDepth = 'shallow' | 'medium' | 'deep'
type WaterBrushMode = 'create-zones' | 'paint-bodies'

interface WaterBrushSelectorProps {
  selectedDepth: WaterDepth
  onDepthChange: (depth: WaterDepth) => void
  brushSize?: number
  onBrushSizeChange?: (size: number) => void
  brushMode?: WaterBrushMode
  onBrushModeChange?: (mode: WaterBrushMode) => void
}

export function WaterBrushSelector({
  selectedDepth,
  onDepthChange,
  brushSize = 30,
  onBrushSizeChange,
  brushMode = 'create-zones',
  onBrushModeChange
}: WaterBrushSelectorProps) {
  const waterDepths = [
    {
      depth: 'shallow' as const,
      label: 'Shallow Water',
      color: '#87CEEB',
      borderColor: '#4682B4',
      description: 'Light buoyancy, minimal resistance',
      density: 0.8,
      buoyancy: 0.008,
      viscosity: 0.01
    },
    {
      depth: 'medium' as const,
      label: 'Medium Water',
      color: '#4682B4',
      borderColor: '#2F4F4F',
      description: 'Moderate buoyancy, balanced effects',
      density: 1.0,
      buoyancy: 0.016,
      viscosity: 0.02
    },
    {
      depth: 'deep' as const,
      label: 'Deep Water',
      color: '#191970',
      borderColor: '#000080',
      description: 'Strong buoyancy, high resistance',
      density: 1.2,
      buoyancy: 0.024,
      viscosity: 0.03
    }
  ]

  return (
    <div className="flex flex-col gap-2 p-3 bg-white border border-gray-200 rounded-lg shadow-sm min-w-[280px]">
      <div className="text-sm font-medium text-gray-700 mb-2">
        🌊 Water Body Tool
      </div>
      
      {/* Brush Mode Selector */}
      {onBrushModeChange && (
        <div className="space-y-2 mb-3">
          <label className="text-xs font-medium text-gray-600">Tool Mode:</label>
          <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-lg">
            <button
              onClick={() => onBrushModeChange('create-zones')}
              className={`
                px-2 py-1.5 text-xs font-medium rounded transition-all
                ${brushMode === 'create-zones' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
                }
              `}
              title="Create water zones with buoyancy effects"
            >
              🌊 Create Zones
            </button>
            <button
              onClick={() => onBrushModeChange('paint-bodies')}
              className={`
                px-2 py-1.5 text-xs font-medium rounded transition-all
                ${brushMode === 'paint-bodies' 
                  ? 'bg-white text-cyan-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
                }
              `}
              title="Paint water effects onto existing physics shapes"
            >
              🎨 Paint Effects
            </button>
          </div>
        </div>
      )}

      {/* Water Depth Selection */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-600">Water Depth:</label>
        <div className="grid grid-cols-1 gap-1">
          {waterDepths.map((depth) => (
            <button
              key={depth.depth}
              onClick={() => onDepthChange(depth.depth)}
              className={`
                flex items-center gap-3 p-2 rounded border text-left transition-all
                ${selectedDepth === depth.depth 
                  ? 'border-blue-500 bg-blue-50 shadow-sm' 
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }
              `}
            >
              {/* Water depth visual indicator */}
              <div className="flex flex-col items-center gap-1">
                <div
                  style={{
                    width: '20px',
                    height: '16px',
                    backgroundColor: depth.color,
                    border: `2px solid ${depth.borderColor}`,
                    borderRadius: '3px',
                    opacity: 0.8,
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {/* Water surface effect */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '0',
                      left: '0',
                      right: '0',
                      height: '3px',
                      background: `linear-gradient(90deg, 
                        transparent 0%, 
                        rgba(255,255,255,0.6) 50%, 
                        transparent 100%)`,
                      animation: selectedDepth === depth.depth ? 'shimmer 2s ease-in-out infinite' : 'none'
                    }}
                  />
                </div>
                <div className="text-xs text-gray-500 font-mono">
                  {depth.density}
                </div>
              </div>
              
              {/* Depth info */}
              <div className="flex-1">
                <div className="text-sm font-medium" style={{ color: depth.borderColor }}>
                  {depth.label}
                </div>
                <div className="text-xs text-gray-500 leading-tight">
                  {depth.description}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Buoyancy: {depth.buoyancy} • Viscosity: {depth.viscosity}
                </div>
              </div>
              
              {/* Selection indicator */}
              {selectedDepth === depth.depth && (
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Brush Size Slider - only show for paint-bodies mode */}
      {brushMode === 'paint-bodies' && onBrushSizeChange && (
        <div className="mt-3 space-y-2">
          <label className="text-xs font-medium text-gray-600">
            Brush Size: {brushSize}px
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">10</span>
            <input
              type="range"
              min={10}
              max={100}
              value={brushSize}
              onChange={(e) => onBrushSizeChange(parseInt(e.target.value))}
              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, ${waterDepths.find(d => d.depth === selectedDepth)?.color} 0%, ${waterDepths.find(d => d.depth === selectedDepth)?.color} ${(brushSize - 10) / 90 * 100}%, #e5e7eb ${(brushSize - 10) / 90 * 100}%, #e5e7eb 100%)`
              }}
            />
            <span className="text-xs text-gray-400">100</span>
          </div>
        </div>
      )}

      {/* Preview */}
      <div className="mt-2 p-2 bg-gray-50 rounded border">
        <div className="text-xs text-gray-600 mb-1">
          {brushMode === 'create-zones' ? 'Water Zone Preview:' : 'Brush Preview:'}
        </div>
        <div className="flex items-center justify-center h-12 bg-white rounded border">
          {brushMode === 'create-zones' ? (
            <div
              style={{
                width: '40px',
                height: '24px',
                backgroundColor: waterDepths.find(d => d.depth === selectedDepth)?.color,
                opacity: 0.8,
                border: `2px solid ${waterDepths.find(d => d.depth === selectedDepth)?.borderColor}`,
                borderRadius: '4px',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  height: '4px',
                  background: `linear-gradient(90deg, 
                    transparent 0%, 
                    rgba(255,255,255,0.8) 50%, 
                    transparent 100%)`,
                  animation: 'waterFlow 2s ease-in-out infinite'
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white drop-shadow">
                  H₂O
                </span>
              </div>
            </div>
          ) : (
            <div
              style={{
                width: `${Math.max(brushSize / 3, 8)}px`,
                height: `${Math.max(brushSize / 3, 8)}px`,
                backgroundColor: waterDepths.find(d => d.depth === selectedDepth)?.color,
                borderRadius: '50%',
                border: `2px solid ${waterDepths.find(d => d.depth === selectedDepth)?.borderColor}`,
                opacity: 0.7,
                transition: 'all 0.2s ease'
              }}
            />
          )}
        </div>
        <div className="text-xs text-gray-500 mt-1 text-center">
          {brushMode === 'create-zones' 
            ? 'Drag to create water zones' 
            : 'Click & drag to apply water effects'
          }
        </div>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0%, 100% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
        }
        
        @keyframes waterFlow {
          0%, 100% { transform: translateX(-10px); }
          50% { transform: translateX(10px); }
        }
        
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: ${waterDepths.find(d => d.depth === selectedDepth)?.color};
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          cursor: pointer;
        }
        
        .slider::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: ${waterDepths.find(d => d.depth === selectedDepth)?.color};
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  )
}
