"use client"

import { useState, useCallback, useEffect } from "react"
import { MakeRealCanvas } from "@/components/canvas/MakeRealCanvas"
import { ResizableCodePanel } from "@/components/panels/ResizableCodePanel"
import { InitialProjectForm } from "@/components/forms/InitialProjectForm"
import { ApiKeyInput } from "@/components/ui/api-key-input"
import { Button } from "@/components/ui/button"
import { AgentProgressIndicator, useAgentProgress } from "@/components/ui/agent-progress-indicator"
import { RotateCcw, Settings, Wand2 } from "lucide-react"
import { makeRealAnimation, type MakeRealResult } from "@/utils/ai/makeReal"
import { setApiConfiguration, getCurrentSystemInfo } from "@/utils/ai/aiSystemSelector"
import type { ProjectFormData, DesignIteration } from "@/types/project"

/**
 * Main application page - Enhanced Sketch to Animation Platform
 * Now with API key configuration and improved AI generation
 */
export default function SketchToAnimationPlatform() {
  // Core animation state
  const [generatedAnimation, setGeneratedAnimation] = useState<MakeRealResult | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  // Project and iteration states
  const [showInitialForm, setShowInitialForm] = useState(false)
  const [projectData, setProjectData] = useState<ProjectFormData | null>(null)
  const [designIterations, setDesignIterations] = useState<DesignIteration[]>([])
  const [activeIterationId, setActiveIterationId] = useState<string | null>(null)
  const [codePanelCollapsed, setCodePanelCollapsed] = useState(false)
  const [codePanelWidth, setCodePanelWidth] = useState(50)

  // Tldraw editor and selection state
  const [editorInstance, setEditorInstance] = useState<any>(null)
  const [hasSelection, setHasSelection] = useState(false)
  const [hasCanvasChanges, setHasCanvasChanges] = useState(false)

  // API configuration state
  const [hasApiKey, setHasApiKey] = useState(false)

  // Agent progress tracking
  const agentProgress = useAgentProgress()

  /**
   * Handle API key configuration
   */
  const handleApiKeyChange = useCallback((apiKey: string, provider: string) => {
    // Create progress callback that updates our state
    const progressCallback = (phase: "detection" | "generation" | "complete" | "error", message?: string, confidence?: number) => {
      switch (phase) {
        case "detection":
          agentProgress.startDetection(message)
          break
        case "generation":
          agentProgress.startGeneration(message)
          break
        case "complete":
          agentProgress.complete(confidence)
          break
        case "error":
          agentProgress.error(message)
          break
      }
    }

    setApiConfiguration(apiKey, provider, progressCallback)
    setHasApiKey(!!apiKey)
    console.log(`[API] Configuration updated: ${provider.toUpperCase()}, has key: ${!!apiKey}`)
  }, [agentProgress])

  /**
   * Check if this is the first visit and show initial form
   */
  useEffect(() => {
    const hasCompletedSetup = localStorage.getItem("sketch-platform-setup-completed")
    if (!hasCompletedSetup) {
      setShowInitialForm(true)
    } else {
      const savedProjectData = localStorage.getItem("sketch-platform-project-data")
      if (savedProjectData) {
        try {
          setProjectData(JSON.parse(savedProjectData))
        } catch (error) {
          console.warn("Failed to load saved project data:", error)
        }
      }
    }

    // Check for existing API key and initialize agent system
    const savedApiKey = localStorage.getItem("ai-api-key")
    const savedProvider = localStorage.getItem("ai-provider") || "openai"
    if (savedApiKey) {
      console.log(`[API] Found saved API key for ${savedProvider.toUpperCase()}`)
      // Create progress callback inline to avoid dependency issues
      const progressCallback = (phase: "detection" | "generation" | "complete" | "error", message?: string, confidence?: number) => {
        // We'll update this to use the current agentProgress when it's available
        console.log(`[AGENT PROGRESS] ${phase}: ${message || ''} (confidence: ${confidence || 'N/A'})`)
      }
      
      setApiConfiguration(savedApiKey, savedProvider, progressCallback)
      setHasApiKey(true)
      console.log(`[API] Agent system initialized with ${savedProvider.toUpperCase()}`)
    } else {
      console.log(`[API] No saved API key found`)
    }
  }, []) // Run only once on mount

  /**
   * Enhanced editor ready handler with change detection
   */
  const handleEditorReady = useCallback((editor: any) => {
    console.log("Editor ready, setting up change detection...")
    setEditorInstance(editor)

    // Debug flag to control verbose logging
    const DEBUG_SELECTION = false

    const handleSelectionChange = () => {
      const selectedIds = editor.getSelectedShapeIds()
      setHasSelection(selectedIds.length > 0)
      // Only log when selection actually changes or in debug mode
      if (DEBUG_SELECTION && selectedIds.length > 0) {
        console.log("[EDITOR] Selection changed:", selectedIds.length, "shapes selected")
      }
    }

    const handleCanvasChange = (change: any) => {
      if (change.source === "user") {
        setHasCanvasChanges(true)
        // Reduce canvas change logging
        if (DEBUG_SELECTION) {
          console.log("[EDITOR] Canvas changes detected - re-animate button should be active")
        }
      }
    }

    editor.on("change", handleCanvasChange)
    editor.on("change", handleSelectionChange)
    handleSelectionChange()
  }, [])

  /**
   * Handle initial project form submission
   */
  const handleInitialFormSubmit = useCallback((formData: ProjectFormData) => {
    console.log("Initial project data saved:", formData)
    setProjectData(formData)
    setShowInitialForm(false)

    localStorage.setItem("sketch-platform-setup-completed", "true")
    localStorage.setItem("sketch-platform-project-data", JSON.stringify(formData))
  }, [])

  /**
   * Handle form close/cancel - marks setup as completed even if skipped
   */
  const handleInitialFormClose = useCallback(() => {
    setShowInitialForm(false)
    // Mark setup as completed even if user skipped it
    localStorage.setItem("sketch-platform-setup-completed", "true")
  }, [])

  /**
   * Quick test function to check all grammar patterns
   */
  const quickGrammarTest = useCallback(() => {
    if (!editorInstance) {
      console.log("❌ Editor not ready")
      return
    }

    console.log("\n🧪 QUICK GRAMMAR TEST")
    console.log("=====================")
    
    const allShapes = editorInstance.getCurrentPageShapes()
    console.log(`📊 Testing ${allShapes.length} shapes on canvas...`)
    
    if (allShapes.length === 0) {
      console.log("⚠️  No shapes to test! Draw some shapes first.")
      return
    }

    // First, let's see what TLDraw actually gives us
    console.log("\n🔍 RAW TLDRAW SHAPE DATA:")
    allShapes.forEach((shape: any, i: number) => {
      console.log(`\nShape ${i}:`)
      console.log(`  type: "${shape.type}"`)
      console.log(`  props.geo: "${shape.props?.geo}"`)
      console.log(`  Full props:`, shape.props)
      console.log(`  Available properties:`, Object.keys(shape.props || {}))
    })

    // Test grammar recognition
    try {
      const { recognizePhysicsGrammar } = require('../utils/physics/grammarRecognition')
      const results = recognizePhysicsGrammar(allShapes)
      
      console.log(`\n✅ Found ${results.length} physics elements:`)
      results.forEach((elem: any, i: number) => {
        console.log(`${i + 1}. ${elem.type} (${elem.confidence}% confidence)`)
        console.log(`   → ${elem.description}`)
      })
      
      if (results.length === 0) {
        console.log("❌ No physics patterns detected. Try drawing triangles, circles, rectangles, or lines.")
      }
    } catch (error) {
      console.error("❌ Grammar test failed:", error)
    }
  }, [editorInstance])



  /**
   * Handle re-animate button click - generates physics with exact dimensions and enhanced AI
   */
  const handleReAnimateClick = useCallback(async () => {
    if (!editorInstance) {
      alert("Editor not ready. Please wait a moment and try again.")
      return
    }

    if (!hasApiKey) {
      alert("Please configure your API key first using the API button in the navbar.")
      return
    }

    // Check if agent system is initialized
    const systemStatus = getCurrentSystemInfo()
    if (!systemStatus.status.initialized) {
      console.log("[RE-ANIMATE] Agent system not initialized, initializing now...")
      const savedApiKey = localStorage.getItem("ai-api-key")
      const savedProvider = localStorage.getItem("ai-provider") || "openai"
      
      if (savedApiKey) {
        const progressCallback = (phase: "detection" | "generation" | "complete" | "error", message?: string, confidence?: number) => {
          switch (phase) {
            case "detection":
              agentProgress.startDetection(message)
              break
            case "generation":
              agentProgress.startGeneration(message)
              break
            case "complete":
              agentProgress.complete(confidence)
              break
            case "error":
              agentProgress.error(message)
              break
          }
        }
        
        setApiConfiguration(savedApiKey, savedProvider, progressCallback)
        console.log("[RE-ANIMATE] Agent system re-initialized")
      } else {
        alert("API key not found. Please configure your API key first.")
        return
      }
    }

    const selectedIds = editorInstance.getSelectedShapeIds()
    if (selectedIds.length === 0) {
      alert("Please draw and select shapes on the canvas first.")
      return
    }

    console.log("[RE-ANIMATE] Starting enhanced re-animation with exact dimensions...")
    console.log("[RE-ANIMATE] Selected shapes:", selectedIds.length)

    // Log exact shape dimensions
    selectedIds.forEach((id: string, index: number) => {
      const shape = editorInstance.getShape(id)
      console.log(`[RE-ANIMATE] Shape ${index}:`, {
        id: shape?.id,
        type: shape?.type,
        dimensions: { w: shape?.props?.w, h: shape?.props?.h },
        position: { x: shape?.x, y: shape?.y },
        color: shape?.props?.color,
      })
    })

    setIsGenerating(true)
    setHasCanvasChanges(false)
    agentProgress.reset()

    try {
      const result = await makeRealAnimation(editorInstance, selectedIds, projectData, null, generatedAnimation)
      console.log("[RE-ANIMATE] Enhanced re-animation generated successfully with exact dimensions!")

      // Create new iteration
      const newIteration: DesignIteration = {
        id: `design-${Date.now()}`,
        name: `Design #${designIterations.length + 1}`,
        result: result,
        projectData: projectData || undefined,
        createdAt: new Date().toISOString(),
      }

      // Add to iterations and set as active
      setDesignIterations((prev) => [...prev, newIteration])
      setActiveIterationId(newIteration.id)
      setGeneratedAnimation(result)

      console.log("[RE-ANIMATE] New iteration created:", newIteration.name)

      // Reset progress to idle after a brief delay
      setTimeout(() => {
        agentProgress.reset()
      }, 2000)

    } catch (error) {
      console.error("[RE-ANIMATE] Re-animation failed:", error)
      agentProgress.error("Generation failed")
      alert(`Re-animation failed: ${String(error)}`)
      
      // Reset progress after error display
      setTimeout(() => {
        agentProgress.reset()
      }, 3000)
    } finally {
      setIsGenerating(false)
    }
  }, [projectData, designIterations.length, generatedAnimation, editorInstance, hasApiKey, agentProgress])

  /**
   * Handle animation updates from editing
   */
  const handleAnimationUpdated = useCallback(
    (result: MakeRealResult) => {
      console.log("[UPDATE] Animation updated")

      if (activeIterationId) {
        setDesignIterations((prev) =>
          prev.map((iteration) => (iteration.id === activeIterationId ? { ...iteration, result } : iteration)),
        )
      }

      setGeneratedAnimation(result)
    },
    [activeIterationId],
  )

  /**
   * Clear canvas only - preserve training data and project settings
   */
  const handleClearCanvas = useCallback(() => {
    console.log("[CLEAR] Clearing canvas only...")

    // Clear generated content and iterations
    setGeneratedAnimation(null)
    setDesignIterations([])
    setActiveIterationId(null)
    setHasCanvasChanges(false)

    // Clear canvas shapes only
    if (editorInstance) {
      editorInstance.selectAll()
      editorInstance.deleteShapes(editorInstance.getSelectedShapeIds())
      editorInstance.setSelectedShapes([])
      console.log("[CLEAR] Canvas cleared - ready for new design")
    }

    // Note: Training data and project settings are preserved
    console.log("[CLEAR] Canvas cleared - training data and project settings preserved")
  }, [editorInstance])

  /**
   * Get the currently active iteration result for display
   */
  const getActiveResult = useCallback((): DesignIteration | null => {
    if (activeIterationId) {
      const activeIteration = designIterations.find((iter) => iter.id === activeIterationId)
      return activeIteration || null
    }
    if (generatedAnimation) {
      return {
        id: "initial-temp",
        name: "Initial Design",
        result: generatedAnimation,
        createdAt: new Date().toISOString(),
      }
    }
    return null
  }, [activeIterationId, designIterations, generatedAnimation])

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Application Header */}
      <header className="border-b border-border px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold text-foreground">SketchPlore</h1>
            {projectData && <div className="text-sm text-muted-foreground">Project: {projectData.projectName}</div>}
          </div>

          <div className="flex items-center gap-3">
            {/* API Key Configuration */}
            <ApiKeyInput onApiKeyChange={handleApiKeyChange} />

            {/* Agent Progress Indicator */}
            {hasApiKey && (
              <AgentProgressIndicator progress={agentProgress.progress} />
            )}

            {/* Project settings button */}
            <Button onClick={() => setShowInitialForm(true)} variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Project Settings
            </Button>

            {/* Clear Canvas button - only clears canvas, preserves training data */}
            <Button onClick={handleClearCanvas} variant="outline" size="sm">
              <RotateCcw className="w-4 h-4 mr-2" />
              Clear Canvas
            </Button>

            {/* Quick Grammar Test button */}
            <Button onClick={quickGrammarTest} variant="outline" size="sm" className="text-blue-600">
              🧪 Test Grammar
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Area with Resizable Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Panel: Drawing Canvas */}
        <div
          className="flex flex-col border-r border-border transition-all duration-300"
          style={{
            width: codePanelCollapsed ? "100%" : `${100 - codePanelWidth}%`,
          }}
        >
          <div className="px-4 py-3 border-b border-border bg-muted/50 flex-shrink-0 flex items-center justify-between">
            <div>
              <h2 className="font-medium text-foreground">Draw Your Design</h2>
              <p className="text-sm text-muted-foreground">
                Create shapes with any dimensions - AI will generate unlimited canvas physics with exact shape sizes and
                centered preview
              </p>
            </div>

            {/* Re-Animate Button - generates exact shape physics with enhanced AI */}
            <Button
              onClick={handleReAnimateClick}
              disabled={!hasSelection || isGenerating || !hasApiKey}
              className={`${
                hasSelection && hasApiKey ? "bg-purple-600 hover:bg-purple-700" : "bg-gray-400 cursor-not-allowed"
              } text-white shadow-lg px-6 py-2`}
            >
              <Wand2 className="w-4 h-4 mr-2" />
              {isGenerating ? "Generating..." : "Animate"}
            </Button>
          </div>

          <div className="flex-1 overflow-hidden">
            <MakeRealCanvas onEditorReady={handleEditorReady} />
          </div>

          {/* Status indicator */}
          {isGenerating && (
            <div className="absolute bottom-4 right-4 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg shadow-lg z-20">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <div>
                  {/* <div className="font-medium">AI is analyzing and generating unlimited canvas physics...</div>
                  <div className="text-xs">Using exact shape dimensions with centered preview</div>
                  <div className="text-xs">No size limitations - optimal canvas size calculated</div> */}
                  {projectData && <div className="text-xs">Using {projectData.projectName} context</div>}
                </div>
              </div>
            </div>
          )}

          {/* API Key Warning */}
          {!hasApiKey && (
            <div className="absolute bottom-4 left-4 bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg shadow-lg z-20">
              <div className="flex items-center gap-2">
                <div className="font-medium">⚠️ API Key Required</div>
                <div className="text-xs">Configure your API key in the navbar to generate physics simulations</div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Enhanced Resizable Code Preview */}
        <ResizableCodePanel
          activeIteration={getActiveResult()}
          onCodeUpdate={handleAnimationUpdated}
          isCollapsed={codePanelCollapsed}
          onToggleCollapse={() => setCodePanelCollapsed(!codePanelCollapsed)}
          width={codePanelWidth}
          onWidthChange={setCodePanelWidth}
          designIterations={designIterations}
          activeIterationId={activeIterationId}
          onIterationChange={setActiveIterationId}
          isGenerating={isGenerating}
        />
      </div>

      {/* Initial Project Form Modal */}
      <InitialProjectForm
        isOpen={showInitialForm}
        onClose={handleInitialFormClose}
        onSubmit={handleInitialFormSubmit}
        existingData={projectData}
      />
    </div>
  )
}