/**
 * Physics Simulation Utilities
 * Core utility functions for shape analysis, canvas operations, and physics generation
 * Used by the agent-based system for enhanced physics simulation
 */

"use client"

import type { ProjectFormData, UserFeedback } from "@/types/project"
import {
  matterJsFeatures,
  addTrainingExample,
  searchTrainingExamples,
  getImageHash,
  type TrainingExample,
  physicsGrammar,
  saveConversationHistory,
} from "../physics/matterTraining"
import { recognizePhysicsGrammar } from "../physics/grammarRecognition"

export interface TldrawShape {
  id: string
  type: string
  x: number
  y: number
  rotation: number
  index: string
  opacity: number
  isLocked: boolean
  props: {
    w?: number
    h?: number
    geo?: string
    color?: string
    labelColor?: string
    fill?: string
    dash?: string
    size?: string
    font?: string
    text?: string
    align?: string
    verticalAlign?: string
    growY?: number
    url?: string
    segments?: any[]
  }
  meta: any
}

export interface EnhancedAnalysisResult {
  shapeContext: string
  detectedFeatures: string[]
  physicsRequirements: string[]
  complexity: "simple" | "medium" | "complex"
  recommendedApproach: string
  shapeAnalysis: {
    totalShapes: number
    shapeTypes: Record<string, number>
    spatialRelationships: string[]
    textContent: string[]
    physicsHints: string[]
    handDrawnElements: string[]
    exactDimensions: Array<{
      id: string
      type: string
      x: number
      y: number
      width: number
      height: number
      color: string
    }>
  }
  confidence: number
  detectionMethod: "json" | "svg" | "image" | "hybrid"
}

export interface MakeRealResult {
  html: string
  css: string
  javascript: string
  physicsObjects: PhysicsObject[]
  trainingExample: TrainingExample
  analysisResult: EnhancedAnalysisResult
  verificationResult: VerificationResult
}

export interface PhysicsObject {
  id: string
  type: string
  x: number
  y: number
  width?: number
  height?: number
  radius?: number
  properties: any
  matterJsCode: string
}

export interface VerificationResult {
  isValid: boolean
  detectedIssues: string[]
  suggestedFixes: string[]
  reDetectionNeeded: boolean
  confidence: number
}

// Global API configuration
let globalApiKey = ""
let globalProvider = "openai"

export function setApiConfiguration(apiKey: string, provider: string) {
  globalApiKey = apiKey
  globalProvider = provider
  console.log(`[API] Configuration updated: ${provider.toUpperCase()}`)
}

/**
 * Enhanced shape analysis with exact dimensions and hand-drawn shape detection
 */
