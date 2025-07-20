"use client"

import { useState, useCallback, useEffect } from "react"
import { MakeRealCanvas } from "@/components/canvas/MakeRealCanvas"
import { ResizableCodePanel } from "@/components/panels/ResizableCodePanel"
import { InitialProjectForm } from "@/components/forms/InitialProjectForm"
import { FollowUpModal } from "@/components/modals/FollowUpModal"
import { Button } from "@/components/ui/button"
import { RotateCcw, Settings, Sparkles, Wand2 } from "lucide-react" // Added Wand2 for the Animate button
import { makeRealAnimation, type MakeRealResult } from "@/utils/ai/makeReal"
import type { ProjectFormData, DesignIteration, UserFeedback } from "@/types/project"

/**
 * Main application page - Enhanced Sketch to Animation Platform
 * Features: Resizable panels, project forms, iteration management
 */
export default function SketchToAnimationPlatform() {
  // Core animation state
  const [generatedAnimation, setGeneratedAnimation] = useState<MakeRealResult | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  // New enhancement states
  const [showInitialForm, setShowInitialForm] = useState(false)
  const [showFollowUpModal, setShowFollowUpModal] = useState(false)
  const [projectData, setProjectData] = useState<ProjectFormData | null>(null)
  const [designIterations, setDesignIterations] = useState<DesignIteration[]>([])
  const [activeIterationId, setActiveIterationId] = useState<string | null>(null)
  const [codePanelCollapsed, setCodePanelCollapsed] = useState(false)
  const [codePanelWidth, setCodePanelWidth] = useState(50) // Percentage

  // State for the "Improve Design" button visibility
  const [showImproveButton, setShowImproveButton] = useState(false)

  // Tldraw editor and selection state
  const [editorInstance, setEditorInstance] = useState<any>(null)
  const [hasSelection, setHasSelection] = useState(false)

  /**
   * Check if this is the first visit and show initial form
   * Uses localStorage to track if user has completed initial setup
   */
  useEffect(() => {
    const hasCompletedSetup = localStorage.getItem("sketch-platform-setup-completed")
    if (!hasCompletedSetup) {
      setShowInitialForm(true)
    } else {
      // Load existing project data if available
      const savedProjectData = localStorage.getItem("sketch-platform-project-data")
      if (savedProjectData) {
        try {
          setProjectData(JSON.parse(savedProjectData))
        } catch (error) {
          console.warn("Failed to load saved project data:", error)
        }
      }
    }
  }, [])

  /**
   * Effect to subscribe to Tldraw editor updates for selection changes.
   */
  useEffect(() => {
    if (editorInstance) {
      const handleUpdate = () => {
        setHasSelection(editorInstance.getSelectedShapeIds().length > 0)
      }
      editorInstance.on("update", handleUpdate)
      // Initial check
      setHasSelection(editorInstance.getSelectedShapeIds().length > 0)

      return () => {
        editorInstance.off("update", handleUpdate)
      }
    }
  }, [editorInstance])

  /**
   * Handle initial project form submission
   * Saves data to localStorage and closes form
   */
  const handleInitialFormSubmit = useCallback((formData: ProjectFormData) => {
    console.log("📝 Initial project data saved:", formData)
    setProjectData(formData)
    setShowInitialForm(false)

    // Save to localStorage for persistence
    localStorage.setItem("sketch-platform-setup-completed", "true")
    localStorage.setItem("sketch-platform-project-data", JSON.stringify(formData))
  }, [])

  /**
   * Centralized function to trigger AI design generation.
   * Handles both initial and follow-up requests.
   */
  const processDesignRequest = useCallback(
    async (feedback?: UserFeedback | null) => {
      if (!editorInstance || editorInstance.getSelectedShapeIds().length === 0) {
        alert("Please draw and select shapes on the canvas first.")
        return
      }

      setIsGenerating(true)
      setShowFollowUpModal(false) // Close modal immediately when generation starts

      try {
        const prevResult = generatedAnimation // The previous AI result for context
        const result = await makeRealAnimation(
          editorInstance,
          editorInstance.getSelectedShapeIds(), // Get current selected shapes
          projectData,
          feedback,
          prevResult,
        )

        console.log("🎉 Design generated successfully!")

        // Create new iteration
        const newIteration: DesignIteration = {
          id: `design-${Date.now()}`,
          name: `Design #${designIterations.length + 1}`,
          result: result,
          feedback: feedback || undefined,
          projectData: projectData || undefined,
          createdAt: new Date().toISOString(),
        }

        // Add to iterations and set as active
        setDesignIterations((prev) => [...prev, newIteration])
        setActiveIterationId(newIteration.id) // Make the new tab active
        setGeneratedAnimation(result) // Update the latest generated animation
        setShowImproveButton(true) // Ensure the improve button is visible
        setShowFollowUpModal(true) // Show follow-up modal after initial generation

        console.log("✅ New iteration created:", newIteration.name)
      } catch (error) {
        console.error("❌ Design generation failed:", error)
        alert(`Design generation failed: ${String(error)}`)
      } finally {
        setIsGenerating(false)
      }
    },
    [projectData, designIterations.length, generatedAnimation, editorInstance],
  )

  /**
   * Handle animation updates from editing
   * Updates the active iteration if one exists
   */
  const handleAnimationUpdated = useCallback(
    (result: MakeRealResult) => {
      console.log("✏️ Animation updated")

      if (activeIterationId) {
        // Update the active iteration
        setDesignIterations((prev) =>
          prev.map((iteration) => (iteration.id === activeIterationId ? { ...iteration, result } : iteration)),
        )
      }

      setGeneratedAnimation(result)
    },
    [activeIterationId],
  )

  /**
   * Clear all generated content and reset state
   * Preserves project data but clears iterations
   */
  const handleClear = useCallback(() => {
    console.log("🗑️ Clearing all iterations")
    setGeneratedAnimation(null)
    setDesignIterations([])
    setActiveIterationId(null)
    setShowFollowUpModal(false)
    setShowImproveButton(false) // Hide the improve button when clearing all
    setEditorInstance(null) // Clear editor instance
    setHasSelection(false) // Reset selection state
  }, [])

  /**
   * Get the currently active iteration result for display
   */
  const getActiveResult = useCallback((): DesignIteration | null => {
    if (activeIterationId) {
      const activeIteration = designIterations.find((iter) => iter.id === activeIterationId)
      return activeIteration || null
    }
    // If no active iteration, but there's a generatedAnimation, create a temporary iteration for display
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
            <h1 className="text-xl font-semibold text-foreground">StudioPlore</h1>
            {projectData && <div className="text-sm text-muted-foreground">Project Name: {projectData.projectName}</div>}
          </div>

          <div className="flex items-center gap-3">
            {/* Project settings button */}
            <Button onClick={() => setShowInitialForm(true)} variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Project Settings
            </Button>

            {/* Clear button */}
            <Button onClick={handleClear} variant="outline" size="sm" disabled={designIterations.length === 0}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Clear All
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
                Create your sketch, select elements, and click "Animate" to generate designs
              </p>
            </div>
            {/* Animate Button - now in the left panel's header */}
            <Button
              onClick={() => processDesignRequest()}
              disabled={!hasSelection || isGenerating || !editorInstance}
              className={`${hasSelection ? "bg-purple-600 hover:bg-purple-700" : "bg-gray-400 cursor-not-allowed"} text-white shadow-lg px-6 py-2`}
            >
              <Wand2 className="w-4 h-4 mr-2" />
              {isGenerating ? "Generating..." : "Animate"}
            </Button>
          </div>

          <div className="flex-1 overflow-hidden">
            <MakeRealCanvas onEditorReady={setEditorInstance} />
          </div>

          {/* Status indicator displayed when AI generation is in progress (moved from MakeRealCanvas) */}
          {isGenerating && (
            <div className="absolute bottom-4 right-4 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg shadow-lg z-20">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <div>
                  <div className="font-medium">AI is analyzing your sketch...</div>
                  {projectData && <div className="text-xs">Using {projectData.projectName} context</div>}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Resizable Code Preview */}
        <ResizableCodePanel
          activeIteration={getActiveResult()} // Pass the active iteration object
          onCodeUpdate={handleAnimationUpdated}
          isCollapsed={codePanelCollapsed}
          onToggleCollapse={() => setCodePanelCollapsed(!codePanelCollapsed)}
          width={codePanelWidth}
          onWidthChange={setCodePanelWidth}
          designIterations={designIterations}
          activeIterationId={activeIterationId}
          onIterationChange={setActiveIterationId}
          isGenerating={isGenerating} // Pass isGenerating state
        />

        {/* "Improve Design" Button - appears after first generation */}
        {showImproveButton && (
          <Button
            onClick={() => setShowFollowUpModal(true)}
            className="absolute bottom-4 right-4 z-50 bg-purple-600 hover:bg-purple-700 text-white shadow-lg"
            size="lg" // Make it a bit larger
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Improve Design
          </Button>
        )}
      </div>

      {/* Initial Project Form Modal */}
      <InitialProjectForm
        isOpen={showInitialForm}
        onClose={() => setShowInitialForm(false)}
        onSubmit={handleInitialFormSubmit}
        existingData={projectData}
      />

      {/* Follow-up Feedback Modal */}
      <FollowUpModal
        isOpen={showFollowUpModal}
        onClose={() => setShowFollowUpModal(false)} // Allow closing via X button or overlay click
        onSubmit={processDesignRequest} // Updated to use processDesignRequest
        generatedResult={generatedAnimation} // Pass the latest generated result for quick preview
      />
    </div>
  )
}
