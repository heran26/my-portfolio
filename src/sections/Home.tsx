// Home.tsx
import { useFrame } from "@react-three/fiber";
import Canvas from "../components/ViewCanvas";
import React, { Suspense, useEffect, useRef, useState } from "react";
import { Stars } from "@react-three/drei";
import {
  motion,
  animate,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import type { MotionStyle } from "framer-motion";
import { TypeAnimation } from "react-type-animation";
import * as THREE from "three";

// ========================================
// Editable data for the new features
// ========================================
const SOCIAL_LINKS = {
  github: "https://github.com/heran26",
  linkedin: "https://www.linkedin.com/in/heran-weyessa-a22170192/",
  email: "mailto:heranweyessa61@gmail.com",
};

const STATS = {
  projects: 5, // shown as "5+"
  roles: 5,
  technologies: 20, // shown as "20+"
};

const SHOOTING_STARS = [
  { top: "8%", left: "85%", delay: 1.5, repeatDelay: 9 },
  { top: "22%", left: "60%", delay: 5, repeatDelay: 12 },
  { top: "4%", left: "40%", delay: 9, repeatDelay: 14 },
  { top: "35%", left: "95%", delay: 13, repeatDelay: 11 },
];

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

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, to, {
      duration: 2,
      delay: 0.8,
      ease: "easeOut",
      onUpdate: (n) => setValue(Math.round(n)),
    });
    return () => controls.stop();
  }, [to]);

  return (
    <>
      {value}
      {suffix}
    </>
  );
}

// ========================================
// 3D: camera follows the mouse (parallax)
// ========================================
function CameraRig({ enabled }: { enabled: boolean }) {
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [enabled]);

  useFrame(({ camera }) => {
    camera.position.x += (mouse.current.x * 0.8 - camera.position.x) * 0.03;
    camera.position.y += (mouse.current.y * 0.5 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

// ========================================
// 3D: the original stars, now slowly drifting
// ========================================
function DriftingStars({ enabled }: { enabled: boolean }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (ref.current && enabled) {
      ref.current.rotation.y += delta * 0.01;
      ref.current.rotation.x += delta * 0.004;
    }
  });

  return (
    <group ref={ref}>
      <Stars
        radius={100}
        depth={50}
        count={5000}
        factor={4}
        saturation={0}
        fade
        speed={1}
      />
    </group>
  );
}

// ========================================
// 3D: a distant ringed planet in the corner
// ========================================
function RingedPlanet() {
  const planet = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    if (planet.current) planet.current.rotation.y += delta * 0.15;
    if (group.current) {
      group.current.position.y = -4 + Math.sin(clock.getElapsedTime() * 0.4) * 0.3;
    }
  });

  return (
    <group ref={group} position={[-11, -4, -8]} rotation={[0.35, 0, 0.25]}>
      <mesh ref={planet}>
        <sphereGeometry args={[1.6, 48, 48]} />
        <meshStandardMaterial
          color="#7c3aed"
          emissive="#22d3ee"
          emissiveIntensity={0.15}
          roughness={0.6}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.3, 0, 0]}>
        <ringGeometry args={[2.2, 3.2, 64]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// ========================================
// Orbit ring with a small planet around the profile photo
// ========================================
function OrbitRing({
  size,
  duration,
  dotColor,
  dotSize,
  reverse = false,
  animated,
}: {
  size: number;
  duration: number;
  dotColor: string;
  dotSize: number;
  reverse?: boolean;
  animated: boolean;
}) {
  return (
    <motion.div
      animate={animated ? { rotate: reverse ? -360 : 360 } : undefined}
      transition={{ duration, repeat: Infinity, ease: "linear" }}
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderRadius: "50%",
        border: "1px dashed rgba(34, 211, 238, 0.25)",
        pointerEvents: "none",
        zIndex: -1,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: -dotSize / 2,
          left: "50%",
          marginLeft: -dotSize / 2,
          width: dotSize,
          height: dotSize,
          borderRadius: "50%",
          background: dotColor,
          boxShadow: `0 0 10px ${dotColor}, 0 0 22px ${dotColor}`,
        }}
      />
    </motion.div>
  );
}

