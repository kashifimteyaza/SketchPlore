"use client"

import type React from "react"
import { Code, Sparkles } from "lucide-react" // Import Sparkles here

import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Eye, Download, Edit3, ChevronLeft, ChevronRight, GripVertical, Loader2 } from "lucide-react"
import type { MakeRealResult } from "@/utils/ai/makeReal"
import type { DesignIteration } from "@/types/project"
import { deployHtmlToHosting } from "@/lib/deploy"

interface ResizableCodePanelProps {
  activeIteration: DesignIteration | null // Now receives the active iteration object
  onCodeUpdate?: (updatedResult: MakeRealResult) => void
  isCollapsed: boolean
  onToggleCollapse: () => void
  width: number // Percentage of screen width
  onWidthChange: (width: number) => void
  designIterations: DesignIteration[]
  activeIterationId: string | null
  onIterationChange: (id: string | null) => void
  isGenerating: boolean // New prop to indicate if AI is generating
}

/**
 * Resizable and collapsible code preview panel
 * Features: Drag-to-resize, iteration tabs, live preview, and follow-up status
 */
export function ResizableCodePanel({
  activeIteration, // Use activeIteration directly
  onCodeUpdate,
  isCollapsed,
  onToggleCollapse,
  width,
  onWidthChange,
  designIterations,
  activeIterationId,
  onIterationChange,
  isGenerating, // New prop
}: ResizableCodePanelProps) {
  const [activeTab, setActiveTab] = useState("preview")
  const [isEditing, setIsEditing] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const resizeRef = useRef<HTMLDivElement>(null)
  const startXRef = useRef<number>(0)
  const startWidthRef = useRef<number>(0)

  // Ensure the active tab is "preview" or "code" if a new iteration becomes active
  useEffect(() => {
    if (activeIteration && activeTab === "follow-up" && !isGenerating) {
      setActiveTab("preview") // Switch back to preview if follow-up is done
    } else if (isGenerating && activeTab !== "follow-up") {
      setActiveTab("follow-up") // Automatically switch to follow-up tab when generating
    }
  }, [activeIteration, activeTab, isGenerating])

  /**
   * Handle mouse down on resize handle
   * Initiates the resize operation
   */
  const handleResizeStart = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      setIsResizing(true)
      startXRef.current = e.clientX
      startWidthRef.current = width

      // Add global mouse event listeners
      document.addEventListener("mousemove", handleResizeMove)
      document.addEventListener("mouseup", handleResizeEnd)
      document.body.style.cursor = "col-resize"
      document.body.style.userSelect = "none"
    },
    [width],
  )

  /**
   * Handle mouse move during resize
   * Updates panel width based on mouse position
   */
  const handleResizeMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing) return

      const deltaX = startXRef.current - e.clientX // Inverted because we're resizing from left edge
      const containerWidth = window.innerWidth
      const deltaPercent = (deltaX / containerWidth) * 100
      const newWidth = Math.max(20, Math.min(80, startWidthRef.current + deltaPercent))

      onWidthChange(newWidth)
    },
    [isResizing, onWidthChange],
  )

  /**
   * Handle mouse up to end resize
   * Cleans up event listeners and cursor styles
   */
  const handleResizeEnd = useCallback(() => {
    setIsResizing(false)
    document.removeEventListener("mousemove", handleResizeMove)
    document.removeEventListener("mouseup", handleResizeEnd)
    document.body.style.cursor = ""
    document.body.style.userSelect = ""
  }, [handleResizeMove])

  /**
   * Cleanup event listeners on unmount
   */
  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleResizeMove)
      document.removeEventListener("mouseup", handleResizeEnd)
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
    }
  }, [handleResizeMove, handleResizeEnd])

  /**
   * Download generated code as file
   */
  const downloadFile = useCallback((content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [])

  /**
   * Deploy animation to hosting platform
   */
  const handleDeploy = useCallback(async () => {
    if (!activeIteration?.result) return

    try {
      const fullHtml = createFullHtmlDocument(activeIteration.result)
      const deploymentUrl = await deployHtmlToHosting(fullHtml)

      try {
        await navigator.clipboard.writeText(deploymentUrl)
        alert(`Deployed! URL copied: ${deploymentUrl}`)
      } catch (clipboardError) {
        alert(`Deployed! URL: ${deploymentUrl}`)
      }

      window.open(deploymentUrl, "_blank")
    } catch (error) {
      alert("Deployment failed: " + error)
    }
  }, [activeIteration?.result])

  /**
   * Create complete HTML document from result
   */
  const createFullHtmlDocument = useCallback((result: MakeRealResult): string => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated Design</title>
  <style>
    body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
    ${result.css || ""}
  </style>
</head>
<body>
  ${result.html || ""}
  <script>
    ${result.javascript || ""}
  </script>
</body>
</html>`
  }, [])

  // If collapsed, show only the toggle button
  if (isCollapsed) {
    return (
      <div className="w-12 border-l border-border bg-muted/30 flex flex-col items-center justify-center">
        <Button onClick={onToggleCollapse} variant="ghost" size="sm" className="rotate-180 mb-4">
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <div className="text-xs text-muted-foreground transform -rotate-90 whitespace-nowrap">Code Panel</div>
      </div>
    )
  }

  return (
    <div
      className="flex border-l border-border bg-background transition-all duration-300"
      style={{ width: `${width}%` }}
    >
      {/* Resize Handle */}
      <div
        ref={resizeRef}
        className={`w-1 bg-border hover:bg-primary/50 cursor-col-resize flex-shrink-0 relative group ${
          isResizing ? "bg-primary" : ""
        }`}
        onMouseDown={handleResizeStart}
      >
        <div className="absolute inset-y-0 -left-1 -right-1 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical className="w-3 h-3 text-muted-foreground" />
        </div>
      </div>

      {/* Panel Content */}
      <div className="flex-1 flex flex-col">
        {/* Panel Header */}
        <div className="px-4 py-3 border-b border-border bg-muted/50 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <Button onClick={onToggleCollapse} variant="ghost" size="sm">
              <ChevronRight className="w-4 h-4" />
            </Button>

            <div>
              <h3 className="font-medium text-foreground">Design Preview</h3>
              <p className="text-xs text-muted-foreground">
                {designIterations.length > 0
                  ? `${designIterations.length} iteration${designIterations.length !== 1 ? "s" : ""} created`
                  : "No designs generated yet"}
              </p>
            </div>
          </div>

          {activeIteration?.result && (
            <div className="flex items-center gap-2">
              <Button onClick={() => setIsEditing(!isEditing)} size="sm" variant={isEditing ? "default" : "outline"}>
                <Edit3 className="w-4 h-4 mr-2" />
                {isEditing ? "View" : "Edit"}
              </Button>
            </div>
          )}
        </div>

        {/* Iteration Tabs */}
        {designIterations.length > 0 && (
          <div className="px-4 py-2 border-b border-border bg-muted/30 flex-shrink-0">
            <div className="flex items-center gap-2 overflow-x-auto">
              <span className="text-xs text-muted-foreground whitespace-nowrap">Iterations:</span>
              {designIterations.map((iteration) => (
                <Badge
                  key={iteration.id}
                  variant={activeIterationId === iteration.id ? "default" : "outline"}
                  className="cursor-pointer whitespace-nowrap"
                  onClick={() => onIterationChange(iteration.id)}
                >
                  {iteration.name}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {!activeIteration?.result && !isGenerating ? (
            // Empty State
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Eye className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-lg font-medium">No design generated yet</p>
                <p className="text-sm mt-1">Draw something and click "Animate" to get started</p>
              </div>
            </div>
          ) : (
            // Tabs with Content
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
              <div className="px-4 py-2 border-b border-border flex items-center justify-between flex-shrink-0">
                <TabsList className="grid grid-cols-2">
                  <TabsTrigger value="preview">
                    <Eye className="w-4 h-4 mr-2" />
                    Preview
                  </TabsTrigger>
                  <TabsTrigger value="code">
                    <Code className="w-4 h-4 mr-2" />
                    Code
                  </TabsTrigger>
                  {/* <TabsTrigger value="follow-up" disabled={!isGenerating && !activeIteration?.feedback}>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Follow Up
                  </TabsTrigger> */}
                </TabsList>

                <div className="flex items-center gap-2">
                  <Button
                    onClick={() =>
                      downloadFile(createFullHtmlDocument(activeIteration?.result!), "design.html", "text/html")
                    }
                    size="sm"
                    variant="outline"
                    disabled={!activeIteration?.result}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button onClick={handleDeploy} size="sm" variant="default" disabled={!activeIteration?.result}>
                    🚀 Deploy
                  </Button>
                </div>
              </div>

              <div className="flex-1 overflow-hidden">
                {/* Live Preview Tab */}
                <TabsContent value="preview" className="h-full m-0">
                  <div className="h-full p-4 overflow-auto">
                    <div className="w-full h-full bg-white rounded-lg border border-border shadow-sm overflow-hidden">
                      <iframe
                        srcDoc={activeIteration ? createFullHtmlDocument(activeIteration.result) : ""}
                        className="w-full h-full border-0"
                        title="Design Preview"
                        sandbox="allow-scripts"
                      />
                    </div>
                  </div>
                </TabsContent>

                {/* Code Tab */}
                <TabsContent value="code" className="h-full m-0">
                  <div className="h-full p-4 overflow-auto">
                    {isEditing ? (
                      <textarea
                        value={activeIteration ? createFullHtmlDocument(activeIteration.result) : ""}
                        onChange={(e) => {
                          // Handle code updates if needed
                          console.log("Code updated:", e.target.value.length, "characters")
                        }}
                        className="w-full h-full font-mono text-sm border border-border rounded-lg p-4 resize-none bg-background"
                        placeholder="HTML code..."
                      />
                    ) : (
                      <pre className="h-full bg-muted text-foreground p-4 rounded-lg overflow-auto text-sm">
                        <code className="whitespace-pre-wrap break-all">
                          {activeIteration ? createFullHtmlDocument(activeIteration.result) : ""}
                        </code>
                      </pre>
                    )}
                  </div>
                </TabsContent>

                {/* Follow Up Tab */}
                <TabsContent value="follow-up" className="h-full m-0">
                  <div className="h-full p-4 overflow-auto flex flex-col items-center justify-center text-center">
                    {isGenerating ? (
                      <div className="flex flex-col items-center gap-4">
                        <Loader2 className="w-16 h-16 animate-spin text-primary" />
                        <h3 className="text-xl font-medium">AI is generating improvements...</h3>
                        <p className="text-muted-foreground">This might take a moment. Please wait.</p>
                      </div>
                    ) : activeIteration?.feedback ? (
                      <div className="w-full max-w-md space-y-4 text-left">
                        <h3 className="text-xl font-medium text-foreground">Feedback for this Iteration:</h3>
                        <div className="bg-muted p-4 rounded-lg">
                          <p className="text-sm font-medium text-muted-foreground mb-2">Improvements Requested:</p>
                          <p className="text-foreground">
                            {activeIteration.feedback.improvements || "No specific improvements requested."}
                          </p>
                        </div>
                        <div className="bg-muted p-4 rounded-lg">
                          <p className="text-sm font-medium text-muted-foreground mb-2">Animations Status:</p>
                          <p className="text-foreground">
                            {activeIteration.feedback.animationsOk
                              ? "Animations were working well."
                              : "Animations needed attention."}
                          </p>
                        </div>
                        {activeIteration.feedback.additionalNotes && (
                          <div className="bg-muted p-4 rounded-lg">
                            <p className="text-sm font-medium text-muted-foreground mb-2">Additional Notes:</p>
                            <p className="text-foreground">{activeIteration.feedback.additionalNotes}</p>
                          </div>
                        )}
                        <p className="text-sm text-muted-foreground mt-4">
                          This iteration was generated based on the feedback above.
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <Sparkles className="w-16 h-16 text-muted-foreground/50" />
                        <h3 className="text-xl font-medium">No follow-up feedback for this design.</h3>
                        <p className="text-muted-foreground">
                          Click "Improve Design" on the canvas to provide feedback and generate a new iteration.
                        </p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  )
}
