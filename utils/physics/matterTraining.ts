// utils/physics/matterTraining.ts
// This module provides comprehensive Matter.js training data with persistent localStorage storage
/**
 * Comprehensive Matter.js training data with persistent localStorage storage
 * Enhanced with complete demo examples and API documentation for better AI training
 */

export interface TrainingExample {
  id: string
  imageHash: string
  imageName: string
  shapeContext: string
  detectedFeatures: string[]
  generatedCode: string
  physicsFeatures: string[]
  timestamp: string
  success: boolean
  userFeedback?: string
}

export const matterJsFeatures = {
  RIGID_BODIES: "rigid_bodies",
  COMPOUND_BODIES: "compound_bodies",
  COMPOSITE_BODIES: "composite_bodies",
  CONCAVE_CONVEX_HULLS: "concave_convex_hulls",
  PHYSICAL_PROPERTIES: "physical_properties",
  RESTITUTION: "restitution",
  COLLISIONS: "collisions",
  STABLE_STACKING: "stable_stacking",
  MOMENTUM_CONSERVATION: "momentum_conservation",
  FRICTION_RESISTANCE: "friction_resistance",
  EVENTS: "events",
  CONSTRAINTS: "constraints",
  GRAVITY: "gravity",
  SLEEPING_STATIC: "sleeping_static",
  PLUGINS: "plugins",
  CHAMFERING: "chamfering",
  VIEWS: "views",
  COLLISION_QUERIES: "collision_queries",
  TIME_SCALING: "time_scaling",
  REVOLUTE_JOINTS: "revolute_joints",
  GEAR_CONSTRAINTS: "gear_constraints",
  WIND_FORCE: "wind_force",
  EXPLOSION_FORCE: "explosion_force",
  MAGNETIC_ATTRACTION: "magnetic_attraction",
  CONVEYOR_BELT: "conveyor_belt",
  BUOYANCY: "buoyancy",
  OBJECT_DESTRUCTION: "object_destruction",
  STACK_COLLAPSE: "stack_collapse",
  DOMINO_EFFECT: "domino_effect",
}

// Physics Grammar Recognition Patterns
export const physicsGrammar = {
  ELLIPSE_TO_CIRCLE: {
    pattern: "ellipse_detection",
    description: "CRITICAL: Convert ALL ellipse shapes to circles using Bodies.circle ONLY",
    matterJsProperty: "Bodies.circle(x, y, radius) - Bodies.ellipse does NOT exist in Matter.js",
  },
  DAMPING: {
    pattern: "zigzag_lines",
    description: "Creates friction in the game play",
    matterJsProperty: "frictionAir: 0.1",
  },
  DOTTED_LINES: {
    pattern: "dotted_lines",
    description: "Determines the path of element",
    matterJsProperty: "constraint with visible path",
  },
  BI_DIRECTIONAL_ARROWS: {
    pattern: "bi_directional_arrows",
    description: "Determines the size of falling object is sufficient to create a desired movement",
    matterJsProperty: "force application",
  },
  SLOPE: {
    pattern: "slope",
    description: "Slope pathways that helps steer the ball to the goal",
    matterJsProperty: "angled static body",
  },
  HANGING_ROPE: {
    pattern: "hanging_rope",
    description: "Hanging rope to connect two component in game",
    matterJsProperty: "constraint with rope rendering",
  },
  HINGE_POINT: {
    pattern: "hinge_point",
    description: "It makes the component move like seesaw",
    matterJsProperty: "revolute constraint",
  },
  SPIRAL: {
    pattern: "spiral",
    description: "Introduces a rotational motion",
    matterJsProperty: "angular velocity",
  },
  BRIDGE: {
    pattern: "bridge",
    description: "Connects two component to let the ball steer to the goal",
    matterJsProperty: "chain of connected bodies",
  },
}

