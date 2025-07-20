"use client"

import type { ProjectFormData, UserFeedback } from "@/types/project"

/**
 * Enhanced AI-powered design generation system.
 * Converts sketches into contextually appropriate HTML/CSS/JavaScript designs,
 * leveraging project context and supporting a wide range of design types.
 */

export interface MakeRealResult {
  html: string // Generated HTML content
  css: string // Generated CSS styles
  javascript: string // Generated JavaScript code
  animationCode: {
    p5js: string // p5.js version of the animation code
    react: string // React component version of the animation code
    liveCode: string // Live editable code version (can be same as React)
    anime?: string // Optional Anime.js animation code
    gsap?: string // Optional GSAP animation code
  }
}

/**
 * Analyzes the provided Tldraw shapes to generate a descriptive context for the AI.
 * This helps the AI understand the basic elements and potential intent of the drawing.
 */
function describeShapes(shapes: any[]): string {
  const counts = {
    circle: 0,
    rectangle: 0,
    line: 0,
    cloud: 0,
    dot: 0,
    text: 0, // Added text count
    other: 0,
  }

  let hasCloud = false
  let hasRainPattern = false
  let hasBall = false
  let hasUIElements = false // New: detect potential UI elements

  for (const shape of shapes) {
    switch (shape.type) {
      case "geo":
        if (shape.props?.geo === "ellipse" || shape.props?.geo === "circle") {
          counts.circle++
          if (shape.y < 200) hasBall = true // Simple heuristic for a "ball"
        } else if (shape.props?.geo === "rectangle") {
          counts.rectangle++
          // Simple heuristic for UI elements: multiple rectangles
          if (counts.rectangle > 2 && shape.props?.w > 50 && shape.props?.h > 20) {
            hasUIElements = true
          }
        }
        break
      case "line":
        counts.line++
        break
      case "cloud": // Assuming 'cloud' is a custom shape type or recognized drawing
        counts.cloud++
        hasCloud = true
        break
      case "dot": // Assuming 'dot' is a custom shape type or recognized drawing
        counts.dot++
        break
      case "text": // Handle text shapes
        counts.text++
        break
      default:
        counts.other++
        break
    }
  }

  // Refined contextual descriptions
  if (hasCloud && (counts.line > 5 || counts.dot > 10)) {
    hasRainPattern = true
  }

  if (hasRainPattern) return "The drawing shows clouds with rain falling down, suggesting a weather animation or scene."
  if (hasBall) return "The drawing shows a circular object above a surface, likely a bouncing ball animation."
  if (hasUIElements || counts.text > 0)
    return "The drawing appears to be a user interface (UI) sketch with text and rectangular elements, suggesting a web form, dashboard, or app screen."
  if (counts.circle > 0 && counts.rectangle > 0)
    return "The drawing contains a mix of geometric shapes like circles and rectangles."
  if (counts.circle > 0) return "The drawing contains multiple circular elements."
  if (counts.rectangle > 0) return "The drawing contains multiple rectangular elements."
  if (counts.text > 0)
    return `The drawing includes text: "${shapes
      .filter((s: any) => s.type === "text")
      .map((s: any) => s.props.text)
      .join(", ")}".`
  return "The drawing is abstract or contains various unclassified shapes."
}

/**
 * Main function to generate design code using Claude Vision API.
 * It captures the sketch, constructs a detailed prompt with project context,
 * and handles the AI API call and response parsing.
 */
