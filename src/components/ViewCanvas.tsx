// src/components/ViewCanvas.tsx
import { Canvas, useThree } from "@react-three/fiber";
import type { CanvasProps } from "@react-three/fiber";
import { useEffect } from "react";

function FrameGate() {
  const gl = useThree((s) => s.gl);
  const setFrameloop = useThree((s) => s.setFrameloop);

  useEffect(() => {
    const el = gl.domElement;
    const io = new IntersectionObserver(
      ([entry]) => setFrameloop(entry.isIntersecting ? "always" : "never"),
      { rootMargin: "150px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [gl, setFrameloop]);

  return null;
}

export default function ViewCanvas({ children, ...props }: CanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ powerPreference: "high-performance", antialias: false }}
      {...props}
    >
      <FrameGate />
      {children}
    </Canvas>
  );
}