// Complete Matter.js demo examples for AI training (Demos 1-50)
export const matterJsDemoExamples = [
  `<!-- Demo 1 – Basic Rigid Bodies -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Basic Rigid Bodies</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Bodies, World } = Matter;

const engine = Engine.create();
const world = engine.world;

const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600, wireframes: false }
});

const ground = Bodies.rectangle(400, 590, 810, 30, { isStatic: true });
const boxA = Bodies.rectangle(400, 200, 80, 80);
const circleB = Bodies.circle(450, 50, 40);

World.add(world, [ground, boxA, circleB]);

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,

  `<!-- Demo 1.5 – CRITICAL: Ellipse to Circle Conversion -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Ellipse as Circle (CORRECT)</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Bodies, World } = Matter;

const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600, wireframes: false }
});

// CORRECT: Converting ellipse (90.86 x 71.32) to circle
// Calculate radius from ellipse dimensions
const ellipseWidth = 90.86;
const ellipseHeight = 71.32;
const radius = Math.min(ellipseWidth, ellipseHeight) / 2; // Use smaller dimension

// ALWAYS use Bodies.circle for ellipses - Bodies.ellipse does NOT exist!
const ellipseAsCircle = Bodies.circle(94.34 + ellipseWidth/2, 89.70 + ellipseHeight/2, radius, {
  render: { fillStyle: '#ff0000' }
});

const ground = Bodies.rectangle(400, 590, 810, 30, { isStatic: true });
World.add(engine.world, [ellipseAsCircle, ground]);

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,

  `<!-- Demo 2 – Compound Bodies -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Compound Bodies</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Bodies, Body, World } = Matter;

const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600, wireframes: false }
});

const compoundBody = Body.create({
  parts: [
    Bodies.rectangle(400, 200, 80, 80),
    Bodies.circle(400, 200, 40),
    Bodies.rectangle(400, 260, 80, 20)
  ]
});

const ground = Bodies.rectangle(400, 590, 810, 30, { isStatic: true });
World.add(engine.world, [compoundBody, ground]);

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,

  `<!-- Demo 27 – Pendulum -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Pendulum</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Bodies, Constraint, World } = Matter;
const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600 }
});

const bob = Bodies.circle(400, 300, 40);
const rope = Constraint.create({ pointA: { x: 400, y: 50 }, bodyB: bob, length: 250, stiffness: 1 });
World.add(engine.world, [bob, rope]);

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,

  `<!-- Demo 31 – Seesaw Simulation -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Seesaw</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Bodies, Constraint, World } = Matter;
const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600 }
});

const plank = Bodies.rectangle(400, 500, 300, 20);
const pivot = Constraint.create({ pointA: { x: 400, y: 500 }, bodyB: plank, length: 0 });
World.add(engine.world, [plank, pivot, Bodies.rectangle(400, 590, 810, 30, { isStatic: true })]);

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,

  `<!-- Demo 40 – Slingshot -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Slingshot</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Bodies, Constraint, Mouse, MouseConstraint, World } = Matter;
const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600 }
});

const ball = Bodies.circle(150, 400, 20);
const slingshot = Constraint.create({ pointA: { x: 150, y: 400 }, bodyB: ball, stiffness: 0.05 });
World.add(engine.world, [ball, slingshot, Bodies.rectangle(400, 590, 810, 30, { isStatic: true })]);

const mouse = Mouse.create(render.canvas);
World.add(engine.world, MouseConstraint.create(engine, { mouse }));

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,
]

// Additional comprehensive training data (Demos 1-50)
export const additionalTrainingData = [
  `<!-- Demo 3 – Composite Bodies -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Composite Bodies</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Composite, Bodies, World } = Matter;

const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600, wireframes: false }
});

const composite = Composite.create();
for (let i = 0; i < 5; i++) {
  const box = Bodies.rectangle(300 + i * 50, 100, 40, 40);
  Composite.add(composite, box);
}

const ground = Bodies.rectangle(400, 590, 810, 30, { isStatic: true });
World.add(engine.world, [composite, ground]);

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,

  `<!-- Demo 5 – Physical Properties (Mass, Density, Area) -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Physical Properties</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Bodies, World } = Matter;

