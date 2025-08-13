

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Eye, Download, Edit3, Code } from "lucide-react" 
import type { MakeRealResult } from "@/utils/ai/makeReal"
import { deployHtmlToHosting } from "@/lib/deploy"

interface CodePreviewPanelProps {
  result: MakeRealResult | null
  onCodeUpdate?: (updatedResult: MakeRealResult) => void
}

/**
 * Code preview and editing panel
 * Displays generated animations and provides export functionality
 */
export function CodePreviewPanel({ result, onCodeUpdate }: CodePreviewPanelProps) {
  const [activeTab, setActiveTab] = useState("preview")
  const [isEditing, setIsEditing] = useState(false)

  if (!result) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <Eye className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
          <p className="text-lg font-medium">No animation generated yet</p>
          <p className="text-sm mt-1">Draw shapes, select them, and click "Animate Now"</p>
        </div>
      </div>
    )
  }

  /**
   * Download generated code as file
   */
  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  /**
   * Deploy animation to hosting platform
   */
  const handleDeploy = async () => {
    try {
      const deploymentUrl = await deployHtmlToHosting(result.html)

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
  }

  /**
   * Format code for better readability
   */
  const formatCode = (code: string, type: "css" | "js" | "html"): string => {
    return code
      .split(type === "css" || type === "js" ? ";" : ">")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line + (type === "css" || type === "js" ? ";" : ">"))
      .join("\n")
  }

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated Animation</title>
  <style>
    ${formatCode(result?.css || "", "css")}
  </style>
</head>
<body>
  ${formatCode(result?.html || "", "html")}
  <script>
    ${formatCode(result?.javascript || "", "js")}
  </script>
</body>
</html>`

  return (
    <div className="h-full flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="preview">
              <Eye className="w-4 h-4 mr-2" />
              Live Preview
            </TabsTrigger>
            <TabsTrigger value="html">
              <Code className="w-4 h-4 mr-2" /> {/* Changed from Download to Code */}
              HTML Code
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <Button onClick={() => setIsEditing(!isEditing)} size="sm" variant={isEditing ? "default" : "outline"}>
              <Edit3 className="w-4 h-4 mr-2" />
              {isEditing ? "View Mode" : "Edit Mode"}
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          {/* Live Preview Tab */}
          <TabsContent value="preview" className="h-full m-0">
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Live Animation Preview</h3>
                  <p className="text-sm text-muted-foreground">Real-time preview of your generated animation</p>
                </div>
                <Button
                  onClick={() => downloadFile(fullHtml, "animation.html", "text/html")}
                  size="sm"
                  variant="outline"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download HTML
                </Button>
              </div>
              <div className="flex-1 p-4 overflow-auto flex justify-center">
                <iframe
                  srcDoc={fullHtml}
                  className="w-full h-full border border-border rounded-lg bg-background"
                  title="Animation Preview"
                />
              </div>
            </div>
          </TabsContent>

          {/* HTML Source Tab */}
          <TabsContent value="html" className="h-full m-0">
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div>
                  <h3 className="font-medium">HTML Source Code</h3>
                  <p className="text-sm text-muted-foreground">Complete HTML file with embedded CSS and JavaScript</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => downloadFile(fullHtml, "animation.html", "text/html")}
                    size="sm"
                    variant="outline"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button onClick={handleDeploy} size="sm" variant="default">
                    🚀 Deploy
                  </Button>
                </div>
              </div>
              <div className="flex-1 p-4 overflow-auto">
                {isEditing ? (
                  <textarea
                    value={fullHtml}
                    onChange={(e) => {
                      // Handle code updates if needed
                      console.log("Code updated:", e.target.value)
                    }}
                    className="w-full h-full font-mono text-sm border border-border rounded-lg p-4 resize-none bg-background"
                    placeholder="HTML code..."
                  />
                ) : (
                  <pre className="h-full bg-muted text-foreground p-4 rounded-lg overflow-auto text-sm">
                    <code style={{ whiteSpace: "pre", wordBreak: "break-all" }}>
                      {fullHtml.split("\n").map((line, idx) => (
                        <span key={idx}>
                          {line}
                          {"\n"}
                        </span>
                      ))}
                    </code>
                  </pre>
                )}
              </div>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}