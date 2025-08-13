// utils/ai/makeReal.ts
// This module provides the main entry point for generating animations using AI,
// leveraging the two-layer AI system for enhanced physics simulation and animation generation.
// It also includes comprehensive logging, better detection, and tldraw canvas import support.
"use client"

import type { ProjectFormData, UserFeedback } from "@/types/project"
import { generatePhysicsSimulation, type MakeRealResult as TwoLayerAIMakeRealResult } from "./aiSystemSelector"

/**
 * Enhanced AI-powered physics simulation generation system.
 * Now with comprehensive logging, better detection, and tldraw canvas import support.
 */
export interface PhysicsObject {
  id: string
  type: "rectangle" | "circle" | "polygon" | "constraint"
  x: number
  y: number
  width?: number
  height?: number
  radius?: number
  vertices?: { x: number; y: number }[]
  properties: {
    isStatic: boolean
    restitution: number
    friction: number
    frictionAir: number
    density: number
    color: string
  }
  matterJsCode: string
}

/**
 * Main entry point - now uses enhanced two-layer AI system with comprehensive logging
 */
export async function makeRealAnimation(
  editor: any,
  shapeIds: string[],
  projectData?: ProjectFormData | null,
  feedback?: UserFeedback | null,
  prevResult?: TwoLayerAIMakeRealResult | null,
): Promise<TwoLayerAIMakeRealResult> {
  console.log("🎯 [MAIN ENTRY] Starting makeRealAnimation...")
  console.log("📊 [MAIN ENTRY] Parameters:", {
    editorExists: !!editor,
    shapeCount: shapeIds?.length || 0,
    hasProjectData: !!projectData,
    hasFeedback: !!feedback,
    hasPrevResult: !!prevResult,
  })

  try {
    const result = await generatePhysicsSimulation(editor, shapeIds, projectData, feedback)
    console.log("✅ [MAIN ENTRY] makeRealAnimation completed successfully!")
    return result
  } catch (error) {
    console.error("❌ [MAIN ENTRY] makeRealAnimation failed:", error)
    throw error
  }
}

// Re-export types and functions
export type { MakeRealResult } from "./aiSystemSelector"