const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600, wireframes: false }
});

const heavyBox = Bodies.rectangle(300, 100, 80, 80, { density: 0.05 });
const lightBox = Bodies.rectangle(500, 100, 80, 80, { density: 0.001 });

const ground = Bodies.rectangle(400, 590, 810, 30, { isStatic: true });
World.add(engine.world, [heavyBox, lightBox, ground]);

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,

  `<!-- Demo 12 – Constraints (Simple Rope) -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Constraints</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Bodies, Constraint, World } = Matter;

const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600, wireframes: false }
});

const box = Bodies.rectangle(400, 200, 80, 80);
const fixedPoint = { x: 400, y: 50 };
const rope = Constraint.create({ pointA: fixedPoint, bodyB: box, length: 150, stiffness: 0.7 });

const ground = Bodies.rectangle(400, 590, 810, 30, { isStatic: true });
World.add(engine.world, [box, rope, ground]);

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,

  `<!-- Demo 25 – Bridge Simulation -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Bridge</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Composites, Constraint, Bodies, World } = Matter;
const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600 }
});

const group = Matter.Body.nextGroup(true);
const bridge = Composites.stack(100, 300, 10, 1, 10, 10, (x, y) => {
  return Bodies.rectangle(x, y, 50, 20, { collisionFilter: { group } });
});
Composites.chain(bridge, 0.3, 0, -0.3, 0, { stiffness: 1, length: 0 });

World.add(engine.world, [
  bridge,
  Constraint.create({ pointA: { x: 80, y: 300 }, bodyB: bridge.bodies[0], pointB: { x: -25, y: 0 }, stiffness: 1 }),
  Constraint.create({ pointA: { x: 720, y: 300 }, bodyB: bridge.bodies[9], pointB: { x: 25, y: 0 }, stiffness: 1 })
]);

const ground = Bodies.rectangle(400, 590, 810, 30, { isStatic: true });
World.add(engine.world, ground);

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,

  `<!-- Demo 38 – Magnetic Attraction -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Matter.js – Magnetic Attraction</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js"></script>
  <style>body { margin: 0; }</style>
</head>
<body>
<canvas id="world"></canvas>
<script>
const { Engine, Render, Runner, Bodies, Body, World, Events } = Matter;
const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine,
  options: { width: 800, height: 600 }
});

const magnet = Bodies.circle(400, 300, 30, { isStatic: true });
const metal = Bodies.circle(600, 300, 30);
World.add(engine.world, [magnet, metal, Bodies.rectangle(400, 590, 810, 30, { isStatic: true })]);

Events.on(engine, 'beforeUpdate', () => {
  const force = {
    x: (magnet.position.x - metal.position.x) * 0.0001,
    y: (magnet.position.y - metal.position.y) * 0.0001
  };
  Body.applyForce(metal, metal.position, force);
});

// CRITICAL: Both Runner.run() and Render.run() are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine (REQUIRED for animation)
Render.run(render);          // ← Starts rendering
</script>
</body>
</html>`,
]