export async function makeRealAnimation(
  editor: any, // The Tldraw editor instance
  shapeIds: string[], // IDs of the selected shapes to be processed
  projectData?: ProjectFormData | null, // Optional project context data
  feedback?: UserFeedback | null, // New: Optional user feedback for follow-up iterations
  prevResult?: MakeRealResult | null, // New: Optional previous AI result for context
): Promise<MakeRealResult> {
  console.log("🎨 Starting enhanced AI design generation...")

  // Validate inputs
  if (!editor || shapeIds.length === 0) {
    throw new Error("No shapes selected for design generation.")
  }

  // Get selected shapes for detailed analysis
  const shapes = shapeIds.map((id) => editor.getShape(id)).filter(Boolean)

  if (shapes.length === 0) {
    throw new Error("No valid shapes found for generation.")
  }

  console.log("🎭 Analyzing shapes with project context:", shapes.length, projectData?.projectName)

  // Capture high-quality image of the selected sketch for AI analysis
  console.log("📸 Capturing artwork for AI analysis...")
  const imageBase64 = await captureSelectionAsImage(editor, shapeIds)
  console.log("✅ Artwork captured successfully.")

  // Generate design with AI using the enhanced context
  console.log("🤖 Sending to AI with project context...")
  const result = await generateDesignWithAI(imageBase64, shapes, projectData, feedback, prevResult)

  console.log("✅ AI design generated successfully!")
  return result
}

/**
 * Captures the selected shapes from the Tldraw editor as a high-quality Base64 encoded PNG image.
 * This image is then sent to the AI for visual analysis.
 */
async function captureSelectionAsImage(editor: any, shapeIds: string[]): Promise<string> {
  try {
    console.log("📸 Creating high-quality capture...")

    // Select the shapes in the editor to ensure they are within the capture bounds
    editor.setSelectedShapes(shapeIds)

    // Get the bounding box of the selected shapes
    const bounds = editor.getSelectionPageBounds()
    if (!bounds) {
      throw new Error("No selection bounds found for capture.")
    }

    // Create an offscreen canvas for high-resolution rendering
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")

    if (!ctx) {
      throw new Error("Could not create canvas context for image capture.")
    }

    // Define padding and scale for high-resolution capture
    const padding = 60 // Extra space around the sketch
    const scale = 2 // Scale factor for higher resolution (e.g., 2x for retina)
    const width = (bounds.width + padding * 2) * scale
    const height = (bounds.height + padding * 2) * scale

    canvas.width = width
    canvas.height = height
    ctx.scale(scale, scale) // Apply scale to the context

    // Fill background with white to ensure transparency is handled correctly
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, width / scale, height / scale)

    // Get the actual shape objects for rendering
    const shapes = shapeIds.map((id) => editor.getShape(id)).filter(Boolean)

    console.log(`🎭 Rendering ${shapes.length} shapes with high quality for AI...`)

    // Iterate over shapes and render them onto the canvas
    shapes.forEach((shape, index) => {
      try {
        // Calculate shape position relative to the new canvas (with padding)
        const shapeX = (shape.x || 0) - bounds.x + padding
        const shapeY = (shape.y || 0) - bounds.y + padding

        ctx.save() // Save current canvas state

        // Apply high-quality rendering settings
        ctx.strokeStyle = shape.props?.color || "#000000"
        ctx.fillStyle = shape.props?.color || "#000000"
        ctx.lineWidth = Math.max(shape.props?.size || 3, 2) // Ensure minimum line width
        ctx.lineCap = "round"
        ctx.lineJoin = "round"
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = "high"

        // Render based on shape type
        if (shape.type === "geo") {
          const w = Math.max(shape.props?.w || 50, 10)
          const h = Math.max(shape.props?.h || 50, 10)

          if (shape.props?.geo === "ellipse") {
            ctx.beginPath()
            ctx.ellipse(shapeX + w / 2, shapeY + h / 2, w / 2, h / 2, 0, 0, 2 * Math.PI)
            if (shape.props?.fill === "solid") ctx.fill()
            ctx.stroke()
          } else {
            if (shape.props?.fill === "solid") {
              ctx.fillRect(shapeX, shapeY, w, h)
            }
            ctx.strokeRect(shapeX, shapeY, w, h)
          }
        } else if (shape.type === "text") {
          // Render text shapes
          ctx.font = `${shape.props?.font?.size || 24}px ${shape.props?.font?.family || "Arial"}`
          ctx.fillStyle = shape.props?.color || "#000000"
          ctx.fillText(shape.props?.text || "", shapeX, shapeY + (shape.props?.font?.size || 24))
        }
        // Add more shape types (e.g., 'draw', 'line', 'arrow') as needed for rendering fidelity

        ctx.restore() // Restore canvas state
      } catch (shapeError) {
        console.warn(`Error rendering shape ${index}:`, shapeError)
      }
    })

    // Convert the canvas content to a Base64 encoded PNG data URL
    const dataUrl = canvas.toDataURL("image/png", 0.95) // 0.95 quality for good balance
    const base64 = dataUrl.split(",")[1] // Extract the Base64 part

    // Basic validation for the generated image
    if (!base64 || base64.length < 100) {
      throw new Error("Generated image appears to be empty or too small.")
    }

    console.log("✅ High-quality image created.")
    return base64
  } catch (error) {
    console.error("Image capture failed:", error)
    throw new Error(`Failed to capture image for AI processing: ${error}`)
  }
}

