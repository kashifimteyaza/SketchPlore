/**
 * Agent-Based Physics Simulation System
 * This file implements the new agent architecture for SketchPlore
 * Detection Agent: Physics Analysis and Sketch Detection Specialist
 * Code Agent: Code Generation Specialist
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
import {
  type TldrawShape,
  type EnhancedAnalysisResult,
  type MakeRealResult,
  type PhysicsObject,
  type VerificationResult,
  analyzeTldrawShapes,
  extractJSONFromResponse,
  exportCanvasAsSVG,
  exportCanvasAsPNG,
  captureSelectionAsImage,
  calculateShapeBounds,
  generateUnlimitedCanvasFallbackHTML,
  verifyGeneratedCode,
} from "./utilities"

// Progress callback types
export type AgentProgressCallback = (phase: "detection" | "generation" | "complete" | "error", message?: string, confidence?: number) => void

// Agent-specific interfaces
export interface DetectionAgentResult extends EnhancedAnalysisResult {
  agentNotes?: string
  detectionConfidence: number
  detectionTimestamp: string
}

export interface CodeAgentResult {
  html: string
  css: string
  javascript: string
  physicsObjects: PhysicsObject[]
  analysis: string
  implementationNotes?: string
  codeConfidence: number
  codeTimestamp: string
}

export interface AgentCoordinationResult extends MakeRealResult {
  detectionAgentResult: DetectionAgentResult
  codeAgentResult: CodeAgentResult
  coordinationNotes: string
  totalExecutionTime: number
}

/**
 * DETECTION AGENT: Physics Analysis and Sketch Detection Specialist
 * Responsible for understanding sketches and planning physics implementations
 */
export class PhysicsDetectionAgent {
  private apiKey: string
  private provider: string
  private agentId: string
  private progressCallback?: AgentProgressCallback

  constructor(apiKey: string, provider: string, progressCallback?: AgentProgressCallback) {
    this.apiKey = apiKey
    this.provider = provider
    this.agentId = `PA_${Date.now()}`
    this.progressCallback = progressCallback
    console.log(`[DETECTION AGENT:${this.agentId}] Physics Detection Agent initialized with ${provider.toUpperCase()}`)
  }

  /**
   * Detection Agent's primary responsibility: Analyze sketch and determine physics intent
   */
  async detectPhysicsIntent(
    imageBase64: string,
    shapes: TldrawShape[],
    svgData?: string,
    pngData?: string,
    projectData?: ProjectFormData | null,
  ): Promise<DetectionAgentResult> {
    const startTime = Date.now()
    this.progressCallback?.("detection", "Detecting physics intent...")
    console.log(`[DETECTION AGENT:${this.agentId}] 🔍 Starting physics intent detection...`)
    console.log(`[DETECTION AGENT:${this.agentId}] Input data:`, {
      imageSize: imageBase64.length,
      shapesCount: shapes.length,
      hasSvgData: !!svgData,
      hasPngData: !!pngData,
    })

    const shapeAnalysis = analyzeTldrawShapes(shapes)
    const bounds = calculateShapeBounds(shapeAnalysis.exactDimensions)

    const prompt = this.buildAnalysisPrompt(shapeAnalysis, bounds, shapes, svgData, projectData)

    try {
      console.log(`[AGENT 1:${this.agentId}] Sending analysis request to ${this.provider.toUpperCase()}...`)
      
      const response = await this.callAI(prompt, pngData || imageBase64, "analysis")
      const result = this.parseAnalysisResponse(response)

      const detectionResult: DetectionAgentResult = {
        ...result,
        shapeAnalysis,
        detectionConfidence: result.confidence || 85,
        detectionTimestamp: new Date().toISOString(),
      }

      console.log(`[DETECTION AGENT:${this.agentId}] ✅ Detection complete - Physics intent understood`)
      console.log(`[DETECTION AGENT:${this.agentId}] Detected scenario:`, detectionResult.shapeContext)
      console.log(`[DETECTION AGENT:${this.agentId}] Complexity level:`, detectionResult.complexity)
      console.log(`[DETECTION AGENT:${this.agentId}] Confidence:`, detectionResult.detectionConfidence)
      console.log(`[DETECTION AGENT:${this.agentId}] Execution time:`, Date.now() - startTime, "ms")

      return detectionResult
    } catch (error) {
      console.error(`[DETECTION AGENT:${this.agentId}] ❌ Detection failed:`, error)
      this.progressCallback?.("error", "Detection Agent failed")
      return this.generateFallbackAnalysis(shapeAnalysis, bounds)
    }
  }