export const matterJsTrainingData = `
COMPREHENSIVE MATTER.JS PHYSICS ENGINE TRAINING DATA:

⚠️  CRITICAL: ELLIPSE/CIRCLE HANDLING:
// ALWAYS use Bodies.circle for any circular/elliptical shape
// Bodies.ellipse does NOT exist in Matter.js - this will cause errors
// Bodies.sphere does NOT exist in Matter.js - this will cause errors
// Calculate radius from ellipse dimensions:
const radius = Math.min(ellipseWidth, ellipseHeight) / 2;
const circleBody = Matter.Bodies.circle(centerX, centerY, radius, options);

// NEVER use these (they don't exist in Matter.js):
// Bodies.ellipse() ❌ DOES NOT EXIST
// bodies.ellipse() ❌ DOES NOT EXIST  
// bodies.sphere() ❌ DOES NOT EXIST
// Body.ellipse() ❌ DOES NOT EXIST

// CORRECT ELLIPSE CONVERSION:
if (shape.props?.geo === "ellipse" || shape.type === "ellipse") {
  const radius = Math.min(shape.props.w, shape.props.h) / 2;
  const circleBody = Matter.Bodies.circle(
    shape.x + (shape.props.w / 2), // Exact center X
    shape.y + (shape.props.h / 2), // Exact center Y  
    radius,                        // Calculated radius from ellipse
    {
      render: {
        fillStyle: shape.props.color || '#3498db',
        strokeStyle: shape.props.color || '#2980b9',
        lineWidth: 2
      }
    }
  );
}

⚠️  CRITICAL: SIMULATION STARTUP REQUIREMENTS:
// ALWAYS include ALL THREE components for working physics:
const { Engine, Render, Runner, Bodies, World } = Matter;

const engine = Engine.create();
const render = Render.create({ /* options */ });

// MUST include Runner.run() or simulation will be STATIC!
const runner = Runner.create();
Runner.run(runner, engine);  // ← THIS IS REQUIRED FOR ANIMATION
Render.run(render);

// WITHOUT Runner.run(), the simulation will be completely static!

1. EXACT SHAPE SIZING AND POSITIONING:
// Use exact pixel dimensions from JSON shape data
const exactShape = Matter.Bodies.rectangle(
  shape.x + (shape.props.w / 2), // Exact center X
  shape.y + (shape.props.h / 2), // Exact center Y  
  shape.props.w,                 // Exact width in pixels
  shape.props.h,                 // Exact height in pixels
  {
    render: {
      fillStyle: shape.props.color || '#3498db',
      strokeStyle: shape.props.color || '#2980b9',
      lineWidth: 2
    }
  }
);

2. COMPLETE WORKING TEMPLATE:
const { Engine, Render, Runner, Bodies, World, Mouse, MouseConstraint } = Matter;

const engine = Engine.create();
const render = Render.create({
  canvas: document.getElementById('world'),
  engine: engine,
  options: {
    width: 400,
    height: 300,
    wireframes: false,
    background: '#ffffff',
    showAngleIndicator: false,
    showVelocity: false
  }
});

// Create physics bodies
const ground = Bodies.rectangle(200, 290, 400, 20, { isStatic: true });
World.add(engine.world, [ground]);

// CRITICAL: Mouse interaction - DRAG ONLY (no click-to-create)
const mouse = Mouse.create(render.canvas);
const mouseConstraint = MouseConstraint.create(engine, {
  mouse: mouse,
  constraint: { stiffness: 0.2, render: { visible: false } }
});
World.add(engine.world, mouseConstraint);

// CRITICAL: Start the simulation - BOTH are required!
const runner = Runner.create();
Runner.run(runner, engine);  // ← Starts physics engine
Render.run(render);          // ← Starts rendering

3. MOUSE INTERACTION OPTIONS:
// Option A: DRAG ONLY (RECOMMENDED for clean previews)
const mouse = Mouse.create(render.canvas);
const mouseConstraint = MouseConstraint.create(engine, {
  mouse: mouse,
  constraint: { stiffness: 0.2, render: { visible: false } }
});
World.add(engine.world, mouseConstraint);

// Option B: NO MOUSE INTERACTION (for static previews)
// Simply don't include any mouse code

// Option C: NEVER USE - Click to create (causes unwanted shapes)
// ❌ DO NOT INCLUDE THIS IN GENERATED CODE:
// render.canvas.addEventListener('click', ...) // Creates unwanted shapes on every click

4. HAND-DRAWN SHAPE EXACT REPLICATION:
// For draw-type shapes, use exact path points
if (shape.type === 'draw' && shape.props.segments) {
  const points = shape.props.segments.flatMap(seg => seg.points || []);
  const vertices = points.map(p => ({ x: shape.x + p.x, y: shape.y + p.y }));
  const handDrawnBody = Matter.Bodies.fromVertices(
    shape.x + 50, shape.y + 50, 
    [vertices], 
    {
      render: {
        fillStyle: shape.props.color || '#e74c3c',
        strokeStyle: shape.props.color || '#c0392b',
        lineWidth: 3
      }
    }
  );
}

5. CENTERED VIEWPORT FOR PREVIEW:
// Center all content in preview panel
const allBodies = Matter.Composite.allBodies(engine.world);
if (allBodies.length > 0) {
  const bounds = Matter.Bounds.create(allBodies.map(body => body.bounds).flat());
  Matter.Render.lookAt(render, bounds, { x: 20, y: 20 });
}
`

