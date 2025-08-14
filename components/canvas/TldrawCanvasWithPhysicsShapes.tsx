import React, { useState, useCallback } from 'react'
import { Tldraw, useEditor } from 'tldraw'
import { MetallicBallShapeUtil, PhysicsRectangleShapeUtil, PhysicsPolygonShapeUtil } from '@/lib/shapes'
import { MaterialBrushTool } from '@/lib/tools/MaterialBrushTool'
import { PhysicsShapeSelector } from '@/components/ui/PhysicsShapeSelector'

// Custom shape utilities including all physics shapes
const customShapeUtils = [
  MetallicBallShapeUtil,
  PhysicsRectangleShapeUtil, 
  PhysicsPolygonShapeUtil
]

// Custom tools including our enhanced material brush
const customTools = [MaterialBrushTool]

export function TldrawCanvasWithPhysicsShapes() {
  const [currentMaterial, setCurrentMaterial] = useState<'steel' | 'aluminum' | 'copper' | 'iron'>('steel')
  const [currentShapeType, setCurrentShapeType] = useState<'circle' | 'rectangle' | 'polygon' | 'trapezoid'>('circle')

  const handleMaterialChange = useCallback((material: 'steel' | 'aluminum' | 'copper' | 'iron') => {
    setCurrentMaterial(material)
    // Material will be updated when tool is accessed
  }, [])

  const handleShapeTypeChange = useCallback((shapeType: 'circle' | 'rectangle' | 'polygon' | 'trapezoid') => {
    setCurrentShapeType(shapeType)
    // Shape type will be updated when tool is accessed
  }, [])

  const handleMount = useCallback((editor: any) => {
    console.log('[CANVAS] Canvas mounted with enhanced physics shapes capabilities')
    console.log('[CANVAS] Available tools:', Object.keys(editor.root.children))
    console.log('[CANVAS] Available shape utils:', editor.shapeUtils)
    
    // Note: Tool instances are managed by tldraw internally
    // Material and shape type will be set when tool is activated
  }, [currentMaterial, currentShapeType])

  return (
    <div className="flex h-screen">
      {/* Physics Shape Selector Panel */}
      <div className="w-80 p-4 bg-gray-50 border-r overflow-y-auto">
        <PhysicsShapeSelector 
          currentMaterial={currentMaterial}
          currentShapeType={currentShapeType}
          onMaterialChange={handleMaterialChange}
          onShapeTypeChange={handleShapeTypeChange}
        />
        
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
          <h4 className="text-sm font-medium text-blue-800 mb-2">How to Use:</h4>
          <ol className="text-xs text-blue-700 space-y-1">
            <li>1. Select a material (Steel, Aluminum, etc.)</li>
            <li>2. Choose a shape type (Circle, Rectangle, etc.)</li>
            <li>3. Choose the Material Brush tool</li>
            <li>4. Drag on canvas to create shapes</li>
            <li>5. Watch realistic physics!</li>
          </ol>
        </div>

        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
          <h4 className="text-sm font-medium text-green-800 mb-2">Matter.js Body Types:</h4>
          <div className="text-xs text-green-700 space-y-1">
            <div><strong>Circle:</strong> Bodies.circle() - Uniform rolling</div>
            <div><strong>Rectangle:</strong> Bodies.rectangle() - Stable base</div>
            <div><strong>Polygon:</strong> Bodies.polygon() - Multi-sided</div>
            <div><strong>Trapezoid:</strong> Bodies.trapezoid() - Angled edges</div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded">
          <h4 className="text-sm font-medium text-purple-800 mb-2">Physics Properties:</h4>
          <div className="text-xs text-purple-700 space-y-1">
            <div><strong>Density:</strong> Mass per unit area</div>
            <div><strong>Restitution:</strong> Bounciness (0-1)</div>
            <div><strong>Friction:</strong> Surface grip (0-1)</div>
          </div>
        </div>
      </div>

      {/* Tldraw Canvas */}
      <div className="flex-1">
        <Tldraw
          shapeUtils={customShapeUtils}
          tools={customTools}
          onMount={handleMount}
        />
      </div>
    </div>
  )
}

// Enhanced hook for controlling the physics brush tool
export function usePhysicsBrushControls() {
  const editor = useEditor()

  const updatePhysicsBrush = useCallback((
    material: 'steel' | 'aluminum' | 'copper' | 'iron',
    shapeType: 'circle' | 'rectangle' | 'polygon' | 'trapezoid'
  ) => {
    // Access the current tool and check if it's our material brush
    const currentTool = editor.getCurrentTool()
    
    if (currentTool && currentTool.id === 'material-brush') {
      // Type assertion since we know it's our MaterialBrushTool
      const tool = currentTool as any
      if (typeof tool.setMaterial === 'function') {
        tool.setMaterial(material)
      }
      if (typeof tool.setShapeType === 'function') {
        tool.setShapeType(shapeType)
      }
      console.log(`[PHYSICS BRUSH] Updated to ${material} ${shapeType}`)
    }
  }, [editor])

  const setMaterial = useCallback((material: 'steel' | 'aluminum' | 'copper' | 'iron') => {
    const currentTool = editor.getCurrentTool()
    if (currentTool && currentTool.id === 'material-brush') {
      const tool = currentTool as any
      if (typeof tool.setMaterial === 'function') {
        tool.setMaterial(material)
      }
    }
  }, [editor])

  const setShapeType = useCallback((shapeType: 'circle' | 'rectangle' | 'polygon' | 'trapezoid') => {
    const currentTool = editor.getCurrentTool()
    if (currentTool && currentTool.id === 'material-brush') {
      const tool = currentTool as any
      if (typeof tool.setShapeType === 'function') {
        tool.setShapeType(shapeType)
      }
    }
  }, [editor])

  return { updatePhysicsBrush, setMaterial, setShapeType }
}