  private buildAnalysisPrompt(
    shapeAnalysis: any,
    bounds: any,
    shapes: TldrawShape[],
    svgData?: string,
    projectData?: ProjectFormData | null
  ): string {
    return `You are a physics detection specialist. Your role is to analyze sketches and detect physics patterns with high precision.

CRITICAL CONSTRAINT RULES:
- NEVER add Constraint.create() or rope/pendulum physics unless explicitly drawn
- Circles and ellipses should be standalone physics bodies (NOT connected by constraints)
- Only add constraints when you see actual drawn lines, ropes, or connections between objects
- Do NOT assume circles need to be hanging or connected to anything

Analyze sketches for physics patterns and respond with valid JSON containing exact physics requirements.

🤖 AGENT IDENTITY:
- Role: Physics Intent Detection Specialist
- Agent ID: ${this.agentId}
- Mission: Understand user's physics intent and create technical specifications for Code Agent

🎯 YOUR SPECIFIC TASKS:
1. Detect and analyze the sketch to understand the user's physics intent
2. Identify what type of physics simulation this should become
3. Plan the optimal implementation approach
4. Provide detailed technical specifications for Code Agent (Code Generation Specialist)
5. Consider orientation and size variations for triangles and other shapes

🔍 ANALYSIS REQUIREMENTS:
- Describe what you see in detail (shapes, positions, relationships)
- Identify the physics scenario this represents
- Determine complexity level and technical requirements
- Plan canvas size and layout optimization
- Detect any special physics grammar patterns

📊 EXACT SHAPE DATA FOR ANALYSIS:
${JSON.stringify(shapeAnalysis.exactDimensions, null, 2)}

📐 CALCULATED OPTIMAL CANVAS:
- Size: ${bounds.width}x${bounds.height}px
- Center: (${bounds.centerX}, ${bounds.centerY})
- Padding: ${bounds.padding}px

🧠 PHYSICS PATTERNS TO DETECT:
${Object.entries(physicsGrammar)
  .map(([key, value]) => `- ${key}: ${value.description}`)
  .join("\n")}



${projectData ? `
🎮 PROJECT CONTEXT:
- Name: ${projectData.projectName}
- Description: ${projectData.description}
- Platform: ${projectData.targetPlatform}
- Style: ${projectData.stylePreferences?.join(", ")}
` : ""}

${svgData ? `
📊 SVG DATA AVAILABLE FOR ANALYSIS:
${svgData.substring(0, 500)}...
` : ""}

🎯 TECHNICAL SPECIFICATIONS TO PROVIDE:
- Exact physics implementation requirements
- Canvas sizing and positioning strategy
- Mouse interaction specifications
- Special physics behaviors needed
- Matter.js feature requirements

RESPOND WITH VALID JSON ONLY:
{
  "shapeContext": "Detailed description of the physics scenario you identified",
  "detectedFeatures": ["gravity", "collisions", "constraints", "triangular_fulcrums"],
  "physicsRequirements": ["exact_replication", "mouse_interaction", "centered_content", "triangle_orientation_awareness"],
  "complexity": "simple|medium|complex",
  "recommendedApproach": "Specific technical plan for Code Agent to implement",
  "confidence": 85,
  "detectionMethod": "hybrid",
  "agentNotes": "Technical notes and specific instructions for Code Agent about triangle orientations, canvas sizing, and special physics behaviors"
}`
  }