/**
 * Calls the Claude Vision API to generate design code based on the sketch image and project context.
 * Constructs a detailed prompt to guide the AI's output.
 */
async function generateDesignWithAI(
  imageBase64: string, // Base64 encoded image of the sketch
  shapes: any[], // Array of Tldraw shape objects for additional context
  projectData?: ProjectFormData | null, // Optional project context data
  feedback?: UserFeedback | null, // New: Optional user feedback for follow-up iterations
  prevResult?: MakeRealResult | null, // New: Optional previous AI result for context
): Promise<MakeRealResult> {
  console.log("🎨 Activating enhanced AI design generator...")

  const shapeDescription = describeShapes(shapes) // Get a textual description of the shapes

  // Construct a comprehensive prompt for the AI, including universal sketch interpretation
  let contextualPrompt = `You are a highly skilled full-stack engineer and UI/UX architect. Your task is to analyze the provided hand-drawn or digital sketch and generate clean, modular, and production-ready code for an interactive design or animation.

The sketch may represent a wide range of design types including:
- User Interfaces (UI) for web, mobile, or games
- Animated or interactive components (buttons, transitions, loaders, etc.)
- Artistic drawings, symbols, diagrams, or conceptual scenes
- Typography or text directly written on the canvas (this should be treated as *instructional* or *declarative* intent)

When analyzing the sketch:
- Treat shapes like boxes, arrows, lines, and text literally unless context suggests otherwise.
- Assume user intention: e.g., a rectangle with text may be a button, a stacked layout may be a card/grid, wavy lines may imply motion or animation.
- Any written keywords like "fade", "hover", "menu", "start", "click", "circle spins", "slide left", "dark mode", "score", etc. should be interpreted as functional hints.

SKETCH ANALYSIS: ${shapeDescription}

`

  // Incorporate project context from the initial form if available
  if (projectData) {
    contextualPrompt += `PROJECT CONTEXT:
- Project Name: ${projectData.projectName}
- Target Platform: ${projectData.targetPlatform || "Responsive (Web/Mobile)"}
- Style Preferences: ${projectData.stylePreferences?.join(", ") || "Modern, Clean"}
- Description of Goal: ${projectData.description || "No specific description provided."}
- Design Constraints: ${projectData.designConstraints || "None specified."}

`
  }

  // Add user-provided reference URLs as inspiration
  contextualPrompt += `INSPIRATION / REFERENCE LINKS (for conceptual understanding):
- https://www.w3schools.com/css/css3_animations.asp
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations/Using_CSS_animations
- https://codepen.io/vagrantin/pen/ZprBEX
- https://codepen.io/NikhilBobade/pen/YzryzJZ
- https://codepen.io/Venerons/pen/dyNdLL

`

  // Add previous AI result and user feedback for iterative improvements
  if (prevResult) {
    contextualPrompt += `PREVIOUS DESIGN (for context and iteration - improve upon this):
HTML:
\`\`\`html
${prevResult.html}
\`\`\`
CSS:
\`\`\`css
${prevResult.css}
\`\`\`
JavaScript:
\`\`\`javascript
${prevResult.javascript}
\`\`\`

`
  }

  if (feedback) {
    contextualPrompt += `USER FEEDBACK FOR IMPROVEMENT:
- Improvements Requested: ${feedback.improvements || "No specific improvements requested."}
- Animations Status: ${feedback.animationsOk ? "Animations were working well." : "Animations needed attention."}
- Additional Notes: ${feedback.additionalNotes || "None."}

`
  }

  contextualPrompt += `REQUIREMENTS:
1. **Interpret Sketch Broadly**: Read intent behind shapes, symbols, layouts, or text.
2. **Generate Production-Ready Code**: Clean HTML, CSS, and JavaScript.
3. **Self-contained**: All CSS inside \`<style>\` and JS inside \`<script>\`.
4. **Responsive Layout**: Works well on both desktop and mobile.
5. **Visual Appeal**: Use good typography, spacing, and styling per style preferences.
6. **Interactivity & Animation**: If implied (e.g. "spin", "hover", "start", "jump"), include animations using CSS or JavaScript libraries.
7. **Modularity & Clean Code**: Well-indented, reusable where applicable.
8. **Iterative Enhancement**: If feedback exists, address issues without regressions.

💡 SAMPLE CSS (for guidance):
\`\`\`css
.button {
  background: linear-gradient(to right, #6a11cb, #2575fc);
  border: none;
  border-radius: 8px;
  color: white;
  padding: 12px 24px;
  font-size: 16px;
  cursor: pointer;
  transition: transform 0.3s ease;
}
.button:hover {
  transform: scale(1.05);
}
.fade-in {
  animation: fadeIn 1s ease-out forwards;
}
@keyframes fadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}
\`\`\`
💡 SAMPLE JS (for guidance):
\`\`\`javascript
document.querySelector(".start-btn").addEventListener("click", () => {
  document.querySelector(".scene").classList.add("fade-in");
});
\`\`\`
💡 SAMPLE ANIME.JS (if animation implied):
\`\`\`javascript
anime({
  targets: '.circle',
  translateX: 250,
  rotate: '1turn',
  duration: 2000
});
\`\`\`
RESPONSE FORMAT — return **ONLY** valid JSON with the following structure:
{
  "html": "<!-- Your generated HTML structure -->",
  "css": "/* Your generated CSS styles */",
  "javascript": "// Your generated JavaScript for interactivity/animations",
  "animationCode": {
    "p5js": "// Optional p5.js animation code",
    "react": "// Optional React component version",
    "liveCode": "// Optional code to be embedded in a live editor",
    "anime": "// Optional Anime.js animation script",
    "gsap": "// Optional GSAP animation script"
  }
}
Focus on generating an impressive, functional design that reflects both the sketch and project intent. The final output must be **immediately usable in a live preview** and **contain all animations inline**.`

  try {
    // Make the API call to our Next.js API route
    const response = await fetch("/api/generate-design", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        imageBase64,
        contextualPrompt,
      }),
    })

    console.log("🎭 Enhanced AI response status:", response.status)

    if (!response.ok) {
      const errorData = await response.json()
      console.error("AI error response:", errorData)
      throw new Error(`AI generation failed: ${response.status} - ${errorData.error}`)
    }

    const data = await response.json()
    const content = data.content

    if (!content) {
      throw new Error("No content received from Claude. The AI might not have generated a response.")
    }

    // Extract and parse the JSON content from the AI's response
    const result = extractJSONFromResponse(content)

    if (!result) {
      console.error("Failed to parse AI response into valid JSON:", content)
      throw new Error("Invalid response format from AI. Could not extract valid JSON.")
    }

    console.log("✅ Enhanced AI design generated successfully!")

    // Return the parsed result, with fallbacks for missing fields
    return {
      html: result.html || generateFallbackHTML(shapes, projectData),
      css: result.css || "",
      javascript: result.javascript || "",
      animationCode: {
        p5js: result.animationCode?.p5js || generateFallbackP5js(shapes),
        react: result.animationCode?.react || generateFallbackReact(shapes),
        liveCode: result.animationCode?.liveCode || result.animationCode?.react || generateFallbackReact(shapes),
        anime: result.animationCode?.anime || "",
        gsap: result.animationCode?.gsap || "",
      },
    }
  } catch (error) {
    console.error("Enhanced AI generation failed during API call or parsing:", error)
    throw new Error(`AI design generation failed: ${error instanceof Error ? error.message : String(error)}`)
  }
}

