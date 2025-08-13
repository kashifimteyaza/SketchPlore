"use client"

import { useRef } from "react"
import { Tldraw, type TLComponents } from "tldraw"
import { MetallicBallShapeUtil, DottedPathShapeUtil } from "@/lib/shapes"
import { MaterialBrushTool, DottedPathTool } from "@/lib/tools"
import "tldraw/tldraw.css"

// Add custom shape utils and tools
const customShapeUtils = [MetallicBallShapeUtil, DottedPathShapeUtil]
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

  return (
    <div className="h-full w-full relative">
      {/* Custom Toolbar Buttons */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {/* Material Brush Button */}
        <button
          onClick={() => {
            if (editorRef.current) {
              editorRef.current.setCurrentTool('material-brush')
              console.log("Switched to Material Brush tool")
            }
          }}
          className="tlui-button tlui-button__menu tlui-toolbar__button bg-white border border-gray-200 hover:bg-gray-100 shadow px-2 py-1 rounded flex items-center gap-1 text-xs font-medium"
          title="Material Brush Tool - Click to place metallic balls"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', marginRight: 4 }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="7" cy="15" rx="5" ry="3" fill="url(#metalGradient)" stroke="#888" strokeWidth="1.2" />
              <rect x="12" y="3" width="3.5" height="10" rx="1.5" fill="#C0C0C0" stroke="#888" strokeWidth="1.1" />
              <rect x="13.2" y="1.5" width="1.1" height="3.5" rx="0.5" fill="#B87333" stroke="#888" strokeWidth="0.7" />
              <ellipse cx="7" cy="15" rx="3.5" ry="2.1" fill="#fff" fillOpacity="0.25" />
              <defs>
                <radialGradient id="metalGradient" cx="0.5" cy="0.3" r="1" fx="0.3" fy="0.2">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
                  <stop offset="60%" stopColor="#C0C0C0" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#888" stopOpacity="0.8" />
                </radialGradient>
              </defs>
            </svg>
          </span>
          Material Brush
        </button>
        {/* Material Dropdown */}
        <select
          className="tlui-button tlui-toolbar__button border border-gray-200 rounded px-1 py-0.5 text-xs bg-white"
          style={{ minWidth: 70 }}
          onChange={e => {
            if (editorRef.current) {
              const tool = editorRef.current.getCurrentTool()
              if (tool && tool.id === 'material-brush' && typeof tool.setMaterial === 'function') {
                tool.setMaterial(e.target.value)
                console.log('Material changed to', e.target.value)
              }
            }
          }}
        >
          <option value="steel">Steel</option>
          <option value="aluminum">Aluminum</option>
          <option value="copper">Copper</option>
          <option value="iron">Iron</option>
        </select>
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