  public async callAI(prompt: string, imageBase64: string, type: "analysis" | "generation"): Promise<any> {
    console.log(`[DETECTION AGENT:${this.agentId}] Sending ${type} request to ${this.provider.toUpperCase()} via Next.js API route...`)
    
    try {
      const response = await fetch("/api/generate-design", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64,
          contextualPrompt: prompt,
          provider: this.provider,
          apiKey: this.apiKey,
          requestType: type
        })
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`API call failed: ${response.status} - ${errorText}`)
      }

      const data = await response.json()
      return this.extractContent(data)
    } catch (error) {
      console.error(`[DETECTION AGENT:${this.agentId}] ❌ ${type} failed:`, error)
      throw error
    }
  }

  private extractContent(data: any): string {
    if (this.provider === "openai") {
      return data.choices?.[0]?.message?.content
    } else if (this.provider === "anthropic") {
      return data.content?.[0]?.text
    }
    throw new Error("No content extracted from AI response")
  }

  private parseAnalysisResponse(content: string): any {
    console.log(`[DETECTION AGENT:${this.agentId}] Parsing detection response...`)
    const result = extractJSONFromResponse(content)
    
    if (result?.agentNotes) {
      console.log(`[DETECTION AGENT:${this.agentId}] 📝 Technical notes for Code Agent:`, result.agentNotes)
    }

    return result
  }

  private generateFallbackAnalysis(shapeAnalysis: any, bounds: any): DetectionAgentResult {
    console.log(`[DETECTION AGENT:${this.agentId}] 🔄 Generating fallback detection...`)
    return {
      shapeContext: "Physics simulation with exact shape replication, triangle orientation awareness, and unlimited canvas",
      detectedFeatures: [matterJsFeatures.RIGID_BODIES, matterJsFeatures.GRAVITY, matterJsFeatures.CONSTRAINTS],
      physicsRequirements: ["exact_replication", "mouse_interaction", "centered_content", "triangle_orientation_awareness"],
      complexity: "medium" as const,
      recommendedApproach: "Create physics bodies with exact dimensions, triangle orientation detection, mouse-only interaction, and centered viewport",
      shapeAnalysis,
      confidence: 70,
      detectionMethod: "json" as const,
      detectionConfidence: 70,
      detectionTimestamp: new Date().toISOString(),
      agentNotes: "Fallback detection with enhanced triangle support and orientation awareness",
    }
  }
}

/**
 * CODE AGENT: Code Generation Specialist  
 * Responsible for converting Detection Agent's analysis into working Matter.js code
 */
export class PhysicsCodeAgent {
  private apiKey: string
  private provider: string
  private agentId: string
  private progressCallback?: AgentProgressCallback

  constructor(apiKey: string, provider: string, progressCallback?: AgentProgressCallback) {
    this.apiKey = apiKey
    this.provider = provider
    this.agentId = `PCG_${Date.now()}`
    this.progressCallback = progressCallback
    console.log(`[CODE AGENT:${this.agentId}] Physics Code Agent initialized with ${provider.toUpperCase()}`)
  }

  /**
   * Code Agent's primary responsibility: Generate working Matter.js code based on Detection Agent's analysis
   */
  async generatePhysicsCode(
    imageBase64: string,
    shapes: TldrawShape[],
    analysisFromDetectionAgent: DetectionAgentResult,
    svgData?: string,
    pngData?: string,
    feedback?: UserFeedback | null,
  ): Promise<{ result: MakeRealResult; verification: VerificationResult }> {
    const startTime = Date.now()
    this.progressCallback?.("generation", "Generating physics code...")
    console.log(`[CODE AGENT:${this.agentId}] 🔧 Starting physics code generation...`)
    console.log(`[CODE AGENT:${this.agentId}] Received analysis from Detection Agent:`, {
      scenario: analysisFromDetectionAgent.shapeContext,
      complexity: analysisFromDetectionAgent.complexity,
      detectionConfidence: analysisFromDetectionAgent.detectionConfidence,
    })

    const imageHash = getImageHash(imageBase64)
    const similarExamples = searchTrainingExamples(analysisFromDetectionAgent.shapeContext, analysisFromDetectionAgent.detectedFeatures)
    const grammarElements = recognizePhysicsGrammar(shapes)
    const bounds = calculateShapeBounds(analysisFromDetectionAgent.shapeAnalysis.exactDimensions)

    const prompt = this.buildGenerationPrompt(analysisFromDetectionAgent, bounds, shapes, grammarElements, feedback)

    try {
      console.log(`[CODE AGENT:${this.agentId}] Sending code generation request to ${this.provider.toUpperCase()}...`)
      
      const physicsDetectionAgent = new PhysicsDetectionAgent(this.apiKey, this.provider)
      const response = await physicsDetectionAgent.callAI(prompt, pngData || imageBase64, "generation")
      const result = this.parseGenerationResponse(response)

      if (!result || !result.html) {
        console.log(`[CODE AGENT:${this.agentId}] 🔄 AI generation failed, using enhanced fallback...`)
        this.progressCallback?.("error", "Code Agent generation failed, using fallback")
        return this.generateFallbackCode(shapes, analysisFromDetectionAgent, bounds, imageHash)
      }

      console.log(`[CODE AGENT:${this.agentId}] ✅ Code generation successful!`)
      console.log(`[CODE AGENT:${this.agentId}] Generated HTML length:`, result.html.length)
      console.log(`[CODE AGENT:${this.agentId}] Execution time:`, Date.now() - startTime, "ms")

      return this.finalizeResult(result, analysisFromDetectionAgent, shapes, imageHash)

    } catch (error) {
      console.error(`[CODE AGENT:${this.agentId}] ❌ Code generation failed:`, error)
      this.progressCallback?.("error", "Code Agent code generation failed")
      return this.generateFallbackCode(shapes, analysisFromDetectionAgent, bounds, imageHash)
    }
  }

