import * as THREE from 'three';

export class ParticleSystem {
  constructor(scene, count = 5000) {
    this.scene = scene;
    this.count = count;
    this.particles = null;
    this.geometry = null;
    this.material = null;
    
    this.targetPositions = new Float32Array(count * 3);
    this.currentPositions = new Float32Array(count * 3);
    this.velocities = new Float32Array(count * 3); // For fireworks
    
    this.color = new THREE.Color(0xffffff);
    this.template = 'heart';
    this.scale = 1.0;
    this.baseScale = 1.0; // Controlled by hands
    
    this.init();
  }

  init() {
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.currentPositions, 3));
    
    this.material = new THREE.PointsMaterial({
      color: this.color,
      size: 0.05,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    this.particles = new THREE.Points(this.geometry, this.material);
    this.scene.add(this.particles);
    
    this.setTemplate('heart');
  }

  setTemplate(name) {
    this.template = name;
    const positions = this.targetPositions;
    
    if (name === 'heart') {
      for (let i = 0; i < this.count; i++) {
        const t = Math.random() * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const z = (Math.random() - 0.5) * 2; // Thickness
        
        // Scale down
        positions[i * 3] = x * 0.1;
        positions[i * 3 + 1] = y * 0.1;
        positions[i * 3 + 2] = z;
      }
    } else if (name === 'flower') {
      for (let i = 0; i < this.count; i++) {
        const angle = i * 137.5 * (Math.PI / 180);
        const r = 0.05 * Math.sqrt(i);
        const x = r * Math.cos(angle);
        const y = r * Math.sin(angle);
        const z = (Math.random() - 0.5) * 0.5 + Math.sin(r * 5) * 0.5;
        
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
      }
    } else if (name === 'saturn') {
      for (let i = 0; i < this.count; i++) {
        if (i < this.count * 0.7) {
          // Planet
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos((Math.random() * 2) - 1);
          const r = 1.5;
          
          positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
          positions[i * 3 + 2] = r * Math.cos(phi);
        } else {
          // Ring
          const angle = Math.random() * Math.PI * 2;
          const r = 2.5 + Math.random() * 1.5;
          
          positions[i * 3] = r * Math.cos(angle);
          positions[i * 3 + 1] = (Math.random() - 0.5) * 0.1;
          positions[i * 3 + 2] = r * Math.sin(angle);
        }
      }
    } else if (name === 'sphere') {
       for (let i = 0; i < this.count; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos((Math.random() * 2) - 1);
          const r = 2;
          
          positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
          positions[i * 3 + 2] = r * Math.cos(phi);
       }
    } else if (name === 'fireworks') {
      // Reset to center for explosion
      for (let i = 0; i < this.count; i++) {
        this.currentPositions[i * 3] = 0;
        this.currentPositions[i * 3 + 1] = 0;
        this.currentPositions[i * 3 + 2] = 0;
        
        // Random velocity
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);
        const speed = 0.05 + Math.random() * 0.05;
        
        this.velocities[i * 3] = speed * Math.sin(phi) * Math.cos(theta);
        this.velocities[i * 3 + 1] = speed * Math.sin(phi) * Math.sin(theta);
        this.velocities[i * 3 + 2] = speed * Math.cos(phi);
      }
    }
  }

  setColor(hex) {
    this.color.set(hex);
    this.material.color = this.color;
  }

  setHandScale(scale) {
    // Smoothly interpolate baseScale
    // Limit scale to reasonable values
    const target = Math.max(0.5, Math.min(3.0, scale));
    this.baseScale += (target - this.baseScale) * 0.1;
  }

  update() {
    const positions = this.geometry.attributes.position.array;
    
    if (this.template === 'fireworks') {
      for (let i = 0; i < this.count; i++) {
        positions[i * 3] += this.velocities[i * 3] * this.baseScale;
        positions[i * 3 + 1] += this.velocities[i * 3 + 1] * this.baseScale;
        positions[i * 3 + 2] += this.velocities[i * 3 + 2] * this.baseScale;
        
        // Gravity
        this.velocities[i * 3 + 1] -= 0.001;
        
        // Reset if too low or far
        if (positions[i * 3 + 1] < -5 || Math.abs(positions[i * 3]) > 10) {
           positions[i * 3] = 0;
           positions[i * 3 + 1] = 0;
           positions[i * 3 + 2] = 0;
           
           const theta = Math.random() * Math.PI * 2;
           const phi = Math.acos((Math.random() * 2) - 1);
           const speed = 0.05 + Math.random() * 0.05;
           
           this.velocities[i * 3] = speed * Math.sin(phi) * Math.cos(theta);
           this.velocities[i * 3 + 1] = speed * Math.sin(phi) * Math.sin(theta);
           this.velocities[i * 3 + 2] = speed * Math.cos(phi);
        }
      }
    } else {
      // Morphing
      for (let i = 0; i < this.count; i++) {
        const tx = this.targetPositions[i * 3] * this.baseScale;
        const ty = this.targetPositions[i * 3 + 1] * this.baseScale;
        const tz = this.targetPositions[i * 3 + 2] * this.baseScale;
        
        positions[i * 3] += (tx - positions[i * 3]) * 0.05;
        positions[i * 3 + 1] += (ty - positions[i * 3 + 1]) * 0.05;
        positions[i * 3 + 2] += (tz - positions[i * 3 + 2]) * 0.05;
      }
    }
    
    this.geometry.attributes.position.needsUpdate = true;
    this.particles.rotation.y += 0.002;
  }
}
