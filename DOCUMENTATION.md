# SketchPlore

## Overview
SketchPlore is a comprehensive AI-powered physics simulation platform that converts hand-drawn sketches into interactive Matter.js physics simulations. It features an advanced dual-agent AI system, multiple physics tools, environmental effects, and supports both Anthropic Claude and OpenAI for AI generation.

**Key Capabilities:**
- Multi-tool physics environment with friction, water, and material systems
- Advanced dual-agent AI architecture for physics detection and code generation
- Real-time physics simulation with Matter.js integration
- Iterative design workflows with non-destructive versioning
- Professional deployment and export capabilities

## Project Structure
```
/
├── app/
│   ├── api/
│   │   └── generate-design/
│   │       └── route.ts        # Main AI API endpoint (Claude + OpenAI)
│   ├── layout.tsx              # Root layout with theme provider
│   ├── page.tsx                # Main application page
│   └── globals.css             # Global styles and Tailwind config
├── components/
│   ├── ui/                     # Shadcn/ui components + Physics selectors
│   │   ├── FrictionBrushSelector.tsx    # Friction tool controls
│   │   ├── WaterBrushSelector.tsx       # Water tool controls
│   │   ├── MaterialSelector.tsx         # Material selection UI
│   │   ├── PhysicsShapeSelector.tsx     # Shape type selection
│   │   └── ApiKeyManager.tsx            # API key management
│   ├── canvas/                 # Canvas-related components
│   │   ├── MakeRealCanvas.tsx           # Main canvas with all physics tools
│   │   ├── TldrawCanvasWithPhysicsShapes.tsx  # Enhanced physics integration
│   │   └── PhysicsPreview.tsx           # Live physics preview
│   ├── forms/                  # Form components
│   ├── modals/                 # Modal components
│   ├── panels/                 # UI panels (ResizableCodePanel)
│   └── theme-provider.tsx      # Theme context provider
├── lib/
│   ├── shapes/                 # Extended physics shape system
│   │   ├── MetallicBallShape.tsx        # Enhanced metallic physics balls
│   │   ├── PhysicsRectangleShape.tsx    # Rectangular physics bodies
│   │   ├── PhysicsPolygonShape.tsx      # Multi-sided physics shapes  
│   │   ├── FrictionZoneShape.tsx        # Environmental friction areas
│   │   ├── WaterZoneShape.tsx           # Buoyancy and water effects
│   │   ├── WaterBodyShape.tsx           # Additional water physics
│   │   ├── DottedPathShape.ts           # Constraint connectors
│   │   └── index.ts                     # Shape exports
│   ├── tools/                  # Comprehensive physics toolkit
│   │   ├── MaterialBrushTool.ts         # Enhanced multi-shape material brush
│   │   ├── FrictionBrushTool.ts         # Friction painting and zones
│   │   ├── WaterBrushTool.ts            # Water depth and effects tool
│   │   ├── WaterBodyTool.ts             # Additional water manipulation
│   │   ├── DottedPathTool.ts            # Constraint drawing tool
│   │   └── index.ts                     # Tool exports
│   ├── export/
│   │   └── exportToMatter.ts            # Advanced Matter.js export system
│   ├── utils.ts                         # General utility functions
│   └── deploy.ts                        # Deployment utilities (Vercel)
├── types/
│   ├── project.ts                       # Project data and iterations
│   └── shapes.ts                        # Physics shape definitions
├── utils/
│   ├── ai/                              # Advanced AI processing
│   │   ├── agentSystem.ts               # Dual Agent System (Detection + Code)
│   │   ├── aiSystemSelector.ts          # AI system coordinator
│   │   ├── makeReal.ts                  # Core generation utilities
│   │   └── utilities.ts                 # AI helper functions
│   ├── physics/                         # Physics simulation utilities
│   └── debug/                           # Debug and testing utilities
└── package.json                         # Dependencies and scripts
```

## Key Features

### 1. Resizable & Collapsible Code Preview Panel
- **Dynamic Sizing**: The right-side panel can be resized by dragging its left edge, allowing users to adjust the canvas and code preview areas.
- **Collapse/Expand**: A dedicated button allows the panel to be collapsed or expanded, providing more space for sketching when needed.
- **Live Code Output**: Displays the generated HTML, CSS, and JavaScript, with a live preview of the animation.

