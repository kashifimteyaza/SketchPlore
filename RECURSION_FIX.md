# Quick Test Guide for Enhanced Material Brush Tool

## ✅ **Recursion Bug Fixed**

The "too much recursion" error has been resolved. The problem was in the `getGeometry` methods of the new shape components, which were incorrectly calling `this.editor.getShapeGeometry(shape)`, creating an infinite loop.

### **What was Fixed:**

**Before (causing recursion):**
```typescript
getGeometry(shape: PhysicsRectangleShape) {
  return this.editor.getShapeGeometry(shape)  // ❌ Infinite recursion
}
```

**After (fixed):**
```typescript
getGeometry(shape: PhysicsRectangleShape) {
  return new Rectangle2d({                    // ✅ Direct geometry return
    width: shape.props.w,
    height: shape.props.h,
    isFilled: true,
  })
}
```

## 🧪 **How to Test Multi-Shape Creation**

1. **Open the app** at http://localhost:3001
2. **Activate Material Brush** - Click the brush icon in the toolbar
3. **Select Material** - Use the first dropdown (Steel/Aluminum/Copper/Iron)
4. **Select Shape Type** - Use the second dropdown (Circle/Rectangle/Polygon/Trapezoid)
5. **Create Shapes** - Drag on the canvas to create different shape types

### **Expected Results:**

#### **Circle (Original Behavior):**
- Creates round metallic balls with gradient appearance
- Material-specific coloring

#### **Rectangle (New):**
- Creates rectangular blocks
- Shows material color with "RECT" label
- Displays material symbol (Fe, Al, Cu)

#### **Polygon (New):**
- Creates hexagonal (6-sided) shapes
- Shows material color with "6-GON" label
- Uses SVG path rendering

#### **Trapezoid (Current):**
- Creates rectangles (same as rectangle for now)
- Can be enhanced later with angled edges

## 🎯 **Visual Verification Checklist:**

✅ **No more recursion errors**
✅ **Shape type dropdown appears in toolbar**
✅ **Material dropdown still works**
✅ **Different shapes render with different appearances**
✅ **All shapes have material-specific properties**
✅ **Console shows correct shape type logging**

## 🔧 **Debug Information:**

The console should show:
```
[MATERIAL BRUSH] Tool activated
[MATERIAL BRUSH] Switched to [material]
[MATERIAL BRUSH] Switched to [shape] shape
[MATERIAL BRUSH] Created [material] [shape] at (x, y) with size WxH
```

## 📝 **Current Shape Types Registered:**

- `metallic-ball` - Circle physics bodies
- `physics-rectangle` - Rectangle physics bodies  
- `physics-polygon` - Polygon physics bodies
- `dotted-path` - Constraint connectors

All shapes now work without recursion errors and should create successfully when dragging on the canvas with the Material Brush tool active.