export function analyzeTldrawShapes(shapes: TldrawShape[]): EnhancedAnalysisResult["shapeAnalysis"] {
  console.log("[SHAPE ANALYSIS] Starting comprehensive tldraw shape analysis with exact dimensions...")
  console.log("[SHAPE ANALYSIS] Input shapes:", JSON.stringify(shapes, null, 2))
  
  // Add detailed debugging for each shape
  console.log("[SHAPE ANALYSIS] 🔍 DEBUGGING: Received", shapes.length, "shapes")
  shapes.forEach((shape, i) => {
    console.log(`[SHAPE ANALYSIS] Shape ${i}:`, {
      id: shape.id,
      type: shape.type,
      geo: shape.props?.geo,
      position: { x: shape.x, y: shape.y },
      dimensions: { w: shape.props?.w, h: shape.props?.h },
      hasProps: !!shape.props,
      propsKeys: shape.props ? Object.keys(shape.props) : []
    })
  })

  const shapeTypes: Record<string, number> = {}
  const spatialRelationships: string[] = []
  const textContent: string[] = []
  const physicsHints: string[] = []
  const handDrawnElements: string[] = []
  const exactDimensions: Array<{
    id: string
    type: string
    x: number
    y: number
    width: number
    height: number
    rotation?: number
    color: string
  }> = []

  // Analyze each shape with exact dimensions
  shapes.forEach((shape, index) => {
    console.log(`[SHAPE ${index}] Analyzing shape with exact dimensions:`, {
      id: shape.id,
      type: shape.type,
      position: { x: shape.x, y: shape.y },
      dimensions: { w: shape.props?.w, h: shape.props?.h },
      color: shape.props?.color,
    })

    // 🔺 TRIANGLE SHAPE ANALYSIS DEBUG
    if (shape.type === 'geo' && (shape.props?.geo === 'triangle' || shape.props?.geo === 'diamond')) {
      console.log(`🔺 TRIANGLE SHAPE ANALYSIS:`)
      console.log(`  - Shape ID: ${shape.id}`)
      console.log(`  - Geometry: ${shape.props.geo}`)
      console.log(`  - Exact Size: ${shape.props.w}x${shape.props.h}px`)
      console.log(`  - Position: (${shape.x}, ${shape.y})`)
      console.log(`  - Rotation: ${shape.rotation} radians (${(shape.rotation * 180 / Math.PI).toFixed(2)}°)`)
      console.log(`  - Fill: ${shape.props.fill}`)
      console.log(`  - Color: ${shape.props.color}`)
      console.log(`  - Full shape object:`, JSON.stringify(shape, null, 2))
    }

    // Store exact dimensions for physics generation
    exactDimensions.push({
      id: shape.id,
      type: shape.type,
      x: shape.x,
      y: shape.y,
      width: shape.props?.w || (shape.type === "draw" ? 100 : 50),
      height: shape.props?.h || (shape.type === "draw" ? 100 : 50),
      rotation: shape.rotation || 0, // Include rotation for triangles
      color: shape.props?.color || "#3498db",
    })

    // Count shape types
    shapeTypes[shape.type] = (shapeTypes[shape.type] || 0) + 1

    // Detect hand-drawn elements
    if (shape.type === "draw") {
      handDrawnElements.push("hand_drawn_physics")
      physicsHints.push("custom_physics_grammar")
      console.log(`[SHAPE ${index}] Hand-drawn element detected with segments:`, shape.props?.segments?.length || 0)
    }

    // Extract text content
    if (shape.props?.text) {
      textContent.push(shape.props.text)
      console.log(`[SHAPE ${index}] Text detected: "${shape.props.text}"`)

      // Analyze text for physics hints
      const text = shape.props.text.toLowerCase()
      if (text.includes("bounce")) physicsHints.push("high_restitution")
      if (text.includes("heavy")) physicsHints.push("high_density")
      if (text.includes("light")) physicsHints.push("low_density")
      if (text.includes("sticky")) physicsHints.push("high_friction")
      if (text.includes("slippery")) physicsHints.push("low_friction")
      if (text.includes("water")) physicsHints.push("fluid_simulation")
      if (text.includes("wind")) physicsHints.push("air_resistance")
      if (text.includes("gravity")) physicsHints.push("gravity_modifier")
      if (text.includes("magnet")) physicsHints.push("magnetic_attraction")
      if (text.includes("rope")) physicsHints.push("hanging_rope")
      if (text.includes("spring")) physicsHints.push("spring_constraint")
    }

    // Analyze geometry for physics interpretation with exact sizes
    if (shape.type === "geo") {
      const geo = shape.props?.geo
      const w = shape.props?.w || 50
      const h = shape.props?.h || 50

      console.log(`[SHAPE ${index}] Geometry: ${geo}, Exact Size: ${w}x${h}px`)
      console.log(`[SHAPE ${index}] Full shape object:`, JSON.stringify(shape, null, 2))

      if (geo === "ellipse" || geo === "circle") {
        physicsHints.push("ball_physics")
        spatialRelationships.push("circular_motion")
        console.log(`[SHAPE ${index}] ✅ Detected CIRCLE/ELLIPSE: ${geo}`)
      } else if (geo === "rectangle") {
        const aspectRatio = w / h
        if (aspectRatio > 3) {
          physicsHints.push("platform_physics")
          spatialRelationships.push("horizontal_platform")
        } else if (aspectRatio < 0.3) {
          physicsHints.push("wall_physics")
          spatialRelationships.push("vertical_wall")
        } else {
          physicsHints.push("box_physics")
        }
        console.log(`[SHAPE ${index}] ✅ Detected RECTANGLE: ${geo}, aspect ratio: ${aspectRatio}`)
      } else if (geo === "triangle") {
        physicsHints.push("fulcrum_physics")
        spatialRelationships.push("pivot_point")
        console.log(`[SHAPE ${index}] ✅ Detected TRIANGLE: ${geo}`)
      } else if (geo === "diamond") {
        // Handle diamond as a rotated square
        physicsHints.push("diamond_physics")
        spatialRelationships.push("rotated_obstacle")
        console.log(`[SHAPE ${index}] ✅ Detected DIAMOND: ${geo}`)
      } else if (geo === "star") {
        // Handle star shapes
        physicsHints.push("star_physics")
        spatialRelationships.push("complex_geometry")
        console.log(`[SHAPE ${index}] ✅ Detected STAR: ${geo}`)
      } else if (geo === "hexagon") {
        // Handle hexagon shapes
        physicsHints.push("polygon_physics")
        spatialRelationships.push("multi_sided")
        console.log(`[SHAPE ${index}] ✅ Detected HEXAGON: ${geo}`)
      } else if (geo === "octagon") {
        // Handle octagon shapes
        physicsHints.push("polygon_physics")
        spatialRelationships.push("multi_sided")
        console.log(`[SHAPE ${index}] ✅ Detected OCTAGON: ${geo}`)
      } else if (geo === "cloud") {
        // Handle cloud shapes
        physicsHints.push("soft_body")
        spatialRelationships.push("irregular_shape")
        console.log(`[SHAPE ${index}] ✅ Detected CLOUD: ${geo}`)
      } else if (geo === "heart") {
        // Handle heart shapes
        physicsHints.push("heart_physics")
        spatialRelationships.push("custom_geometry")
        console.log(`[SHAPE ${index}] ✅ Detected HEART: ${geo}`)
      } else {
        console.log(`[SHAPE ${index}] ❌ UNKNOWN GEOMETRY: "${geo}" - This might be why triangles aren't detected!`)
        console.log(`[SHAPE ${index}] Available geo values might be different. Shape props:`, shape.props)
        // Add as generic physics object
        physicsHints.push("unknown_geometry")
        spatialRelationships.push("unrecognized_shape")
      }
    } else {
      console.log(`[SHAPE ${index}] Non-geo shape type: ${shape.type}`)
    }
    
    // Handle arrow and line shapes separately since they're different shape types
    if (shape.type === "arrow") {
      physicsHints.push("force_direction")
      spatialRelationships.push("directional_force")
    } else if (shape.type === "line") {
      physicsHints.push("constraint_connection")
      spatialRelationships.push("linear_constraint")
    }
  })

  const analysis = {
    totalShapes: shapes.length,
    shapeTypes,
    spatialRelationships: [...new Set(spatialRelationships)],
    textContent,
    physicsHints: [...new Set(physicsHints)],
    handDrawnElements: [...new Set(handDrawnElements)],
    exactDimensions,
  }

  console.log("[SHAPE ANALYSIS] Complete analysis with exact dimensions:", analysis)
  return analysis
}

/**
 * Enhanced JSON extraction with robust error handling and multiple fallback strategies
 * Handles malformed JSON, unescaped quotes, and incomplete responses
 */
