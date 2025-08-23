// lib/export/exportToMatter.ts

export function exportToMatter(shapes: any[], engine?: any, world?: any, Bodies?: any, Composite?: any, Matter?: any) {
  const bodies: any[] = [];
  const constraints: any[] = [];
  const anchorMap: { [key: string]: any } = {};
  const frictionZones: any[] = [];
  const waterZones: any[] = [];
  
  shapes.forEach(shape => {
    if (shape.type === 'dotted-path') {
      // Create anchor bodies along the dotted path
      const points = shape.props.points || [];
      points.forEach((point: any, index: number) => {
        const anchorId = `anchor_${shape.id}_${index}`;
        const absoluteX = shape.x + point.x;
        const absoluteY = shape.y + point.y;
        
        bodies.push({
          id: anchorId,
          type: 'anchor',
          x: absoluteX,
          y: absoluteY,
          radius: 2,
          options: {
            isStatic: true,
            isSensor: true,
            render: { visible: false }
          }
        });
        
        // Create anchor bodies in Matter.js world if available
        if (Bodies && Composite && world) {
          const anchorBody = Bodies.circle(absoluteX, absoluteY, 2, {
            isStatic: true,
            isSensor: true,
            render: { visible: false }
          });
          Composite.add(world, anchorBody);
          anchorMap[anchorId] = anchorBody;
        }
      });
    } else if (shape.type === 'friction-zone') {
      // Create friction zone bodies
      const zoneId = `friction_zone_${shape.id}`;
      const centerX = shape.x + (shape.props.w || 100) / 2;
      const centerY = shape.y + (shape.props.h || 100) / 2;
      const width = shape.props.w || 100;
      const height = shape.props.h || 100;
      
      // Get friction properties from shape
      const friction = shape.props.friction || 0.5;
      const frictionAir = shape.props.frictionAir || 0.01;
      const frictionStatic = shape.props.frictionStatic || 0.5;
      const frictionLevel = shape.props.frictionLevel || 'medium';
      
      bodies.push({
        id: zoneId,
        type: 'friction-zone',
        x: centerX,
        y: centerY,
        width: width,
        height: height,
        friction: friction,
        frictionAir: frictionAir,
        frictionStatic: frictionStatic,
        frictionLevel: frictionLevel
      });
      
      // Create friction zone body in Matter.js world if available
      if (Bodies && Composite && world && engine) {
        const frictionZoneBody = Bodies.rectangle(centerX, centerY, width, height, {
          isStatic: true,
          isSensor: true,
          label: 'friction-zone',
          render: { 
            visible: true,
            fillStyle: frictionLevel === 'light' ? 'rgba(135, 206, 235, 0.3)' :
                      frictionLevel === 'medium' ? 'rgba(255, 165, 0, 0.3)' :
                      'rgba(178, 34, 34, 0.3)',
            strokeStyle: frictionLevel === 'light' ? '#87CEEB' :
                        frictionLevel === 'medium' ? '#FFA500' :
                        '#B22222',
            lineWidth: 2
          },
          // Store friction properties on the body
          frictionProperties: {
            friction: friction,
            frictionAir: frictionAir,
            frictionStatic: frictionStatic,
            frictionLevel: frictionLevel
          }
        });
        
        Composite.add(world, frictionZoneBody);
        frictionZones.push(frictionZoneBody);
      }
    } else if (shape.type === 'water-zone') {
      // Create water zone bodies with buoyancy effects
      const zoneId = `water_zone_${shape.id}`;
      const centerX = shape.x + (shape.props.w || 100) / 2;
      const centerY = shape.y + (shape.props.h || 100) / 2;
      const width = shape.props.w || 100;
      const height = shape.props.h || 100;
      
      // Get water properties from shape
      const density = shape.props.density || 1.0;
      const buoyancy = shape.props.buoyancy || 0.016;
      const viscosity = shape.props.viscosity || 0.02;
      const waterDepth = shape.props.waterDepth || 'medium';
      
      bodies.push({
        id: zoneId,
        type: 'water-zone',
        x: centerX,
        y: centerY,
        width: width,
        height: height,
        density: density,
        buoyancy: buoyancy,
        viscosity: viscosity,
        waterDepth: waterDepth
      });
      
      // Create water zone body in Matter.js world if available
      if (Bodies && Composite && world && engine) {
        const waterZoneBody = Bodies.rectangle(centerX, centerY, width, height, {
          isStatic: true,
          isSensor: true,
          label: 'water-zone',
          render: { 
            visible: true,
            fillStyle: waterDepth === 'shallow' ? 'rgba(135, 206, 235, 0.4)' :
                      waterDepth === 'medium' ? 'rgba(70, 130, 180, 0.6)' :
                      'rgba(25, 25, 112, 0.8)',
            strokeStyle: waterDepth === 'shallow' ? '#4682B4' :
                        waterDepth === 'medium' ? '#2F4F4F' :
                        '#000080',
            lineWidth: 2
          },
          // Store water properties on the body
          waterProperties: {
            density: density,
            buoyancy: buoyancy,
            viscosity: viscosity,
            waterDepth: waterDepth
          }
        });
        
        Composite.add(world, waterZoneBody);
        waterZones.push(waterZoneBody);
      }
    } else if (shape.type === 'water-body') {
      // Create water body zones
      const zoneId = `water_body_${shape.id}`;
      const centerX = shape.x + (shape.props.w || 200) / 2;
      const centerY = shape.y + (shape.props.h || 150) / 2;
      const width = shape.props.w || 200;
      const height = shape.props.h || 150;
      
      // Get water properties from shape
      const density = shape.props.density || 1.0;
      const viscosity = shape.props.viscosity || 0.5;
      const buoyancy = shape.props.buoyancy || 0.8;
      const waterLevel = shape.props.waterLevel || 'normal';
      
      bodies.push({
        id: zoneId,
        type: 'water-body',
        x: centerX,
        y: centerY,
        width: width,
        height: height,
        density: density,
        viscosity: viscosity,
        buoyancy: buoyancy,
        waterLevel: waterLevel
      });
      
      // Create water body zone in Matter.js world if available
      if (Bodies && Composite && world && engine) {
        const waterZoneBody = Bodies.rectangle(centerX, centerY, width, height, {
          isStatic: true,
          isSensor: true,
          label: 'water-body',
          render: { 
            visible: true,
            fillStyle: waterLevel === 'light' ? 'rgba(224, 246, 255, 0.4)' :
                      waterLevel === 'normal' ? 'rgba(74, 144, 226, 0.6)' :
                      'rgba(30, 58, 138, 0.8)',
            strokeStyle: waterLevel === 'light' ? '#87CEEB' :
                        waterLevel === 'normal' ? '#2E5BBA' :
                        '#1E40AF',
            lineWidth: 3
          },
          // Store water properties on the body
          waterProperties: {
            density: density,
            viscosity: viscosity,
            buoyancy: buoyancy,
            waterLevel: waterLevel
          }
        });
        
        Composite.add(world, waterZoneBody);
        waterZones.push(waterZoneBody);
      }
    } else if (shape.type === 'metallic-ball') {
      // Create metallic ball (circle) bodies with material properties
      // Use w/h properties if available, fallback to radius
      const radius = shape.props.radius || Math.min(shape.props.w || 60, shape.props.h || 60) / 2;
      const centerX = shape.x + radius;
      // Ensure Y coordinate is within visible canvas area (minimum 50px from top)
      const centerY = Math.max(50 + radius, shape.y + radius);
      const material = shape.props.material || 'steel';
      
      // Material property mappings
      const materialProperties = {
        wood: { density: 0.0006, restitution: 0.5, friction: 0.4, color: '#8B4513' },
        steel: { density: 0.008, restitution: 0.3, friction: 0.6, color: '#C0C0C0' },
        aluminum: { density: 0.003, restitution: 0.4, friction: 0.3, color: '#A8A8A8' },
        copper: { density: 0.009, restitution: 0.2, friction: 0.5, color: '#B87333' },
        iron: { density: 0.007, restitution: 0.3, friction: 0.7, color: '#696969' }
      };
      
      const props = materialProperties[material] || materialProperties.steel;
      
      bodies.push({
        id: `metallic_ball_${shape.id}`,
        type: 'metallic-ball',
        x: centerX,
        y: centerY,
        radius: radius,
        material: material,
        density: props.density,
        restitution: props.restitution,
        friction: props.friction
      });
      
      // Create metallic ball body in Matter.js world if available
      if (Bodies && Composite && world) {
        const ballBody = Bodies.circle(centerX, centerY, radius, {
          density: props.density,
          restitution: props.restitution,
          friction: props.friction,
          render: {
            fillStyle: props.color,
            strokeStyle: props.color + 'aa',
            lineWidth: 2
          }
        });
        
        Composite.add(world, ballBody);
      }
    } else if (shape.type === 'physics-rectangle') {
      // Create physics rectangle bodies with material properties
      const centerX = shape.x + (shape.props.w || 100) / 2;
      const width = shape.props.w || 100;
      const height = shape.props.h || 100;
      // Ensure Y coordinate is within visible canvas area (minimum 50px from top)
      const centerY = Math.max(50 + height/2, shape.y + height / 2);
      const material = shape.props.material || 'steel';
      
      // Material property mappings
      const materialProperties = {
        wood: { density: 0.0006, restitution: 0.5, friction: 0.4, color: '#8B4513' },
        steel: { density: 0.008, restitution: 0.3, friction: 0.6, color: '#C0C0C0' },
        aluminum: { density: 0.003, restitution: 0.4, friction: 0.3, color: '#A8A8A8' },
        copper: { density: 0.009, restitution: 0.2, friction: 0.5, color: '#B87333' },
        iron: { density: 0.007, restitution: 0.3, friction: 0.7, color: '#696969' }
      };
      
      const props = materialProperties[material] || materialProperties.steel;
      
      bodies.push({
        id: `physics_rectangle_${shape.id}`,
        type: 'physics-rectangle',
        x: centerX,
        y: centerY,
        width: width,
        height: height,
        material: material,
        density: props.density,
        restitution: props.restitution,
        friction: props.friction
      });
      
      // Create physics rectangle body in Matter.js world if available
      if (Bodies && Composite && world) {
        const rectBody = Bodies.rectangle(centerX, centerY, width, height, {
          density: props.density,
          restitution: props.restitution,
          friction: props.friction,
          render: {
            fillStyle: props.color,
            strokeStyle: props.color + 'aa',
            lineWidth: 2
          }
        });
        
        Composite.add(world, rectBody);
      }
    } else if (shape.type === 'physics-polygon') {
      // Create physics polygon bodies with material properties
      const centerX = shape.x + (shape.props.w || 100) / 2;
      const width = shape.props.w || 100;
      const height = shape.props.h || 100;
      // Ensure Y coordinate is within visible canvas area (minimum 50px from top)
      const centerY = Math.max(50 + height/2, shape.y + height / 2);
      const sides = shape.props.sides || 6;
      const material = shape.props.material || 'steel';
      
      // Material property mappings
      const materialProperties = {
        wood: { density: 0.0006, restitution: 0.5, friction: 0.4, color: '#8B4513' },
        steel: { density: 0.008, restitution: 0.3, friction: 0.6, color: '#C0C0C0' },
        aluminum: { density: 0.003, restitution: 0.4, friction: 0.3, color: '#A8A8A8' },
        copper: { density: 0.009, restitution: 0.2, friction: 0.5, color: '#B87333' },
        iron: { density: 0.007, restitution: 0.3, friction: 0.7, color: '#696969' }
      };
      
      const props = materialProperties[material] || materialProperties.steel;
      
      bodies.push({
        id: `physics_polygon_${shape.id}`,
        type: 'physics-polygon',
        x: centerX,
        y: centerY,
        width: width,
        height: height,
        sides: sides,
        material: material,
        density: props.density,
        restitution: props.restitution,
        friction: props.friction
      });
      
      // Create physics polygon body in Matter.js world if available
      if (Bodies && Composite && world) {
        const radius = Math.min(width, height) / 2;
        const polygonBody = Bodies.polygon(centerX, centerY, sides, radius, {
          density: props.density,
          restitution: props.restitution,
          friction: props.friction,
          render: {
            fillStyle: props.color,
            strokeStyle: props.color + 'aa',
            lineWidth: 2
          }
        });
        
        Composite.add(world, polygonBody);
      }
    }
  });
  
  // Add collision detection for friction zones if Matter.js is available
  if (frictionZones.length > 0 && Matter && engine && Composite) {
    const originalBodiesInZones = new Map();
    
    Matter.Events.on(engine, 'beforeUpdate', () => {
      const allBodies = Composite.allBodies(world);
      const dynamicBodies = allBodies.filter((body: any) => 
        !body.isStatic && !body.isSensor && body.label !== 'friction-zone'
      );
      
      dynamicBodies.forEach((body: any) => {
        let inAnyZone = false;
        let currentZone: any = null;
        
        // Check if body is in any friction zone
        frictionZones.forEach((zone: any) => {
          const dx = Math.abs(body.position.x - zone.position.x);
          const dy = Math.abs(body.position.y - zone.position.y);
          const halfWidth = (zone.bounds.max.x - zone.bounds.min.x) / 2;
          const halfHeight = (zone.bounds.max.y - zone.bounds.min.y) / 2;
          
          if (dx < halfWidth && dy < halfHeight) {
            inAnyZone = true;
            currentZone = zone;
          }
        });
        
        if (inAnyZone && currentZone) {
          // Store original friction if not already stored
          if (!originalBodiesInZones.has(body.id)) {
            originalBodiesInZones.set(body.id, {
              friction: body.friction,
              frictionAir: body.frictionAir,
              frictionStatic: body.frictionStatic
            });
          }
          
          // Apply zone friction properties
          const zoneProps = currentZone.frictionProperties;
          body.friction = zoneProps.friction;
          body.frictionAir = zoneProps.frictionAir;
          body.frictionStatic = zoneProps.frictionStatic;
          
        } else if (originalBodiesInZones.has(body.id)) {
          // Restore original friction properties when leaving zone
          const original = originalBodiesInZones.get(body.id);
          body.friction = original.friction;
          body.frictionAir = original.frictionAir;
          body.frictionStatic = original.frictionStatic;
          originalBodiesInZones.delete(body.id);
        }
      });
    });
    
    console.log('[PHYSICS] Friction zones created:', frictionZones.length);
  }
  
  // Add collision detection for water zones with buoyancy effects if Matter.js is available
  if (waterZones.length > 0 && Matter && engine && Composite) {
    const originalBodiesInWater = new Map();
    
    Matter.Events.on(engine, 'beforeUpdate', () => {
      const allBodies = Composite.allBodies(world);
      const dynamicBodies = allBodies.filter((body: any) => 
        !body.isStatic && !body.isSensor && 
        body.label !== 'water-zone' && body.label !== 'friction-zone'
      );
      
      dynamicBodies.forEach((body: any) => {
        let inAnyWaterZone = false;
        let currentWaterZone: any = null;
        
        // Check if body is in any water zone
        waterZones.forEach((zone: any) => {
          const dx = Math.abs(body.position.x - zone.position.x);
          const dy = Math.abs(body.position.y - zone.position.y);
          const halfWidth = (zone.bounds.max.x - zone.bounds.min.x) / 2;
          const halfHeight = (zone.bounds.max.y - zone.bounds.min.y) / 2;
          
          if (dx < halfWidth && dy < halfHeight) {
            inAnyWaterZone = true;
            currentWaterZone = zone;
          }
        });
        
        if (inAnyWaterZone && currentWaterZone) {
          // Store original properties if not already stored
          if (!originalBodiesInWater.has(body.id)) {
            originalBodiesInWater.set(body.id, {
              frictionAir: body.frictionAir,
              density: body.density,
              restitution: body.restitution
            });
          }
          
          // Apply water effects
          const waterProps = currentWaterZone.waterProperties;
          
          // Increase air friction to simulate water resistance
          body.frictionAir = Math.min(body.frictionAir + waterProps.viscosity, 0.1);
          
          // Apply buoyancy force (upward force opposing gravity)
          const buoyancyForce = {
            x: 0,
            y: -waterProps.buoyancy * body.mass
          };
          
          // Apply the buoyancy force
          if (Matter.Body) {
            Matter.Body.applyForce(body, body.position, buoyancyForce);
          }
          
          // Modify density for realistic floating effects
          if (body.density > waterProps.density) {
            // Object is denser than water, sinks but with buoyancy
            const densityRatio = waterProps.density / body.density;
            const modifiedGravity = {
              x: 0,
              y: engine.world.gravity.y * (1 - densityRatio * waterProps.buoyancy * 10)
            };
            
            // Apply modified gravity
            if (Matter.Body) {
              Matter.Body.applyForce(body, body.position, {
                x: modifiedGravity.x * body.mass,
                y: modifiedGravity.y * body.mass
              });
            }
          } else {
            // Object is less dense than water, should float
            const floatForce = {
              x: 0,
              y: -waterProps.buoyancy * body.mass * 2
            };
            
            if (Matter.Body) {
              Matter.Body.applyForce(body, body.position, floatForce);
            }
          }
          
        } else if (originalBodiesInWater.has(body.id)) {
          // Restore original properties when leaving water zone
          const original = originalBodiesInWater.get(body.id);
          body.frictionAir = original.frictionAir;
          body.density = original.density;
          body.restitution = original.restitution;
          originalBodiesInWater.delete(body.id);
        }
      });
    });
    
    console.log('[PHYSICS] Water zones created:', waterZones.length);
  }
  
  // Add buoyancy physics for water bodies if Matter.js is available
  if (waterZones.length > 0 && Matter && engine && Composite) {
    const originalBodiesInWater = new Map();
    
    Matter.Events.on(engine, 'beforeUpdate', () => {
      const allBodies = Composite.allBodies(world);
      const dynamicBodies = allBodies.filter((body: any) => 
        !body.isStatic && !body.isSensor && body.label !== 'water-body'
      );
      
      dynamicBodies.forEach((body: any) => {
        let inAnyWater = false;
        let currentWater: any = null;
        
        // Check if body is in any water zone
        waterZones.forEach((water: any) => {
          const dx = Math.abs(body.position.x - water.position.x);
          const dy = Math.abs(body.position.y - water.position.y);
          const halfWidth = (water.bounds.max.x - water.bounds.min.x) / 2;
          const halfHeight = (water.bounds.max.y - water.bounds.min.y) / 2;
          
          if (dx < halfWidth && dy < halfHeight) {
            inAnyWater = true;
            currentWater = water;
          }
        });
        
        if (inAnyWater && currentWater) {
          // Store original properties if not already stored
          if (!originalBodiesInWater.has(body.id)) {
            originalBodiesInWater.set(body.id, {
              friction: body.friction,
              frictionAir: body.frictionAir,
              density: body.density
            });
          }
          
          // Apply water physics
          const waterProps = currentWater.waterProperties;
          
          // Increase friction to simulate water viscosity
          body.friction = Math.min(1.0, body.friction + waterProps.viscosity * 0.5);
          body.frictionAir = Math.min(1.0, body.frictionAir + waterProps.viscosity * 0.3);
          
          // Apply buoyancy force (upward force opposing gravity)
          const buoyancyForce = waterProps.buoyancy * body.mass * Math.abs(world.gravity.y || 0.8);
          const bodyDensity = body.density || 0.001;
          const densityRatio = waterProps.density / bodyDensity;
          
          // Calculate buoyancy based on density difference
          let finalBuoyancy = buoyancyForce * densityRatio;
          
          // Objects denser than water sink, lighter objects float
          if (densityRatio > 1) {
            finalBuoyancy *= 1.2; // Extra buoyancy for dense objects in dense water
          } else {
            finalBuoyancy *= 0.8; // Reduced buoyancy for light objects
          }
          
          // Apply upward buoyancy force
          Matter.Body.applyForce(body, body.position, {
            x: 0,
            y: -finalBuoyancy
          });
          
          // Add water resistance (drag)
          const velocityDamping = 1 - (waterProps.viscosity * 0.1);
          Matter.Body.setVelocity(body, {
            x: body.velocity.x * velocityDamping,
            y: body.velocity.y * velocityDamping
          });
          
        } else if (originalBodiesInWater.has(body.id)) {
          // Restore original properties when leaving water
          const original = originalBodiesInWater.get(body.id);
          body.friction = original.friction;
          body.frictionAir = original.frictionAir;
          body.density = original.density;
          originalBodiesInWater.delete(body.id);
        }
      });
    });
    
    console.log('[PHYSICS] Water bodies created with buoyancy:', waterZones.length);
  }
  
    return { bodies, constraints, anchorMap, frictionZones, waterZones };
}

export function connectBodiesToPathAnchors(
  allBodies: any[], 
  shapeData: any[], 
  anchorBodies: any[], 
  world: any, 
  options: any = {},
  Constraint?: any,
  Composite?: any
) {
  if (!Constraint || !Composite) return;
  
  const steerableBodies = allBodies.filter(body => 
    !body.isStatic && !body.isSensor && body.label !== 'anchor'
  );
  
  // This function would connect bodies to path anchors for steering
  // Implementation would depend on the specific steering logic needed
  
  console.log('[PHYSICS] Steering connection attempted for', steerableBodies.length, 'bodies');
}
