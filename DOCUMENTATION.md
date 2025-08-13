# SketchPlore

## Overview
An AI-powered interactive design tool that converts hand-drawn sketches into interactive physics. It supports iterative design, project context, and provides a live, resizable code preview.

## Project Structure
```
/
├── app/
│   ├── layout.tsx              # Root layout with theme provider
│   ├── page.tsx                # Main application page
│   └── globals.css             # Global styles and Tailwind config
├── components/
│   ├── ui/                     # Shadcn/ui components
│   ├── canvas/                 # Canvas-related components (e.g., MakeRealCanvas)
│   ├── forms/                  # Form components (e.g., InitialProjectForm)
│   ├── modals/                 # Modal components (e.g., FollowUpModal)
│   ├── panels/                 # UI panels (e.g., ResizableCodePanel)
│   └── theme-provider.tsx      # Theme context provider
├── lib/
│   ├── shapes/                 # Custom Tldraw shape utilities
│   │   ├── MetallicBallShape.ts # Physics ball shape with material properties
│   │   ├── DottedPathShape.ts  # Constraint path shape for physics connections
│   │   └── index.ts            # Shape exports
│   ├── tools/                  # Custom Tldraw drawing tools
│   │   ├── MaterialBrushTool.ts # Tool for placing physics balls with materials
│   │   ├── DottedPathTool.ts   # Tool for drawing constraint paths
│   │   └── index.ts            # Tool exports
│   ├── utils.ts               # General utility functions
│   └── deploy.ts              # Deployment utilities (e.g., Vercel)
├── types/
│   ├── project.ts             # Type definitions for project data and iterations
│   └── shapes.ts              # Type definitions for animated shapes
├── utils/
│   ├── ai/                    # AI processing utilities (e.g., makeReal.ts)
│   ├── physics/               # Physics simulation utilities
│   └── animation/             # Animation generation logic (if separated)
└── package.json               # Dependencies and scripts
```
\`\`\`
/
├── app/
│   ├── layout.tsx              # Root layout with theme provider
│   ├── page.tsx                # Main application page
│   └── globals.css             # Global styles and Tailwind config
├── components/
│   ├── ui/                     # Shadcn/ui components
│   ├── canvas/                 # Canvas-related components (e.g., MakeRealCanvas)
│   ├── forms/                  # Form components (e.g., InitialProjectForm)
│   ├── modals/                 # Modal components (e.g., FollowUpModal)
│   └── panels/                 # UI panels (e.g., ResizableCodePanel)
│   └── theme-provider.tsx      # Theme context provider
├── lib/
│   ├── utils.ts               # General utility functions
│   └── deploy.ts              # Deployment utilities (e.g., Vercel)
├── types/
│   ├── project.ts             # Type definitions for project data and iterations
│   └── shapes.ts              # Type definitions for animated shapes
├── utils/
│   ├── ai/                    # AI processing utilities (e.g., makeReal.ts)
│   └── animation/             # Animation generation logic (if separated)
└── package.json               # Dependencies and scripts
\`\`\`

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

### 5. Physics-Based Drawing Tools
- **Material Brush Tool**: Place metallic balls with different material properties (Steel, Aluminum, Copper, Iron) that affect physics simulations.
- **Dotted Path Tool**: Draw constraint paths that connect physics objects and define movement limitations.
- **Custom Tldraw Integration**: Extended Tldraw with custom shape utilities and drawing tools for physics-aware design.
- **Physics-Aware AI**: The AI system recognizes physics shapes and generates appropriate Matter.js-based animations.

### 6. Advanced Canvas Features
- **Custom Shape System**: Metallic balls and dotted paths are fully integrated Tldraw shapes with proper rendering and interaction.
- **Material Properties**: Different materials affect the visual appearance and physics behavior of generated animations.
- **Constraint Visualization**: Dotted paths visually represent physics constraints that will be applied in the final animation.

## Setup Instructions
1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables:
   \`\`\`bash
   # .env.local
   CLAUDE_API_KEY=your_claude_api_key
   NEXT_PUBLIC_VERCEL_TOKEN=your_vercel_token # Optional, for deployment
   \`\`\`
4. Run development server: `npm run dev`
5. Open `http://localhost:3000` in your browser.

## Core Workflows

### Initial Project Setup
1. On first load, the "Welcome" modal appears.
2. Fill in project details and click "Start Creating". This data is saved locally.

