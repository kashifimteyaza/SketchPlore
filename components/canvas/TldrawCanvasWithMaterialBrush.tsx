import React, { useState, useCallback } from 'react'
import { Tldraw, useEditor } from 'tldraw'
import { MetallicBallShapeUtil } from '@/lib/shapes/MetallicBallShape'
import { MaterialBrushTool } from '@/lib/tools/MaterialBrushTool'
import { MaterialSelector } from '@/components/ui/MaterialSelector'

// Custom shape utilities including our metallic ball
const customShapeUtils = [MetallicBallShapeUtil]

// Custom tools including our material brush
const customTools = [MaterialBrushTool]

export function TldrawCanvasWithMaterialBrush() {
  const [currentMaterial, setCurrentMaterial] = useState<'steel' | 'aluminum' | 'copper' | 'iron'>('steel')

  const handleMaterialChange = useCallback((material: 'steel' | 'aluminum' | 'copper' | 'iron') => {
    setCurrentMaterial(material)
    // We'll update the tool when the editor is available
  }, [])

  const handleMount = useCallback((editor: any) => {
    console.log('[CANVAS] Canvas mounted with material brush capabilities')
    console.log('[CANVAS] Available tools:', Object.keys(editor.tools))
    console.log('[CANVAS] Available shape utils:', editor.shapeUtils)
  }, [])

  return (
    <div className="flex h-screen">
      {/* Material Selector Panel */}
      <div className="w-72 p-4 bg-gray-50 border-r">
        <MaterialSelector 
          currentMaterial={currentMaterial}
          onMaterialChange={handleMaterialChange}
        />
        
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
          <h4 className="text-sm font-medium text-blue-800 mb-2">How to Use:</h4>
          <ol className="text-xs text-blue-700 space-y-1">
            <li>1. Select a material above</li>
            <li>2. Choose the Material Brush tool</li>
            <li>3. Click anywhere on canvas</li>
            <li>4. Watch realistic physics!</li>
          </ol>
        </div>

        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
          <h4 className="text-sm font-medium text-green-800 mb-2">Material Properties:</h4>
          <div className="text-xs text-green-700">
            <div><strong>Steel:</strong> Dense, high friction</div>
            <div><strong>Aluminum:</strong> Light, bouncy</div>
            <div><strong>Copper:</strong> Heavy, sticky</div>
            <div><strong>Iron:</strong> Dense, moderate bounce</div>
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

// Example of how to update the material brush tool's material
export function useMaterialBrushControls() {
  const editor = useEditor()

  const setMaterialBrushMaterial = useCallback((material: 'steel' | 'aluminum' | 'copper' | 'iron') => {
    // Access the material brush tool through the editor's tool manager
    const currentTool = editor.getCurrentTool()
    
    if (currentTool && currentTool.id === 'material-brush') {
      // Type assertion since we know it's our MaterialBrushTool
      const materialBrushTool = currentTool as any
      if (typeof materialBrushTool.setMaterial === 'function') {
        materialBrushTool.setMaterial(material)
        console.log(`[MATERIAL BRUSH] Material changed to ${material}`)
      }
    }
  }, [editor])

  return { setMaterialBrushMaterial }
}
