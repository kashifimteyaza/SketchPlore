// Example of how to use exportToMatter and connectBodiesToPathAnchors
// This shows the complete integration for steering objects along dotted paths

import { exportToMatter, connectBodiesToPathAnchors } from "@/lib/export/exportToMatter";
import Matter from 'matter-js';

// Example usage in your simulation setup:
function setupPhysicsWithSteering(editor) {
  // 1. Export all shapes from Tldraw to physics format
  const { bodies, constraints, anchorMap } = exportToMatter(editor.store.allShapes());
  
  // 2. Create Matter.js bodies from the exported data
  const matterBodies = bodies.map(b => {
    if (b.type === 'circle') {
      return Matter.Bodies.circle(b.x, b.y, b.radius, b.options);
    } else if (b.type === 'anchor') {
      return Matter.Bodies.circle(b.x, b.y, b.radius, b.options);
    }
    // Add more body types as needed
  });
  
  // 3. Create ID mapping for constraints
  const idToBody = {};
  bodies.forEach((b, i) => {
    if (b.id) idToBody[b.id] = matterBodies[i];
  });
  
  // 4. Create Matter.js constraints for the dotted paths
  const matterConstraints = constraints.map(c =>
    Matter.Constraint.create({
      bodyA: idToBody[c.bodyAId],
      bodyB: idToBody[c.bodyBId],
      ...c.options
    })
  );
  
  // 5. Identify anchor bodies for steering
  const anchorBodies = bodies
    .map((b, i) => ({ body: matterBodies[i], id: b.id }))
    .filter(b => b.id && b.id.startsWith('anchor_'));
  
  // 6. Add all bodies and constraints to the world
  Matter.Composite.add(world, [...matterBodies, ...matterConstraints]);
  
  // 7. IMPORTANT: Connect steerable objects to the nearest anchors
  // This is what makes the dotted paths actually steer the objects!
  connectBodiesToPathAnchors(matterBodies, bodies, anchorBodies, world, {
    stiffness: 0.5,  // Adjust for stronger/weaker steering
    render: { strokeStyle: '#0066ff', lineWidth: 1 }  // Visual feedback
  });
  
  return { matterBodies, matterConstraints, anchorBodies };
}

// Alternative: Call steering connection after objects are already in the world
function addSteeringToExistingSimulation(editor, world, existingBodies) {
  const { bodies, constraints, anchorMap } = exportToMatter(editor.store.allShapes());
  
  // Find anchor bodies that were created from dotted paths
  const anchorBodies = bodies
    .filter(b => b.id && b.id.startsWith('anchor_'))
    .map(b => {
      // Find the corresponding Matter.js body in your existing simulation
      const matterBody = existingBodies.find(mb => 
        Math.abs(mb.position.x - b.x) < 5 && Math.abs(mb.position.y - b.y) < 5
      );
      return { body: matterBody, id: b.id };
    })
    .filter(ab => ab.body); // Only include found bodies
  
  // Connect existing objects to path anchors
  connectBodiesToPathAnchors(existingBodies, bodies, anchorBodies, world);
}

export { setupPhysicsWithSteering, addSteeringToExistingSimulation };
