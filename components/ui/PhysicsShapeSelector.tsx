import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface PhysicsShapeSelectorProps {
  onMaterialChange: (material: 'steel' | 'aluminum' | 'copper' | 'iron') => void
  onShapeTypeChange: (shapeType: 'circle' | 'rectangle' | 'polygon' | 'trapezoid') => void
  currentMaterial: 'steel' | 'aluminum' | 'copper' | 'iron'
  currentShapeType: 'circle' | 'rectangle' | 'polygon' | 'trapezoid'
}

export function PhysicsShapeSelector({ 
  onMaterialChange, 
  onShapeTypeChange, 
  currentMaterial, 
  currentShapeType 
}: PhysicsShapeSelectorProps) {
  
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

  const shapes = [
    {
      name: 'circle' as const,
      label: 'Circle',
      icon: '●',
      description: 'Uniform rolling, good for balls',
      matterMethod: 'Bodies.circle'
    },
    {
      name: 'rectangle' as const,
      label: 'Rectangle',
      icon: '▭',
      description: 'Stable base, good for blocks',
      matterMethod: 'Bodies.rectangle'
    },
    {
      name: 'polygon' as const,
      label: 'Polygon',
      icon: '⬡',
      description: 'Multi-sided shape',
      matterMethod: 'Bodies.polygon'
    },
    {
      name: 'trapezoid' as const,
      label: 'Trapezoid',
      icon: '⬢',
      description: 'Angled edges, good for ramps',
      matterMethod: 'Bodies.trapezoid'
    }
  ]

  const currentMaterialInfo = materials.find(m => m.name === currentMaterial)
  const currentShapeInfo = shapes.find(s => s.name === currentShapeType)

  return (
    <div className="flex flex-col gap-3 p-4 bg-white border rounded-lg shadow-sm max-w-sm">
      <div className="flex items-center gap-2">
        <div 
          className="w-4 h-4 rounded-full"
          style={{ 
            background: 'radial-gradient(circle at 30% 30%, #C0C0C0, #888888, #555555)'
          }}
        />
        <h3 className="text-sm font-medium">Physics Shape Brush</h3>
      </div>
      
      <Tabs defaultValue="material" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="material">Material</TabsTrigger>
          <TabsTrigger value="shape">Shape</TabsTrigger>
        </TabsList>
        
        <TabsContent value="material" className="space-y-3">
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
              </Button>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="shape" className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {shapes.map((shape) => (
              <Button
                key={shape.name}
                variant={currentShapeType === shape.name ? "default" : "outline"}
                size="sm"
                onClick={() => onShapeTypeChange(shape.name)}
                className="flex flex-col items-center p-3 h-auto space-y-1"
              >
                <div className="text-2xl">
                  {shape.icon}
                </div>
                <span className="text-xs font-medium">{shape.label}</span>
                <span className="text-xs text-gray-400 text-center leading-tight">
                  {shape.description}
                </span>
              </Button>
            ))}
          </div>
        </TabsContent>
      </Tabs>
      
      <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
        <div className="flex items-center gap-2 mb-1">
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: currentMaterialInfo?.color }}
          />
          <strong>Material:</strong> {currentMaterialInfo?.label}
        </div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm">{currentShapeInfo?.icon}</span>
          <strong>Shape:</strong> {currentShapeInfo?.label}
        </div>
        <div className="text-gray-500">
          Drag on canvas to create physics shapes
        </div>
        <div className="text-gray-400 mt-1">
          Matter.js: {currentShapeInfo?.matterMethod}
        </div>
      </div>
    </div>
  )
}
