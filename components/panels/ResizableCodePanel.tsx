

"use client"

import type React from "react"
import { Code, Copy, Check } from "lucide-react"

import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Eye, Download, Edit3, ChevronLeft, ChevronRight, GripVertical, Loader2 } from "lucide-react"
import type { MakeRealResult } from "@/utils/ai/makeReal"
import type { DesignIteration } from "@/types/project"
import { deployHtmlToHosting } from "@/lib/deploy"

interface ResizableCodePanelProps {
  activeIteration: DesignIteration | null
  onCodeUpdate?: (updatedResult: MakeRealResult) => void
  isCollapsed: boolean
  onToggleCollapse: () => void
  width: number
  onWidthChange: (width: number) => void
  designIterations: DesignIteration[]
  activeIterationId: string | null
  onIterationChange: (id: string | null) => void
  isGenerating: boolean
}

/**
 * Resizable and collapsible code preview panel
 * Enhanced with copy functionality and better edit support
 */
export function ResizableCodePanel({
  activeIteration,
  onCodeUpdate,
  isCollapsed,
  onToggleCollapse,
  width,
  onWidthChange,
  designIterations,
  activeIterationId,
  onIterationChange,
  isGenerating,
}: ResizableCodePanelProps) {
  const [activeTab, setActiveTab] = useState("preview")
  const [isEditing, setIsEditing] = useState(false)
  const [editedCode, setEditedCode] = useState("")
  const [isResizing, setIsResizing] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)
  const [htmlCopySuccess, setHtmlCopySuccess] = useState(false)
  const resizeRef = useRef<HTMLDivElement>(null)
  const startXRef = useRef<number>(0)
  const startWidthRef = useRef<number>(0)

  // Update edited code when active iteration changes
  useEffect(() => {
    if (activeIteration?.result) {
      setEditedCode(createFullHtmlDocument(activeIteration.result))
    }
  }, [activeIteration])

  // Ensure the active tab is "preview" or "code" if a new iteration becomes active
  useEffect(() => {
    if (activeIteration && activeTab === "follow-up" && !isGenerating) {
      setActiveTab("preview")
    } else if (isGenerating && activeTab !== "follow-up") {
      setActiveTab("follow-up")
    }
  }, [activeIteration, activeTab, isGenerating])

  /**
   * Handle mouse down on resize handle
   */
  const handleResizeStart = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      setIsResizing(true)
      startXRef.current = e.clientX
      startWidthRef.current = width

      document.addEventListener("mousemove", handleResizeMove)
      document.addEventListener("mouseup", handleResizeEnd)
      document.body.style.cursor = "col-resize"
      document.body.style.userSelect = "none"
    },
    [width],
  )

  /**
   * Handle mouse move during resize
   */
  const handleResizeMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing) return

      const deltaX = startXRef.current - e.clientX
      const containerWidth = window.innerWidth
      const deltaPercent = (deltaX / containerWidth) * 100
      const newWidth = Math.max(20, Math.min(80, startWidthRef.current + deltaPercent))

      onWidthChange(newWidth)
    },
    [isResizing, onWidthChange],
  )

  /**
   * Handle mouse up to end resize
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
   * Copy HTML code to clipboard
   */
  const copyToClipboard = useCallback(async () => {
    if (!activeIteration?.result) return

    try {
      const htmlContent = createFullHtmlDocument(activeIteration.result)
      await navigator.clipboard.writeText(htmlContent)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
      console.log("HTML code copied to clipboard")
    } catch (error) {
      console.error("Failed to copy to clipboard:", error)
      // Fallback: create a temporary textarea
      const textarea = document.createElement("textarea")
      textarea.value = createFullHtmlDocument(activeIteration.result)
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand("copy")
      document.body.removeChild(textarea)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    }
  }, [activeIteration?.result])

  /**
   * Copy only HTML content to clipboard
   */
  const copyHtmlToClipboard = useCallback(async () => {
    if (!activeIteration?.result?.html) return

    try {
      await navigator.clipboard.writeText(activeIteration.result.html)
      setHtmlCopySuccess(true)
      setTimeout(() => setHtmlCopySuccess(false), 2000)
      console.log("HTML content copied to clipboard")
    } catch (error) {
      console.error("Failed to copy HTML to clipboard:", error)
      // Fallback: create a temporary textarea
      const textarea = document.createElement("textarea")
      textarea.value = activeIteration.result.html
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand("copy")
      document.body.removeChild(textarea)
      setHtmlCopySuccess(true)
      setTimeout(() => setHtmlCopySuccess(false), 2000)
    }
  }, [activeIteration?.result?.html])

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
   * Handle code editing save
   */
  const handleSaveEdit = useCallback(() => {
    if (!activeIteration?.result || !onCodeUpdate) return

    try {
      // For now, we'll just update the HTML part
      // In a more sophisticated implementation, you might parse the HTML to extract CSS and JS
      const updatedResult: MakeRealResult = {
        ...activeIteration.result,
        html: editedCode,
      }

      onCodeUpdate(updatedResult)
      setIsEditing(false)
      console.log("Code updated successfully")
    } catch (error) {
      console.error("Failed to update code:", error)
      alert("Failed to update code. Please check your HTML syntax.")
    }
  }, [activeIteration?.result, editedCode, onCodeUpdate])

  /**
   * Create complete HTML document from result
   */
  const createFullHtmlDocument = useCallback((result: MakeRealResult): string => {
    // If the HTML already contains DOCTYPE, return as is
    if (result.html.includes("<!DOCTYPE html>")) {
      return result.html
    }

    // Otherwise, wrap it in a complete document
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

        

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {!activeIteration?.result && !isGenerating ? (
            // Empty State
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Eye className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-lg font-medium">No design generated yet</p>
                <p className="text-sm mt-1">Draw something and click "Re-Animate" to get started</p>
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
                </TabsList>

                <div className="flex items-center gap-2">
                  {/* Copy Full Document Button */}
                  {/* <Button onClick={copyToClipboard} size="sm" variant="outline" disabled={!activeIteration?.result}>
                    {copySuccess ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                    {copySuccess ? "Copied!" : "Copy Full"}
                  </Button> */}

                  {/* Copy HTML Only Button */}
                  <Button
                    onClick={copyHtmlToClipboard}
                    size="sm"
                    variant="outline"
                    disabled={!activeIteration?.result?.html}
                  >
                    {htmlCopySuccess ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                    {htmlCopySuccess ? "HTML Copied!" : "Copy HTML"}
                  </Button>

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
                      <div className="h-full flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-sm font-medium">Edit HTML Code</h4>
                          <div className="flex gap-2">
                            <Button onClick={() => setIsEditing(false)} size="sm" variant="outline">
                              Cancel
                            </Button>
                            <Button onClick={handleSaveEdit} size="sm" variant="default">
                              Save Changes
                            </Button>
                          </div>
                        </div>
                        <textarea
                          value={editedCode}
                          onChange={(e) => setEditedCode(e.target.value)}
                          className="flex-1 w-full font-mono text-sm border border-border rounded-lg p-4 resize-none bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="HTML code..."
                        />
                      </div>
                    ) : (
                      <pre className="h-full bg-muted text-foreground p-4 rounded-lg overflow-auto text-sm">
                        <code className="whitespace-pre-wrap break-all">
                          {activeIteration ? createFullHtmlDocument(activeIteration.result) : ""}
                        </code>
                      </pre>
                    )}
                  </div>
                </TabsContent>

                {/* Follow Up Tab - only shown during generation */}
                <TabsContent value="follow-up" className="h-full m-0">
                  <div className="h-full p-4 overflow-auto flex flex-col items-center justify-center text-center">
                    {isGenerating ? (
                      <div className="flex flex-col items-center gap-4">
                        <Loader2 className="w-16 h-16 animate-spin text-primary" />
                        <h3 className="text-xl font-medium">Building physics simulation from your sketch...</h3>
                        <p className="text-muted-foreground">Converting shapes to interactive physics objects.</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <Eye className="w-16 h-16 text-muted-foreground/50" />
                        <h3 className="text-xl font-medium">Generation complete!</h3>
                        <p className="text-muted-foreground">Check the Preview tab to see your physics simulation.</p>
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