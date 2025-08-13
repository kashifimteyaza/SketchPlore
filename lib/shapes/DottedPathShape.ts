import React from 'react'
import { TLBaseShape, ShapeUtil, SVGContainer, Rectangle2d } from 'tldraw'

// Define the dotted path shape type
export type DottedPathShape = TLBaseShape<
  'dotted-path',
  {
    points: { x: number; y: number }[]
    hasArrow?: boolean
  }
>

export class DottedPathShapeUtil extends ShapeUtil<DottedPathShape> {
  static override type = 'dotted-path' as const

  getDefaultProps(): DottedPathShape['props'] {
    return {
      points: [ { x: 0, y: 0 }, { x: 40, y: 0 } ],
      hasArrow: true,
    }
  }

  // Required for hit-testing and bounds
  getGeometry(shape: DottedPathShape) {
    const { points } = shape.props;
    if (!points || points.length === 0) {
      return new Rectangle2d({ x: 0, y: 0, width: 10, height: 10, isFilled: false });
    }
    let minX = points[0].x, minY = points[0].y, maxX = points[0].x, maxY = points[0].y;
    for (const pt of points) {
      if (pt.x < minX) minX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y > maxY) maxY = pt.y;
    }
    const padding = 10; // Add padding for better selection
    return new Rectangle2d({
      x: minX - padding,
      y: minY - padding,
      width: Math.max(20, maxX - minX + padding * 2),
      height: Math.max(20, maxY - minY + padding * 2),
      isFilled: false,
    });
  }

  // Selection indicator (outline)
  indicator(shape: DottedPathShape) {
    const { points } = shape.props;
    if (!points || points.length < 2) return null;
    
    const minX = Math.min(...points.map(pt => pt.x));
    const minY = Math.min(...points.map(pt => pt.y));
    const maxX = Math.max(...points.map(pt => pt.x));
    const maxY = Math.max(...points.map(pt => pt.y));
    const padding = 10;
    
    return React.createElement('rect', {
      x: minX - padding,
      y: minY - padding,
      width: Math.max(20, maxX - minX + padding * 2),
      height: Math.max(20, maxY - minY + padding * 2),
      fill: 'none',
      stroke: 'var(--color-selected)',
      strokeWidth: 1,
      strokeDasharray: '2 2',
    });
  }

  // Render the dotted path as SVG
  component(shape: DottedPathShape) {
    const { points, hasArrow } = shape.props;
    if (points.length < 2) return null;
    
    const pathData = points.map((pt, i) => (i === 0 ? `M${pt.x},${pt.y}` : `L${pt.x},${pt.y}`)).join(' ');
    const last = points[points.length - 1];
    const prev = points[points.length - 2];
    
    // Arrowhead calculation
    let arrow = null;
    if (hasArrow && prev && last) {
      const dx = last.x - prev.x;
      const dy = last.y - prev.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0) {
        const ux = dx / len;
        const uy = dy / len;
        const size = 8;
        const angle = Math.PI / 6;
        const left = {
          x: last.x - size * (ux * Math.cos(angle) - uy * Math.sin(angle)),
          y: last.y - size * (uy * Math.cos(angle) + ux * Math.sin(angle)),
        };
        const right = {
          x: last.x - size * (ux * Math.cos(-angle) - uy * Math.sin(-angle)),
          y: last.y - size * (uy * Math.cos(-angle) + ux * Math.sin(-angle)),
        };
        arrow = React.createElement('polyline', {
          points: `${last.x},${last.y} ${left.x},${left.y} ${last.x},${last.y} ${right.x},${right.y}`,
          stroke: '#0066ff',
          strokeWidth: 2,
          fill: 'none',
        });
      }
    }
    
    return React.createElement(SVGContainer, null,
      React.createElement('path', { 
        d: pathData, 
        stroke: '#0066ff', 
        strokeWidth: 2, 
        fill: 'none', 
        strokeDasharray: '4 4' 
      }),
      arrow
    );
  }
}

export default DottedPathShapeUtil
