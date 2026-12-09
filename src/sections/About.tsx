// About.tsx
import { useFrame } from "@react-three/fiber";
import Canvas from "../components/ViewCanvas";
import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useGLTF, Sparkles, Bounds, Center } from "@react-three/drei";
import { motion, useReducedMotion } from "framer-motion";
import * as THREE from "three";

// ========================================
// Editable data
// ========================================
const QUICK_FACTS = [
  {
    icon: "🎓",
    title: "Education",
    text: "Software Engineering graduate",
  },
  {
    icon: "📍",
    title: "Based in",
    text: "Ethiopia",
  },
  {
    icon: "🏛️",
    title: "Currently working at",
    text: "Addis Ababa Science and Technology University",
  },
];

// Astronaut settings (change these to adjust it)
const ASTRONAUT_LEFT = "1rem"; // distance from the left edge of the page
const ASTRONAUT_WIDTH = "clamp(200px, 22vw, 320px)"; // size of the astronaut area
const ASTRONAUT_FLOAT_DISTANCE = 40; // how far it moves up and down (px)
const ASTRONAUT_FLOAT_SECONDS = 6; // how long one up-and-down takes

// ========================================
// Helpers
// ========================================
function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const handler = () => setMatches(mq.matches);
    handler();
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

// ========================================
// 3D: astronaut model (uses /models/astronaut.glb)
// It is centered in its own small canvas, so it can't drift to the middle of the page
// ========================================
function AstronautModel({ animated }: { animated: boolean }) {
  const { scene } = useGLTF("/models/astronaut.glb");
  const spinRef = useRef<THREE.Group>(null);
  const model = useMemo(() => scene.clone(true), [scene]);

  useFrame((_, delta) => {
    if (animated && spinRef.current) {
      spinRef.current.rotation.y += delta * 0.3;
    }
  });

  return (
    // Bounds moves the camera so the whole astronaut fits, with extra margin
    // so nothing gets cut off while it turns
    <Bounds fit clip observe margin={1.5}>
      <group ref={spinRef}>
        {/* Center puts the middle of the model exactly at the middle of the view */}
        <Center>
          <primitive object={model} />
        </Center>
      </group>
    </Bounds>
  );
}

// (no preload here: it made the astronaut download on every page load)

