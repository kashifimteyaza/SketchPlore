/**
 * TLDRAW Shape Detection Debug Script
 * 
 * This script helps debug why triangles and other shapes aren't being detected.
 * Add this to your browser console or component to inspect shape data.
 */

// Function to debug all shapes in the current tldraw editor
function debugTldrawShapes(editor) {
  console.log("🔍 TLDRAW SHAPE DEBUG TOOL");
  console.log("==========================");
  
  const allShapes = editor.getCurrentPageShapes();
  console.log(`Found ${allShapes.length} total shapes on canvas`);
  
  allShapes.forEach((shape, index) => {
    console.log(`\n📝 Shape ${index + 1}:`);
    console.log(`   ID: ${shape.id}`);
    console.log(`   Type: "${shape.type}"`);
    console.log(`   Geometry: "${shape.props?.geo || 'N/A'}"`);
    console.log(`   Position: (${shape.x}, ${shape.y})`);
    console.log(`   Size: ${shape.props?.w || 'N/A'} x ${shape.props?.h || 'N/A'}`);
    console.log(`   Color: ${shape.props?.color || 'N/A'}`);
    console.log(`   Fill: ${shape.props?.fill || 'N/A'}`);
    console.log(`   Props:`, Object.keys(shape.props || {}));
    console.log(`   Full props:`, shape.props);
    
    // Check for specific triangle detection
    if (shape.type === "geo") {
      if (shape.props?.geo === "triangle") {
        console.log("   ✅ TRIANGLE DETECTED! This should work.");
      } else if (shape.props?.geo && shape.props.geo !== "rectangle" && shape.props.geo !== "ellipse") {
        console.log(`   ⚠️  Unknown geometry: "${shape.props.geo}" - this might be the issue!`);
      }
    }
  });
  
  // Check for common triangle geometry names
  const possibleTriangleNames = [
    "triangle", "tri", "Triangle", "TRIANGLE", 
    "polygon", "arrow-up", "arrow-down", "caret"
  ];
  
  console.log("\n🔍 Checking for possible triangle geometry names:");
  possibleTriangleNames.forEach(name => {
    const found = allShapes.find(s => s.props?.geo === name);
    if (found) {
      console.log(`   Found shape with geo="${name}"!`);
    }
  });
  
  // Group by shape type and geometry
  const shapeStats = {};
  allShapes.forEach(shape => {
    const key = shape.type + (shape.props?.geo ? `:${shape.props.geo}` : '');
    shapeStats[key] = (shapeStats[key] || 0) + 1;
  });
  
  console.log("\n📊 Shape Statistics:");
  Object.entries(shapeStats).forEach(([type, count]) => {
    console.log(`   ${type}: ${count}`);
  });
  
  return allShapes;
}

// Function to debug selected shapes only
function debugSelectedShapes(editor) {
  console.log("🎯 SELECTED SHAPES DEBUG");
  console.log("========================");
  
  const selectedShapeIds = editor.getSelectedShapeIds();
  console.log(`Selected shape IDs:`, selectedShapeIds);
  
  if (selectedShapeIds.length === 0) {
    console.log("⚠️  No shapes selected! Select some shapes first.");
    return [];
  }
  
  const selectedShapes = selectedShapeIds.map(id => editor.getShape(id)).filter(Boolean);
  
  selectedShapes.forEach((shape, index) => {
    console.log(`\n🎯 Selected Shape ${index + 1}:`);
    console.log(`   Type: "${shape.type}"`);
    console.log(`   Geometry: "${shape.props?.geo || 'N/A'}"`);
    console.log(`   Full shape:`, shape);
  });
  
  return selectedShapes;
}

// Function to test the SketchPlore shape analysis
function testSketchPloreAnalysis(editor) {
  console.log("🧪 TESTING SKETCHPLORE ANALYSIS");
  console.log("================================");
  
  const selectedShapeIds = editor.getSelectedShapeIds();
  const shapes = selectedShapeIds.map(id => editor.getShape(id)).filter(Boolean);
  
  if (shapes.length === 0) {
    console.log("⚠️  No shapes selected! Select some shapes first.");
    return;
  }
  
  // Simulate what SketchPlore does
  shapes.forEach((shape, index) => {
    console.log(`\n🔬 Analyzing shape ${index + 1} for SketchPlore:`);
    
    if (shape.type === "geo") {
      const geo = shape.props?.geo;
      console.log(`   Geometry check: "${geo}"`);
      
      if (geo === "triangle") {
        console.log("   ✅ Would be detected as TRIANGLE (fulcrum_physics)");
      } else if (geo === "rectangle") {
        console.log("   ✅ Would be detected as RECTANGLE (box/platform/wall physics)");
      } else if (geo === "ellipse" || geo === "circle") {
        console.log("   ✅ Would be detected as CIRCLE (ball_physics)");
      } else {
        console.log(`   ❌ Would NOT be detected! Unknown geometry: "${geo}"`);
        console.log("   💡 This is likely why your triangles aren't working!");
      }
    } else {
      console.log(`   Shape type: "${shape.type}" (not geo)`);
      if (shape.type === "draw") {
        console.log("   ✅ Would be detected as HAND-DRAWN shape");
      } else if (shape.type === "text") {
        console.log("   ✅ Would be detected as TEXT");
      } else if (shape.type === "arrow") {
        console.log("   ✅ Would be detected as ARROW");
      } else if (shape.type === "line") {
        console.log("   ✅ Would be detected as LINE");
      } else {
        console.log(`   ❓ Unknown shape type: "${shape.type}"`);
      }
    }
  });
}

// Export for use in your component
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { debugTldrawShapes, debugSelectedShapes, testSketchPloreAnalysis };
}

console.log(`
🚀 TLDRAW SHAPE DEBUG TOOL LOADED!

To use in your browser console or component:

1. Debug all shapes:
   debugTldrawShapes(editor)

2. Debug only selected shapes:
   debugSelectedShapes(editor) 

3. Test SketchPlore analysis:
   testSketchPloreAnalysis(editor)

Instructions:
1. Draw some shapes in TLDRAW (including triangles)
2. Run one of the debug functions above
3. Look for any geometry names that don't match "triangle", "rectangle", "ellipse"
4. Report what you find!
`);
