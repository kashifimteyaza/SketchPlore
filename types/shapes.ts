// types/shapes.ts

/**
 * Type definitions for animated shapes and application state
 */

export interface AnimatedShape {
  id: string
  type: "animated-raindrop" | "animated-cloud" | "animated-ball" | "animated-particle"
  props: {
    // Visual properties
    x: number
    y: number
    width: number
    height: number
    color: string
    opacity: number

    // Animation properties
    animationType: "falling" | "bouncing" | "floating" | "spinning"
    speed: number
    direction: { x: number; y: number }
    physics: {
      gravity: number
      friction: number
      elasticity: number
    }
    loop: boolean
    delay: number
  }
}

export interface SketchAnalysis {
  elements: Array<{
    type: "cloud" | "raindrop" | "ball" | "ground" | "sun" | "particle"
    bounds: { x: number; y: number; width: number; height: number }
    confidence: number
    suggestedAnimation: string
  }>
  relationships: Array<{
    parent: string
    child: string
    type: "emits" | "bounces_on" | "follows"
  }>
  recommendedAnimations: string[]
  generatedShapes: AnimatedShape[]
}

export interface AnimationSettings {
  isPlaying: boolean
  speed: number
  showPhysics: boolean
}

export interface GeneratedCode {
  p5js: string
  react: string
  html: string
}

export interface AppState {
  originalSketch: any
  analyzedElements: SketchAnalysis | null
  editableShapes: AnimatedShape[]
  animationSettings: AnimationSettings
  generatedCode: GeneratedCode
  selectedShapes: string[]
  isAnimating: boolean
}