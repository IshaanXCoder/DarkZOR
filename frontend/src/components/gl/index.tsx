import { Canvas } from "@react-three/fiber";
import { Suspense, useRef, useMemo } from "react";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";

function Particles({ count = 5000, hovering }: { count?: number; hovering: boolean }) {
  const mesh = useRef<THREE.Points>(null);
  
  const particlesPosition = useMemo(() => {
    const positions = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    
    return positions;
  }, [count]);

  return (
    <Points ref={mesh} positions={particlesPosition} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color={hovering ? "#FFD700" : "#FFC700"}
        size={hovering ? 0.008 : 0.005}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={hovering ? 0.8 : 0.6}
      />
    </Points>
  );
}

export const GL = ({ hovering }: { hovering: boolean }) => {
  return (
    <div className="fixed inset-0 pointer-events-none">
      <Canvas
        camera={{
          position: [0, 0, 1],
          fov: 100,
          near: 0.1,
          far: 50,
        }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <Particles count={5000} hovering={hovering} />
        </Suspense>
      </Canvas>
    </div>
  );
};