// ========================================
// Floating glass card next to the profile photo
// ========================================
function FloatingCard({
  children,
  style,
  delay,
  animated,
}: {
  children: React.ReactNode;
  style: MotionStyle;
  delay: number;
  animated: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={
        animated
          ? { opacity: 1, scale: 1, y: [0, -8, 0] }
          : { opacity: 1, scale: 1 }
      }
      transition={{
        opacity: { duration: 0.6, delay },
        scale: { duration: 0.6, delay },
        y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay },
      }}
      style={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        gap: "0.6rem",
        padding: "0.6rem 0.9rem",
        background: "rgba(15, 23, 42, 0.7)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(34, 211, 238, 0.35)",
        borderRadius: "14px",
        boxShadow: "0 0 18px rgba(34, 211, 238, 0.15)",
        textAlign: "left",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
}

const statNumberStyle: React.CSSProperties = {
  fontSize: "1.25rem",
  fontWeight: 700,
  color: "#22d3ee",
  lineHeight: 1.1,
};

const statLabelStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  color: "#94a3b8",
};

// ========================================
// Social icons (inline SVG, no extra packages)
// ========================================
const GithubIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

const LinkedinIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
);

const MailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);

function SocialButton({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <motion.a
      href={href}
      target={href.startsWith("mailto:") ? undefined : "_blank"}
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      whileHover={{ scale: 1.15, y: -2 }}
      whileTap={{ scale: 0.95 }}
      style={{
        width: 42,
        height: 42,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#22d3ee",
        border: "1px solid rgba(34, 211, 238, 0.4)",
        background: "rgba(15, 23, 42, 0.6)",
        backdropFilter: "blur(8px)",
        transition: "box-shadow 0.3s ease, color 0.3s ease",
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.boxShadow = "0 0 16px rgba(34, 211, 238, 0.6)";
        e.currentTarget.style.color = "#67e8f9";
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.color = "#22d3ee";
      }}
    >
      {children}
    </motion.a>
  );
}

