# SketchPlore

## Overview
A powerful, AI-powered interactive design tool that converts hand-drawn sketches into animated code. It supports iterative design, project context, and provides a live, resizable code preview.

## Project Structure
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
1. Draw your design on the left canvas.
2. Select the shapes you want to animate.
3. Click the "Animate" button.
4. The AI will generate a design based on your sketch and project context.
5. The "Follow-Up" modal will appear with the first generated design.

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
- **Claude Vision API**: Powers the core AI generation, now with enhanced contextual prompting.
- **tldraw**: Provides the interactive drawing canvas.
- **Vercel API**: Used for one-click deployment of generated designs.

## Environment Variables
- `CLAUDE_API_KEY`: **Required** for AI features.
- `NEXT_PUBLIC_VERCEL_TOKEN`: **Optional**, enables one-click deployment to Vercel.