  private buildGenerationPrompt(
    detectionAgentAnalysis: DetectionAgentResult,
    bounds: any,
    shapes: TldrawShape[],
    grammarElements: any[],
    feedback?: UserFeedback | null
  ): string {
    return `You are CODE AGENT - a Code Generation Specialist. Detection Agent has analyzed the sketch and provided you with technical specifications.

🤖 AGENT IDENTITY:
- Role: Physics Code Generation Specialist  
- Agent ID: ${this.agentId}
- Mission: Convert Detection Agent's analysis into working Matter.js physics code

🔗 DETECTION AGENT'S TECHNICAL SPECIFICATIONS:
- Scenario: ${detectionAgentAnalysis.shapeContext}
- Complexity: ${detectionAgentAnalysis.complexity}
- Approach: ${detectionAgentAnalysis.recommendedApproach}
- Features: ${detectionAgentAnalysis.detectedFeatures.join(", ")}
- Requirements: ${detectionAgentAnalysis.physicsRequirements.join(", ")}
- Detection Confidence: ${detectionAgentAnalysis.detectionConfidence}%
- Detection Notes: ${detectionAgentAnalysis.agentNotes || "No specific notes provided"}

🎯 YOUR MISSION:
Generate a complete, working HTML document with Matter.js physics that implements Detection Agent's specifications exactly.

📊 EXACT SHAPE DATA TO IMPLEMENT:
${JSON.stringify(detectionAgentAnalysis.shapeAnalysis.exactDimensions, null, 2)}

📐 CANVAS SPECIFICATIONS (from Agent 1):
- Size: ${bounds.width}x${bounds.height}px
- Center: (${bounds.centerX}, ${bounds.centerY})
- Padding: ${bounds.padding}px

🔧 PHYSICS GRAMMAR DETECTED (from Detection Agent):
${grammarElements.map(el => `- ${el.type}: ${el.description}`).join("\n")}

🔺 TRIANGLE IMPLEMENTATION REQUIREMENTS:
- Implement size-based behavior (large=obstacles, small=precision pivots)
- Implement orientation-based behavior (upward=launchers, downward=crushers)
- Use rotation property for directional physics
- Apply color-based special behaviors if detected

${feedback ? `
📝 USER FEEDBACK TO INCORPORATE:
- Improvements: ${feedback.improvements}
- Animations OK: ${feedback.animationsOk}
- Additional Notes: ${feedback.additionalNotes || "None"}
` : ""}

🚀 TECHNICAL REQUIREMENTS (from Detection Agent):
1. Complete HTML document with DOCTYPE
2. Inline CSS and JavaScript
3. Matter.js 0.20.0 from CDN
4. Exact shape replication using JSON coordinates
5. Mouse drag interaction ONLY (no click-to-create)
6. Canvas size: ${bounds.width}x${bounds.height}px
7. Centered content and responsive layout
8. White background with professional styling
9. Triangle orientation and size awareness
10. Enhanced physics grammar implementation

🎨 STYLING REQUIREMENTS:
- Clean, professional appearance
- Centered canvas with shadow
- Proper cursor states (grab/grabbing)
- White background with subtle borders

RESPOND WITH VALID JSON:
{
  "analysis": "Technical summary of what you implemented based on Detection Agent's specifications",
  "html": "COMPLETE_HTML_DOCUMENT_HERE",
  "css": "",
  "javascript": "",
  "physicsObjects": [],
  "implementationNotes": "Notes about how you implemented Detection Agent's triangle orientation requirements and other specifications"
}`
  }