/**
 * Extracts and parses JSON content from the raw AI response string.
 * Handles cases where the JSON might be wrapped in markdown code blocks.
 */
function extractJSONFromResponse(content: string): any {
  console.log("🔍 Extracting JSON from AI response...")
  console.log("Raw AI content length:", content.length)

  let jsonString = content.trim()

  // Step 1: Remove markdown code block delimiters if present
  // This handles both ```json and plain ```
  if (jsonString.startsWith("```json")) {
    jsonString = jsonString.substring("```json".length)
  } else if (jsonString.startsWith("```")) {
    jsonString = jsonString.substring("```".length)
  }
  if (jsonString.endsWith("```")) {
    jsonString = jsonString.substring(0, jsonString.length - "```".length)
  }
  jsonString = jsonString.trim() // Trim again after removing delimiters

  // Step 2: Find the outermost JSON object by looking for the first '{' and the last '}'
  const firstCurly = jsonString.indexOf("{")
  const lastCurly = jsonString.lastIndexOf("}")

  if (firstCurly === -1 || lastCurly === -1 || firstCurly >= lastCurly) {
    console.error("❌ No valid JSON object delimiters found in AI response after stripping markdown.")
    console.error("Problematic content (first 500 chars):", jsonString.substring(0, 500))
    console.error("Problematic content (last 500 chars):", jsonString.substring(jsonString.length - 500))
    return null
  }

  // Extract the substring between the first '{' and the last '}' (inclusive)
  jsonString = jsonString.substring(firstCurly, lastCurly + 1)

  // The console logs below are for debugging and do not limit the parsing
  console.log("Attempting to parse JSON string (first 500 chars):", jsonString.substring(0, 500))
  console.log("JSON string length:", jsonString.length)

  try {
    const parsed = JSON.parse(jsonString)
    // Validate if the parsed object contains expected design fields
    if (parsed && typeof parsed === "object" && (parsed.html || parsed.animationCode)) {
      console.log("✅ Valid JSON extracted and parsed successfully.")
      return parsed
    } else {
      console.warn("Parsed JSON is not in the expected format:", parsed)
      return null
    }
  } catch (e) {
    console.error("❌ JSON parse failed:", e)
    console.error("Problematic JSON string (first 500 chars):", jsonString.substring(0, 500)) // Log truncated string
    console.error("Problematic JSON string (last 500 chars):", jsonString.substring(jsonString.length - 500)) // Log truncated string
    return null
  }
}

