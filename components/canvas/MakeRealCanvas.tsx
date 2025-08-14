"use client"

import { useRef, useState } from "react"
import { Tldraw, type TLComponents } from "tldraw"
import { MetallicBallShapeUtil, DottedPathShapeUtil, PhysicsRectangleShapeUtil, PhysicsPolygonShapeUtil } from "@/lib/shapes"
import { MaterialBrushTool, DottedPathTool } from "@/lib/tools"
import "tldraw/tldraw.css"

// Add custom shape utils and tools
const customShapeUtils = [MetallicBallShapeUtil, DottedPathShapeUtil, PhysicsRectangleShapeUtil, PhysicsPolygonShapeUtil]
const customTools = [MaterialBrushTool, DottedPathTool]

interface MakeRealCanvasProps {
  onEditorReady: (editor: any) => void
}

/**
 * Custom UI components for the Tldraw drawing canvas.
 */
const components: TLComponents = {}

/**
 * Main drawing canvas component integrated with Tldraw.
 * Fixed logging and selection detection.
 */
export function MakeRealCanvas({ onEditorReady }: MakeRealCanvasProps) {
  const editorRef = useRef<any>(null)
  const [selectedMaterial, setSelectedMaterial] = useState<string>("")
  const [selectedShape, setSelectedShape] = useState<string>("")

  return (
    <div className="h-full w-full relative">
      {/* Custom Toolbar Buttons */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {/* Material Brush Button */}
        {/* Material Selection Dropdown */}
        <select
          className="tlui-button tlui-toolbar__button border border-gray-200 rounded px-2 py-1 text-xs bg-white font-medium"
          style={{ minWidth: 100 }}
          value={selectedMaterial}
          onChange={e => {
            const material = e.target.value
            setSelectedMaterial(material)
            setSelectedShape("") // Reset shape selection when material changes
            if (editorRef.current && material) {
              editorRef.current.setCurrentTool('material-brush')
              const tool = editorRef.current.getCurrentTool()
              if (tool && tool.id === 'material-brush' && typeof tool.setMaterial === 'function') {
                tool.setMaterial(material)
                console.log('Material changed to', material)
              }
            }
          }}
          title="Select material type"
        >
          <option value="">Material Brush</option>
          <option value="steel">Steel</option>
          <option value="aluminum">Aluminum</option>
          <option value="copper">Copper</option>
          <option value="iron">Iron</option>
          <option value="wood">Wood</option>
        </select>

        {/* Shape Selection Dropdown - Only show when material is selected */}
        {selectedMaterial && (
          <select
            className="tlui-button tlui-toolbar__button border border-gray-200 rounded px-2 py-1 text-xs bg-white font-medium"
            style={{ minWidth: 90 }}
            value={selectedShape}
            onChange={e => {
              const shape = e.target.value
              setSelectedShape(shape)
              if (editorRef.current && shape) {
                const tool = editorRef.current.getCurrentTool()
                if (tool && tool.id === 'material-brush' && typeof tool.setShapeType === 'function') {
                  tool.setShapeType(shape)
                  console.log('Shape type changed to', shape)
                }
              }
            }}
            title="Select shape type"
          >
            <option value="">Select Shape</option>
            <option value="circle">Circle</option>
            <option value="rectangle">Rectangle</option>
            <option value="polygon">Polygon</option>
          </select>
        )}
        {/* Dotted Connector Button */}
        <button
          onClick={() => {
            if (editorRef.current) {
              editorRef.current.setCurrentTool('dotted-path')
              console.log("Switched to Dotted Connector tool")
            }
          }}
          className="tlui-button tlui-toolbar__button bg-white border border-gray-200 hover:bg-gray-100 shadow px-2 py-1 rounded flex items-center gap-1 text-xs font-medium"
          title="Dotted Connector Tool - Draw a dotted constraint connector"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', marginRight: 4 }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 15 Q10 5 17 15" stroke="#222" strokeWidth="2" fill="none" strokeDasharray="4 4" />
              <polyline points="17,15 15,13 17,15 19,13" stroke="#222" strokeWidth="2" fill="none" />
            </svg>
          </span>
          Dotted Connector
        </button>
      </div>

      <Tldraw
        onMount={(editor) => {
          console.log("Drawing canvas mounted")
          console.log("Available shape utils:", customShapeUtils.map(s => s.type))
          console.log("Custom tools registered:", customTools.map(t => t.id))
          console.log("Current tool:", editor.getCurrentTool()?.id)
          editorRef.current = editor
          onEditorReady(editor)

          // Set up selection change listener with proper logging
          const handleSelectionChange = () => {
            const selectedShapeIds = editor.getSelectedShapeIds()
            if (selectedShapeIds.length > 0) {
              const shapes = selectedShapeIds.map((id) => {
                const shape = editor.getShape(id)
                if (!shape) return null
                
                return {
                  id: shape.id,
                  type: shape.type,
                  name: `${shape.type}_${shape.id.split(":")[1]?.substring(0, 6)}`,
                  size: (shape.props as any)?.w && (shape.props as any)?.h ? `${(shape.props as any).w}x${(shape.props as any).h}` : "auto",
                }
              }).filter(Boolean)

              console.log("Shape selected:", shapes.length === 1 ? shapes[0] : `${shapes.length} shapes selected`)
              shapes.forEach((shape) => {
                if (shape) {
                  console.log(`  - ${shape.name} (${shape.type}): ${shape.size}`)
                }
              })
            }
          }

          // Listen for selection changes
          editor.on("change", (change: any) => {
            if (change.source === "user" && change.changes?.added?.length > 0) {
              // Only log when user makes changes, not on every update
              const hasSelectionChange = Object.keys(change.changes.updated || {}).some(
                (key) => key.includes("instance") || key.includes("selection"),
              )
              if (hasSelectionChange) {
                handleSelectionChange()
              }
            }
          })
        }}
        shapeUtils={customShapeUtils}
        tools={customTools}
        components={{
          ...components,
        }}
        autoFocus={true}
      />
    </div>
  )
}