// ========================================
// Home Section
// ========================================
const Home: React.FC = () => {
  const imageSize = 190;
  const textMaxWidth = 600;

  const reduceMotion = useReducedMotion() ?? false;
  const isWide = useMediaQuery("(min-width: 1100px)");
  const isTablet = useMediaQuery("(min-width: 768px)");

  // Soft cursor glow that follows the mouse
  const glowX = useMotionValue(-1000);
  const glowY = useMotionValue(-1000);
  const springX = useSpring(glowX, { stiffness: 120, damping: 20 });
  const springY = useSpring(glowY, { stiffness: 120, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    glowX.set(e.clientX - rect.left - 200);
    glowY.set(e.clientY - rect.top - 200);
  };

  return (
    <section
      id="home"
      onMouseMove={reduceMotion ? undefined : handleMouseMove}
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start", // changed from center
        color: "white",
        scrollSnapAlign: "start",
        background: "transparent",
        position: "relative",
        overflow: "hidden",
        zIndex: 1,
        paddingTop: "100px", // pushes everything down (adjust if needed)
      }}
    >
      {/* NEW: Nebula glow behind everything */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 45% 35% at 20% 75%, rgba(124, 58, 237, 0.18), transparent 70%)," +
            "radial-gradient(ellipse 40% 30% at 80% 25%, rgba(34, 211, 238, 0.12), transparent 70%)," +
            "radial-gradient(ellipse 30% 25% at 50% 40%, rgba(236, 72, 153, 0.08), transparent 70%)",
        }}
      />

      {/* 3D Canvas Background with Stars */}
      <Canvas
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          zIndex: 2,
        }}
        camera={{ position: [0, 0, 10], fov: 50 }}
      >
        <Suspense fallback={null}>
          <DriftingStars enabled={!reduceMotion} />
          <RingedPlanet />
        </Suspense>
        <ambientLight intensity={0.5} />
        <directionalLight position={[-4, 3, 4]} intensity={1.5} color="#a5f3fc" />
        <CameraRig enabled={!reduceMotion} />
      </Canvas>

      {/* NEW: Shooting stars */}
      {!reduceMotion &&
        SHOOTING_STARS.map((s, i) => (
          <motion.div
            key={i}
            aria-hidden="true"
            initial={{ x: 0, y: 0, opacity: 0, rotate: -35 }}
            animate={{ x: -520, y: 360, opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 1.3,
              delay: s.delay,
              repeat: Infinity,
              repeatDelay: s.repeatDelay,
              ease: "easeOut",
            }}
            style={{
              position: "absolute",
              top: s.top,
              left: s.left,
              width: 140,
              height: 2,
              borderRadius: 999,
              background:
                "linear-gradient(90deg, rgba(255,255,255,0.95), rgba(34,211,238,0.5) 30%, rgba(34,211,238,0))",
              zIndex: 2,
              pointerEvents: "none",
            }}
          />
        ))}

      {/* NEW: Cursor glow */}
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            x: springX,
            y: springY,
            width: 400,
            height: 400,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(34, 211, 238, 0.10), transparent 70%)",
            pointerEvents: "none",
            zIndex: 2,
          }}
        />
      )}

      {/* NEW: Vertical social bar on the left */}
      {isTablet && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          style={{
            position: "absolute",
            left: "2rem",
            top: "50%",
            transform: "translateY(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "1rem",
            zIndex: 4,
          }}
        >
          <span
            style={{
              width: 1,
              height: 60,
              background: "linear-gradient(to bottom, transparent, rgba(34,211,238,0.6))",
            }}
          />
          <SocialButton href={SOCIAL_LINKS.github} label="GitHub">
            <GithubIcon />
          </SocialButton>
          <SocialButton href={SOCIAL_LINKS.linkedin} label="LinkedIn">
            <LinkedinIcon />
          </SocialButton>
          <SocialButton href={SOCIAL_LINKS.email} label="Email">
            <MailIcon />
          </SocialButton>
          <span
            style={{
              width: 1,
              height: 60,
              background: "linear-gradient(to top, transparent, rgba(34,211,238,0.6))",
            }}
          />
        </motion.div>
      )}

      {/* Centered Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        style={{
          textAlign: "center",
          zIndex: 3,
          width: "90%",
          maxWidth: `${textMaxWidth}px`,
          fontFamily:
            "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif",
        }}
      >
        {/* NEW: wrapper so planets can orbit the profile image */}
        <div
          style={{
            position: "relative",
            display: "inline-block",
            isolation: "isolate",
          }}
        >
          <OrbitRing size={250} duration={14} dotColor="#fbbf24" dotSize={10} animated={!reduceMotion} />
          <OrbitRing size={290} duration={22} dotColor="#a78bfa" dotSize={7} reverse animated={!reduceMotion} />

          {/* Profile Image (unchanged) */}
          <motion.img
            src="/me.png"
            alt="Profile"
            animate={{
              boxShadow: [
                "0 0 15px rgba(34, 211, 238, 0.4)",
                "0 0 25px rgba(34, 211, 238, 0.8)",
                "0 0 15px rgba(34, 211, 238, 0.4)",
              ],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              width: `${imageSize}px`,
              height: `${imageSize * 1.2}px`,
              borderRadius: "50%",
              marginBottom: "0rem",
              border: "2px solid #22d3ee",
              objectFit: "cover",
            }}
          />

          {/* NEW: Floating stat cards (wide screens only) */}
          {isWide && (
            <>
              <FloatingCard
                style={{ right: "calc(100% + 70px)", top: 20 }}
                delay={0.6}
                animated={!reduceMotion}
              >
                <span style={{ fontSize: "1.4rem" }}>🪐</span>
                <div>
                  <div style={statNumberStyle}>
                    <CountUp to={STATS.projects} suffix="+" />
                  </div>
                  <div style={statLabelStyle}>Projects in orbit</div>
                </div>
              </FloatingCard>

              <FloatingCard
                style={{ left: "calc(100% + 70px)", top: 50 }}
                delay={0.9}
                animated={!reduceMotion}
              >
                <span style={{ fontSize: "1.4rem" }}>🛰️</span>
                <div>
                  <div style={statNumberStyle}>
                    <CountUp to={STATS.technologies} suffix="+" />
                  </div>
                  <div style={statLabelStyle}>Technologies</div>
                </div>
              </FloatingCard>

              <FloatingCard
                style={{ right: "calc(100% + 50px)", bottom: 10 }}
                delay={1.2}
                animated={!reduceMotion}
              >
                <span style={{ fontSize: "1.4rem" }}>💼</span>
                <div>
                  <div style={statNumberStyle}>
                    <CountUp to={STATS.roles} />
                  </div>
                  <div style={statLabelStyle}>Professional roles</div>
                </div>
              </FloatingCard>

              <FloatingCard
                style={{ left: "calc(100% + 50px)", bottom: 30 }}
                delay={1.5}
                animated={!reduceMotion}
              >
                <motion.span
                  animate={reduceMotion ? undefined : { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: "#4ade80",
                    boxShadow: "0 0 10px #4ade80",
                    display: "inline-block",
                  }}
                />
                <span style={{ fontSize: "0.85rem", color: "#e5e7eb", fontWeight: 600 }}>
                  Open to opportunities
                </span>
              </FloatingCard>
            </>
          )}
        </div>

        {/* Main Headline */}
        <h1
          style={{
            fontSize: "2.8rem",
            fontWeight: "700",
            color: "#22d3ee",
            marginBottom: "0.4rem",
            marginTop: "0rem",
            textShadow: "0 0 10px rgba(34, 211, 238, 0.4)",
          }}
        >
          Hi, I'm Heran 👋
        </h1>

        {/* Subheading with faster animation + bold text */}
        <TypeAnimation
          sequence={[
            "Full Stack Software Engineer",
            2000,
            "Machine Learning Enthusiast",
            2000,
          ]}
          wrapper="h2"
          speed={35} // slightly faster typing speed
          repeat={Infinity}
          style={{
            fontSize: "1.3rem",
            color: "#e5e7eb",
            marginBottom: "0.6rem",
            marginTop: "0rem",
            fontWeight: "600", // bold text
          }}
        />

        {/* Description */}
        <p
          style={{
            margin: "0 auto",
            textAlign: "center",
            color: "#d1d5db",
            fontSize: "0.95rem",
            lineHeight: "1.6",
            marginTop: "0rem",
          }}
        >
          I create performant, user-focused digital experiences with clean code
          and creativity. My goal is to craft impactful software that merges
          design, engineering, and intelligence.
        </p>

        {/* Buttons */}
        <div
          style={{
            marginTop: "1.2rem",
            display: "flex",
            justifyContent: "center",
            gap: "0.8rem",
          }}
        >
          <motion.a
            href="#projects"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              backgroundColor: "#22d3ee",
              color: "#0f172a",
              padding: "0.6rem 1.2rem",
              borderRadius: "9999px",
              fontWeight: "bold",
              textDecoration: "none",
              fontSize: "0.9rem",
              boxShadow: "0 0 8px rgba(34, 211, 238, 0.3)",
              transition: "background-color 0.3s ease",
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.backgroundColor = "#67e8f9")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.backgroundColor = "#22d3ee")
            }
          >
            View My Work
          </motion.a>

          <motion.a
            href="/Heran_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              border: "2px solid #22d3ee",
              color: "#22d3ee",
              padding: "0.6rem 1.2rem",
              borderRadius: "9999px",
              fontWeight: "bold",
              textDecoration: "none",
              fontSize: "0.9rem",
              transition: "background-color 0.3s ease",
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.backgroundColor = "rgba(34,211,238,0.1)")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            Download Resume
          </motion.a>
        </div>

        {/* NEW: Social icons in a row on small screens (left bar is hidden there) */}
        {!isTablet && (
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              justifyContent: "center",
              gap: "0.8rem",
            }}
          >
            <SocialButton href={SOCIAL_LINKS.github} label="GitHub">
              <GithubIcon />
            </SocialButton>
            <SocialButton href={SOCIAL_LINKS.linkedin} label="LinkedIn">
              <LinkedinIcon />
            </SocialButton>
            <SocialButton href={SOCIAL_LINKS.email} label="Email">
              <MailIcon />
            </SocialButton>
          </div>
        )}

        {/* Scroll Indicator */}
        <motion.p
          animate={{ y: [0, 8, 0] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            marginTop: "0.8rem",
            fontSize: "0.85rem",
            color: "#94a3b8",
          }}
        >
          ⬇ Scroll Down 6⬇
        </motion.p>
      </motion.div>
    </section>
  );
};

export default Home;