### 2. Initial Project Setup Form
- **First-Load Modal**: A modal form appears on the first visit (or when "Project Settings" is clicked) to collect initial project context.
- **Contextual Fields**: Includes fields for Project Name, Description, Reference Links, Target Platform, Style Preferences, and Design Constraints.
- **Local Storage**: All form data is stored in local storage for session persistence and to inform AI generation.

### 3. Iterative AI Generation with Follow-Up Prompt
- **"Animate" Trigger**: The "Animate" button now triggers AI generation using a comprehensive prompt that includes:
    - Initial project form data
    - Sketch data (screenshot, shape context)
    - Previous AI output (for follow-up iterations)
    - User feedback from the follow-up modal
- **Follow-Up Modal**: After initial generation, a modal appears asking for feedback ("What would you like to improve/change?", "Are animations okay?"). This feedback is used for the next AI iteration.
- **Non-Destructive**: Each new generation creates a new design iteration without overwriting previous ones.

### 4. Design Iteration Management
- **In-Memory Storage**: All AI-generated designs are stored in local memory (React state) for the current session.
- **Tabbed Interface**: Each new design is added as a new tab in the preview/code panel (e.g., "Design #1", "Design #2").
- **Version Comparison**: Users can easily switch between tabs to compare different design iterations and their corresponding code.

### 5. Comprehensive Physics Toolkit

#### **Enhanced Material Brush Tool**
- **Multi-Shape Support**: Create Circles, Rectangles, and Polygons with physics properties
- **Material Types**: Steel, Aluminum, Copper, Iron, and Wood with realistic material properties  
- **Shape Selection**: Dropdown interface for shape type selection
- **Physics Integration**: Each shape has appropriate density, restitution, and friction values

#### **Friction Brush Tool**
- **Three Friction Levels**: Light, Medium, and Heavy damping effects
- **Dual Modes**: Paint friction directly on bodies OR create environmental friction zones
- **Visual Feedback**: Color-coded friction indicators (Light Blue → Orange → Dark Red)
- **Brush Controls**: Adjustable brush size and real-time friction preview
- **Physics Properties**: Configurable friction, frictionAir, and frictionStatic values

#### **Water Brush Tool**  
- **Water Depth System**: Shallow, Medium, and Deep water with different properties
- **Buoyancy Effects**: Realistic density, buoyancy, and viscosity calculations
- **Environmental Zones**: Create water areas that affect all objects within them
- **Visual Water Rendering**: Depth-based color coding and wave effects
- **Physics Integration**: Full Matter.js buoyancy and resistance simulation

#### **Advanced Constraint System**
- **Dotted Path Tool**: Draw visual constraint connectors between physics objects
- **Intelligent Anchoring**: Automatic anchor point generation along constraint paths
- **Constraint Types**: Support for ropes, springs, and rigid connections
- **Visual Feedback**: Real-time constraint visualization and connection indicators

### 6. Advanced Physics Shape System
- **Rectangle Physics Bodies**: Stable, stackable rectangular objects with material properties
- **Polygon Physics Bodies**: Multi-sided shapes (hexagons) for complex interactions  
- **Environmental Zones**: Friction and water zones that affect object behavior within their bounds
- **Material Property System**: Visual and physics differentiation based on material selection
- **Constraint Visualization**: Dotted paths represent physics connections in the final simulation

## Setup Instructions
1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables:
   ```bash
   # .env.local
   CLAUDE_API_KEY=your_claude_api_key              # Primary AI provider
   OPENAI_API_KEY=your_openai_api_key              # Alternative AI provider  
   NEXT_PUBLIC_VERCEL_TOKEN=your_vercel_token      # Optional, for deployment
   ```
   
   **API Provider Options:**
   - **Claude (Recommended)**: Best for physics detection and advanced reasoning
   - **OpenAI**: Alternative provider with GPT-4 Vision support
   - **Dual Support**: The system automatically handles provider selection and fallbacks

4. Run development server: `npm run dev`
5. Open `http://localhost:3000` in your browser.
6. Configure API keys through the in-app API Key Manager for secure key management.

## Core Workflows

### Initial Project Setup
1. On first load, the "Welcome" modal appears.
2. Fill in project details and click "Start Creating". This data is saved locally.