// Training examples storage with localStorage persistence
let trainingExamples: TrainingExample[] = []

// Load training data on module initialization
if (typeof window !== "undefined") {
  const saved = localStorage.getItem("matterjs-training-data")
  if (saved) {
    try {
      trainingExamples = JSON.parse(saved)
      console.log("[TRAINING] Loaded training examples:", trainingExamples.length)
    } catch (error) {
      console.log("[TRAINING] Failed to load training data:", error)
      trainingExamples = []
    }
  }
}

export function addTrainingExample(example: TrainingExample) {
  trainingExamples.push(example)

  // Persist to localStorage - this data is preserved during canvas clear
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("matterjs-training-data", JSON.stringify(trainingExamples))
      console.log("[TRAINING] Training example saved:", example.id)
    } catch (error) {
      console.log("[TRAINING] Failed to save training data:", error)
    }
  }
}

export function loadTrainingExamples(): TrainingExample[] {
  return trainingExamples
}

export function searchTrainingExamples(query: string, features: string[]): TrainingExample[] {
  const results = trainingExamples.filter((example) => {
    const contextMatch = example.shapeContext.toLowerCase().includes(query.toLowerCase())
    const featureMatch = features.some((feature) => example.physicsFeatures.includes(feature))
    return contextMatch || featureMatch
  })

  console.log(`[TRAINING] Found ${results.length} similar training examples for query: "${query}"`)
  return results
}

export function getImageHash(imageBase64: string): string {
  let hash = 0
  for (let i = 0; i < imageBase64.length; i++) {
    const char = imageBase64.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(16)
}

export function clearTrainingData() {
  trainingExamples = []
  if (typeof window !== "undefined") {
    localStorage.removeItem("matterjs-training-data")
    console.log("[TRAINING] Training data cleared - this is separate from canvas clear")
  }
}

export function getTrainingStats() {
  const successful = trainingExamples.filter((ex) => ex.success).length
  const total = trainingExamples.length

  return {
    total,
    successful,
    successRate: total > 0 ? (successful / total) * 100 : 0,
    features: [...new Set(trainingExamples.flatMap((ex) => ex.physicsFeatures))],
  }
}

// Save conversation history for training
export function saveConversationHistory(generatedCode: string, context: string) {
  if (typeof window !== "undefined") {
    try {
      const timestamp = new Date().toISOString()
      const historyEntry = `
<!-- Generated: ${timestamp} -->
<!-- Context: ${context} -->
${generatedCode}

`

      const existingHistory = localStorage.getItem("convoHistory") || ""
      const newHistory = existingHistory + historyEntry

      localStorage.setItem("convoHistory", newHistory)
      console.log("[HISTORY] Conversation history saved")

      // Also create downloadable file
      const blob = new Blob([newHistory], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "convoHistory.txt"
      // Don't auto-download, just prepare for manual download
    } catch (error) {
      console.log("[HISTORY] Failed to save conversation history:", error)
    }
  }
}


