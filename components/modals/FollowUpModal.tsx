"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Sparkles, Eye } from "lucide-react"
import type { MakeRealResult } from "@/utils/ai/makeReal"

interface FollowUpModalProps {
  isOpen: boolean // Controls the visibility of the dialog
  onClose: () => void // Callback function to close the dialog
  onSubmit: (feedback: {
    improvements: string
    animationsOk: boolean
    additionalNotes?: string
  }) => void // Callback for feedback submission
  generatedResult: MakeRealResult | null // The AI-generated result to display for quick preview
}

/**
 * Follow-up feedback modal.
 * Appears after AI generation to collect user feedback for iterative improvements.
 * Allows users to suggest changes and confirm animation status.
 */
export function FollowUpModal({ isOpen, onClose, onSubmit, generatedResult }: FollowUpModalProps) {
  // State variables for feedback fields
  const [improvements, setImprovements] = useState("")
  const [animationsOk, setAnimationsOk] = useState(true) // Default to true, assuming animations are generally okay
  const [additionalNotes, setAdditionalNotes] = useState("")

  /**
   * Handles the form submission.
   * Constructs the feedback object and calls the `onSubmit` callback, then resets form.
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault() // Prevent default form submission behavior

    // Construct the feedback object
    const feedback = {
      improvements: improvements.trim(),
      animationsOk,
      additionalNotes: additionalNotes.trim(),
    }

    console.log("💬 Submitting follow-up feedback:", feedback)
    onSubmit(feedback) // Call the parent's onSubmit callback

    // Reset form fields after submission
    setImprovements("")
    setAnimationsOk(true)
    setAdditionalNotes("")
  }

  /**
   * Handles the cancellation of the modal.
   * Resets form fields and calls the `onClose` callback.
   */
  const handleCancel = () => {
    // Reset form fields
    setImprovements("")
    setAnimationsOk(true)
    setAdditionalNotes("")
    onClose() // Close the dialog
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[90vw] max-h-[80vh] overflow-y-auto z-[1000]">
        {" "}
        {/* Added z-[1000] to ensure it's on top */}
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Great! Your design is ready
          </DialogTitle>
          <DialogDescription>
            Help us make it even better by providing some feedback. This will create a new iteration that you can
            compare with the current one.
          </DialogDescription>
        </DialogHeader>
        {/* Quick Preview of the Generated Design */}
        {generatedResult && (
          <div className="bg-muted/50 rounded-lg p-3 mb-4">
            {" "}
            {/* Smaller padding */}
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Generated Design Preview</span>
            </div>
            <div className="bg-white rounded border h-28 overflow-hidden">
              {" "}
              {/* Smaller height */}
              <iframe
                // Construct a full HTML document for the iframe srcDoc
                srcDoc={`<!DOCTYPE html>
<html><head><style>${generatedResult.css}</style></head>
<body>${generatedResult.html}<script>${generatedResult.javascript}</script></body></html>`}
                className="w-full h-full border-0 scale-[0.35] origin-top-left" // Adjusted scale for smaller preview
                style={{ width: "285%", height: "285%" }} // Compensate for scale to fill iframe area
                title="Quick Preview"
                sandbox="allow-scripts" // Allow scripts for animations in preview
              />
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Improvements Textarea */}
          <div className="space-y-2">
            <Label htmlFor="improvements" className="text-sm font-medium">
              What would you like to improve or change?
            </Label>
            <Textarea
              id="improvements"
              value={improvements}
              onChange={(e) => setImprovements(e.target.value)}
              placeholder="e.g., Make it more colorful, add hover effects, change the layout to a grid, make the character jump."
              rows={3}
            />
          </div>

          {/* Animation Preference Switch */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="space-y-1">
              <Label className="text-sm font-medium">Are the animations working well?</Label>
              <p className="text-xs text-muted-foreground">
                Toggle off if you want to focus on static design elements or if animations are not desired.
              </p>
            </div>
            <Switch checked={animationsOk} onCheckedChange={setAnimationsOk} />
          </div>

          {/* Additional Notes Textarea */}
          <div className="space-y-2">
            <Label htmlFor="additionalNotes" className="text-sm font-medium">
              Additional Notes (Optional)
            </Label>
            <Textarea
              id="additionalNotes"
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="Any other feedback, ideas, or specific requirements for the next iteration..."
              rows={2}
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Use As Is
            </Button>
            <Button type="submit">
              <Sparkles className="w-4 h-4 mr-2" />
              Create Improved Version
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