export function extractJSONFromResponse(content: string): any {
  console.log("[JSON] Starting enhanced JSON extraction...")
  console.log("[JSON] Content length:", content?.length || 0)

  if (!content || typeof content !== "string") {
    console.error("[JSON] Invalid content provided")
    return null
  }

  // Strategy 1: Direct JSON parsing
  try {
    const parsed = JSON.parse(content)
    console.log("[JSON] Direct parsing successful")
    return parsed
  } catch (e) {
    console.log("[JSON] Direct parsing failed, trying extraction methods...")
  }

  // Strategy 2: Remove markdown code blocks and extract JSON
  let jsonString = content.trim()

  // Remove various markdown patterns
  const markdownPatterns = [
    /```json\s*([\s\S]*?)\s*```/g,
    /```\s*([\s\S]*?)\s*```/g,
    /`([\s\S]*?)`/g
  ]

  for (const pattern of markdownPatterns) {
    const match = jsonString.match(pattern)
    if (match) {
      jsonString = match[1] || match[0]
      console.log("[JSON] Extracted from markdown pattern")
      break
    }
  }

  // Strategy 3: Find JSON boundaries with better detection
  const firstCurly = jsonString.indexOf("{")
  const lastCurly = jsonString.lastIndexOf("}")

  if (firstCurly !== -1 && lastCurly !== -1 && firstCurly < lastCurly) {
    jsonString = jsonString.substring(firstCurly, lastCurly + 1)
    console.log("[JSON] Extracted JSON boundaries")
  }

  // Strategy 4: Advanced cleaning and fixing
  jsonString = jsonString
    // Fix single quotes to double quotes
    .replace(/'/g, '"')
    // Remove trailing commas before closing braces/brackets
    .replace(/,(\s*[}\]])/g, "$1")
    // Quote unquoted property keys
    .replace(/([{,]\s*)(\w+):/g, '$1"$2":')
    // Fix unescaped quotes in string values - this is the key fix
    .replace(/"([^"]*)"([^":,}\]]*)"([^":,}\]]*?)"/g, '"$1\\"$2\\"$3"')
    // Handle nested quotes more carefully
    .replace(/:\s*"([^"]*)"([^",:}\]]+)"/g, ': "$1\\"$2"')
    // Remove any control characters that might break parsing
    .replace(/[\x00-\x1F\x7F]/g, '')

  // Strategy 5: Try parsing with fixes
  try {
    const parsed = JSON.parse(jsonString)
    console.log("[JSON] Successfully parsed after fixes")
    console.log("[JSON] Parsed object keys:", Object.keys(parsed))
    return parsed
  } catch (e) {
    console.log("[JSON] Standard fixes failed, trying aggressive repair...")
  }

  // Strategy 6: Aggressive JSON repair for badly formatted responses
  try {
    // More aggressive quote fixing
    let repairedJson = jsonString
      // Fix the specific error pattern from your logs
      .replace(/"a black rectangle positioned at \(([^)]+)\) with a width of ([^"]+) and a height of ([^"]+)\./g, 
               '"a black rectangle positioned at ($1) with a width of $2 and a height of $3."')
      // Escape quotes within string values more aggressively
      .replace(/"([^"]*)"([^":,}\]]*)"([^":,}\]]*?)"/g, '"$1\\"$2\\"$3"')
      // Handle quotes after colons
      .replace(/:\s*"([^"]*)"([^",:}\]]*?)"/g, ':"$1\\"$2"')
      // Fix incomplete JSON by adding missing closing braces
      .replace(/,\s*$/, '')

    // Count braces to add missing ones
    const openBraces = (repairedJson.match(/{/g) || []).length
    const closeBraces = (repairedJson.match(/}/g) || []).length
    const missingBraces = openBraces - closeBraces

    if (missingBraces > 0) {
      repairedJson += '}'.repeat(missingBraces)
      console.log(`[JSON] Added ${missingBraces} missing closing braces`)
    }

    const parsed = JSON.parse(repairedJson)
    console.log("[JSON] Successfully parsed after aggressive repair")
    return parsed
  } catch (e) {
    console.log("[JSON] Aggressive repair failed, trying manual extraction...")
  }

  // Strategy 7: Manual field extraction for critical fields
  try {
    const manualExtraction: any = {}
    
    // Extract shapeContext
    const shapeContextMatch = content.match(/"shapeContext"\s*:\s*"([^"]*(?:\\.[^"]*)*?)"/)
    if (shapeContextMatch) {
      manualExtraction.shapeContext = shapeContextMatch[1].replace(/\\"/g, '"')
    }

    // Extract detectedFeatures array
    const featuresMatch = content.match(/"detectedFeatures"\s*:\s*\[(.*?)\]/)
    if (featuresMatch) {
      try {
        manualExtraction.detectedFeatures = JSON.parse(`[${featuresMatch[1]}]`)
      } catch {
        manualExtraction.detectedFeatures = featuresMatch[1].split(',').map(s => s.trim().replace(/"/g, ''))
      }
    }

    // Extract physicsRequirements array
    const requirementsMatch = content.match(/"physicsRequirements"\s*:\s*\[(.*?)\]/)
    if (requirementsMatch) {
      try {
        manualExtraction.physicsRequirements = JSON.parse(`[${requirementsMatch[1]}]`)
      } catch {
        manualExtraction.physicsRequirements = requirementsMatch[1].split(',').map(s => s.trim().replace(/"/g, ''))
      }
    }

    // Extract complexity
    const complexityMatch = content.match(/"complexity"\s*:\s*"([^"]*)"/)
    if (complexityMatch) {
      manualExtraction.complexity = complexityMatch[1]
    }

    // Extract recommendedApproach
    const approachMatch = content.match(/"recommendedApproach"\s*:\s*"([^"]*(?:\\.[^"]*)*?)"/)
    if (approachMatch) {
      manualExtraction.recommendedApproach = approachMatch[1].replace(/\\"/g, '"')
    }

    // Extract HTML content for code generation responses
    const htmlMatch = content.match(/"html"\s*:\s*"((?:[^"\\]|\\.)*)"/)
    if (htmlMatch) {
      manualExtraction.html = htmlMatch[1]
        .replace(/\\"/g, '"')
        .replace(/\\n/g, '\n')
        .replace(/\\t/g, '\t')
        .replace(/\\\\/g, '\\')
    }

    // Extract analysis field
    const analysisMatch = content.match(/"analysis"\s*:\s*"([^"]*(?:\\.[^"]*)*?)"/)
    if (analysisMatch) {
      manualExtraction.analysis = analysisMatch[1].replace(/\\"/g, '"')
    }

    // Add default values if extraction was successful
    if (Object.keys(manualExtraction).length > 0) {
      console.log("[JSON] Manual extraction successful, extracted fields:", Object.keys(manualExtraction))
      
      // Add defaults for missing fields
      if (!manualExtraction.confidence) manualExtraction.confidence = 70
      if (!manualExtraction.detectionMethod) manualExtraction.detectionMethod = "manual"
      if (!manualExtraction.css) manualExtraction.css = ""
      if (!manualExtraction.javascript) manualExtraction.javascript = ""
      if (!manualExtraction.physicsObjects) manualExtraction.physicsObjects = []
      
      return manualExtraction
    }
  } catch (e) {
    console.error("[JSON] Manual extraction failed:", e)
  }

  // Strategy 8: HTML extraction fallback
  const htmlMatch = content.match(/<!DOCTYPE html>[\s\S]*?<\/html>/i)
  if (htmlMatch) {
    console.log("[JSON] Found HTML content, creating manual JSON structure")
    return {
      html: htmlMatch[0],
      css: "",
      javascript: "",
      physicsObjects: [],
      analysis: "HTML extracted from malformed JSON response",
      confidence: 60,
      detectionMethod: "html_extraction"
    }
  }

  console.error("[JSON] All parsing strategies failed")
  console.error("[JSON] Original content preview:", content.substring(0, 500) + "...")
  console.error("[JSON] Final processed string:", jsonString.substring(0, 300) + "...")
  
  return null
}

/**
 * Enhanced SVG and PNG export functions
 */
export async function exportCanvasAsSVG(editor: any, shapeIds: string[]): Promise<string | null> {
  try {
    console.log("[SVG] Exporting canvas as SVG...")
    const svg = await editor.getSvg(shapeIds, {
      scale: 2,
      background: true,
      darkMode: false,
      padding: 16,
    })

    if (svg) {
      const svgString = new XMLSerializer().serializeToString(svg)
      console.log("[SVG] SVG export successful, length:", svgString.length)
      return svgString
    }
    return null
  } catch (error) {
    console.error("[SVG] SVG export failed:", error)
    return null
  }
}

export async function exportCanvasAsPNG(editor: any, shapeIds: string[]): Promise<string | null> {
  try {
    console.log("[PNG] Exporting canvas as PNG...")
    const bounds = editor.getSelectionPageBounds()
    if (!bounds) return null

    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")!

    const scale = 2
    const padding = 32
    canvas.width = (bounds.width + padding * 2) * scale
    canvas.height = (bounds.height + padding * 2) * scale

    ctx.scale(scale, scale)
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width / scale, canvas.height / scale)

    const shapes = shapeIds.map((id) => editor.getShape(id)).filter(Boolean)

    shapes.forEach((shape) => {
      const shapeX = (shape.x || 0) - bounds.x + padding
      const shapeY = (shape.y || 0) - bounds.y + padding

      ctx.save()
      ctx.strokeStyle = shape.props?.color || "#000000"
      ctx.fillStyle = shape.props?.color || "#000000"
      ctx.lineWidth = Math.max(shape.props?.size || 3, 2)

      if (shape.type === "geo") {
        const w = Math.max(shape.props?.w || 50, 10)
        const h = Math.max(shape.props?.h || 50, 10)

        if (shape.props?.geo === "ellipse") {
          ctx.beginPath()
          ctx.ellipse(shapeX + w / 2, shapeY + h / 2, w / 2, h / 2, 0, 0, 2 * Math.PI)
          if (shape.props?.fill === "solid") ctx.fill()
          ctx.stroke()
        } else if (shape.props?.geo === "rectangle") {
          if (shape.props?.fill === "solid") ctx.fillRect(shapeX, shapeY, w, h)
          ctx.strokeRect(shapeX, shapeY, w, h)
        } else if (shape.props?.geo === "triangle") {
          ctx.beginPath()
          ctx.moveTo(shapeX + w / 2, shapeY)
          ctx.lineTo(shapeX, shapeY + h)
          ctx.lineTo(shapeX + w, shapeY + h)
          ctx.closePath()
          if (shape.props?.fill === "solid") ctx.fill()
          ctx.stroke()
        }
      } else if (shape.type === "draw") {
        const segments = shape.props?.segments || []
        segments.forEach((segment: any) => {
          const points = segment.points || []
          if (points.length > 1) {
            ctx.beginPath()
            ctx.moveTo(shapeX + points[0].x, shapeY + points[0].y)
            for (let i = 1; i < points.length; i++) {
              ctx.lineTo(shapeX + points[i].x, shapeY + points[i].y)
            }
            ctx.stroke()
          }
        })
      }
      ctx.restore()
    })

    const dataUrl = canvas.toDataURL("image/png", 0.95)
    const base64 = dataUrl.split(",")[1]
    console.log("[PNG] PNG export successful, size:", base64.length)
    return base64
  } catch (error) {
    console.error("[PNG] PNG export failed:", error)
    return null
  }
}

export async function captureSelectionAsImage(editor: any, shapeIds: string[]): Promise<string> {
  console.log("[CAPTURE] Starting image capture with exact dimensions...")
  try {
    editor.setSelectedShapes(shapeIds)
    const bounds = editor.getSelectionPageBounds()
    if (!bounds) {
      console.error("[CAPTURE] No selection bounds found")
      throw new Error("No selection bounds")
    }

    console.log("[CAPTURE] Bounds:", bounds)

    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")!

    const padding = 60
    const scale = 2
    canvas.width = (bounds.width + padding * 2) * scale
    canvas.height = (bounds.height + padding * 2) * scale
    ctx.scale(scale, scale)
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width / scale, canvas.height / scale)

    const shapes = shapeIds.map((id) => editor.getShape(id)).filter(Boolean)
    console.log(`[CAPTURE] Rendering ${shapes.length} shapes with exact dimensions...`)

    shapes.forEach((shape, index) => {
      console.log(`[CAPTURE] Rendering shape ${index}:`, {
        type: shape.type,
        dimensions: { w: shape.props?.w, h: shape.props?.h },
        position: { x: shape.x, y: shape.y },
        color: shape.props?.color,
      })

      const shapeX = (shape.x || 0) - bounds.x + padding
      const shapeY = (shape.y || 0) - bounds.y + padding

      ctx.save()
      ctx.strokeStyle = shape.props?.color || "#000000"
      ctx.fillStyle = shape.props?.color || "#000000"
      ctx.lineWidth = Math.max(shape.props?.size || 3, 2)

      if (shape.type === "geo") {
        const w = Math.max(shape.props?.w || 50, 10)
        const h = Math.max(shape.props?.h || 50, 10)

        console.log(`[CAPTURE] Rendering geo shape: ${shape.props?.geo}, size: ${w}x${h}`)

        if (shape.props?.geo === "ellipse") {
          ctx.beginPath()
          ctx.ellipse(shapeX + w / 2, shapeY + h / 2, w / 2, h / 2, 0, 0, 2 * Math.PI)
          if (shape.props?.fill === "solid") ctx.fill()
          ctx.stroke()
          console.log(`[CAPTURE] ✅ Rendered ellipse/circle`)
        } else if (shape.props?.geo === "rectangle") {
          if (shape.props?.fill === "solid") ctx.fillRect(shapeX, shapeY, w, h)
          ctx.strokeRect(shapeX, shapeY, w, h)
          console.log(`[CAPTURE] ✅ Rendered rectangle`)
        } else if (shape.props?.geo === "triangle") {
          ctx.beginPath()
          ctx.moveTo(shapeX + w / 2, shapeY)
          ctx.lineTo(shapeX, shapeY + h)
          ctx.lineTo(shapeX + w, shapeY + h)
          ctx.closePath()
          if (shape.props?.fill === "solid") ctx.fill()
          ctx.stroke()
          console.log(`[CAPTURE] ✅ Rendered triangle`)
        } else if (shape.props?.geo === "diamond") {
          ctx.beginPath()
          ctx.moveTo(shapeX + w / 2, shapeY)
          ctx.lineTo(shapeX + w, shapeY + h / 2)
          ctx.lineTo(shapeX + w / 2, shapeY + h)
          ctx.lineTo(shapeX, shapeY + h / 2)
          ctx.closePath()
          if (shape.props?.fill === "solid") ctx.fill()
          ctx.stroke()
          console.log(`[CAPTURE] ✅ Rendered diamond`)
        } else if (shape.props?.geo === "star") {
          // Simple 5-pointed star
          const centerX = shapeX + w / 2
          const centerY = shapeY + h / 2
          const outerRadius = Math.min(w, h) / 2
          const innerRadius = outerRadius * 0.4
          ctx.beginPath()
          for (let i = 0; i < 10; i++) {
            const angle = (i * Math.PI) / 5
            const radius = i % 2 === 0 ? outerRadius : innerRadius
            const x = centerX + Math.cos(angle - Math.PI / 2) * radius
            const y = centerY + Math.sin(angle - Math.PI / 2) * radius
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.closePath()
          if (shape.props?.fill === "solid") ctx.fill()
          ctx.stroke()
          console.log(`[CAPTURE] ✅ Rendered star`)
        } else if (shape.props?.geo === "hexagon") {
          const centerX = shapeX + w / 2
          const centerY = shapeY + h / 2
          const radius = Math.min(w, h) / 2
          ctx.beginPath()
          for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3
            const x = centerX + Math.cos(angle) * radius
            const y = centerY + Math.sin(angle) * radius
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.closePath()
          if (shape.props?.fill === "solid") ctx.fill()
          ctx.stroke()
          console.log(`[CAPTURE] ✅ Rendered hexagon`)
        } else {
          // Handle any unknown geo shapes with a default rendering
          console.log(`[CAPTURE] ❌ Unknown geo shape: "${shape.props?.geo}" - rendering as rectangle fallback`)
          if (shape.props?.fill === "solid") ctx.fillRect(shapeX, shapeY, w, h)
          ctx.strokeRect(shapeX, shapeY, w, h)
        }
      } else if (shape.type === "text") {
        ctx.font = `${shape.props?.font?.size || 24}px Arial`
        ctx.fillText(shape.props?.text || "", shapeX, shapeY + 24)
      } else if (shape.type === "draw") {
        // Render hand-drawn shapes with exact path points
        const segments = shape.props?.segments || []
        segments.forEach((segment: any) => {
          const points = segment.points || []
          if (points.length > 1) {
            ctx.beginPath()
            ctx.moveTo(shapeX + points[0].x, shapeY + points[0].y)
            for (let i = 1; i < points.length; i++) {
              ctx.lineTo(shapeX + points[i].x, shapeY + points[i].y)
            }
            ctx.stroke()
          }
        })
      }

      ctx.restore()
    })

    const dataUrl = canvas.toDataURL("image/png", 0.95)
    const base64 = dataUrl.split(",")[1]
    console.log("[CAPTURE] Image capture complete with exact dimensions, size:", base64.length)
    return base64
  } catch (error) {
    console.error("[CAPTURE] Image capture failed:", error)
    throw new Error(`Image capture failed: ${error}`)
  }
}

// Helper function to calculate shape bounds for canvas sizing
export function calculateShapeBounds(shapes: any[]): {
  width: number
  height: number
  centerX: number
  centerY: number
  padding: number
} {
  if (!shapes || shapes.length === 0) {
    return { width: 800, height: 600, centerX: 400, centerY: 300, padding: 50 }
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  shapes.forEach((shape) => {
    const x = shape.x || 0
    const y = shape.y || 0
    const width = shape.width || 50
    const height = shape.height || 50

    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x + width)
    maxY = Math.max(maxY, y + height)
  })

  const padding = 100
  const width = Math.max(800, maxX - minX + padding * 2)
  const height = Math.max(600, maxY - minY + padding * 2)
  const centerX = width / 2
  const centerY = height / 2

  return { width, height, centerX, centerY, padding }
}

// Fallback HTML generation for when AI fails
export function generateUnlimitedCanvasFallbackHTML(
  shapes: TldrawShape[],
  exactDimensions: any[],
  bounds: any
): string {
  console.log("[FALLBACK] Generating fallback HTML with grammar recognition...")
  
  // Use grammar recognition to get proper physics elements
  const { recognizePhysicsGrammar } = require('../physics/grammarRecognition')
  const grammarElements = recognizePhysicsGrammar(shapes)
  
  console.log(`[FALLBACK] Grammar elements found: ${grammarElements.length}`)
  
  // Check if we have shapes that will be processed by exportToMatter
  const hasExportableShapes = shapes.some(shape => 
    ['metallic-ball', 'physics-rectangle', 'physics-polygon', 'water-zone', 'friction-zone', 'dotted-path'].includes(shape.type)
  )
  
  console.log(`[FALLBACK] Has exportable shapes: ${hasExportableShapes}`)
  console.log(`[FALLBACK] Shapes to check:`, shapes.map(s => ({ id: s.id, type: s.type })))
  
  // If we have grammar elements, use them; otherwise fall back to basic shapes
  let bodies: string
  
  if (grammarElements && grammarElements.length > 0) {
    console.log("[FALLBACK] Using grammar recognition results...")
    
    // Filter out shapes that will be processed by exportToMatter to avoid duplicates
    let filteredElements = grammarElements
    if (hasExportableShapes) {
      filteredElements = grammarElements.filter((element: any) => {
        // Check multiple possible properties for shape type
        const shapeType = element.sourceShape?.type || element.shapeType || element.type
        
        // Map grammar types to shape types (grammar uses underscores, shapes use dashes)
        const grammarToShapeTypeMap: Record<string, string> = {
          'metallic_ball': 'metallic-ball',
          'physics_rectangle': 'physics-rectangle', 
          'physics_polygon': 'physics-polygon'
        }
        
        const mappedType = grammarToShapeTypeMap[shapeType] || shapeType
        const isPhysicsShape = ['metallic-ball', 'physics-rectangle', 'physics-polygon'].includes(mappedType)
        
        console.log(`[FALLBACK] Grammar element: ${shapeType} → ${mappedType} - filtered: ${isPhysicsShape}`)
        return !isPhysicsShape
      })
      console.log(`[FALLBACK] Filtered out ${grammarElements.length - filteredElements.length} grammar elements to avoid duplicates`)
    }
    
    // Wrap with Bodies. prefix
    bodies = filteredElements
      .map((element: any) => element.matterJsCode.replace(/;?$/, ''))
      .join(",\n        ")
  } else {
    console.log("[FALLBACK] No grammar elements, using basic shape fallback...")
    
    // Filter out shapes that will be processed by exportToMatter to avoid duplicates
    let filteredDimensions = exactDimensions
    if (hasExportableShapes) {
      filteredDimensions = exactDimensions.filter((shape) => {
        // Only include shapes that won't be recreated by exportToMatter
        return !['metallic-ball', 'physics-rectangle', 'physics-polygon'].includes(shape.type)
      })
      console.log(`[FALLBACK] Filtered out ${exactDimensions.length - filteredDimensions.length} exactDimensions to avoid duplicates`)
    }
    
    bodies = filteredDimensions
      .map((shape) => {
        const x = shape.x + bounds.padding
        const y = shape.y + bounds.padding
        
        // All physics shapes (metallic-ball, physics-rectangle, physics-polygon) 
        // are handled by exportToMatter function to avoid duplicates
        
        if (shape.type === "geo") {
          return `Bodies.rectangle(${x + shape.width / 2}, ${y + shape.height / 2}, ${shape.width}, ${shape.height}, {
            render: { fillStyle: '${shape.color}' }
          })`
        }
        
        // Default fallback for unknown shape types
        return `Bodies.circle(${x + shape.width / 2}, ${y + shape.height / 2}, ${Math.min(shape.width, shape.height) / 2}, {
          render: { fillStyle: '${shape.color}' }
        })`
      })
      .filter(Boolean)  // Remove any null/undefined entries
      .join(",\n        ")
  }

  return `<!DOCTYPE html>
<html>
<head>
    <title>Physics Simulation</title>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
</head>
<body style="margin: 0; padding: 0; background: #f0f0f0;">
    <canvas id="canvas" width="${bounds.width}" height="${bounds.height}" style="display: block; margin: 0 auto; background: white; border: 1px solid #ccc;"></canvas>
    
    <script>
        const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint, Constraint } = Matter;
        
        const engine = Engine.create();
        const world = engine.world;
        engine.world.gravity.y = 0.8;
        
        const render = Render.create({
            canvas: document.getElementById('canvas'),
            engine: engine,
            options: {
                width: ${bounds.width},
                height: ${bounds.height},
                wireframes: false,
                background: 'transparent'
            }
        });
        
        const boundaries = [
            Bodies.rectangle(${bounds.width / 2}, ${bounds.height + 25}, ${bounds.width}, 50, { isStatic: true }),
            Bodies.rectangle(${bounds.width / 2}, -25, ${bounds.width}, 50, { isStatic: true }),
            Bodies.rectangle(-25, ${bounds.height / 2}, 50, ${bounds.height}, { isStatic: true }),
            Bodies.rectangle(${bounds.width + 25}, ${bounds.height / 2}, 50, ${bounds.height}, { isStatic: true })
        ];
        
        const objects = [
            ${bodies}
        ];
        
        Composite.add(world, [...boundaries, ...objects]);
        
        // Add dotted path steering functionality
        try {
            // Inline steering utilities (embedded for browser compatibility)
            function exportToMatter(shapes) {
                const bodies = [];
                const constraints = [];
                const anchorMap = {};
                const frictionZones = [];
                const waterZones = [];
                
                shapes.forEach(shape => {
                    if (shape.type === 'dotted-path') {
                        // Create anchor bodies along the dotted path
                        const points = shape.props.points || [];
                        points.forEach((point, index) => {
                            const anchorId = \`anchor_\${shape.id}_\${index}\`;
                            const absoluteX = shape.x + point.x;
                            const absoluteY = shape.y + point.y;
                            
                            bodies.push({
                                id: anchorId,
                                type: 'anchor',
                                x: absoluteX,
                                y: absoluteY,
                                radius: 2,
                                options: {
                                    isStatic: true,
                                    isSensor: true,
                                    render: { visible: false }
                                }
                            });
                            
                            // Create anchor bodies in Matter.js world
                            const anchorBody = Bodies.circle(absoluteX, absoluteY, 2, {
                                isStatic: true,
                                isSensor: true,
                                render: { visible: false }
                            });
                            Composite.add(world, anchorBody);
                            anchorMap[anchorId] = anchorBody;
                        });
                    } else if (shape.type === 'friction-zone') {
                        // Create friction zone bodies
                        const zoneId = \`friction_zone_\${shape.id}\`;
                        const centerX = shape.x + (shape.props.w || 100) / 2;
                        const centerY = shape.y + (shape.props.h || 100) / 2;
                        const width = shape.props.w || 100;
                        const height = shape.props.h || 100;
                        
                        // Get friction properties from shape
                        const friction = shape.props.friction || 0.5;
                        const frictionAir = shape.props.frictionAir || 0.01;
                        const frictionStatic = shape.props.frictionStatic || 0.5;
                        const frictionLevel = shape.props.frictionLevel || 'medium';
                        
                        bodies.push({
                            id: zoneId,
                            type: 'friction-zone',
                            x: centerX,
                            y: centerY,
                            width: width,
                            height: height,
                            friction: friction,
                            frictionAir: frictionAir,
                            frictionStatic: frictionStatic,
                            frictionLevel: frictionLevel
                        });
                        
                        // Create friction zone body in Matter.js world
                        const frictionZoneBody = Bodies.rectangle(centerX, centerY, width, height, {
                            isStatic: true,
                            isSensor: true,
                            label: 'friction-zone',
                            render: { 
                                visible: true,
                                fillStyle: frictionLevel === 'light' ? 'rgba(135, 206, 235, 0.3)' :
                                          frictionLevel === 'medium' ? 'rgba(255, 165, 0, 0.3)' :
                                          'rgba(178, 34, 34, 0.3)',
                                strokeStyle: frictionLevel === 'light' ? '#87CEEB' :
                                            frictionLevel === 'medium' ? '#FFA500' :
                                            '#B22222',
                                lineWidth: 2
                            },
                            // Store friction properties on the body
                            frictionProperties: {
                                friction: friction,
                                frictionAir: frictionAir,
                                frictionStatic: frictionStatic,
                                frictionLevel: frictionLevel
                            }
                        });
                        
                        Composite.add(world, frictionZoneBody);
                        frictionZones.push(frictionZoneBody);
                    } else if (shape.type === 'water-zone') {
                        // Create water zone bodies with buoyancy effects
                        const zoneId = \`water_zone_\${shape.id}\`;
                        const centerX = shape.x + (shape.props.w || 100) / 2;
                        const centerY = shape.y + (shape.props.h || 100) / 2;
                        const width = shape.props.w || 100;
                        const height = shape.props.h || 100;
                        
                        // Get water properties from shape
                        const density = shape.props.density || 1.0;
                        const buoyancy = shape.props.buoyancy || 0.016;
                        const viscosity = shape.props.viscosity || 0.02;
                        const waterDepth = shape.props.waterDepth || 'medium';
                        
                        bodies.push({
                            id: zoneId,
                            type: 'water-zone',
                            x: centerX,
                            y: centerY,
                            width: width,
                            height: height,
                            density: density,
                            buoyancy: buoyancy,
                            viscosity: viscosity,
                            waterDepth: waterDepth
                        });
                        
                        // Create water zone body in Matter.js world
                        const waterZoneBody = Bodies.rectangle(centerX, centerY, width, height, {
                            isStatic: true,
                            isSensor: true,
                            label: 'water-zone',
                            render: { 
                                visible: true,
                                fillStyle: waterDepth === 'shallow' ? 'rgba(135, 206, 235, 0.4)' :
                                          waterDepth === 'medium' ? 'rgba(70, 130, 180, 0.6)' :
                                          'rgba(25, 25, 112, 0.8)',
                                strokeStyle: waterDepth === 'shallow' ? '#4682B4' :
                                            waterDepth === 'medium' ? '#2F4F4F' :
                                            '#000080',
                                lineWidth: 2
                            },
                            // Store water properties on the body
                            waterProperties: {
                                density: density,
                                buoyancy: buoyancy,
                                viscosity: viscosity,
                                waterDepth: waterDepth
                            }
                        });
                        
                        Composite.add(world, waterZoneBody);
                        waterZones.push(waterZoneBody);
                    } else if (shape.type === 'metallic-ball') {
                        // Create metallic ball (circle) bodies with material properties
                        const centerX = shape.x + (shape.props.radius || 30);
                        const centerY = shape.y + (shape.props.radius || 30);
                        const radius = shape.props.radius || 30;
                        const material = shape.props.material || 'steel';
                        
                        // Material property mappings
                        const materialProperties = {
                            wood: { density: 0.0006, restitution: 0.5, friction: 0.4, color: '#8B4513' },
                            steel: { density: 0.008, restitution: 0.3, friction: 0.6, color: '#C0C0C0' },
                            aluminum: { density: 0.003, restitution: 0.4, friction: 0.3, color: '#A8A8A8' },
                            copper: { density: 0.009, restitution: 0.2, friction: 0.5, color: '#B87333' },
                            iron: { density: 0.007, restitution: 0.3, friction: 0.7, color: '#696969' }
                        };
                        
                        const props = materialProperties[material] || materialProperties.steel;
                        
                        bodies.push({
                            id: \`metallic_ball_\${shape.id}\`,
                            type: 'metallic-ball',
                            x: centerX,
                            y: centerY,
                            radius: radius,
                            material: material,
                            density: props.density,
                            restitution: props.restitution,
                            friction: props.friction
                        });
                        
                        // Create metallic ball body in Matter.js world
                        const ballBody = Bodies.circle(centerX, centerY, radius, {
                            density: props.density,
                            restitution: props.restitution,
                            friction: props.friction,
                            render: {
                                fillStyle: props.color,
                                strokeStyle: props.color + 'aa',
                                lineWidth: 2
                            }
                        });
                        
                        Composite.add(world, ballBody);
                    } else if (shape.type === 'physics-rectangle') {
                        // Create physics rectangle bodies with material properties
                        const centerX = shape.x + (shape.props.w || 100) / 2;
                        const centerY = shape.y + (shape.props.h || 100) / 2;
                        const width = shape.props.w || 100;
                        const height = shape.props.h || 100;
                        const material = shape.props.material || 'steel';
                        
                        // Material property mappings
                        const materialProperties = {
                            wood: { density: 0.0006, restitution: 0.5, friction: 0.4, color: '#8B4513' },
                            steel: { density: 0.008, restitution: 0.3, friction: 0.6, color: '#C0C0C0' },
                            aluminum: { density: 0.003, restitution: 0.4, friction: 0.3, color: '#A8A8A8' },
                            copper: { density: 0.009, restitution: 0.2, friction: 0.5, color: '#B87333' },
                            iron: { density: 0.007, restitution: 0.3, friction: 0.7, color: '#696969' }
                        };
                        
                        const props = materialProperties[material] || materialProperties.steel;
                        
                        bodies.push({
                            id: \`physics_rectangle_\${shape.id}\`,
                            type: 'physics-rectangle',
                            x: centerX,
                            y: centerY,
                            width: width,
                            height: height,
                            material: material,
                            density: props.density,
                            restitution: props.restitution,
                            friction: props.friction
                        });
                        
                        // Create physics rectangle body in Matter.js world
                        const rectBody = Bodies.rectangle(centerX, centerY, width, height, {
                            density: props.density,
                            restitution: props.restitution,
                            friction: props.friction,
                            render: {
                                fillStyle: props.color,
                                strokeStyle: props.color + 'aa',
                                lineWidth: 2
                            }
                        });
                        
                        Composite.add(world, rectBody);
                    } else if (shape.type === 'physics-polygon') {
                        // Create physics polygon bodies with material properties
                        const centerX = shape.x + (shape.props.w || 100) / 2;
                        const centerY = shape.y + (shape.props.h || 100) / 2;
                        const width = shape.props.w || 100;
                        const height = shape.props.h || 100;
                        const sides = shape.props.sides || 6;
                        const material = shape.props.material || 'steel';
                        
                        // Material property mappings
                        const materialProperties = {
                            wood: { density: 0.0006, restitution: 0.5, friction: 0.4, color: '#8B4513' },
                            steel: { density: 0.008, restitution: 0.3, friction: 0.6, color: '#C0C0C0' },
                            aluminum: { density: 0.003, restitution: 0.4, friction: 0.3, color: '#A8A8A8' },
                            copper: { density: 0.009, restitution: 0.2, friction: 0.5, color: '#B87333' },
                            iron: { density: 0.007, restitution: 0.3, friction: 0.7, color: '#696969' }
                        };
                        
                        const props = materialProperties[material] || materialProperties.steel;
                        
                        bodies.push({
                            id: \`physics_polygon_\${shape.id}\`,
                            type: 'physics-polygon',
                            x: centerX,
                            y: centerY,
                            width: width,
                            height: height,
                            sides: sides,
                            material: material,
                            density: props.density,
                            restitution: props.restitution,
                            friction: props.friction
                        });
                        
                        // Create physics polygon body in Matter.js world
                        const radius = Math.min(width, height) / 2;
                        const polygonBody = Bodies.polygon(centerX, centerY, sides, radius, {
                            density: props.density,
                            restitution: props.restitution,
                            friction: props.friction,
                            render: {
                                fillStyle: props.color,
                                strokeStyle: props.color + 'aa',
                                lineWidth: 2
                            }
                        });
                        
                        Composite.add(world, polygonBody);
                    }
                });
                
                // Add collision detection for friction zones
                if (frictionZones.length > 0) {
                    const originalBodiesInZones = new Map();
                    
                    Matter.Events.on(engine, 'beforeUpdate', () => {
                        const allBodies = Composite.allBodies(world);
                        const dynamicBodies = allBodies.filter(body => 
                            !body.isStatic && !body.isSensor && body.label !== 'friction-zone'
                        );
                        
                        dynamicBodies.forEach(body => {
                            let inAnyZone = false;
                            let currentZone = null;
                            
                            // Check if body is in any friction zone
                            frictionZones.forEach(zone => {
                                const dx = Math.abs(body.position.x - zone.position.x);
                                const dy = Math.abs(body.position.y - zone.position.y);
                                const halfWidth = zone.bounds.max.x - zone.bounds.min.x;
                                const halfHeight = zone.bounds.max.y - zone.bounds.min.y;
                                
                                if (dx < halfWidth / 2 && dy < halfHeight / 2) {
                                    inAnyZone = true;
                                    currentZone = zone;
                                }
                            });
                            
                            if (inAnyZone && currentZone) {
                                // Store original friction if not already stored
                                if (!originalBodiesInZones.has(body.id)) {
                                    originalBodiesInZones.set(body.id, {
                                        friction: body.friction,
                                        frictionAir: body.frictionAir,
                                        frictionStatic: body.frictionStatic
                                    });
                                }
                                
                                // Apply zone friction properties
                                const zoneProps = currentZone.frictionProperties;
                                body.friction = zoneProps.friction;
                                body.frictionAir = zoneProps.frictionAir;
                                body.frictionStatic = zoneProps.frictionStatic;
                                
                            } else if (originalBodiesInZones.has(body.id)) {
                                // Restore original friction properties when leaving zone
                                const original = originalBodiesInZones.get(body.id);
                                body.friction = original.friction;
                                body.frictionAir = original.frictionAir;
                                body.frictionStatic = original.frictionStatic;
                                originalBodiesInZones.delete(body.id);
                            }
                        });
                    });
                    
                    console.log('[PHYSICS] Friction zones created:', frictionZones.length);
                }
                
                // Add collision detection for water zones with buoyancy effects
                if (waterZones.length > 0) {
                    const originalBodiesInWater = new Map();
                    
                    Matter.Events.on(engine, 'beforeUpdate', () => {
                        const allBodies = Composite.allBodies(world);
                        const dynamicBodies = allBodies.filter(body => 
                            !body.isStatic && !body.isSensor && 
                            body.label !== 'water-zone' && body.label !== 'friction-zone'
                        );
                        
                        dynamicBodies.forEach(body => {
                            let inAnyWaterZone = false;
                            let currentWaterZone = null;
                            
                            // Check if body is in any water zone
                            waterZones.forEach(zone => {
                                const dx = Math.abs(body.position.x - zone.position.x);
                                const dy = Math.abs(body.position.y - zone.position.y);
                                const halfWidth = (zone.bounds.max.x - zone.bounds.min.x) / 2;
                                const halfHeight = (zone.bounds.max.y - zone.bounds.min.y) / 2;
                                
                                if (dx < halfWidth && dy < halfHeight) {
                                    inAnyWaterZone = true;
                                    currentWaterZone = zone;
                                }
                            });
                            
                            if (inAnyWaterZone && currentWaterZone) {
                                // Store original properties if not already stored
                                if (!originalBodiesInWater.has(body.id)) {
                                    originalBodiesInWater.set(body.id, {
                                        frictionAir: body.frictionAir,
                                        density: body.density,
                                        restitution: body.restitution
                                    });
                                }
                                
                                // Apply water effects
                                const waterProps = currentWaterZone.waterProperties;
                                
                                // Increase air friction to simulate water resistance
                                body.frictionAir = Math.min(body.frictionAir + waterProps.viscosity, 0.1);
                                
                                // Apply buoyancy force (upward force opposing gravity)
                                const buoyancyForce = {
                                    x: 0,
                                    y: -waterProps.buoyancy * body.mass
                                };
                                
                                // Apply the buoyancy force
                                Matter.Body.applyForce(body, body.position, buoyancyForce);
                                
                                // Modify density for realistic floating effects
                                if (body.density > waterProps.density) {
                                    // Object is denser than water, sinks but with buoyancy
                                    const densityRatio = waterProps.density / body.density;
                                    const modifiedGravity = {
                                        x: 0,
                                        y: engine.world.gravity.y * (1 - densityRatio * waterProps.buoyancy * 10)
                                    };
                                    
                                    // Apply modified gravity
                                    Matter.Body.applyForce(body, body.position, {
                                        x: modifiedGravity.x * body.mass,
                                        y: modifiedGravity.y * body.mass
                                    });
                                } else {
                                    // Object is less dense than water, should float
                                    const floatForce = {
                                        x: 0,
                                        y: -waterProps.buoyancy * body.mass * 2
                                    };
                                    
                                    Matter.Body.applyForce(body, body.position, floatForce);
                                }
                                
                            } else if (originalBodiesInWater.has(body.id)) {
                                // Restore original properties when leaving water zone
                                const original = originalBodiesInWater.get(body.id);
                                body.frictionAir = original.frictionAir;
                                body.density = original.density;
                                body.restitution = original.restitution;
                                originalBodiesInWater.delete(body.id);
                            }
                        });
                    });
                    
                    console.log('[PHYSICS] Water zones created:', waterZones.length);
                }
                
                return { bodies, constraints, anchorMap, frictionZones, waterZones };
            }
            
            function connectBodiesToPathAnchors(allBodies, shapeData, anchorBodies, world, options = {}) {
                const steerableBodies = allBodies.filter(body => 
                    !body.isStatic && !body.isSensor && body.label !== 'anchor'
                );
                
                steerableBodies.forEach(body => {
                    // Find nearest anchor
                    let nearestAnchor = null;
                    let minDistance = Infinity;
                    
                    Object.values(anchorMap).forEach(anchor => {
                        const dx = body.position.x - anchor.position.x;
                        const dy = body.position.y - anchor.position.y;
                        const distance = Math.sqrt(dx * dx + dy * dy);
                        
                        if (distance < minDistance && distance < 100) { // Max connection distance
                            minDistance = distance;
                            nearestAnchor = anchor;
                        }
                    });
                    
                    // Create steering constraint
                    if (nearestAnchor) {
                        const constraint = Constraint.create({
                            bodyA: body,
                            bodyB: nearestAnchor,
                            stiffness: options.stiffness || 0.1,
                            damping: 0.8,
                            render: {
                                visible: true,
                                strokeStyle: options.render?.strokeStyle || '#0066ff',
                                lineWidth: options.render?.lineWidth || 2
                            }
                        });
                        Composite.add(world, constraint);
                    }
                });
            }
            
            // Get all Tldraw shapes for steering analysis
            const allShapes = ${JSON.stringify(shapes)};
            
            // Export shapes to physics format and create anchors
            const { bodies: shapeData, constraints, anchorMap, frictionZones, waterZones } = exportToMatter(allShapes);
            
            // Connect steerable objects to dotted path anchors
            const allBodies = Composite.allBodies(world);
            if (Object.keys(anchorMap).length > 0) {
                connectBodiesToPathAnchors(allBodies, shapeData, [], world, {
                    stiffness: 0.3,
                    render: { strokeStyle: '#0066ff', lineWidth: 2 }
                });
                console.log('[PHYSICS] Dotted path steering connected:', Object.keys(anchorMap).length, 'anchors');
            }
        } catch (error) {
            console.log('[PHYSICS] Dotted path steering not available:', error.message);
        }
        
        const mouse = Mouse.create(render.canvas);
        const mouseConstraint = MouseConstraint.create(engine, {
            mouse: mouse,
            constraint: {
                stiffness: 0.2,
                render: { visible: false }
            }
        });
        
        Composite.add(world, mouseConstraint);
        
        Render.run(render);
        const runner = Runner.create();
        Runner.run(runner, engine);
    </script>
</body>
</html>`
}

// Verification function
export async function verifyGeneratedCode(
  result: any,
  analysis: EnhancedAnalysisResult,
  shapes: TldrawShape[]
): Promise<VerificationResult> {
  const issues: string[] = []
  const fixes: string[] = []

  // Check for HTML structure
  if (!result.html || !result.html.includes("<!DOCTYPE html>")) {
    issues.push("Missing or invalid HTML structure")
    fixes.push("Ensure complete HTML document with DOCTYPE")
  }

  // Check for Matter.js inclusion
  if (!result.html.includes("matter")) {
    issues.push("Matter.js library not detected")
    fixes.push("Include Matter.js CDN link")
  }

  return {
    isValid: issues.length === 0,
    detectedIssues: issues,
    suggestedFixes: fixes,
    reDetectionNeeded: issues.length > 2,
    confidence: Math.max(0, 100 - issues.length * 20),
  }
}