// ========================================
// About Section
// ========================================
const About: React.FC = () => {
  const reduceMotion = useReducedMotion() ?? false;
  const showAstronaut = useMediaQuery("(min-width: 900px)");

  return (
    <section
      id="about"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        scrollSnapAlign: "start",
        position: "relative",
        zIndex: 1,
        padding: "2rem",
      }}
    >
      {/* Soft nebula glow behind the section */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 40% 35% at 15% 30%, rgba(167, 139, 250, 0.14), transparent 70%)," +
            "radial-gradient(ellipse 40% 35% at 85% 70%, rgba(34, 211, 238, 0.12), transparent 70%)",
        }}
      />

      {/* Background Canvas */}
      <Canvas
        style={{ position: "absolute", width: "100%", height: "100%", zIndex: 1 }}
        camera={{ position: [0, 0, 10], fov: 50 }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.3} />
          <pointLight position={[10, 10, 10]} intensity={0.8} color="#22d3ee" />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#a78bfa" />

          {/* Floating cyan sparkles */}
          <Sparkles
            count={60}
            scale={[22, 10, 6]}
            size={2.5}
            speed={reduceMotion ? 0 : 0.3}
            color="#22d3ee"
            opacity={0.6}
          />
        </Suspense>
      </Canvas>

      {/* Astronaut on the left side, slowly floating up and down */}
      {showAstronaut && (
        <motion.div
          aria-hidden="true"
          initial={{ y: 0 }}
          animate={
            reduceMotion
              ? undefined
              : { y: [-ASTRONAUT_FLOAT_DISTANCE / 2, ASTRONAUT_FLOAT_DISTANCE / 2, -ASTRONAUT_FLOAT_DISTANCE / 2] }
          }
          transition={{
            duration: ASTRONAUT_FLOAT_SECONDS,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            position: "absolute",
            left: ASTRONAUT_LEFT,
            top: "50%",
            marginTop: `calc(${ASTRONAUT_WIDTH} * -0.8)`,
            width: ASTRONAUT_WIDTH,
            height: `calc(${ASTRONAUT_WIDTH} * 1.6)`,
            zIndex: 1,
            pointerEvents: "none",
          }}
        >
          <Canvas camera={{ position: [0, 0, 6], fov: 40, near: 0.01, far: 1000 }} style={{ background: "transparent" }}>
            <ambientLight intensity={0.9} />
            <directionalLight position={[4, 5, 5]} intensity={1.8} color="#ffffff" />
            <pointLight position={[-4, -2, 3]} intensity={0.8} color="#22d3ee" />
            <Suspense fallback={null}>
              <AstronautModel animated={!reduceMotion} />
            </Suspense>
          </Canvas>
        </motion.div>
      )}

      {/* Title */}
      <h1
        style={{
          fontSize: "2.5rem",
          color: "#22d3ee",
          zIndex: 2,
          marginTop: "5rem",
          marginBottom: "2rem",
          textAlign: "center",
          textShadow:
            "0 0 20px rgba(34, 211, 238, 0.6), 0 0 40px rgba(34, 211, 238, 0.3)",
          position: "relative",
        }}
      >
        About Me
        {/* Animated underline that draws in when scrolled into view */}
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          style={{
            position: "absolute",
            left: "15%",
            right: "15%",
            bottom: "-0.6rem",
            height: 3,
            borderRadius: 999,
            transformOrigin: "center",
            background:
              "linear-gradient(90deg, transparent, #22d3ee, #a78bfa, transparent)",
            boxShadow: "0 0 12px rgba(34, 211, 238, 0.7)",
          }}
        />
      </h1>

      {/* About Paragraph */}
      <div
        style={{
          maxWidth: "800px",
          zIndex: 2,
          textAlign: "center",
          fontSize: "1.1rem",
          lineHeight: 1.6,
          color: "#d1d5db",
        }}
      >


        <p>
          Software Engineering graduate with a strong interest in Artificial Intelligence, Machine Learning, and Data Science. Experienced in software development, computer vision, and cybersecurity, with hands-on experience building AI-powered applications and practical software solutions. A motivated and adaptable learner, eager to strengthen my technical and research skills and contribute to innovative projects that address real-world challenges.
        </p>

      

        <p style={{ fontStyle: "italic", marginTop: "1rem" }}>
          "Building the future, one line of code at a time."
        </p>
      </div>

      {/* Quick fact cards */}
      <div
        style={{
          zIndex: 2,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "1.2rem",
          marginTop: "1.5rem",
          maxWidth: "900px",
        }}
      >
        {QUICK_FACTS.map((fact, i) => (
          <motion.div
            key={fact.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.3 + i * 0.12 }}
            whileHover={{ y: -6 }}
            style={{
              width: 240,
              padding: "1.1rem 1.2rem",
              borderRadius: 16,
              textAlign: "left",
              display: "flex",
              gap: "0.9rem",
              alignItems: "center",
              background: "rgba(15, 23, 42, 0.6)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(34, 211, 238, 0.25)",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px rgba(34, 211, 238, 0.08)",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                fontSize: "1.5rem",
                width: 46,
                height: 46,
                flexShrink: 0,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(34, 211, 238, 0.1)",
                border: "1px solid rgba(34, 211, 238, 0.4)",
              }}
            >
              {fact.icon}
            </span>
            <div>
              <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>{fact.title}</div>
              <div style={{ fontSize: "0.98rem", color: "#e2e8f0", fontWeight: 600, lineHeight: 1.35 }}>
                {fact.text}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default About;