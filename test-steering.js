// Test file to verify dotted path steering integration
// This demonstrates how the steering should work in practice

console.log('🧪 Testing dotted path steering integration...');

// Mock shapes data that would come from Tldraw
const mockShapes = [
  // Metallic ball
  {
    id: 'ball_1',
    type: 'metallic-ball',
    x: 100,
    y: 100,
    props: {
      w: 40,
      h: 40,
      density: 0.8,
      restitution: 0.6,
      friction: 0.4
    }
  },
  // Dotted path
  {
    id: 'path_1',
    type: 'dotted-path',
    x: 50,
    y: 200,
    props: {
      points: [
        { x: 0, y: 0 },
        { x: 100, y: 50 },
        { x: 200, y: 0 },
        { x: 300, y: -50 }
      ]
    }
  }
];

// Test the export function
try {
  const { exportToMatter, connectBodiesToPathAnchors } = require('./lib/export/exportToMatter');
  
  console.log('✅ Export utilities loaded successfully');
  
  // Test exporting shapes
  const { bodies, constraints, anchorMap } = exportToMatter(mockShapes);
  
  console.log('📊 Export results:');
  console.log('  - Bodies:', bodies.length);
  console.log('  - Constraints:', constraints.length);
  console.log('  - Anchors:', Object.keys(anchorMap).length);
  
  // Check for expected results
  const ballBodies = bodies.filter(b => b.type === 'circle' && !b.id?.startsWith('anchor_'));
  const anchorBodies = bodies.filter(b => b.id && b.id.startsWith('anchor_'));
  
  console.log('  - Ball bodies:', ballBodies.length);
  console.log('  - Anchor bodies:', anchorBodies.length);
  
  if (ballBodies.length > 0 && anchorBodies.length > 0) {
    console.log('✅ Dotted path steering setup looks correct!');
    console.log('   The steering will connect balls to the nearest anchor points.');
  } else {
    console.log('⚠️ Expected bodies not found. Check shape types and export logic.');
  }
  
} catch (error) {
  console.log('❌ Error testing export utilities:', error.message);
  console.log('   Make sure the export utilities are properly integrated.');
}

console.log('🏁 Test complete!');
