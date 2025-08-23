# Dual Agent AI System - Implementation Guide

## Overview

SketchPlore uses a sophisticated dual-agent AI architecture that replaces the original twoLayerAI system. This system orchestrates physics detection and code generation through two specialized agents working in coordination.

## Architecture Components

### Core Files
- `/utils/ai/agentSystem.ts` - Main dual-agent implementation
- `/utils/ai/aiSystemSelector.ts` - System coordinator and entry point
- `/app/api/generate-design/route.ts` - API endpoint handling both providers
- `/utils/ai/makeReal.ts` - Core generation utilities
- `/utils/ai/utilities.ts` - AI helper functions and physics analysis

## System Architecture

```
User Sketch → PhysicsAgentCoordinator → Detection Agent → Code Agent → Physics Simulation
     ↓              ↓                        ↓              ↓              ↓
Canvas with    Orchestrates              Analyzes       Generates    Live Matter.js
Multi-Tools   → Agent Pipeline     →    Physics     →   Physics   →   Simulation
             Error Handling         Patterns        Code         with Effects
```

## Agent Classes

### 1. PhysicsAgentCoordinator
**Location**: `utils/ai/agentSystem.ts` (lines 580+)

**Purpose**: Orchestrates the entire AI workflow and manages agent coordination.

**Key Responsibilities**:
- Manages the dual-agent pipeline
- Handles error recovery and fallbacks
- Coordinates data flow between agents
- Provides progress callbacks to the UI

**Important Methods**:
```typescript
async generatePhysicsAnimation(
  editor: any,
  shapeIds: string[],
  projectData?: ProjectFormData,
  feedback?: UserFeedback
): Promise<AgentCoordinationResult>
```

**Implementation Notes**:
- Creates instances of both Detection and Code agents
- Manages the sequential workflow (Detection → Code)
- Handles provider switching and API key management
- Implements comprehensive error handling

### 2. PhysicsDetectionAgent
**Location**: `utils/ai/agentSystem.ts` (lines 69-290)

**Purpose**: Specialized physics pattern recognition and constraint analysis.

**Key Capabilities**:
- **Constraint Intelligence**: Prevents over-constraining physics simulations
- **Material Recognition**: Identifies material properties from visual cues
- **Environmental Analysis**: Detects friction and water zones
- **Triangle Orientation Awareness**: Understands directional physics behaviors
- **Confidence Scoring**: Provides detection confidence levels

**Critical Features**:
```typescript
// Constraint detection logic (CRITICAL)
"NEVER add Constraint.create() or rope/pendulum physics unless explicitly drawn"
"Circles and ellipses should be standalone physics bodies (NOT connected by constraints)"
"Only add constraints when you see actual drawn lines, ropes, or connections"
```

**Specialized Prompts**:
- Physics-specific system prompts for analysis
- Constraint detection rules to prevent infinite loops
- Material property recognition patterns
- Environmental zone detection logic

### 3. PhysicsCodeAgent
**Location**: `utils/ai/agentSystem.ts` (lines 291-580)

**Purpose**: Matter.js physics code generation with environmental effects.

**Advanced Capabilities**:
- **Material Property Implementation**: Converts detected materials to Matter.js properties
- **Environmental Zone Generation**: Creates friction and water effect code
- **Constraint System Implementation**: Generates anchor points and connection code
- **Shape-Specific Physics**: Optimized physics for circles, rectangles, polygons
- **Code Verification**: Validates generated physics simulations

**Code Generation Process**:
1. Receives structured analysis from Detection Agent
2. Builds comprehensive generation prompts with technical specifications
3. Generates complete HTML documents with embedded Matter.js
4. Implements material properties and environmental effects
5. Validates and verifies the generated code

## Multi-Provider API Integration

### API Endpoint: `/app/api/generate-design/route.ts`

**Supported Providers**:
- **Anthropic Claude 3.5 Sonnet** (Primary)
- **OpenAI GPT-4 Vision** (Fallback)

**Provider-Specific Implementation**:
```typescript
// Claude integration
if (provider === "anthropic") {
  response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: maxTokens,
      temperature: requestType === "analysis" ? 0.3 : 0.5,
      // Specialized physics prompts
    })
  })
}

// OpenAI integration
if (provider === "openai") {
  response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4-vision-preview",
      // Provider-specific message format
    })
  })
}
```

**Request Types**:
- `"analysis"` - Physics detection and pattern recognition
- `"generation"` - Matter.js code generation

## Agent Communication Protocol

