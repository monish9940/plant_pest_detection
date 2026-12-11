import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

const BlochSphere = ({ blochCoordinates = [] }) => {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(width, height) / 2.5;

    let angle = 0;
    let animationFrameId;

    const colors = ['#10b981', '#06b6d4', '#84cc16', '#f59e0b']; // emerald, cyan, lime, amber

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      
      // Wireframe setup
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      
      // Rotation matrix for slow Y-axis rotation
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      
      const project = (x, y, z) => {
        // Rotate around Y axis
        const rx = x * cosA - z * sinA;
        const rz = x * sinA + z * cosA;
        const ry = y;
        
        // Simple orthographic projection with depth scale
        const scale = 1 + (rz * 0.2); 
        return {
          px: cx + rx * r * scale,
          py: cy - ry * r * scale, // Y goes up in math, down in canvas
          scale,
          z: rz
        };
      };

      // Draw sphere outline (outer circle)
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.5)';
      ctx.stroke();

      // Draw equator (XZ plane)
      ctx.beginPath();
      for(let i=0; i<=360; i+=5) {
        const rad = (i * Math.PI) / 180;
        const x = Math.cos(rad);
        const z = Math.sin(rad);
        const {px, py} = project(x, 0, z);
        if(i===0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)'; // Emerald tint
      ctx.stroke();

      // Draw prime meridian (YZ plane)
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * Math.abs(cosA), r, 0, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)'; // Cyan tint
      ctx.stroke();

      // Draw axes
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.moveTo(cx, cy - r - 10); ctx.lineTo(cx, cy + r + 10); // Z axis
      ctx.moveTo(cx - r - 10, cy); ctx.lineTo(cx + r + 10, cy); // X axis
      ctx.stroke();

      // Labels
      ctx.fillStyle = 'rgba(156, 163, 175, 1)'; // gray-400
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('|0⟩', cx, cy - r - 15);
      ctx.fillText('|1⟩', cx, cy + r + 15);
      
      const rightX = project(1, 0, 0);
      ctx.fillText('|+⟩', rightX.px + 15, rightX.py);
      
      const leftX = project(-1, 0, 0);
      ctx.fillText('|-⟩', leftX.px - 15, leftX.py);

      // Plot coordinates
      const pointsToDraw = blochCoordinates.map((coord, idx) => {
        const [x, y, z] = coord;
        return { ...project(x, z, y), color: colors[idx % colors.length] }; // Note: Y/Z mapping standard math to sphere
      });

      // Sort by depth (z) to draw back-to-front
      pointsToDraw.sort((a, b) => a.z - b.z);

      pointsToDraw.forEach(p => {
        // Draw line from center
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(p.px, p.py);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.z > 0 ? 0.8 : 0.3; // fade if in back
        ctx.setLineDash([2, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1.0;

        // Draw point
        ctx.beginPath();
        ctx.arc(p.px, p.py, 5 * p.scale, 0, 2 * Math.PI);
        ctx.fillStyle = p.color;
        ctx.fill();
        
        // Glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      angle -= 0.005; // Auto-rotate speed
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [blochCoordinates]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }} 
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-6 rounded-2xl bg-gray-900/60 backdrop-blur-md border border-cyan-500/30 flex flex-col items-center justify-center"
    >
      <h3 className="text-white font-semibold mb-2 self-start w-full">Qubit States</h3>
      <div className="relative">
        <canvas 
          ref={canvasRef} 
          width={300} 
          height={300} 
          className="rounded-full bg-gray-950 shadow-[0_0_30px_rgba(6,182,212,0.15)]"
        />
      </div>
    </motion.div>
  );
};

export default BlochSphere;
