# SketchPlore Agent Architecture

## 🎯 **Simplified Agent-Based AI System**

The SketchPlore AI system has been simplified to use a **pure agent-based architecture** where two specialized AI agents replace the old two-layer approach.

## 🤖 **Agent Architecture Overview**

```
Your Drawing → Detection Agent → Code Agent → Working Physics Simulation
                     ↓              ↓
              Physics Analysis   Code Generation
```

### **Detection Agent** (replaces Layer 1)
- **Role**: Physics Intent Detection Specialist
- **Input**: Sketch image + shape data + project context
- **Process**: 
  - Analyzes exact shape positions, sizes, colors
  - Detects physics patterns (balls, platforms, fulcrums, constraints)
  - Identifies spatial relationships between objects
  - Plans optimal implementation strategy
- **Output**: Detailed physics analysis with technical requirements

### **Code Agent** (replaces Layer 2)  
- **Role**: Physics Code Generation Specialist
- **Input**: Detection Agent's analysis + original sketch data
- **Process**:
  - Converts analysis into complete HTML + Matter.js code
  - Creates physics bodies with exact dimensions
  - Implements mouse drag interactions
  - Centers content and optimizes canvas layout
- **Output**: Complete, working physics simulation

## 📁 **File Structure**

### **Core Files:**

1. **[`utils/ai/agentSystem.ts`](utils/ai/agentSystem.ts)** - **Main Agent Implementation**
   - `PhysicsDetectionAgent` class
   - `PhysicsCodeAgent` class  
   - `PhysicsAgentCoordinator` class
   - Agent coordination workflow
   - Progress callbacks and error handling

2. **[`utils/ai/aiSystemSelector.ts`](utils/ai/aiSystemSelector.ts)** - **Simplified Entry Point**
   - Routes all requests to agent system
   - Provides backward compatibility
   - Unified API for the application

3. **[`utils/ai/utilities.ts`](utils/ai/utilities.ts)** - **Utility Functions**
   - Shape analysis functions
   - Canvas export functions
   - JSON parsing utilities
   - Fallback HTML generation
   - Type definitions

## 🔄 **Agent Workflow**

### **1. Initialization**
```typescript
// Configure the agent system
configureAISystem(apiKey, "openai", progressCallback)
```

### **2. Physics Generation Process**
```typescript
// Main generation function
const result = await generatePhysicsSimulation(
  editor,
  shapeIds, 
  projectData,
  feedback
)
```

### **3. Internal Agent Coordination**
```
PhysicsAgentCoordinator
├── 📊 Prepare shape data
├── 🔍 Detection Agent analyzes physics intent
├── 🔧 Code Agent generates physics code  
└── ✅ Return AgentCoordinationResult
```

## 🎨 **Agent Specialization**

### **Detection Agent Features:**
- **Smart Pattern Recognition**: Circles → balls, rectangles → platforms, triangles → fulcrums
- **Enhanced Triangle Support**: Size and orientation-based physics behavior
- **Spatial Analysis**: Understands object relationships and physics scenarios
- **Context Awareness**: Uses project data for customized analysis
- **Confidence Scoring**: Provides analysis confidence ratings

### **Code Agent Features:**
- **Exact Replication**: Uses precise shape dimensions from drawings
- **Matter.js Integration**: Generates complete physics simulations
- **Mouse Interactions**: Adds drag-and-drop functionality
- **Responsive Design**: Calculates optimal canvas sizing
- **Error Recovery**: Robust fallback code generation

## 📊 **Agent Communication**

### **Detection Agent Output:**
```typescript
{
  shapeContext: "Ball bouncing on platform physics simulation",
  detectedFeatures: ["gravity", "collisions", "mouse_interaction"],
  physicsRequirements: ["exact_replication", "triangle_orientation_aware"],
  complexity: "medium",
  confidence: 85,
  agentNotes: "Implement triangle as fulcrum with size-based behavior"
}
```

### **Code Agent Output:**
```typescript
{
  html: "<!DOCTYPE html>...", // Complete physics simulation
  analysis: "Implemented ball-platform with triangle fulcrum",
  codeConfidence: 90,
  implementationNotes: "Enhanced triangle physics with orientation support"
}
```

## ✨ **Key Benefits**

### **1. Specialized Intelligence**
- Each agent is an expert in their domain
- Better error handling and recovery
- More accurate physics detection
- Higher quality code generation

### **2. Enhanced Progress Tracking**
- Real-time agent progress indicators
- Clear phase transitions (Detection → Generation → Complete)
- Confidence scoring for each phase
- User-friendly progress messages

### **3. Improved Reliability**
- Robust fallback mechanisms
- Better error recovery
- Enhanced JSON parsing with 8+ strategies
- Graceful degradation when AI fails

### **4. Cleaner Architecture**
- Single responsibility principle
- Easier to maintain and extend
- Clear separation of concerns
- Better testing capabilities

## 🔧 **Progress Tracking**

### **Agent Progress States:**
```typescript
type AgentProgressState = {
  phase: "idle" | "detection" | "generation" | "complete" | "error"
  currentAgent?: "detection" | "generation"
  message?: string
  confidence?: number
}
```

### **Progress Callbacks:**
- **Detection Phase**: "🔍 Detection Agent analyzing physics intent..."
- **Generation Phase**: "🔧 Code Agent generating physics code..."
- **Complete Phase**: "✅ Physics simulation generated successfully"
- **Error Phase**: "❌ Generation failed, using fallback"

## 🎯 **Usage Examples**

### **Basic Usage:**
```typescript
// Initialize
configureAISystem(apiKey, "openai", progressCallback)

// Generate physics
const result = await generatePhysicsSimulation(editor, shapeIds)
```

### **With Project Context:**
```typescript
const projectData = {
  projectName: "Bouncing Ball Demo",
  description: "Simple physics demonstration",
  targetPlatform: "web"
}

const result = await generatePhysicsSimulation(
  editor, 
  shapeIds, 
  projectData
)
```

### **With User Feedback:**
```typescript
const feedback = {
  rating: 4,
  comments: "Make the ball more bouncy",
  specificRequests: ["increase_restitution"]
}

const result = await generatePhysicsSimulation(
  editor, 
  shapeIds, 
  projectData, 
  feedback
)
```

## 🚀 **Future Enhancements**

### **Planned Agent Improvements:**
1. **Enhanced Detection Agent**:
   - Machine learning pattern recognition
   - Advanced shape relationship analysis
   - Multi-object physics scenario detection

2. **Enhanced Code Agent**:
   - Multiple physics engine support (Box2D, Cannon.js)
   - Advanced animation generation
   - Performance optimization features

3. **New Agents**:
   - **Optimization Agent**: Code performance optimization
   - **Testing Agent**: Automated physics testing
   - **Documentation Agent**: Code explanation generation

---

## 📝 **Migration Notes**

### **Breaking Changes:**
- Removed `AISystemType` switching capability
- Removed comparison functions between layer/agent systems
- All requests now route to agent system

### **Backward Compatibility:**
- `setApiConfiguration()` still works
- `generatePhysicsSimulation()` maintains same signature
- `MakeRealResult` type aliased to `AgentCoordinationResult`
- All existing UI components work unchanged

### **Performance:**
- Faster initialization (no system switching overhead)
- Better progress tracking
- More reliable error handling
- Cleaner memory usage

---

**The agent-based architecture provides a more intelligent, reliable, and maintainable foundation for SketchPlore's AI-powered physics generation! 🎮✨**