/**
 * Generates a basic fallback HTML structure when AI fails to provide valid HTML.
 * Includes basic styling and elements based on detected shapes and project context.
 */
function generateFallbackHTML(shapes: any[], projectData?: ProjectFormData | null): string {
  const projectName = projectData?.projectName || "Generated Design"
  const stylePreference = projectData?.stylePreferences?.join(", ") || "Modern"
  const bgColor = stylePreference.includes("Colorful") ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" : "#f0f2f5"
  const textColor = stylePreference.includes("Colorful") ? "white" : "#333"

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName} - Fallback Design</title>
  <style>
    body { 
      margin: 0; 
      font-family: 'Inter', sans-serif;
      background: ${bgColor}; 
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      color: ${textColor};
      text-align: center;
    }
    .container { 
      background: ${stylePreference.includes("Minimal") ? "rgba(255,255,255,0.8)" : "white"};
      padding: 40px;
      border-radius: 15px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      max-width: 800px;
      width: 90%;
    }
    .title {
      font-size: 2.5rem;
      font-weight: bold;
      margin-bottom: 20px;
      color: ${textColor};
    }
    .shape-container {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 20px;
      margin-top: 30px;
    }
    .shape { 
      width: 80px;
      height: 80px;
      background: ${shapes[0]?.props?.color || "#3b82f6"};
      border-radius: ${shapes[0]?.props?.geo === "ellipse" ? "50%" : "15px"};
      box-shadow: 0 5px 15px rgba(0,0,0,0.1);
      animation: pulse 2s infinite alternate;
    }
    @keyframes pulse {
      0% { transform: scale(1); opacity: 1; }
      100% { transform: scale(1.05); opacity: 0.9; }
    }
  </style>