  private parseGenerationResponse(content: string): any {
    console.log(`[CODE AGENT:${this.agentId}] Parsing generation response...`)
    const result = extractJSONFromResponse(content)
    
    if (result?.analysis) {
      console.log(`[CODE AGENT:${this.agentId}] 🤖 Implementation summary:`, result.analysis)
    }
    
    if (result?.implementationNotes) {
      console.log(`[CODE AGENT:${this.agentId}] 📝 Implementation notes:`, result.implementationNotes)
    }

    return result
  }

  private async finalizeResult(
    result: any,
    analysis: DetectionAgentResult,
    shapes: TldrawShape[],
    imageHash: string
  ): Promise<{ result: MakeRealResult; verification: VerificationResult }> {
    // Clean up any nested HTML
    if (result.html.includes("<!DOCTYPE html>") && 
        result.html.indexOf("<!DOCTYPE html>") !== result.html.lastIndexOf("<!DOCTYPE html>")) {
      console.log(`[CODE AGENT:${this.agentId}] 🧹 Cleaning up nested HTML...`)
      const firstDoctype = result.html.indexOf("<!DOCTYPE html>")
      const lastHtml = result.html.lastIndexOf("</html>")
      if (firstDoctype !== -1 && lastHtml !== -1) {
        result.html = result.html.substring(firstDoctype, lastHtml + 7)
      }
    }

    // Save to conversation history
    saveConversationHistory(result.html, analysis.shapeContext)

    // Verify the generated code
    const verification = await verifyGeneratedCode(result, analysis, shapes)
    console.log(`[CODE AGENT:${this.agentId}] 🔍 Verification:`, verification.isValid ? "PASSED" : "FAILED")

    // Create training example with agent information
    const trainingExample: TrainingExample = {
      id: `agents_${Date.now()}`,
      imageHash,
      imageName: `agents_sketch_${Date.now()}.png`,
      shapeContext: analysis.shapeContext,
      detectedFeatures: analysis.detectedFeatures,
      generatedCode: result.html,
      physicsFeatures: analysis.detectedFeatures,
      timestamp: new Date().toISOString(),
      success: verification.isValid,
    }

    addTrainingExample(trainingExample)

    const codeAgentResult: CodeAgentResult = {
      html: result.html,
      css: result.css || "",
      javascript: result.javascript || "",
      physicsObjects: result.physicsObjects || [],
      analysis: result.analysis || "Code Agent code generation completed",
      implementationNotes: result.implementationNotes,
      codeConfidence: verification.confidence,
      codeTimestamp: new Date().toISOString(),
    }

    const finalResult: AgentCoordinationResult = {
      html: result.html,
      css: result.css || "",
      javascript: result.javascript || "",
      physicsObjects: result.physicsObjects || [],
      trainingExample,
      analysisResult: analysis,
      verificationResult: verification,
      detectionAgentResult: analysis,
      codeAgentResult: codeAgentResult,
      coordinationNotes: `Detection Agent (${analysis.detectionConfidence}% confidence) → Code Agent (${verification.confidence}% confidence)`,
      totalExecutionTime: Date.now() - new Date(analysis.detectionTimestamp).getTime(),
    }

    return { result: finalResult, verification }
  }

