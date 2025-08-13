/**
 * AI System Selector - Simplified
 * Main entry point that uses the enhanced agent system
 * Detection Agent + Code Agent replace the old two-layer approach
 */

"use client"

import type { ProjectFormData, UserFeedback } from "@/types/project"

// Use the enhanced agent system as the primary system
import {
  generatePhysicsSimulationWithAgents,
  initializeAgentSystem,
  getAgentSystemStatus,
  type AgentCoordinationResult,
  type AgentProgressCallback
} from "./agentSystem"

// Export the original types for backward compatibility
import type { PhysicsObject } from "./utilities"

// Export types for compatibility - AgentCoordinationResult becomes the new MakeRealResult
export type { AgentCoordinationResult as MakeRealResult } from "./agentSystem"
export type { PhysicsObject } from "./utilities"

/**
 * Main physics generation function - powered by Detection Agent + Code Agent
 * This replaces the old two-layer approach with proper agent coordination
 */
export async function generatePhysicsSimulation(
  editor: any,
  shapeIds: string[],
  projectData?: ProjectFormData | null,
  feedback?: UserFeedback | null,
): Promise<AgentCoordinationResult> {
  console.log(`[AGENT SYSTEM] 🚀 Generating physics with Detection + Code Agents...`)
  
  const result = await generatePhysicsSimulationWithAgents(
    editor,
    shapeIds,
    projectData,
    feedback
  )
  
  return result
}

/**
 * Configure the agent system
 */
export function configureAISystem(
  apiKey: string,
  provider: string = "openai",
  progressCallback?: AgentProgressCallback
) {
  console.log(`[AGENT SYSTEM] � Configuring Detection + Code Agents with ${provider.toUpperCase()}`)
  initializeAgentSystem(apiKey, provider, progressCallback)
}

/**
 * Get system information
 */
export function getCurrentSystemInfo() {
  const agentStatus = getAgentSystemStatus()
  const systemInfo = {
    systemType: "agents" as const,
    description: "Detection Agent + Code Agent coordination system",
    status: agentStatus,
  }
  console.log('[AGENT SYSTEM] 📊 Current system info:', {
    ...systemInfo,
    timestamp: new Date().toISOString()
  })
  return systemInfo
}

/**
 * Set API configuration (for backward compatibility)
 */
export function setApiConfiguration(apiKey: string, provider: string = "openai", progressCallback?: AgentProgressCallback) {
  configureAISystem(apiKey, provider, progressCallback)
}