### Sketching and First Generation
1. Draw your design on the left canvas using standard Tldraw tools.
2. **Use Physics Tools** (optional):
   - Click "Material Brush" to place metallic balls with different materials
   - Click "Dotted Path" to draw constraint paths between objects
   - Select materials from the dropdown (Steel, Aluminum, Copper, Iron)
3. Select the shapes you want to animate.
4. Click the "Animate" button.
5. The AI will generate a design based on your sketch and project context, with physics-aware animations if physics shapes are detected.
6. The "Follow-Up" modal will appear with the first generated design.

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
- **Claude Vision API**: Powers the core AI generation, now with enhanced contextual prompting and physics-aware animation generation.
- **tldraw**: Provides the interactive drawing canvas with custom physics shape utilities and tools.
- **Matter.js**: Physics engine integration for realistic physics simulations in generated animations.
- **Vercel API**: Used for one-click deployment of generated designs.

## Technical Architecture

### Custom Tldraw Integration
- **MetallicBallShapeUtil**: Custom shape utility for physics balls with material properties
- **DottedPathShapeUtil**: Custom shape utility for constraint paths with physics connections
- **MaterialBrushTool**: Custom tool for placing and configuring physics balls
- **DottedPathTool**: Custom tool for drawing constraint paths between objects

### Physics System
- **Material Properties**: Different materials (Steel, Aluminum, Copper, Iron) with unique visual and physics characteristics
- **Constraint System**: Dotted paths represent physical constraints that connect objects in the simulation
- **AI Recognition**: The AI system can detect physics shapes and generate appropriate Matter.js code for realistic simulations

### Animation Generation
- **Physics-Aware AI**: When physics shapes are detected, the AI generates Matter.js-based animations with proper constraints and material properties
- **Fallback System**: For non-physics sketches, the system falls back to standard CSS/JavaScript animations
- **Embedded Physics**: Generated HTML includes embedded Matter.js physics simulations that run in the browser

### AI System Architecture

#### twoLayerAI System (`utils/ai/twoLayerAI.ts`)
The **twoLayerAI** is the orchestrator system that manages the entire AI processing pipeline through two distinct layers:

- **Role**: System coordination and workflow management
- **Function**: Orchestrates data flow between AI agents, handles fallbacks, and manages error recovery
- **Architecture**: Two-stage processing pipeline with specialized agents

#### Agent 1: Visual Analysis Layer
- **Location**: Integrated within twoLayerAI system
- **Primary Role**: Shape recognition and context analysis
- **Responsibilities**:
  - Analyzes canvas screenshots to identify drawn shapes
  - Recognizes physics elements (metallic balls, dotted paths, constraints)
  - Detects material properties and spatial relationships
  - Builds contextual understanding of sketch intent
  - Provides structured analysis data for code generation

#### Agent 2: Code Generation Layer
- **Location**: Integrated within twoLayerAI system
- **Primary Role**: Physics-aware code generation
- **Responsibilities**:
  - Takes Agent 1's analysis and generates appropriate code
  - Creates Matter.js physics simulations for detected physics shapes
  - Generates HTML/CSS/JavaScript with embedded physics
  - Implements material properties and constraint systems
  - Produces fallback animations for non-physics elements

#### AI Processing Workflow
```
User Sketch → twoLayerAI → Agent 1 → Agent 2 → Final Animation
                ↓           ↓         ↓
           Orchestrates   Analyzes  Generates
```

1. **twoLayerAI** receives the sketch request and project context
2. **twoLayerAI** dispatches to **Agent 1** for visual analysis
3. **Agent 1** returns shape/physics analysis to **twoLayerAI**
4. **twoLayerAI** processes analysis and dispatches to **Agent 2** for code generation
5. **Agent 2** returns generated code with physics simulations to **twoLayerAI**
6. **twoLayerAI** delivers final result to user interface

#### Key Benefits
- **Specialized Processing**: Each agent focuses on its core competency (analysis vs generation)
- **Error Handling**: twoLayerAI manages failures and provides graceful fallbacks
- **Scalability**: Easy to enhance individual agents without affecting the overall system
- **Physics Awareness**: Deep integration between shape recognition and physics code generation

## Environment Variables
- `CLAUDE_API_KEY`: **Required** for AI features.
- `NEXT_PUBLIC_VERCEL_TOKEN`: **Optional**, enables one-click deployment to Vercel.