  private generateFallbackCode(
    shapes: TldrawShape[],
    analysis: DetectionAgentResult,
    bounds: any,
    imageHash: string
  ): Promise<{ result: MakeRealResult; verification: VerificationResult }> {
    console.log(`[CODE AGENT:${this.agentId}] 🔄 Generating enhanced fallback code...`)
    
    const fallbackHTML = generateUnlimitedCanvasFallbackHTML(shapes, analysis.shapeAnalysis.exactDimensions, bounds)
    
    const fallbackResult: AgentCoordinationResult = {
      html: fallbackHTML,
      css: "",
      javascript: "",
      physicsObjects: [],
      trainingExample: {
        id: `agents_fallback_${Date.now()}`,
        imageHash,
        imageName: `agents_fallback_${Date.now()}.png`,
        shapeContext: "Agent-based fallback physics simulation",
        detectedFeatures: [matterJsFeatures.RIGID_BODIES, matterJsFeatures.GRAVITY],
        generatedCode: fallbackHTML,
        physicsFeatures: [matterJsFeatures.RIGID_BODIES, matterJsFeatures.GRAVITY],
        timestamp: new Date().toISOString(),
        success: false,
      },
      analysisResult: analysis,
      verificationResult: {
        isValid: false,
        detectedIssues: ["Code Agent generation failed, using enhanced fallback"],
        suggestedFixes: ["Retry with different parameters"],
        reDetectionNeeded: true,
        confidence: 50,
      },
      detectionAgentResult: analysis,
      codeAgentResult: {
        html: fallbackHTML,
        css: "",
        javascript: "",
        physicsObjects: [],
        analysis: "Code Agent fallback code generation",
        implementationNotes: "Enhanced fallback with triangle orientation awareness",
        codeConfidence: 50,
        codeTimestamp: new Date().toISOString(),
      },
      coordinationNotes: `Agent collaboration failed, using enhanced fallback`,
      totalExecutionTime: 0,
    }

    return Promise.resolve({ result: fallbackResult, verification: fallbackResult.verificationResult })
  }
}

/**
 * AGENT COORDINATOR: Orchestrates the two-agent workflow
 */
export class PhysicsAgentCoordinator {
  private detectionAgent: PhysicsDetectionAgent
  private codeAgent: PhysicsCodeAgent
  private coordinatorId: string
  private progressCallback?: AgentProgressCallback

  constructor(apiKey: string, provider: string, progressCallback?: AgentProgressCallback) {
    this.coordinatorId = `PAC_${Date.now()}`
    this.progressCallback = progressCallback
    console.log(`[COORDINATOR:${this.coordinatorId}] 🚀 Initializing two-agent physics system...`)
    this.detectionAgent = new PhysicsDetectionAgent(apiKey, provider, progressCallback)
    this.codeAgent = new PhysicsCodeAgent(apiKey, provider, progressCallback)
    console.log(`[COORDINATOR:${this.coordinatorId}] ✅ Both agents ready for collaboration`)
  }

  /**
   * Main orchestration function: coordinates Agent 1 → Agent 2 workflow
   */
  async generatePhysicsSimulation(
    editor: any,
    shapeIds: string[],
    projectData?: ProjectFormData | null,
    feedback?: UserFeedback | null,
  ): Promise<AgentCoordinationResult> {
    const startTime = Date.now()
    console.log(`[COORDINATOR:${this.coordinatorId}] 🎯 Starting two-agent physics generation workflow...`)
    console.log(`[COORDINATOR:${this.coordinatorId}] Input:`, {
      shapes: shapeIds.length,
      hasProject: !!projectData,
      hasFeedback: !!feedback,
    })

    // Prepare input data
    const shapes = this.prepareShapeData(editor, shapeIds)
    const { svgData, pngData, imageBase64 } = await this.exportMultipleFormats(editor, shapeIds)

    // Detection Agent: Analyze physics intent
    console.log(`[COORDINATOR:${this.coordinatorId}] 🔍 Phase 1: Detection Agent analyzing physics intent...`)
    const analysis = await this.detectionAgent.detectPhysicsIntent(
      imageBase64,
      shapes,
      svgData || undefined,
      pngData || undefined,
      projectData
    )
    console.log(`[COORDINATOR:${this.coordinatorId}] ✅ Detection Agent complete - Physics intent understood`)
    console.log(`[COORDINATOR:${this.coordinatorId}] Detection Agent confidence: ${analysis.detectionConfidence}%`)

    // Code Agent: Generate physics code based on Detection Agent's analysis
    console.log(`[COORDINATOR:${this.coordinatorId}] 🔧 Phase 2: Code Agent generating physics code...`)
    const { result } = await this.codeAgent.generatePhysicsCode(
      imageBase64,
      shapes,
      analysis,
      svgData || undefined,
      pngData || undefined,
      feedback
    )
    console.log(`[COORDINATOR:${this.coordinatorId}] ✅ Code Agent complete - Physics code generated`)

    const totalTime = Date.now() - startTime
    this.progressCallback?.("complete", "Generation complete!", result.verificationResult.confidence)
    console.log(`[COORDINATOR:${this.coordinatorId}] 🎉 Two-agent collaboration successful!`)
    console.log(`[COORDINATOR:${this.coordinatorId}] Total execution time: ${totalTime}ms`)
    console.log(`[COORDINATOR:${this.coordinatorId}] Final result:`, {
      htmlSize: result.html.length,
      physicsObjects: result.physicsObjects.length,
      detectionConfidence: analysis.detectionConfidence,
      codeConfidence: result.verificationResult.confidence,
    })

    // Ensure the result is properly typed as AgentCoordinationResult
    const coordinationResult = result as AgentCoordinationResult
    coordinationResult.totalExecutionTime = totalTime

    return coordinationResult
  }