### Sketching and First Generation
1. Draw your design on the left canvas using standard Tldraw tools.
2. **Use Advanced Physics Tools** (optional):

   **Material Brush Tool:**
   - Select a material (Steel, Aluminum, Copper, Iron, Wood)
   - Choose shape type (Circle, Rectangle, Polygon)
   - Click "Material Brush" and drag to create physics objects
   
   **Friction Brush Tool:**
   - Click "Friction Brush" to activate
   - Choose friction level (Light, Medium, Heavy)
   - Select mode: Paint Bodies OR Create Zones
   - Adjust brush size and paint friction effects
   
   **Water Brush Tool:**
   - Click "Water Brush" to activate  
   - Select water depth (Shallow, Medium, Deep)
   - Create water zones for buoyancy effects
   - Configure density and viscosity properties
   
   **Dotted Connector Tool:**
   - Click "Dotted Connector" to draw constraint paths
   - Connect physics objects with visible constraint lines
   - Creates anchors and connections in the final simulation

3. Select the shapes you want to animate.
4. Click the "Animate" button.
5. The **Dual Agent AI System** will:
   - **Detection Agent**: Analyze your sketch for physics patterns and environmental effects
   - **Code Agent**: Generate optimized Matter.js code with all physics properties
6. The system handles friction zones, water effects, material properties, and constraints automatically.
7. The "Follow-Up" modal will appear with the first generated design.

### Iterative Design
1. In the "Follow-Up" modal, provide feedback on the generated design.
2. Click "Create Improved Version".
3. A new design iteration will be generated and added as a new tab in the right panel.
4. Switch between tabs to compare iterations.
5. Continue providing feedback to refine your design.

### Code Preview and Export
1. Select a design iteration tab.
2. View the live preview or the full HTML/CSS/JS code.
3. Use the "Download" button to save the HTML file.
4. Use the "Deploy" button to deploy the design to Vercel (requires `NEXT_PUBLIC_VERCEL_TOKEN`).

## API Integration
- **Dual AI Provider Support**: 
  - **Anthropic Claude 3.5 Sonnet**: Primary provider for advanced physics reasoning and detection
  - **OpenAI GPT-4 Vision**: Alternative provider with vision capabilities and fallback support
  - **Automatic Provider Selection**: Intelligent switching based on availability and task requirements
- **Custom API Endpoint**: `/api/generate-design` handles both providers with unified interface
- **Advanced Physics Detection**: Specialized prompts for constraint detection and material property analysis
- **Tldraw Integration**: Custom shape utilities and tools with full physics property support
- **Matter.js Export System**: Advanced physics export with friction zones, water effects, and constraints
- **Vercel Deployment API**: One-click deployment of generated physics simulations

## Technical Architecture

### Advanced Physics Shape System
- **MetallicBallShapeUtil**: Enhanced metallic physics balls with material property visualization
- **PhysicsRectangleShapeUtil**: Rectangular physics bodies with fixed recursion issues  
- **PhysicsPolygonShapeUtil**: Multi-sided physics shapes (hexagons) with SVG rendering
- **FrictionZoneShapeUtil**: Environmental friction areas affecting object movement
- **WaterZoneShapeUtil**: Buoyancy zones with depth-based physics properties
- **DottedPathShapeUtil**: Constraint connectors with anchor point generation

### Comprehensive Physics Toolkit
- **Enhanced MaterialBrushTool**: Multi-shape creation (Circle, Rectangle, Polygon) with material selection
- **FrictionBrushTool**: Environmental friction painting with three intensity levels
- **WaterBrushTool**: Water zone creation with depth-based buoyancy effects  
- **DottedPathTool**: Constraint drawing with real-time anchor visualization
- **Integrated UI Controls**: Advanced selectors for all tool properties and configurations

### Advanced Matter.js Export System
- **exportToMatter.ts**: Sophisticated physics body generation with:
  - Material property mapping (density, restitution, friction)
  - Environmental zone detection (friction and water areas)
  - Constraint system with anchor bodies and connections
  - Buoyancy calculations for water effects
  - Real-time physics property application

### Dual Agent AI Architecture

#### PhysicsAgentCoordinator (`utils/ai/agentSystem.ts`)
The **PhysicsAgentCoordinator** orchestrates the entire AI processing pipeline through two specialized agents:

- **Role**: System coordination, workflow management, and error handling
- **Function**: Manages data flow between agents, handles fallbacks, and ensures optimal results
- **Architecture**: Dual-agent coordination with specialized physics expertise

#### Detection Agent: Physics Analysis Specialist  
- **Class**: `PhysicsDetectionAgent`
- **Primary Role**: Advanced physics pattern recognition and constraint analysis
- **Specialized Capabilities**:
  - **Constraint Detection**: Avoids over-constraining physics simulations
  - **Material Recognition**: Identifies material properties from visual cues
  - **Environmental Analysis**: Detects friction and water zones
  - **Triangle Orientation Awareness**: Understands directional physics behaviors
  - **Spatial Relationship Analysis**: Maps object interactions and dependencies
  - **Confidence Scoring**: Provides detection confidence levels for validation

#### Code Agent: Physics Code Generation Specialist
- **Class**: `PhysicsCodeAgent`  
- **Primary Role**: Matter.js physics code generation with environmental effects
- **Advanced Capabilities**:
  - **Material Property Implementation**: Converts detected materials to Matter.js properties
  - **Environmental Zone Generation**: Creates friction and water effect code
  - **Constraint System Implementation**: Generates anchor points and connection code
  - **Shape-Specific Physics**: Optimized physics for circles, rectangles, and polygons
  - **Fallback Code Generation**: Enhanced fallback with physics awareness
  - **Code Verification**: Validates generated physics simulations

#### Enhanced AI Processing Workflow
```
User Sketch → PhysicsAgentCoordinator → Detection Agent → Code Agent → Physics Simulation
     ↓              ↓                        ↓              ↓              ↓
Canvas with    Orchestrates              Analyzes       Generates    Live Matter.js
Multi-Tools   → Agent Pipeline     →    Physics     →   Physics   →   Simulation
             Error Handling         Patterns        Code         with Effects
```

**Processing Steps:**
1. **PhysicsAgentCoordinator** receives sketch with material, friction, and water data
2. **Detection Agent** analyzes physics patterns, materials, and environmental zones
3. **Detection Agent** provides structured analysis with confidence scores and technical specifications
4. **Code Agent** receives analysis and generates optimized Matter.js code
5. **Code Agent** implements material properties, environmental effects, and constraint systems
6. **PhysicsAgentCoordinator** validates results and delivers complete physics simulation

#### Advanced Features
- **Physics Grammar Recognition**: Understands physics patterns and relationships
- **Constraint Intelligence**: Prevents over-constraining and infinite loops  
- **Material Property Mapping**: Accurate physics properties for different materials
- **Environmental Effect Integration**: Seamless friction and water zone implementation
- **Multi-Provider Support**: Works with both Claude and OpenAI APIs


## Further Documentation

Comprehensive implementation guides are available:

### **Critical System Implementation Guides**
- **[DUAL_AGENT_AI_SYSTEM.md](./DUAL_AGENT_AI_SYSTEM.md)** - Complete dual-agent AI architecture and implementation
- **[PHYSICS_TOOLKIT_IMPLEMENTATION.md](./PHYSICS_TOOLKIT_IMPLEMENTATION.md)** - Advanced physics tools and environmental effects
- **[CUSTOM_TLDRAW_INTEGRATION.md](./CUSTOM_TLDRAW_INTEGRATION.md)** - Custom canvas integration and shape system
- **[MATTER_JS_EXPORT_SYSTEM.md](./MATTER_JS_EXPORT_SYSTEM.md)** -  Physics export and simulation system
- **[API_ARCHITECTURE.md](./API_ARCHITECTURE.md)** - Multi-provider API implementation and error handling

These guides provide complete implementation details, code examples, and architectural decisions for all complex systems in SketchPlore.

## Environment Variables
- `CLAUDE_API_KEY`: **Primary AI provider** - Recommended for advanced physics reasoning and detection
- `OPENAI_API_KEY`: **Alternative AI provider** - Provides fallback support and GPT-4 Vision capabilities  
- `NEXT_PUBLIC_VERCEL_TOKEN`: **Optional** - Enables one-click deployment to Vercel for generated physics simulations

**API Key Management:**
- Secure in-app API key configuration through the ApiKeyManager component
- Client-side validation for proper key formats (Claude: `sk-ant-`, OpenAI: `sk-`)
- Session storage for temporary keys and local storage for persistence
- Automatic provider selection based on available keys and task requirements

