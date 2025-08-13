"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"
import type { ProjectFormData } from "@/types/project"

interface InitialProjectFormProps {
  isOpen: boolean // Controls the visibility of the dialog
  onClose: () => void // Callback function to close the dialog
  onSubmit: (data: ProjectFormData) => void // Callback function for form submission
  existingData?: ProjectFormData | null // Optional existing project data for editing mode
}

/**
 * Initial project setup form modal.
 * Collects essential project context from the user to inform AI generation.
 * Appears on first load or when "Project Settings" is clicked.
 */
export function InitialProjectForm({ isOpen, onClose, onSubmit, existingData }: InitialProjectFormProps) {
  // State variables for form fields
  const [projectName, setProjectName] = useState("")
  const [description, setDescription] = useState("")
  const [referenceLinks, setReferenceLinks] = useState<string[]>([])
  const [newReferenceLink, setNewReferenceLink] = useState("") // State for the input field to add new links
  const [targetPlatform, setTargetPlatform] = useState("")
  const [stylePreferences, setStylePreferences] = useState<string[]>([])
  const [designConstraints, setDesignConstraints] = useState("")

  // Predefined options for style preferences
  const styleOptions = [
    "Modern",
    "Minimal",
    "Playful",
    "Professional",
    "Creative",
    "Bold",
    "Elegant",
    "Colorful",
    "Monochrome",
    "Retro",
    "Futuristic",
    "Hand-drawn",
    "Realistic",
    "Abstract",
  ]

  /**
   * Effect hook to populate form fields with existing data when the dialog opens.
   * This supports editing existing project settings.
   */
  useEffect(() => {
    if (existingData) {
      setProjectName(existingData.projectName || "")
      setDescription(existingData.description || "")
      setReferenceLinks(existingData.referenceLinks || [])
      setTargetPlatform(existingData.targetPlatform || "")
      setStylePreferences(existingData.stylePreferences || [])
      setDesignConstraints(existingData.designConstraints || "")
    } else {
      // Reset form fields if no existing data (for new project setup)
      setProjectName("")
      setDescription("")
      setReferenceLinks([])
      setNewReferenceLink("")
      setTargetPlatform("")
      setStylePreferences([])
      setDesignConstraints("")
    }
  }, [existingData]) // Re-run only when existingData changes

  /**
   * Adds a new reference link to the list if it's not empty and not a duplicate.
   */
  const addReferenceLink = () => {
    if (newReferenceLink.trim() && !referenceLinks.includes(newReferenceLink.trim())) {
      setReferenceLinks([...referenceLinks, newReferenceLink.trim()])
      setNewReferenceLink("") // Clear the input field
    }
  }

  /**
   * Removes a reference link from the list.
   */
  const removeReferenceLink = (link: string) => {
    setReferenceLinks(referenceLinks.filter((l) => l !== link))
  }

  /**
   * Toggles the selection of a style preference.
   * Adds it if not present, removes it if already selected.
   */
  const toggleStylePreference = (style: string) => {
    if (stylePreferences.includes(style)) {
      setStylePreferences(stylePreferences.filter((s) => s !== style))
    } else {
      setStylePreferences([...stylePreferences, style])
    }
  }

  /**
   * Handles the form submission.
   * Validates required fields, constructs the `ProjectFormData` object,
   * and calls the `onSubmit` callback.
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault() // Prevent default form submission behavior

    // For existing data (editing mode), project name is required
    if (existingData && !projectName.trim()) {
      alert("Project name is required when editing existing settings")
      return
    }

    // Construct the data object to be submitted
    const formData: ProjectFormData = {
      projectName: projectName.trim() || "Untitled Project",
      description: description.trim(),
      referenceLinks,
      targetPlatform,
      stylePreferences,
      designConstraints: designConstraints.trim(),
      createdAt: new Date().toISOString(), // Timestamp for when the data was created/updated
    }

    console.log("📝 Submitting project form data:", formData)
    onSubmit(formData) // Call the parent's onSubmit callback
  }

  /**
   * Handles the cancellation of the form.
   * Now allows users to skip project setup entirely.
   */
  const handleCancel = () => {
    onClose() // Allow closing the dialog regardless of setup status
  }

  /**
   * Handles skipping the project setup entirely.
   * For users who want to use the app without providing project context.
   */
  const handleSkipSetup = () => {
    console.log("📝 User chose to skip project setup")
    onClose() // Simply close the dialog without submitting any data
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto z-[1000]">
        {" "}
        {/* Added z-[1000] to ensure it's on top */}
        <DialogHeader>
          <DialogTitle>{existingData ? "Edit Project Settings" : "Welcome to SketchPlore"}</DialogTitle>
          <DialogDescription>
            {existingData
              ? "Update your project settings to improve AI generation quality."
              : "Set up your project to help our AI create better designs for you. This context will guide the AI's understanding of your goals. You can skip this step and start sketching immediately if you prefer."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project Name Field */}
          <div className="space-y-2">
            <Label htmlFor="projectName" className="text-sm font-medium">
              Project Name {!existingData && <span className="text-gray-400">(Optional)</span>}
            </Label>
            <Input
              id="projectName"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g., Landing Page Redesign"
            />
          </div>

          {/* Description of Sketch Field */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">
              Description of Your Sketch / Design Goal
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you plan to draw or design, e.g., 'A minimalist login form' or 'A vibrant game UI for a fantasy RPG'."
              rows={3}
            />
          </div>

          {/* Reference Links Field */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Reference Links (Optional)</Label>
            <div className="flex gap-2">
              <Input
                value={newReferenceLink}
                onChange={(e) => setNewReferenceLink(e.target.value)}
                placeholder="https://example.com/inspiration"
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addReferenceLink())}
              />
              <Button type="button" onClick={addReferenceLink} size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {referenceLinks.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {referenceLinks.map((link, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    <span className="truncate max-w-[200px]">{link}</span>
                    <X
                      className="w-3 h-3 cursor-pointer hover:text-destructive"
                      onClick={() => removeReferenceLink(link)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Target Platform Field */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Target Platform</Label>
            <Select value={targetPlatform} onValueChange={setTargetPlatform}>
              <SelectTrigger>
                <SelectValue placeholder="Select target platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="web-desktop">Web (Desktop)</SelectItem>
                <SelectItem value="mobile-app">Mobile App</SelectItem>
                <SelectItem value="tablet">Tablet</SelectItem>
                <SelectItem value="responsive">Responsive (Web/Mobile)</SelectItem>
                <SelectItem value="game-ui">Game UI</SelectItem>
                <SelectItem value="print">Print Design</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Style Preferences Field */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Style Preferences</Label>
            <p className="text-xs text-muted-foreground">Select styles that match your vision</p>
            <div className="flex flex-wrap gap-2">
              {styleOptions.map((style) => (
                <Badge
                  key={style}
                  variant={stylePreferences.includes(style) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleStylePreference(style)}
                >
                  {style}
                </Badge>
              ))}
            </div>
          </div>

          {/* Design Constraints Field */}
          <div className="space-y-2">
            <Label htmlFor="constraints" className="text-sm font-medium">
              Design Constraints (Optional)
            </Label>
            <Textarea
              id="constraints"
              value={designConstraints}
              onChange={(e) => setDesignConstraints(e.target.value)}
              placeholder="Any specific requirements, limitations, or guidelines (e.g., 'Must use only primary colors', 'No animations', 'Fixed width: 800px')."
              rows={2}
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-between gap-3 pt-4">
            <div className="flex gap-2">
              {!existingData && (
                <Button type="button" variant="ghost" onClick={handleSkipSetup} className="text-gray-500">
                  Skip Setup
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={handleCancel}>
                {existingData ? "Cancel" : "Cancel"}
              </Button>
              <Button type="submit">{existingData ? "Update Settings" : "Complete Setup"}</Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}