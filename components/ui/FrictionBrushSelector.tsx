import React from 'react'

interface FrictionBrushSelectorProps {
  selectedLevel: 'light' | 'medium' | 'heavy'
  onLevelChange: (level: 'light' | 'medium' | 'heavy') => void
  brushSize: number
  onBrushSizeChange: (size: number) => void
  brushMode?: 'paint-bodies' | 'create-zones'
  onBrushModeChange?: (mode: 'paint-bodies' | 'create-zones') => void
}

export function FrictionBrushSelector({
  selectedLevel,
  onLevelChange,
  brushSize,
  onBrushSizeChange,
  brushMode = 'paint-bodies',
  onBrushModeChange
}: FrictionBrushSelectorProps) {
  const frictionLevels = [
    {
      level: 'light' as const,
      label: 'Light Damping',
      color: '#87CEEB',
      description: 'Low friction, objects slide easily',
      thickness: 2,
      friction: 0.1
    },
    {
      level: 'medium' as const,
      label: 'Medium Damping',
      color: '#FFA500',
      description: 'Moderate friction, balanced movement',
      thickness: 4,
      friction: 0.5
    },
    {
      level: 'heavy' as const,
      label: 'Heavy Damping',
      color: '#B22222',
      description: 'High friction, objects slow quickly',
      thickness: 6,
      friction: 0.9
    }
  ]

  return (
    <div className="flex flex-col gap-2 p-3 bg-white border border-gray-200 rounded-lg shadow-sm min-w-[280px]">
      <div className="text-sm font-medium text-gray-700 mb-2">
        🎨 Friction Brush Tool
      </div>
      
      {/* Brush Mode Selector */}
      {onBrushModeChange && (
        <div className="space-y-2 mb-3">
          <label className="text-xs font-medium text-gray-600">Brush Mode:</label>
          <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-lg">
            <button
              onClick={() => onBrushModeChange('paint-bodies')}
              className={`
                px-2 py-1.5 text-xs font-medium rounded transition-all
                ${brushMode === 'paint-bodies' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
                }
              `}
              title="Paint friction directly onto existing physics shapes"
            >
              🎨 Paint Bodies
            </button>
            <button
              onClick={() => onBrushModeChange('create-zones')}
              className={`
                px-2 py-1.5 text-xs font-medium rounded transition-all
                ${brushMode === 'create-zones' 
                  ? 'bg-white text-green-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
                }
              `}
              title="Create environmental friction zones on canvas"
            >
              🌍 Create Zones
            </button>
          </div>
        </div>
      )}
      
      {/* Friction Level Selector */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-600">Friction Level:</label>
        <div className="grid grid-cols-1 gap-1">
          {frictionLevels.map((level) => (
            <button
              key={level.level}
              onClick={() => onLevelChange(level.level)}
              className={`
                flex items-center gap-3 p-2 rounded border text-left transition-all
                ${selectedLevel === level.level 
                  ? 'border-blue-500 bg-blue-50 shadow-sm' 
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }
              `}
            >
              {/* Visual friction indicator */}
              <div className="flex flex-col items-center gap-1">
                <div
                  style={{
                    width: `${level.thickness * 3}px`,
                    height: `${level.thickness * 3}px`,
                    backgroundColor: level.color,
                    borderRadius: '50%',
                    border: `${level.thickness}px solid ${level.color}`,
                    opacity: 0.8
                  }}
                />
                <div className="text-xs text-gray-500">
                  {level.friction}
                </div>
              </div>
              
              {/* Level info */}
              <div className="flex-1">
                <div className="text-sm font-medium" style={{ color: level.color }}>
                  {level.label}
                </div>
                <div className="text-xs text-gray-500 leading-tight">
                  {level.description}
                </div>
              </div>
              
              {/* Selection indicator */}
              {selectedLevel === level.level && (
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Brush Size Slider - only show for paint-bodies mode */}
      {brushMode === 'paint-bodies' && (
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
                background: `linear-gradient(to right, ${frictionLevels.find(l => l.level === selectedLevel)?.color} 0%, ${frictionLevels.find(l => l.level === selectedLevel)?.color} ${(brushSize - 10) / 90 * 100}%, #e5e7eb ${(brushSize - 10) / 90 * 100}%, #e5e7eb 100%)`
              }}
            />
            <span className="text-xs text-gray-400">100</span>
          </div>
        </div>
      )}

      {/* Preview */}
      <div className="mt-2 p-2 bg-gray-50 rounded border">
        <div className="text-xs text-gray-600 mb-1">
          {brushMode === 'paint-bodies' ? 'Brush Preview:' : 'Zone Preview:'}
        </div>
        <div className="flex items-center justify-center h-12 bg-white rounded border">
          {brushMode === 'paint-bodies' ? (
            <div
              style={{
                width: `${Math.max(brushSize / 3, 8)}px`,
                height: `${Math.max(brushSize / 3, 8)}px`,
                backgroundColor: frictionLevels.find(l => l.level === selectedLevel)?.color,
                borderRadius: '50%',
                border: `${frictionLevels.find(l => l.level === selectedLevel)?.thickness}px solid ${frictionLevels.find(l => l.level === selectedLevel)?.color}`,
                opacity: 0.7,
                transition: 'all 0.2s ease'
              }}
            />
          ) : (
            <div
              style={{
                width: '32px',
                height: '20px',
                backgroundColor: frictionLevels.find(l => l.level === selectedLevel)?.color,
                opacity: 0.3,
                border: `2px solid ${frictionLevels.find(l => l.level === selectedLevel)?.color}`,
                borderRadius: '4px',
                position: 'relative'
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white drop-shadow">
                  Zone
                </span>
              </div>
            </div>
          )}
        </div>
        <div className="text-xs text-gray-500 mt-1 text-center">
          {brushMode === 'paint-bodies' 
            ? 'Click & drag to paint shapes' 
            : 'Click & drag to create friction zones'
          }
        </div>
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: ${frictionLevels.find(l => l.level === selectedLevel)?.color};
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          cursor: pointer;
        }
        
        .slider::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: ${frictionLevels.find(l => l.level === selectedLevel)?.color};
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  )
}
