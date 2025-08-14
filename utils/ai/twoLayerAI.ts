/**
 * Legacy Two-Layer AI System - Redirects to Agent System
 * This file maintains backward compatibility while delegating to the new agent-based system
 */

"use client"

import type { ProjectFormData, UserFeedback } from "@/types/project"
import { generatePhysicsSimulationWithAgents } from "./agentSystem"
import type { 
  TldrawShape, 
  EnhancedAnalysisResult, 
  MakeRealResult, 
  PhysicsObject, 
  VerificationResult 
} from "./utilities"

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

    // Store exact dimensions for physics generation
    exactDimensions.push({
      id: shape.id,
      type: shape.type,
      x: shape.x,
      y: shape.y,
      width: shape.props?.w || (shape.type === "draw" ? 100 : 50),
      height: shape.props?.h || (shape.type === "draw" ? 100 : 50),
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

      if (geo === "ellipse" || geo === "circle") {
        physicsHints.push("ball_physics")
        spatialRelationships.push("circular_motion")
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
      } else if (geo === "triangle") {
        physicsHints.push("fulcrum_physics")
        spatialRelationships.push("pivot_point")
      } else if (shape.type === "arrow") {
        physicsHints.push("force_direction")
        spatialRelationships.push("directional_force")
      } else if (shape.type === "line") {
        physicsHints.push("constraint_connection")
        spatialRelationships.push("linear_constraint")
      }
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
 * Enhanced JSON extraction with better error handling and multiple fallback strategies
 */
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
    const shapeContextMatch = content.match(/"shapeContext"\s*:\s*"([^"]*(?:\\.[^"]*)*?)"/s)
    if (shapeContextMatch) {
      manualExtraction.shapeContext = shapeContextMatch[1].replace(/\\"/g, '"')
    }

    // Extract detectedFeatures array
    const featuresMatch = content.match(/"detectedFeatures"\s*:\s*\[(.*?)\]/s)
    if (featuresMatch) {
      try {
        manualExtraction.detectedFeatures = JSON.parse(`[${featuresMatch[1]}]`)
      } catch {
        manualExtraction.detectedFeatures = featuresMatch[1].split(',').map(s => s.trim().replace(/"/g, ''))
      }
    }

    // Extract physicsRequirements array
    const requirementsMatch = content.match(/"physicsRequirements"\s*:\s*\[(.*?)\]/s)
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
    const approachMatch = content.match(/"recommendedApproach"\s*:\s*"([^"]*(?:\\.[^"]*)*?)"/s)
    if (approachMatch) {
      manualExtraction.recommendedApproach = approachMatch[1].replace(/\\"/g, '"')
    }

    // Extract HTML content for code generation responses
    const htmlMatch = content.match(/"html"\s*:\s*"((?:[^"\\]|\\.)*)"/s)
    if (htmlMatch) {
      manualExtraction.html = htmlMatch[1]
        .replace(/\\"/g, '"')
        .replace(/\\n/g, '\n')
        .replace(/\\t/g, '\t')
        .replace(/\\\\/g, '\\')
    }

    // Extract analysis field
    const analysisMatch = content.match(/"analysis"\s*:\s*"([^"]*(?:\\.[^"]*)*?)"/s)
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

// Helper function to validate extracted JSON structure
function validateExtractedJSON(obj: any, expectedType: 'analysis' | 'generation'): boolean {
  if (!obj || typeof obj !== 'object') return false
  
  if (expectedType === 'analysis') {
    const requiredFields = ['shapeContext', 'detectedFeatures', 'physicsRequirements', 'complexity']
    return requiredFields.every(field => obj.hasOwnProperty(field))
  } else if (expectedType === 'generation') {
    const requiredFields = ['html']
    return requiredFields.every(field => obj.hasOwnProperty(field))
  }
  
  return true
}

// Usage example in your existing functions:
/*
const result = extractJSONFromResponse(content)
if (result && validateExtractedJSON(result, 'analysis')) {
  console.log("[JSON] Valid analysis result extracted")
  return result
} else {
  console.log("[JSON] Invalid or incomplete result, using fallback")
  // Use your existing fallback logic
}
*/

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

/**
 * Layer 1: Enhanced Image Analysis AI with detailed shape analysis and unlimited canvas planning
 */
async function enhancedAnalyzeImageContext(
  imageBase64: string,
  shapes: TldrawShape[],
  svgData?: string,
  pngData?: string,
  projectData?: ProjectFormData | null,
): Promise<EnhancedAnalysisResult> {
  console.log("[LAYER 1] Starting enhanced image analysis for unlimited canvas...")
  console.log("[LAYER 1] Input data:", {
    imageSize: imageBase64.length,
    shapesCount: shapes.length,
    hasSvgData: !!svgData,
    hasPngData: !!pngData,
    hasProjectData: !!projectData,
  })

  if (!globalApiKey) {
    throw new Error("No API key configured. Please set your API key in the navbar.")
  }

  const shapeAnalysis = analyzeTldrawShapes(shapes)
  const bounds = calculateShapeBounds(shapeAnalysis.exactDimensions)

  const prompt = `You are an advanced physics simulation analysis expert. Analyze this sketch in detail and provide comprehensive analysis.

🔍 DETAILED ANALYSIS REQUIREMENTS:
1. Describe what you see in the image (shapes, positions, relationships)
2. Identify the physics scenario this represents
3. Determine optimal canvas size and layout
4. Plan the Matter.js implementation approach
5. Always consider elipse as circle and use body.circle for physics and do not use body.ellipse or bodies.ellipse

EXACT SHAPE DIMENSIONS:
${JSON.stringify(shapeAnalysis.exactDimensions, null, 2)}

CALCULATED CANVAS BOUNDS:
- Optimal Size: ${bounds.width}x${bounds.height}px
- Content Center: (${bounds.centerX}, ${bounds.centerY})
- Padding: ${bounds.padding}px

COMPREHENSIVE SHAPE DATA:
${JSON.stringify(shapes, null, 2)}

${
  svgData
    ? `SVG DATA AVAILABLE:
${svgData.substring(0, 500)}...`
    : ""
}

PHYSICS GRAMMAR PATTERNS TO DETECT:
${Object.entries(physicsGrammar)
  .map(([key, value]) => `- ${key}: ${value.description} (${value.matterJsProperty})`)
  .join("\n")}

SHAPE ANALYSIS SUMMARY:
- Total Shapes: ${shapeAnalysis.totalShapes}
- Shape Types: ${JSON.stringify(shapeAnalysis.shapeTypes)}
- Hand-drawn Elements: ${shapeAnalysis.handDrawnElements.join(", ")}
- Exact Dimensions Available: ${shapeAnalysis.exactDimensions.length}

${
  projectData
    ? `PROJECT CONTEXT:
- Name: ${projectData.projectName}
- Description: ${projectData.description}
- Platform: ${projectData.targetPlatform}
- Style: ${projectData.stylePreferences?.join(", ")}
`
    : ""
}

ANALYSIS REQUIREMENTS:
1. Use exact pixel dimensions from JSON data
2. Plan for unlimited canvas size based on content
3. Detect hand-drawn physics elements
4. Map to appropriate Matter.js features
5. Ensure content will be centered in preview
6. Plan mouse-only interaction

Return ONLY valid JSON with detailed analysis:
{
  "shapeContext": "Detailed description of what you see and the physics scenario",
  "detectedFeatures": ["feature1", "feature2"],
  "physicsRequirements": ["requirement1", "requirement2"],
  "complexity": "simple|medium|complex",
  "recommendedApproach": "Specific Matter.js implementation with unlimited canvas sizing",
  "shapeAnalysis": ${JSON.stringify(shapeAnalysis)},
  "confidence": 85,
  "detectionMethod": "hybrid",
  "detailedAnalysis": "Step-by-step analysis of what you see and how you plan to implement it"
}`

  try {
    console.log(`[LAYER 1] Sending detailed analysis request to ${globalProvider.toUpperCase()}...`)

    let apiUrl = ""
    let headers: any = {}
    let requestBody: any = {}

    // Configure API based on provider
    switch (globalProvider) {
      case "openai":
        apiUrl = "https://api.openai.com/v1/chat/completions"
        headers = {
          "Content-Type": "application/json",
          Authorization: `Bearer ${globalApiKey}`,
        }
        requestBody = {
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content:
                "You are an advanced physics simulation expert. Analyze sketches in detail for unlimited canvas physics simulations. Provide comprehensive analysis of what you see and how to implement it. Always respond with valid JSON only.",
            },
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/png;base64,${pngData || imageBase64}`,
                    detail: "high",
                  },
                },
              ],
            },
          ],
          max_tokens: 2000,
          temperature: 0.3,
        }
        break

      case "anthropic":
        apiUrl = "https://api.anthropic.com/v1/messages"
        headers = {
          "Content-Type": "application/json",
          "x-api-key": globalApiKey,
          "anthropic-version": "2023-06-01",
        }
        requestBody = {
          model: "claude-3-sonnet-20240229",
          max_tokens: 2000,
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                {
                  type: "image",
                  source: {
                    type: "base64",
                    media_type: "image/png",
                    data: pngData || imageBase64,
                  },
                },
              ],
            },
          ],
        }
        break

      default:
        throw new Error(`Unsupported provider: ${globalProvider}`)
    }

    const response = await fetch(apiUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(requestBody),
    })

    console.log(`[LAYER 1] ${globalProvider.toUpperCase()} response status:`, response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[LAYER 1] ${globalProvider.toUpperCase()} error:`, errorText)
      throw new Error(`Analysis failed: ${response.status} - ${errorText}`)
    }

    const data = await response.json()
    let content = ""

    // Extract content based on provider
    if (globalProvider === "openai") {
      content = data.choices?.[0]?.message?.content
    } else if (globalProvider === "anthropic") {
      content = data.content?.[0]?.text
    }

    console.log("[LAYER 1] AI analysis response:", content)

    if (!content) {
      throw new Error("No analysis received from AI")
    }

    const result = extractJSONFromResponse(content)
    console.log("[LAYER 1] Parsed analysis result:", JSON.stringify(result, null, 2))

    // Log detailed analysis if available
    if (result?.detailedAnalysis) {
      console.log("🔍 [AI DETAILED ANALYSIS] What AI sees in detail:")
      console.log(result.detailedAnalysis)
    }

    return {
      ...result,
      shapeAnalysis, // Ensure we include our detailed analysis with exact dimensions
    }
  } catch (error) {
    console.error("[LAYER 1] Analysis failed:", error)
    // Fallback analysis with unlimited canvas
    const fallbackResult = {
      shapeContext: "Physics simulation with unlimited canvas size, exact shape dimensions and centered content",
      detectedFeatures: [matterJsFeatures.RIGID_BODIES, matterJsFeatures.GRAVITY, matterJsFeatures.CONSTRAINTS],
      physicsRequirements: [
        "Exact shape replication",
        "Mouse-only interaction",
        "Unlimited canvas size",
        "Centered content",
      ],
      complexity: "medium" as const,
      recommendedApproach:
        "Create physics bodies with exact pixel dimensions, unlimited canvas size, and centered viewport",
      shapeAnalysis,
      confidence: 70,
      detectionMethod: "json" as const,
      detailedAnalysis:
        "Fallback analysis: Using exact shape dimensions with unlimited canvas size for optimal physics simulation",
    }
    console.log("[LAYER 1] Using fallback analysis with unlimited canvas:", fallbackResult)
    return fallbackResult
  }
}

/**
 * Layer 2: Enhanced Code Generation with unlimited canvas size and better AI analysis
 */
async function generatePhysicsCode(
  imageBase64: string,
  shapes: TldrawShape[],
  analysis: EnhancedAnalysisResult,
  svgData?: string,
  pngData?: string,
  projectData?: ProjectFormData | null,
  feedback?: UserFeedback | null,
): Promise<{ result: MakeRealResult; verification: VerificationResult }> {
  console.log("[LAYER 2] Starting enhanced physics code generation with unlimited canvas size...")
  console.log("[LAYER 2] Input formats available:", {
    hasImage: !!imageBase64,
    hasSVG: !!svgData,
    hasPNG: !!pngData,
    shapesCount: shapes.length,
  })

  if (!globalApiKey) {
    throw new Error("No API key configured. Please set your API key in the navbar.")
  }

  const imageHash = getImageHash(imageBase64)
  const similarExamples = searchTrainingExamples(analysis.shapeContext, analysis.detectedFeatures)
  const grammarElements = recognizePhysicsGrammar(shapes)

  // Calculate optimal canvas size based on drawn shapes
  const bounds = calculateShapeBounds(analysis.shapeAnalysis.exactDimensions)
  console.log("[LAYER 2] Calculated canvas bounds:", bounds)

  // Enhanced prompt with detailed analysis requirements
  const prompt = `You are an expert Matter.js physics simulation developer. First ANALYZE what you see, then generate a COMPLETE, WORKING HTML document.

🔍 ANALYSIS PHASE - Tell me what you see:
1. Describe each shape you can identify (position, size, color, type)
2. Identify spatial relationships between shapes
3. Determine what physics simulation this represents
4. Plan the Matter.js implementation approach

📊 EXACT SHAPE DATA (USE THESE PRECISELY):
${JSON.stringify(analysis.shapeAnalysis.exactDimensions, null, 2)}

🎯 GENERATION REQUIREMENTS:
1. UNLIMITED CANVAS SIZE: Calculate optimal size based on shape bounds
2. EXACT SHAPE REPLICATION: Use precise coordinates and dimensions from JSON
3. CENTERED PREVIEW: All content centered in the canvas
4. ORIGINAL COLORS: Use exact colors from shape data
5. MOUSE INTERACTION ONLY: Drag objects, click to add new ones
6. CLEAN HTML STRUCTURE: Single complete HTML document

📐 CALCULATED CANVAS DIMENSIONS:
- Width: ${bounds.width}px (with ${bounds.padding}px padding)
- Height: ${bounds.height}px (with ${bounds.padding}px padding)
- Center X: ${bounds.centerX}px
- Center Y: ${bounds.centerY}px

🔧 PHYSICS REQUIREMENTS:
- Engine: Matter.js 0.20.0 from CDN
- Bodies: Use exact x,y,width,height from JSON data
- Colors: Use exact color values from shapes
- Boundaries: Scaled for calculated canvas size
- Viewport: Centered on all content

📝 RESPONSE FORMAT - FIRST ANALYZE, THEN GENERATE:

Step 1 - Analysis (describe what you see):
"I can see [number] shapes: [describe each shape with position, size, type, color]. The spatial arrangement suggests [physics scenario]. I will implement this as [approach]."

Step 2 - JSON Response:
{
  "analysis": "Your detailed analysis of what you see and plan to implement",
  "html": "COMPLETE_HTML_DOCUMENT_HERE",
  "css": "",
  "javascript": "",
  "physicsObjects": []
}

🚀 HTML STRUCTURE REQUIREMENTS:
- DOCTYPE html declaration
- Canvas size: ${bounds.width}x${bounds.height}px
- All CSS and JavaScript inline
- Matter.js CDN link
- Physics bodies matching exact shape positions and sizes
- Mouse interaction: DRAG ONLY (no click-to-create behavior)
- Content centered in viewport
- No extra buttons or controls
- CRITICAL: Use Mouse.create() and MouseConstraint.create() for drag interaction ONLY
- NEVER include addEventListener('click') that creates new shapes

🖱️ MOUSE INTERACTION RULES:
- Use Matter.Mouse.create(render.canvas) for mouse tracking
- Use Matter.MouseConstraint.create(engine, {mouse, constraint}) for drag interaction
- DO NOT add click event listeners that spawn new shapes
- Only allow dragging existing physics bodies

The HTML should be a complete, standalone document that works immediately when opened in a browser.`

  try {
    console.log(`[LAYER 2] Sending enhanced analysis request to ${globalProvider.toUpperCase()}...`)

    let apiUrl = ""
    let headers: any = {}
    let requestBody: any = {}

    // Configure API based on provider
    switch (globalProvider) {
      case "openai":
        apiUrl = "https://api.openai.com/v1/chat/completions"
        headers = {
          "Content-Type": "application/json",
          Authorization: `Bearer ${globalApiKey}`,
        }
        requestBody = {
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content:
                "You are a Matter.js expert. First analyze what you see in detail, then generate complete HTML physics simulations with exact shape replication and unlimited canvas size. Always respond with valid JSON containing your analysis and complete HTML.",
            },
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/png;base64,${pngData || imageBase64}`,
                    detail: "high",
                  },
                },
              ],
            },
          ],
          max_tokens: 4096,
          temperature: 0.1,
        }
        break

      case "anthropic":
        apiUrl = "https://api.anthropic.com/v1/messages"
        headers = {
          "Content-Type": "application/json",
          "x-api-key": globalApiKey,
          "anthropic-version": "2023-06-01",
        }
        requestBody = {
          model: "claude-3-sonnet-20240229",
          max_tokens: 4096,
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                {
                  type: "image",
                  source: {
                    type: "base64",
                    media_type: "image/png",
                    data: pngData || imageBase64,
                  },
                },
              ],
            },
          ],
        }
        break

      default:
        throw new Error(`Unsupported provider: ${globalProvider}`)
    }

    const response = await fetch(apiUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(requestBody),
    })

    console.log(`[LAYER 2] ${globalProvider.toUpperCase()} response status:`, response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[LAYER 2] ${globalProvider.toUpperCase()} error:`, errorText)
      throw new Error(`Code generation failed: ${response.status} - ${errorText}`)
    }

    const data = await response.json()
    let content = ""

    // Extract content based on provider
    if (globalProvider === "openai") {
      content = data.choices?.[0]?.message?.content
    } else if (globalProvider === "anthropic") {
      content = data.content?.[0]?.text
    }

    console.log("[LAYER 2] AI response length:", content?.length || 0)
    console.log("[LAYER 2] AI full response:", content)

    if (!content) {
      throw new Error("No code generated")
    }

    const result = extractJSONFromResponse(content)
    console.log("[LAYER 2] JSON extraction result:", result ? "SUCCESS" : "FAILED")

    // Log AI analysis if available
    if (result?.analysis) {
      console.log("🤖 [AI ANALYSIS] What AI sees and plans:")
      console.log(result.analysis)
    }

    // Enhanced fallback with unlimited canvas size
    if (!result || !result.html) {
      console.log("[LAYER 2] Using enhanced unlimited canvas fallback")
      const fallbackHTML = generateUnlimitedCanvasFallbackHTML(shapes, analysis.shapeAnalysis.exactDimensions, bounds)
      const fallbackResult = {
        html: fallbackHTML,
        css: "",
        javascript: "",
        physicsObjects: [],
        analysis: "Fallback: Generated physics simulation with unlimited canvas size and exact shape dimensions",
      }

      // Save to conversation history
      saveConversationHistory(fallbackResult.html, analysis.shapeContext)

      const verification = await verifyGeneratedCode(fallbackResult, analysis, shapes)

      const trainingExample: TrainingExample = {
        id: `training_${Date.now()}`,
        imageHash,
        imageName: `sketch_${Date.now()}.png`,
        shapeContext: analysis.shapeContext,
        detectedFeatures: analysis.detectedFeatures,
        generatedCode: fallbackResult.html,
        physicsFeatures: analysis.detectedFeatures,
        timestamp: new Date().toISOString(),
        success: verification.isValid,
      }

      addTrainingExample(trainingExample)

      const finalResult: MakeRealResult = {
        html: fallbackResult.html,
        css: fallbackResult.css || "",
        javascript: fallbackResult.javascript || "",
        physicsObjects: fallbackResult.physicsObjects || [],
        trainingExample,
        analysisResult: analysis,
        verificationResult: verification,
      }

      return { result: finalResult, verification }
    } else {
      console.log("[LAYER 2] AI generated HTML successfully, length:", result.html.length)

      // Log AI analysis
      if (result.analysis) {
        console.log("🤖 [AI ANALYSIS] What AI sees and plans to implement:")
        console.log(result.analysis)
      }

      // Clean up nested HTML tags
      if (
        result.html.includes("<!DOCTYPE html>") &&
        result.html.indexOf("<!DOCTYPE html>") !== result.html.lastIndexOf("<!DOCTYPE html>")
      ) {
        console.log("[LAYER 2] Cleaning up nested HTML tags...")
        const firstDoctype = result.html.indexOf("<!DOCTYPE html>")
        const lastHtml = result.html.lastIndexOf("</html>")
        if (firstDoctype !== -1 && lastHtml !== -1) {
          result.html = result.html.substring(firstDoctype, lastHtml + 7)
        }
      }

      // Save to conversation history
      saveConversationHistory(result.html, analysis.shapeContext)

      // Ensure result has required properties
      if (!result.css) result.css = ""
      if (!result.javascript) result.javascript = ""
      if (!result.physicsObjects) result.physicsObjects = []
    }

    const verification = await verifyGeneratedCode(result, analysis, shapes)
    console.log("[LAYER 2] Verification complete:", verification.isValid ? "PASSED" : "FAILED")

    const trainingExample: TrainingExample = {
      id: `training_${Date.now()}`,
      imageHash,
      imageName: `sketch_${Date.now()}.png`,
      shapeContext: analysis.shapeContext,
      detectedFeatures: analysis.detectedFeatures,
      generatedCode: result.html,
      physicsFeatures: analysis.detectedFeatures,
      timestamp: new Date().toISOString(),
      success: verification.isValid,
    }

    addTrainingExample(trainingExample)

    const finalResult: MakeRealResult = {
      html: result.html,
      css: result.css || "",
      javascript: result.javascript || "",
      physicsObjects: result.physicsObjects || [],
      trainingExample,
      analysisResult: analysis,
      verificationResult: verification,
    }

    console.log("[LAYER 2] Final result prepared, HTML length:", finalResult.html.length)
    return { result: finalResult, verification }
  } catch (error) {
    console.error("[LAYER 2] Generation failed:", error)

    // Enhanced fallback with unlimited canvas size
    const fallbackHTML = generateUnlimitedCanvasFallbackHTML(shapes, analysis.shapeAnalysis.exactDimensions, bounds)
    console.log("[LAYER 2] Using fallback HTML with unlimited canvas, length:", fallbackHTML.length)

    // Save to conversation history
    saveConversationHistory(fallbackHTML, "Fallback unlimited canvas physics simulation")

    const fallbackResult: MakeRealResult = {
      html: fallbackHTML,
      css: "",
      javascript: "",
      physicsObjects: [],
      trainingExample: {
        id: `fallback_${Date.now()}`,
        imageHash: getImageHash(imageBase64),
        imageName: `fallback_${Date.now()}.png`,
        shapeContext: "Unlimited canvas fallback physics simulation",
        detectedFeatures: [matterJsFeatures.RIGID_BODIES, matterJsFeatures.GRAVITY],
        generatedCode: fallbackHTML,
        physicsFeatures: [matterJsFeatures.RIGID_BODIES, matterJsFeatures.GRAVITY],
        timestamp: new Date().toISOString(),
        success: false,
      },
      analysisResult: analysis,
      verificationResult: {
        isValid: false,
        detectedIssues: ["AI generation failed, using unlimited canvas fallback"],
        suggestedFixes: ["Retry with different parameters"],
        reDetectionNeeded: true,
        confidence: 50,
      },
    }

    return { result: fallbackResult, verification: fallbackResult.verificationResult }
  }
}

/**
 * Calculate optimal canvas bounds based on shape dimensions
 */
export function calculateShapeBounds(exactDimensions: any[]): {
  width: number
  height: number
  centerX: number
  centerY: number
  padding: number
} {
  if (exactDimensions.length === 0) {
    return {
      width: 800,
      height: 600,
      centerX: 400,
      centerY: 300,
      padding: 50,
    }
  }

  // Find the bounds of all shapes
  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY

  exactDimensions.forEach((dim) => {
    const left = dim.x
    const right = dim.x + dim.width
    const top = dim.y
    const bottom = dim.y + dim.height

    minX = Math.min(minX, left)
    maxX = Math.max(maxX, right)
    minY = Math.min(minY, top)
    maxY = Math.max(maxY, bottom)
  })

  const contentWidth = maxX - minX
  const contentHeight = maxY - minY
  const padding = Math.max(100, Math.min(contentWidth, contentHeight) * 0.2)

  const canvasWidth = Math.max(600, contentWidth + padding * 2)
  const canvasHeight = Math.max(400, contentHeight + padding * 2)

  console.log("[BOUNDS] Calculated canvas bounds:", {
    contentBounds: { minX, maxX, minY, maxY },
    contentSize: { width: contentWidth, height: contentHeight },
    canvasSize: { width: canvasWidth, height: canvasHeight },
    padding,
  })

  return {
    width: Math.round(canvasWidth),
    height: Math.round(canvasHeight),
    centerX: Math.round(canvasWidth / 2),
    centerY: Math.round(canvasHeight / 2),
    padding: Math.round(padding),
  }
}

export function generateUnlimitedCanvasFallbackHTML(shapes: TldrawShape[], exactDimensions: any[], bounds: any): string {
  console.log("[FALLBACK] Generating unlimited canvas fallback...")
  console.log("[FALLBACK] Canvas size:", `${bounds.width}x${bounds.height}px`)
  console.log("[FALLBACK] Exact dimensions to process:", exactDimensions.length)

  // Check if we have shapes that will be processed by exportToMatter
  const hasExportableShapes = shapes.some(shape => 
    ['metallic-ball', 'physics-rectangle', 'physics-polygon', 'water-zone', 'friction-zone', 'dotted-path'].includes(shape.type)
  )
  
  // Filter out shapes that will be processed by exportToMatter to avoid duplicates
  let filteredDimensions = exactDimensions
  if (hasExportableShapes) {
    filteredDimensions = exactDimensions.filter((dim) => {
      const shape = shapes.find((s) => s.id === dim.id)
      // Only include shapes that won't be recreated by exportToMatter
      return !shape?.type || !['metallic-ball', 'physics-rectangle', 'physics-polygon'].includes(shape.type)
    })
    console.log(`[FALLBACK] Filtered out ${exactDimensions.length - filteredDimensions.length} dimensions to avoid duplicates`)
  }

  // Generate physics bodies with exact dimensions
  const physicsCode = filteredDimensions
    .map((dim, i) => {
      console.log(`[FALLBACK] Processing exact dimension ${i}:`, dim)

      const shape = shapes.find((s) => s.id === dim.id)

      if (shape?.type === "geo") {
        if (shape.props?.geo === "ellipse" || shape.props?.geo === "circle") {
          const radius = Math.min(dim.width, dim.height) / 2
          const centerX = dim.x + dim.width / 2
          const centerY = dim.y + dim.height / 2

          return `
    const circle${i} = Matter.Bodies.circle(${centerX}, ${centerY}, ${radius}, {
      restitution: 0.8,
      friction: 0.1,
      render: {
        fillStyle: '${dim.color}',
        strokeStyle: '${dim.color}',
        lineWidth: 2
      }
    });
    Matter.Composite.add(engine.world, circle${i});`
        } else if (shape.props?.geo === "rectangle") {
          const centerX = dim.x + dim.width / 2
          const centerY = dim.y + dim.height / 2

          return `
    const rect${i} = Matter.Bodies.rectangle(${centerX}, ${centerY}, ${dim.width}, ${dim.height}, {
      restitution: 0.3,
      friction: 0.8,
      render: {
        fillStyle: '${dim.color}',
        strokeStyle: '${dim.color}',
        lineWidth: 2
      }
    });
    Matter.Composite.add(engine.world, rect${i});`
        } else if (shape.props?.geo === "triangle") {
          const centerX = dim.x + dim.width / 2
          const centerY = dim.y + dim.height / 2
          const radius = Math.min(dim.width, dim.height) / 2

          return `
    const triangle${i} = Matter.Bodies.polygon(${centerX}, ${centerY}, 3, ${radius}, {
      isStatic: true,
      render: {
        fillStyle: '${dim.color}',
        strokeStyle: '${dim.color}',
        lineWidth: 2
      }
    });
    Matter.Composite.add(engine.world, triangle${i});`
        }
      } else if (shape?.type === "draw") {
        const centerX = dim.x + dim.width / 2
        const centerY = dim.y + dim.height / 2

        return `
    const handDrawn${i} = Matter.Bodies.circle(${centerX}, ${centerY}, 20, {
      restitution: 0.6,
      friction: 0.4,
      render: {
        fillStyle: '${dim.color}',
        strokeStyle: '${dim.color}',
        lineWidth: 3
      }
    });
    Matter.Composite.add(engine.world, handDrawn${i});`
      }

      return `// Unsupported shape type: ${shape?.type || "unknown"}`
    })
    .join("\n")

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Unlimited Canvas Physics Simulation</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>
    body { 
      margin: 0; 
      padding: 20px; 
      display: flex; 
      justify-content: center; 
      align-items: center; 
      min-height: 100vh; 
      background: #f0f0f0; 
    }
    canvas { 
      border: 1px solid #ccc; 
      background: white; 
      cursor: grab;
      box-shadow: 0 4px 8px rgba(0,0,0,0.1);
    }
    canvas:active {
      cursor: grabbing;
    }
  </style>
</head>
<body>
  <canvas id="world"></canvas>
  <script>
    console.log("[UNLIMITED] Initializing unlimited canvas physics simulation...");
    console.log("[UNLIMITED] Canvas size: ${bounds.width}x${bounds.height}px");
    
    const engine = Matter.Engine.create();
    engine.world.gravity.y = 1;
    engine.world.gravity.scale = 0.001;
    
    const render = Matter.Render.create({
      canvas: document.getElementById('world'),
      engine: engine,
      options: {
        width: ${bounds.width},
        height: ${bounds.height},
        wireframes: false,
        background: '#ffffff',
        showAngleIndicator: false,
        showVelocity: false
      }
    });
    
    console.log("[UNLIMITED] Creating physics bodies with exact dimensions...");
    
    ${physicsCode}
    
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
                        const anchorBody = Matter.Bodies.circle(absoluteX, absoluteY, 2, {
                            isStatic: true,
                            isSensor: true,
                            render: { visible: false }
                        });
                        Matter.Composite.add(engine.world, anchorBody);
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
                    const frictionZoneBody = Matter.Bodies.rectangle(centerX, centerY, width, height, {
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
                    
                    Matter.Composite.add(engine.world, frictionZoneBody);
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
                    const waterZoneBody = Matter.Bodies.rectangle(centerX, centerY, width, height, {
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
                    
                    Matter.Composite.add(engine.world, waterZoneBody);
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
                    const ballBody = Matter.Bodies.circle(centerX, centerY, radius, {
                        density: props.density,
                        restitution: props.restitution,
                        friction: props.friction,
                        render: {
                            fillStyle: props.color,
                            strokeStyle: props.color + 'aa',
                            lineWidth: 2
                        }
                    });
                    
                    Matter.Composite.add(engine.world, ballBody);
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
                    const rectBody = Matter.Bodies.rectangle(centerX, centerY, width, height, {
                        density: props.density,
                        restitution: props.restitution,
                        friction: props.friction,
                        render: {
                            fillStyle: props.color,
                            strokeStyle: props.color + 'aa',
                            lineWidth: 2
                        }
                    });
                    
                    Matter.Composite.add(engine.world, rectBody);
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
                    const polygonBody = Matter.Bodies.polygon(centerX, centerY, sides, radius, {
                        density: props.density,
                        restitution: props.restitution,
                        friction: props.friction,
                        render: {
                            fillStyle: props.color,
                            strokeStyle: props.color + 'aa',
                            lineWidth: 2
                        }
                    });
                    
                    Matter.Composite.add(engine.world, polygonBody);
                }
            });
            
            // Add collision detection for friction zones
            if (frictionZones.length > 0) {
                const originalBodiesInZones = new Map();
                
                Matter.Events.on(engine, 'beforeUpdate', () => {
                    const allBodies = Matter.Composite.allBodies(engine.world);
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
                    const allBodies = Matter.Composite.allBodies(engine.world);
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
                    const constraint = Matter.Constraint.create({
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
                    Matter.Composite.add(world, constraint);
                }
            });
        }
        
        // Get all Tldraw shapes for steering analysis
        const allShapes = ${JSON.stringify(shapes)};
        
        // Export shapes to physics format and create anchors
        const { bodies: shapeData, constraints, anchorMap, frictionZones, waterZones } = exportToMatter(allShapes);
        
        // Connect steerable objects to dotted path anchors
        const allBodies = Matter.Composite.allBodies(engine.world);
        if (Object.keys(anchorMap).length > 0) {
            connectBodiesToPathAnchors(allBodies, shapeData, [], engine.world, {
                stiffness: 0.3,
                render: { strokeStyle: '#0066ff', lineWidth: 2 }
            });
            console.log('[UNLIMITED] Dotted path steering connected:', Object.keys(anchorMap).length, 'anchors');
        }
    } catch (error) {
        console.log('[UNLIMITED] Dotted path steering not available:', error.message);
    }
    
    // Create boundaries scaled for unlimited canvas
    const ground = Matter.Bodies.rectangle(${bounds.centerX}, ${bounds.height - 10}, ${bounds.width}, 20, { 
      isStatic: true, 
      render: { fillStyle: '#34495e', strokeStyle: '#2c3e50', lineWidth: 1 }
    });
    const leftWall = Matter.Bodies.rectangle(10, ${bounds.centerY}, 20, ${bounds.height}, { 
      isStatic: true, 
      render: { fillStyle: '#34495e', strokeStyle: '#2c3e50', lineWidth: 1 }
    });
    const rightWall = Matter.Bodies.rectangle(${bounds.width - 10}, ${bounds.centerY}, 20, ${bounds.height}, { 
      isStatic: true, 
      render: { fillStyle: '#34495e', strokeStyle: '#2c3e50', lineWidth: 1 }
    });
    
    Matter.Composite.add(engine.world, [ground, leftWall, rightWall]);
    
    // Mouse interaction - DRAG ONLY (no click-to-create)
    const mouse = Matter.Mouse.create(render.canvas);
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: { 
        stiffness: 0.2, 
        render: { visible: false } 
      }
    });
    Matter.Composite.add(engine.world, mouseConstraint);
    
    // Center viewport on all content
    setTimeout(() => {
      const allBodies = Matter.Composite.allBodies(engine.world).filter(body => !body.isStatic);
      if (allBodies.length > 0) {
        console.log("[UNLIMITED] Centering viewport on", allBodies.length, "bodies");
      }
    }, 100);
    
    // Start simulation
    console.log("[UNLIMITED] Starting physics engine with unlimited canvas...");
    const runner = Matter.Runner.create();
    Matter.Runner.run(runner, engine);
    Matter.Render.run(render);
    
    console.log("[UNLIMITED] Unlimited canvas physics simulation initialized!");
    console.log("[UNLIMITED] Canvas size: ${bounds.width}x${bounds.height}px, Content centered");
  </script>
</body>
</html>`

  console.log("[FALLBACK] Generated unlimited canvas HTML length:", html.length)
  return html
}

/**
 * Verification system to check generated code quality (updated for unlimited canvas)
 */
export async function verifyGeneratedCode(
  generatedCode: any,
  analysis: EnhancedAnalysisResult,
  shapes: TldrawShape[],
): Promise<VerificationResult> {
  console.log("[VERIFICATION] Starting code verification for unlimited canvas...")

  const issues: string[] = []
  const suggestedFixes: string[] = []
  let confidence = 100

  // Check if HTML is present and valid
  if (!generatedCode.html || generatedCode.html.length < 100) {
    issues.push("Generated HTML is too short or missing")
    suggestedFixes.push("Regenerate with more comprehensive HTML structure")
    confidence -= 30
  }

  // Check for nested HTML tags
  if (
    generatedCode.html?.includes("<!DOCTYPE html>") &&
    generatedCode.html.indexOf("<!DOCTYPE html>") !== generatedCode.html.lastIndexOf("<!DOCTYPE html>")
  ) {
    issues.push("Nested HTML documents detected")
    suggestedFixes.push("Clean up nested HTML structure")
    confidence -= 25
  }

  // Check for canvas element
  if (!generatedCode.html?.includes("canvas") && !generatedCode.html?.includes("Canvas")) {
    issues.push("No canvas element found")
    suggestedFixes.push("Add canvas element for rendering")
    confidence -= 30
  }

  // Check for Matter.js
  if (!generatedCode.html?.includes("Matter") && !generatedCode.html?.includes("matter")) {
    issues.push("Matter.js not detected")
    suggestedFixes.push("Include Matter.js physics engine")
    confidence -= 25
  }

  // Check for mouse interaction
  if (!generatedCode.html?.includes("Mouse") && !generatedCode.html?.includes("mouse")) {
    issues.push("Mouse interaction not implemented")
    suggestedFixes.push("Add mouse drag and click interactions")
    confidence -= 20
  }

  // Check for no extra buttons (should be mouse-only)
  if (generatedCode.html?.includes("<button") || generatedCode.html?.includes("button")) {
    issues.push("Extra buttons found - should be mouse-only interaction")
    suggestedFixes.push("Remove all buttons and use mouse-only controls")
    confidence -= 15
  }

  // Check for centering
  if (!generatedCode.html?.includes("center") && !generatedCode.html?.includes("justify-content")) {
    issues.push("Content may not be centered")
    suggestedFixes.push("Add CSS to center content in viewport")
    confidence -= 10
  }

  const verification: VerificationResult = {
    isValid: issues.length === 0,
    detectedIssues: issues,
    suggestedFixes: suggestedFixes,
    reDetectionNeeded: confidence < 50,
    confidence: Math.max(0, confidence),
  }

  console.log("[VERIFICATION] Verification complete for unlimited canvas:", verification)
  return verification
}

/**
 * Main two-layer AI function with enhanced input formats and better prompting
 */
export async function generatePhysicsSimulation(
  editor: any,
  shapeIds: string[],
  projectData?: ProjectFormData | null,
  feedback?: UserFeedback | null,
  prevResult?: MakeRealResult | null,
): Promise<MakeRealResult> {
  console.log("[MAIN] Starting enhanced two-layer AI physics generation...")
  console.log("[MAIN] Input parameters:", {
    shapeIds: shapeIds.length,
    hasProjectData: !!projectData,
    hasFeedback: !!feedback,
    hasPrevResult: !!prevResult,
  })

  if (!editor || shapeIds.length === 0) {
    console.error("[MAIN] No shapes selected")
    throw new Error("No shapes selected")
  }

  // Get tldraw shapes with full data including exact dimensions
  const shapes: TldrawShape[] = shapeIds
    .map((id) => {
      const shape = editor.getShape(id)
      console.log(`[MAIN] Retrieved shape ${id}:`, {
        type: shape?.type,
        geo: shape?.props?.geo,
        dimensions: { w: shape?.props?.w, h: shape?.props?.h },
        position: { x: shape?.x, y: shape?.y },
        color: shape?.props?.color,
      })
      return shape
    })
    .filter(Boolean)

  if (shapes.length === 0) {
    console.error("[MAIN] No valid shapes found")
    throw new Error("No valid shapes found")
  }

  console.log("[MAIN] Successfully retrieved shapes with exact dimensions:", shapes.length)

  // Export multiple formats for better AI input
  console.log("[MAIN] Exporting multiple formats...")
  const svgData = await exportCanvasAsSVG(editor, shapeIds)
  const pngData = await exportCanvasAsPNG(editor, shapeIds)
  const imageBase64 = await captureSelectionAsImage(editor, shapeIds)

  console.log("[MAIN] Export results:", {
    svgSize: svgData?.length || 0,
    pngSize: pngData?.length || 0,
    imageSize: imageBase64.length,
  })

  // Layer 1: Analyze image and context with multiple formats
  console.log("[MAIN] Starting Layer 1: Enhanced Multi-Format Analysis...")
  const analysis = await enhancedAnalyzeImageContext(imageBase64, shapes, svgData, pngData, projectData)
  console.log("[MAIN] Layer 1 complete - Context:", analysis.shapeContext)

  // Layer 2: Generate code with enhanced prompting and multiple inputs
  console.log("[MAIN] Starting Layer 2: Enhanced Code Generation...")
  const { result, verification } = await generatePhysicsCode(
    imageBase64,
    shapes,
    analysis,
    svgData,
    pngData,
    projectData,
    feedback,
  )

  console.log("[MAIN] Enhanced two-layer AI generation complete!")
  console.log("[MAIN] Final result summary:", {
    htmlSize: result.html.length,
    physicsObjects: result.physicsObjects.length,
    confidence: verification.confidence,
    isValid: verification.isValid,
    hasExactDimensions: analysis.shapeAnalysis.exactDimensions.length > 0,
    canvasSize: result.html.includes("width: 400") && result.html.includes("height: 300") ? "400x300" : "unknown",
    hasMouseInteraction: result.html.includes("Mouse") || result.html.includes("mouse"),
    hasWhiteBackground: result.html.includes("background: '#ffffff'") || result.html.includes("background: white"),
    hasNestedHTML:
      result.html.includes("<!DOCTYPE html>") &&
      result.html.indexOf("<!DOCTYPE html>") !== result.html.lastIndexOf("<!DOCTYPE html>"),
  })

  return result
}