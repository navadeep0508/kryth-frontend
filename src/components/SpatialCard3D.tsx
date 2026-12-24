import { type PointerEvent, type ReactNode, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

interface SpatialCard3DProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
}

/**
 * Tactile 3D pointer-reactive stage wrapper with smooth spring physics.
 * Automatically disables tilt when reduced motion is preferred or on touch interaction.
 */
export function SpatialCard3D({ children, className = '', maxTiltDeg = 4 }: SpatialCard3DProps) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 190, damping: 24, mass: 0.6 };
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-maxTiltDeg, maxTiltDeg]), springConfig);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [maxTiltDeg, -maxTiltDeg]), springConfig);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="spatial-perspective"
    >
      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}