### Detection Agent Output Format
```typescript
interface DetectionAgentResult {
  shapeContext: string              // Scenario description
  detectedFeatures: string[]        // Physics features found
  physicsRequirements: string[]     // Implementation requirements
  complexity: "simple" | "medium" | "complex"
  recommendedApproach: string       // Technical plan for Code Agent
  confidence: number                // Detection confidence (0-100)
  detectionMethod: "hybrid" | "json"
  agentNotes?: string              // Technical notes for Code Agent
  shapeAnalysis: any               // Detailed shape data
  detectionConfidence: number      // Additional confidence metric
  detectionTimestamp: string       // Processing timestamp
}
```

### Code Agent Input Processing
The Code Agent receives Detection Agent results and builds comprehensive prompts:

```typescript
private buildGenerationPrompt(
  detectionAgentAnalysis: DetectionAgentResult,
  bounds: any,
  shapes: TldrawShape[],
  grammarElements: any[],
  feedback?: UserFeedback | null
): string
```

**Prompt Components**:
- Agent identity and mission
- Detection Agent's technical specifications
- Exact shape data to implement
- Canvas specifications
- Physics grammar elements
- User feedback (if any)
- Technical requirements

## Error Handling & Fallbacks

### Multi-Level Fallback System

1. **Provider Fallback**: Automatic switching between Claude and OpenAI
2. **Agent Fallback**: Enhanced fallback code generation when AI fails
3. **Grammar Fallback**: Physics grammar recognition for shape analysis
4. **Code Fallback**: Sophisticated fallback HTML generation

### Error Recovery Examples
```typescript
// Detection Agent fallback
private generateFallbackAnalysis(shapeAnalysis: any, bounds: any): DetectionAgentResult {
  return {
    shapeContext: "Physics simulation with exact shape replication",
    detectedFeatures: [RIGID_BODIES, GRAVITY, CONSTRAINTS],
    complexity: "medium",
    confidence: 70,
    // ... enhanced fallback data
  }
}

// Code Agent fallback
private generateFallbackCode(
  shapes: TldrawShape[],
  analysis: DetectionAgentResult,
  bounds: any,
  imageHash: string
): Promise<{ result: MakeRealResult; verification: VerificationResult }>
```

## Integration with UI Components

### Progress Tracking
```typescript
type AgentProgressCallback = (
  phase: "detection" | "generation" | "complete" | "error",
  message?: string,
  confidence?: number
) => void
```

### System Initialization
```typescript
// Initialize the agent system with progress tracking
export function initializeAgentSystem(
  apiKey: string,
  provider: string,
  progressCallback?: AgentProgressCallback
)
```

## Critical Implementation Details

### Constraint Prevention Logic
**MOST IMPORTANT**: The system includes sophisticated logic to prevent over-constraining:

```typescript
// In Detection Agent prompts
"CRITICAL CONSTRAINT RULES:
- NEVER add Constraint.create() or rope/pendulum physics unless explicitly drawn
- Circles and ellipses should be standalone physics bodies (NOT connected by constraints)
- Only add constraints when you see actual drawn lines, ropes, or connections between objects
- Do NOT assume circles need to be hanging or connected to anything"
```

### Material Property Mapping
The system maps real-world material properties to Matter.js values:
- Density scaling (real g/cm³ → Matter.js units)
- Restitution values for realistic bouncing
- Friction coefficients for proper grip
- Visual color mapping for materials

### Physics Grammar Recognition
Advanced pattern recognition for:
- Triangle orientation awareness (upward/downward behavior)
- Size-based behavior (large obstacles vs. small pivots)
- Environmental zone detection
- Constraint path recognition

## Debugging and Monitoring

### Console Logging Pattern
```typescript
console.log(`[DETECTION AGENT:${this.agentId}] ✅ Detection complete`)
console.log(`[CODE AGENT:${this.agentId}] 🔧 Starting physics code generation`)
console.log(`[COORDINATOR:${this.coordinatorId}] 🚀 Starting agent coordination`)
```

### Performance Metrics
- Detection confidence levels
- Code generation confidence
- Total execution time
- Agent processing times

## Troubleshooting Common Issues

### 1. Agent Communication Failures
- Check API key validity and format
- Verify provider availability
- Check network connectivity
- Review prompt length limits

### 2. Physics Generation Issues
- Constraint over-generation (check Detection Agent rules)
- Material property errors (verify mapping)
- Canvas size issues (check bounds calculation)

### 3. Provider Switching Problems
- API key format validation
- Provider-specific message format
- Rate limiting and quota issues

## Future Enhancement Points

1. **Agent Specialization**: Add more specialized agents for specific physics types
2. **Learning System**: Implement feedback learning from user corrections
3. **Provider Optimization**: Optimize provider selection based on request type
4. **Caching System**: Cache common detection patterns for performance
5. **Advanced Constraints**: More sophisticated constraint detection and generation

This dual-agent system represents the core intelligence of SketchPlore, enabling sophisticated physics simulation generation from simple sketches through coordinated AI analysis and code generation.
