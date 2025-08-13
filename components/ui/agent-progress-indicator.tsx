import React from "react"
import { Loader2, Brain, Code, Sparkles } from "lucide-react"

export interface AgentProgressState {
  phase: "idle" | "detection" | "generation" | "complete" | "error"
  currentAgent?: "detection" | "generation"
  message?: string
  confidence?: number
}

interface AgentProgressIndicatorProps {
  progress: AgentProgressState
  className?: string
}

export function AgentProgressIndicator({ progress, className = "" }: AgentProgressIndicatorProps) {
  const getPhaseInfo = (phase: AgentProgressState["phase"]) => {
    switch (phase) {
      case "idle":
        return {
          icon: Sparkles,
          text: " Agent System Ready",
          bgColor: "bg-blue-50 dark:bg-blue-950",
          borderColor: "border-blue-200 dark:border-blue-800",
          textColor: "text-blue-700 dark:text-blue-300",
          dotColor: "bg-blue-500",
          animate: false
        }
      case "detection":
        return {
          icon: Brain,
          text: "🔍 Detection Agent: Analyzing Physics",
          bgColor: "bg-purple-50 dark:bg-purple-950",
          borderColor: "border-purple-200 dark:border-purple-800",
          textColor: "text-purple-700 dark:text-purple-300",
          dotColor: "bg-purple-500",
          animate: true
        }
      case "generation":
        return {
          icon: Code,
          text: "🔧 Code Agent: Generating Code",
          bgColor: "bg-orange-50 dark:bg-orange-950",
          borderColor: "border-orange-200 dark:border-orange-800",
          textColor: "text-orange-700 dark:text-orange-300",
          dotColor: "bg-orange-500",
          animate: true
        }
      case "complete":
        return {
          icon: Sparkles,
          text: "✅ Generation Complete",
          bgColor: "bg-green-50 dark:bg-green-950",
          borderColor: "border-green-200 dark:border-green-800",
          textColor: "text-green-700 dark:text-green-300",
          dotColor: "bg-green-500",
          animate: false
        }
      case "error":
        return {
          icon: Brain,
          text: "❌ Generation Failed",
          bgColor: "bg-red-50 dark:bg-red-950",
          borderColor: "border-red-200 dark:border-red-800",
          textColor: "text-red-700 dark:text-red-300",
          dotColor: "bg-red-500",
          animate: false
        }
      default:
        return {
          icon: Sparkles,
          text: "🤖 Agent System",
          bgColor: "bg-gray-50 dark:bg-gray-950",
          borderColor: "border-gray-200 dark:border-gray-800",
          textColor: "text-gray-700 dark:text-gray-300",
          dotColor: "bg-gray-500",
          animate: false
        }
    }
  }

  const phaseInfo = getPhaseInfo(progress.phase)
  const Icon = phaseInfo.icon

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-md border ${phaseInfo.bgColor} ${phaseInfo.borderColor} ${className}`}>
      {/* Animated dot indicator */}
      <div className={`w-2 h-2 rounded-full ${phaseInfo.dotColor} ${phaseInfo.animate ? "animate-pulse" : ""}`}></div>
      
      {/* Icon with optional spinning animation */}
      {phaseInfo.animate ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Icon className="w-4 h-4" />
      )}
      
      {/* Status text */}
      <span className={`text-xs font-medium ${phaseInfo.textColor}`}>
        {progress.message || phaseInfo.text}
      </span>
      
      {/* Confidence indicator */}
      {progress.confidence && progress.phase === "complete" && (
        <span className={`text-xs ${phaseInfo.textColor} opacity-75`}>
          ({progress.confidence}%)
        </span>
      )}
    </div>
  )
}

// Helper hook for managing agent progress state
export function useAgentProgress() {
  const [progress, setProgress] = React.useState<AgentProgressState>({ phase: "idle" })

  const updateProgress = React.useCallback((newProgress: Partial<AgentProgressState>) => {
    setProgress(prev => ({ ...prev, ...newProgress }))
  }, [])

  const startDetection = React.useCallback((message?: string) => {
    setProgress({ phase: "detection", currentAgent: "detection", message })
  }, [])

  const startGeneration = React.useCallback((message?: string) => {
    setProgress({ phase: "generation", currentAgent: "generation", message })
  }, [])

  const complete = React.useCallback((confidence?: number) => {
    setProgress({ phase: "complete", confidence })
  }, [])

  const error = React.useCallback((message?: string) => {
    setProgress({ phase: "error", message })
  }, [])

  const reset = React.useCallback(() => {
    setProgress({ phase: "idle" })
  }, [])

  return {
    progress,
    updateProgress,
    startDetection,
    startGeneration,
    complete,
    error,
    reset
  }
}
