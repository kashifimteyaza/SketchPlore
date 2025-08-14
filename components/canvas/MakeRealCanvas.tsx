"use client"

import { useRef, useState } from "react"
import { Tldraw, type TLComponents } from "tldraw"
import { MetallicBallShapeUtil, DottedPathShapeUtil, PhysicsRectangleShapeUtil, PhysicsPolygonShapeUtil, FrictionZoneShapeUtil, WaterZoneShapeUtil } from "@/lib/shapes"
import { MaterialBrushTool, DottedPathTool, FrictionBrushTool, WaterBrushTool } from "@/lib/tools"
import { FrictionBrushSelector } from "@/components/ui/FrictionBrushSelector"
import { WaterBrushSelector } from "@/components/ui/WaterBrushSelector"
import "tldraw/tldraw.css"

// Add custom shape utils and tools
const customShapeUtils = [MetallicBallShapeUtil, DottedPathShapeUtil, PhysicsRectangleShapeUtil, PhysicsPolygonShapeUtil, FrictionZoneShapeUtil, WaterZoneShapeUtil]
const customTools = [MaterialBrushTool, DottedPathTool, FrictionBrushTool, WaterBrushTool]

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
  const [frictionLevel, setFrictionLevel] = useState<'light' | 'medium' | 'heavy'>('medium')
  const [frictionBrushSize, setFrictionBrushSize] = useState<number>(30)
  const [frictionBrushMode, setFrictionBrushMode] = useState<'paint-bodies' | 'create-zones'>('paint-bodies')
  const [showFrictionControls, setShowFrictionControls] = useState<boolean>(false)
  const [waterDepth, setWaterDepth] = useState<'shallow' | 'medium' | 'deep'>('medium')
  const [waterBrushSize, setWaterBrushSize] = useState<number>(30)
  const [waterBrushMode, setWaterBrushMode] = useState<'paint-bodies' | 'create-zones'>('paint-bodies')
  const [showWaterControls, setShowWaterControls] = useState<boolean>(false)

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

        {/* Friction Brush Button */}
        <button
          onClick={() => {
            if (editorRef.current) {
              editorRef.current.setCurrentTool('friction-brush')
              setShowFrictionControls(true)
              setShowWaterControls(false) // Close water controls
              console.log("Switched to Friction Brush tool")
            }
          }}
          className={`tlui-button tlui-toolbar__button border border-gray-200 hover:bg-gray-100 shadow px-2 py-1 rounded flex items-center gap-1 text-xs font-medium ${
            showFrictionControls ? 'bg-blue-100 border-blue-300' : 'bg-white'
          }`}
          title="Friction Brush Tool - Paint friction zones on objects"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', marginRight: 4 }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="10" cy="10" r="6" fill="none" stroke="#B22222" strokeWidth="2" opacity="0.6"/>
              <circle cx="10" cy="10" r="4" fill="none" stroke="#FFA500" strokeWidth="2" opacity="0.7"/>
              <circle cx="10" cy="10" r="2" fill="none" stroke="#87CEEB" strokeWidth="2" opacity="0.8"/>
              <path d="M10 4 L10 16 M4 10 L16 10" stroke="#666" strokeWidth="1" opacity="0.5"/>
            </svg>
          </span>
          Friction Brush
        </button>

        {/* Water Brush Button */}
        <button
          onClick={() => {
            if (editorRef.current) {
              editorRef.current.setCurrentTool('water-brush')
              setShowWaterControls(true)
              setShowFrictionControls(false) // Close friction controls
              console.log("Switched to Water Brush tool")
            }
          }}
          className={`tlui-button tlui-toolbar__button border border-gray-200 hover:bg-gray-100 shadow px-2 py-1 rounded flex items-center gap-1 text-xs font-medium ${
            showWaterControls ? 'bg-blue-100 border-blue-300' : 'bg-white'
          }`}
          title="Water Brush Tool - Create buoyancy zones and water effects"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', marginRight: 4 }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2 14 Q5 10 8 14 T14 14 T18 14" stroke="#2E5BBA" strokeWidth="2" fill="none"/>
              <path d="M2 16 Q5 12 8 16 T14 16 T18 16" stroke="#4A90E2" strokeWidth="2" fill="none" opacity="0.7"/>
              <circle cx="6" cy="8" r="1.5" fill="#87CEEB" opacity="0.6"/>
              <circle cx="12" cy="6" r="1" fill="#87CEEB" opacity="0.5"/>
              <circle cx="15" cy="9" r="0.8" fill="#87CEEB" opacity="0.4"/>
            </svg>
          </span>
          Water Brush
        </button>

        {/* Friction Controls Dropdown */}
        {showFrictionControls && (
          <div className="absolute top-12 left-1/2 transform -translate-x-1/2 z-30">
            <FrictionBrushSelector
              selectedLevel={frictionLevel}
              onLevelChange={(level) => {
                setFrictionLevel(level)
                if (editorRef.current) {
                  const tool = editorRef.current.getCurrentTool()
                  if (tool && tool.id === 'friction-brush' && typeof tool.setFrictionLevel === 'function') {
                    tool.setFrictionLevel(level)
                  }
                }
              }}
              brushSize={frictionBrushSize}
              onBrushSizeChange={(size) => {
                setFrictionBrushSize(size)
                if (editorRef.current) {
                  const tool = editorRef.current.getCurrentTool()
                  if (tool && tool.id === 'friction-brush' && typeof tool.setBrushSize === 'function') {
                    tool.setBrushSize(size)
                  }
                }
              }}
              brushMode={frictionBrushMode}
              onBrushModeChange={(mode) => {
                setFrictionBrushMode(mode)
                if (editorRef.current) {
                  const tool = editorRef.current.getCurrentTool()
                  if (tool && tool.id === 'friction-brush' && typeof tool.setBrushMode === 'function') {
                    tool.setBrushMode(mode)
                  }
                }
              }}
            />
            <button
              onClick={() => setShowFrictionControls(false)}
              className="absolute -top-2 -right-2 w-6 h-6 bg-white border border-gray-300 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              title="Close friction controls"
            >
              ×
            </button>
          </div>
        )}

        {/* Water Controls Dropdown */}
        {showWaterControls && (
          <div className="absolute top-12 left-1/2 transform -translate-x-1/2 z-30">
            <WaterBrushSelector
              selectedDepth={waterDepth}
              onDepthChange={(depth) => {
                setWaterDepth(depth)
                if (editorRef.current) {
                  const tool = editorRef.current.getCurrentTool()
                  if (tool && tool.id === 'water-brush' && typeof tool.setWaterDepth === 'function') {
                    tool.setWaterDepth(depth)
                  }
                }
              }}
              brushSize={waterBrushSize}
              onBrushSizeChange={(size) => {
                setWaterBrushSize(size)
                if (editorRef.current) {
                  const tool = editorRef.current.getCurrentTool()
                  if (tool && tool.id === 'water-brush' && typeof tool.setBrushSize === 'function') {
                    tool.setBrushSize(size)
                  }
                }
              }}
              brushMode={waterBrushMode}
              onBrushModeChange={(mode) => {
                setWaterBrushMode(mode)
                if (editorRef.current) {
                  const tool = editorRef.current.getCurrentTool()
                  if (tool && tool.id === 'water-brush' && typeof tool.setBrushMode === 'function') {
                    tool.setBrushMode(mode)
                  }
                }
              }}
            />
            <button
              onClick={() => setShowWaterControls(false)}
              className="absolute -top-2 -right-2 w-6 h-6 bg-white border border-gray-300 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              title="Close water controls"
            >
              ×
            </button>
          </div>
        )}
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