  private prepareShapeData(editor: any, shapeIds: string[]): TldrawShape[] {
    console.log(`[COORDINATOR:${this.coordinatorId}] 📊 Preparing shape data...`)
    
    const shapes = shapeIds
      .map((id) => editor.getShape(id))
      .filter(Boolean)

    if (shapes.length === 0) {
      throw new Error("No valid shapes found")
    }

    console.log(`[COORDINATOR:${this.coordinatorId}] ✅ Shape data prepared:`, shapes.length, "shapes")
    return shapes
  }

  private async exportMultipleFormats(editor: any, shapeIds: string[]) {
    console.log(`[COORDINATOR:${this.coordinatorId}] 📤 Exporting multiple formats for AI analysis...`)
    
    const [svgData, pngData, imageBase64] = await Promise.all([
      exportCanvasAsSVG(editor, shapeIds),
      exportCanvasAsPNG(editor, shapeIds),
      captureSelectionAsImage(editor, shapeIds),
    ])

    console.log(`[COORDINATOR:${this.coordinatorId}] ✅ Export complete:`, {
      svgSize: svgData?.length || 0,
      pngSize: pngData?.length || 0,
      imageSize: imageBase64.length,
    })

    return { svgData, pngData, imageBase64 }
  }
}

// Global agent coordinator instance
let globalAgentCoordinator: PhysicsAgentCoordinator | null = null

/**
 * Initialize the agent-based system
 */
export function initializeAgentSystem(apiKey: string, provider: string, progressCallback?: AgentProgressCallback) {
  console.log(`[AGENT SYSTEM] 🔧 Initializing agent system...`)
  console.log(`[AGENT SYSTEM] - API Key: ${apiKey ? `${apiKey.substring(0, 10)}...` : 'MISSING'}`)
  console.log(`[AGENT SYSTEM] - Provider: ${provider}`)
  console.log(`[AGENT SYSTEM] - Progress Callback: ${progressCallback ? 'PROVIDED' : 'MISSING'}`)
  
  try {
    globalAgentCoordinator = new PhysicsAgentCoordinator(apiKey, provider, progressCallback)
    console.log(`[AGENT SYSTEM] ✅ Initialized with ${provider.toUpperCase()}`)
    console.log(`[AGENT SYSTEM] - Global coordinator status: ${globalAgentCoordinator ? 'CREATED' : 'NULL'}`)
  } catch (error) {
    console.error(`[AGENT SYSTEM] ❌ Failed to initialize:`, error)
    globalAgentCoordinator = null
  }
}

/**
 * Main function that uses the agent-based architecture
 */
export async function generatePhysicsSimulationWithAgents(
  editor: any,
  shapeIds: string[],
  projectData?: ProjectFormData | null,
  feedback?: UserFeedback | null,
): Promise<AgentCoordinationResult> {
  if (!globalAgentCoordinator) {
    throw new Error("Agent system not initialized. Please call initializeAgentSystem() first.")
  }

  return globalAgentCoordinator.generatePhysicsSimulation(
    editor,
    shapeIds,
    projectData,
    feedback
  )
}

/**
 * Utility function to get agent system status
 */
export function getAgentSystemStatus(): {
  initialized: boolean
  coordinatorId?: string
  agentCount: number
} {
  const status = {
    initialized: !!globalAgentCoordinator,
    coordinatorId: globalAgentCoordinator?.['coordinatorId'],
    agentCount: globalAgentCoordinator ? 2 : 0,
  }
  console.log('[AGENT SYSTEM] 🔍 Status check:', {
    ...status,
    globalCoordinator: globalAgentCoordinator ? 'EXISTS' : 'NULL',
    timestamp: new Date().toISOString()
  })
  return status
}