</head>
<body>
  <div class="container">
    <h1 class="title">${projectName}</h1>
    <p>This is a fallback design. Please refine your sketch or project context for better AI results.</p>
    <div class="shape-container">
      ${shapes
        .map(
          (shape, i) => `
        <div class="shape" style="
          background: ${shape.props?.color || `hsl(${i * 40 + 200}, 70%, 60%)`};
          border-radius: ${shape.props?.geo === "ellipse" ? "50%" : "15px"};
          animation-delay: ${i * 0.1}s;
        "></div>
      `,
        )
        .join("")}
    </div>
  </div>
</body>
</html>`
}

/**
 * Generates a basic fallback p5.js animation code.
 * Useful when the AI doesn't provide a p5.js specific output.
 */
function generateFallbackP5js(shapes: any[]): string {
  return `// Fallback p5.js Animation
let elements = [];

function setup() {
  createCanvas(windowWidth, windowHeight); // Use window dimensions
  background(240, 248, 255); // Light background
  
  // Create animated elements with varied properties
  for(let i = 0; i < ${shapes.length}; i++) {
    elements.push({
      x: random(width),
      y: random(height),
      size: 30 + random(50),
      color: color(random(100, 255), random(100, 255), random(100, 255), 150), // Semi-transparent random colors
      speedX: random(-2, 2),
      speedY: random(-2, 2)
    });
  }
}

function draw() {
  background(240, 248, 255, 20); // Fading background for trail effect
  
  elements.forEach((element, i) => {
    // Update position
    element.x += element.speedX;
    element.y += element.speedY;
    
    // Bounce off edges
    if (element.x < 0 || element.x > width) element.speedX *= -1;
    if (element.y < 0 || element.y > height) element.speedY *= -1;
    
    fill(element.color);
    noStroke();
    ellipse(element.x, element.y, element.size);
  });
}`
}

/**
 * Generates a basic fallback React animation component code.
 * Provides a simple interactive animation when AI output is missing.
 */
function generateFallbackReact(shapes: any[]): string {
  return `// Fallback React Animation Component
import React, { useEffect, useRef, useState } from 'react';

const AnimationComponent = () => {
  const canvasRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false); // State for hover interaction
  
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    let animationFrameId;

    const elements = [
      ${shapes
        .map(
          (shape, i) => `
        { 
          x: ${100 + i * 80}, 
          y: ${200 + i * 20}, 
          size: 40,
          color: '${shape.props?.color || `hsl(${i * 60 + 200}, 70%, 60%)`}',
          speed: ${Math.random() * 0.5 + 0.5} // Random speed
        }`,
        )
        .join(",")}
    ];

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear canvas
      
      const time = Date.now() * 0.001; // Time for animation
      const hoverScale = isHovered ? 1.2 : 1; // Scale effect on hover
      
      elements.forEach((element, i) => {
        ctx.fillStyle = element.color;
        ctx.beginPath();
        // Simple floating animation with hover effect
        ctx.arc(
          element.x + Math.sin(time * element.speed + i) * 15,
          element.y + Math.cos(time * element.speed * 0.8 + i) * 10,
          element.size / 2 * hoverScale, // Apply hover scale
          0, Math.PI * 2
        );
        ctx.fill();
      });
      
      animationFrameId = requestAnimationFrame(animate); // Loop animation
    }
    
    animate(); // Start animation
    
    return () => {
      cancelAnimationFrame(animationFrameId); // Cleanup on unmount
    };
  }, [isHovered]); // Re-run animation effect when hover state changes
  
  return (
    <canvas 
      ref={canvasRef} 
      width={800} 
      height={600} 
      style={{ border: '1px solid #ccc', borderRadius: '8px', background: '#f9f9f9' }}
    />
  );
};

export default AnimationComponent;
`
}
