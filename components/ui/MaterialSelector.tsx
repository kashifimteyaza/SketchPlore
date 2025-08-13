import React, { useState } from 'react'
import { Button } from '@/components/ui/button'

interface MaterialSelectorProps {
  onMaterialChange: (material: 'steel' | 'aluminum' | 'copper' | 'iron') => void
  currentMaterial: 'steel' | 'aluminum' | 'copper' | 'iron'
}

export function MaterialSelector({ onMaterialChange, currentMaterial }: MaterialSelectorProps) {
  const materials = [
    { 
      name: 'steel' as const, 
      label: 'Steel', 
      color: '#C0C0C0', 
      density: '7.8 g/cm³',
      description: 'High friction, medium bounce',
      symbol: 'Fe'
    },
    { 
      name: 'aluminum' as const, 
      label: 'Aluminum', 
      color: '#A8A8A8', 
      density: '2.7 g/cm³',
      description: 'Light weight, good bounce',
      symbol: 'Al'
    },
    { 
      name: 'copper' as const, 
      label: 'Copper', 
      color: '#B87333', 
      density: '8.9 g/cm³',
      description: 'Heavy, very high friction',
      symbol: 'Cu'
    },
    { 
      name: 'iron' as const, 
      label: 'Iron', 
      color: '#646464', 
      density: '7.9 g/cm³',
      description: 'Heavy, high friction',
      symbol: 'Fe'
    },
  ]

  return (
    <div className="flex flex-col gap-3 p-4 bg-white border rounded-lg shadow-sm max-w-sm">
      <div className="flex items-center gap-2">
        <div 
          className="w-4 h-4 rounded-full"
          style={{ 
            background: 'radial-gradient(circle at 30% 30%, #C0C0C0, #888888, #555555)'
          }}
        />
        <h3 className="text-sm font-medium">Material Brush</h3>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        {materials.map((material) => (
          <Button
            key={material.name}
            variant={currentMaterial === material.name ? "default" : "outline"}
            size="sm"
            onClick={() => onMaterialChange(material.name)}
            className="flex flex-col items-center p-3 h-auto space-y-1"
          >
            <div 
              className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center text-xs font-bold"
              style={{ 
                background: `radial-gradient(circle at 30% 30%, ${material.color}ee, ${material.color}aa, ${material.color}66)`,
                color: 'rgba(0,0,0,0.8)',
                textShadow: '1px 1px 2px rgba(255,255,255,0.5)'
              }}
            >
              {material.symbol}
            </div>
            <span className="text-xs font-medium">{material.label}</span>
            <span className="text-xs text-gray-500">{material.density}</span>
            <span className="text-xs text-gray-400 text-center leading-tight">
              {material.description}
            </span>
          </Button>
        ))}
      </div>
      
      <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
        <div className="flex items-center gap-2 mb-1">
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: materials.find(m => m.name === currentMaterial)?.color }}
          />
          <strong>Current:</strong> {materials.find(m => m.name === currentMaterial)?.label}
        </div>
        <div className="text-gray-500">
          Click anywhere on canvas to place a metallic ball
        </div>
      </div>
    </div>
  )
}
