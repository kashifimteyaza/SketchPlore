import React from 'react'

type WaterLevel = 'light' | 'normal' | 'heavy'

interface WaterBodySelectorProps {
  selectedLevel: WaterLevel
  onLevelChange: (level: WaterLevel) => void
}

export function WaterBodySelector({ 
  selectedLevel, 
  onLevelChange
}: WaterBodySelectorProps) {
  const waterLevels = [
    { 
      id: 'light' as const, 
      label: 'Light Water',
      color: '#E0F6FF',
      borderColor: '#87CEEB',
      description: 'Low density, high buoyancy',
      density: 0.5,
      viscosity: 0.3,
      buoyancy: 0.9
    },
    { 
      id: 'normal' as const, 
      label: 'Normal Water',
      color: '#4A90E2',
      borderColor: '#2E5BBA',
      description: 'Standard water properties',
      density: 1.0,
      viscosity: 0.5,
      buoyancy: 0.8
    },
    { 
      id: 'heavy' as const, 
      label: 'Heavy Water',
      color: '#1E3A8A',
      borderColor: '#1E40AF',
      description: 'High density, low buoyancy',
      density: 2.0,
      viscosity: 0.8,
      buoyancy: 0.6
    }
  ]

  return (
    <div className="flex flex-col gap-2 p-3 bg-white border border-gray-200 rounded-lg shadow-sm min-w-[280px]">
      <div className="text-sm font-medium text-gray-700 mb-2">
        💧 Water Body Tool
      </div>
      
      {/* Water Level Selector */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-600">Water Type:</label>
        <div className="grid grid-cols-1 gap-1">
          {waterLevels.map((level) => (
            <button
              key={level.id}
              onClick={() => onLevelChange(level.id)}
              className={`
                flex items-center gap-3 p-2 rounded border text-left transition-all
                ${selectedLevel === level.id 
                  ? 'border-blue-500 bg-blue-50 shadow-sm' 
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }
              `}
            >
              {/* Water visual indicator */}
              <div className="flex flex-col items-center gap-1">
                <div
                  style={{
                    width: '20px',
                    height: '16px',
                    backgroundColor: level.color,
                    border: `2px solid ${level.borderColor}`,
                    borderRadius: '4px',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {/* Water wave effect */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '2px',
                      left: '0',
                      right: '0',
                      height: '3px',
                      backgroundColor: level.borderColor,
                      opacity: 0.4,
                      borderRadius: '50%'
                    }}
                  />
                </div>
                <div className="text-xs text-gray-500">
                  {level.density}
                </div>
              </div>
              
              {/* Level info */}
              <div className="flex-1">
                <div className="text-sm font-medium" style={{ color: level.borderColor }}>
                  {level.label}
                </div>
                <div className="text-xs text-gray-500 leading-tight">
                  {level.description}
                </div>
              </div>
              
              {/* Selection indicator */}
              {selectedLevel === level.id && (
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Properties Display */}
      <div className="mt-2 p-2 bg-gray-50 rounded border">
        <div className="text-xs text-gray-600 mb-1">Current Properties:</div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          {waterLevels
            .filter(level => level.id === selectedLevel)
            .map(level => (
              <React.Fragment key={level.id}>
                <div className="text-center">
                  <div className="font-medium text-blue-600">Density</div>
                  <div className="text-gray-500">{level.density}</div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-blue-600">Viscosity</div>
                  <div className="text-gray-500">{level.viscosity}</div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-blue-600">Buoyancy</div>
                  <div className="text-gray-500">{level.buoyancy}</div>
                </div>
              </React.Fragment>
            ))
          }
        </div>
      </div>

      {/* Preview */}
      <div className="mt-2 p-2 bg-gray-50 rounded border">
        <div className="text-xs text-gray-600 mb-1">Water Preview:</div>
        <div className="flex items-center justify-center h-16 bg-white rounded border relative overflow-hidden">
          {waterLevels
            .filter(level => level.id === selectedLevel)
            .map(level => (
              <div
                key={level.id}
                style={{
                  width: '60px',
                  height: '40px',
                  backgroundColor: level.color,
                  border: `2px solid ${level.borderColor}`,
                  borderRadius: '6px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Animated water waves */}
                <div
                  style={{
                    position: 'absolute',
                    top: '4px',
                    left: '0',
                    right: '0',
                    height: '4px',
                    backgroundColor: level.borderColor,
                    opacity: 0.4,
                    borderRadius: '50%',
                    animation: 'wave 2s ease-in-out infinite'
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '8px',
                    left: '0',
                    right: '0',
                    height: '3px',
                    backgroundColor: level.borderColor,
                    opacity: 0.3,
                    borderRadius: '50%',
                    animation: 'wave 2s ease-in-out infinite 0.5s'
                  }}
                />
              </div>
            ))
          }
        </div>
        <div className="text-xs text-gray-500 mt-1 text-center">
          Click & drag to create water bodies
        </div>
      </div>

      <style jsx>{`
        @keyframes wave {
          0%, 100% { 
            transform: translateX(-10%) scaleX(1);
            opacity: 0.4;
          }
          50% { 
            transform: translateX(10%) scaleX(1.1);
            opacity: 0.6;
          }
        }
      `}</style>
    </div>
  )
}
