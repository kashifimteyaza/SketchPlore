"use client"

import { useRef } from "react"
import { Tldraw, type TLComponents } from "tldraw" // Removed useEditor from here
import "tldraw/tldraw.css"

interface MakeRealCanvasProps {
  // Removed onAnimationGenerated, onAnimateTriggered, isGenerating, setIsGenerating, projectData
  // These are now handled by the parent component (app/page.tsx) directly
  onEditorReady: (editor: any) => void // New: Callback to pass the editor instance to the parent
}

/**
 * Custom UI components for the Tldraw drawing canvas.
 * We are no longer injecting the AnimateButton here.
 */
const components: TLComponents = {
  InFrontOfTheCanvas: ({ children }) => <>{children}</>, // Allows rendering children in front of the canvas
}

/**
 * Main drawing canvas component integrated with Tldraw.
 * Its primary role is now to render Tldraw and expose its editor instance.
 */
export function MakeRealCanvas({ onEditorReady }: MakeRealCanvasProps) {
  const editorRef = useRef<any>(null) // Ref to store the Tldraw editor instance

  return (
    <div className="h-full w-full relative">
      <Tldraw
        onMount={(editor) => {
          console.log("🎯 Drawing canvas mounted")
          editorRef.current = editor // Store the editor instance when Tldraw mounts
          onEditorReady(editor) // Pass the editor instance to the parent
        }}
        components={{
          ...components, // Spread existing custom components (no AnimateButton here anymore)
        }}
        autoFocus={true} // Automatically focus the canvas on mount
      />
      {/* The status indicator for AI generation is now also handled in app/page.tsx */}
    </div>
  )
}
