// App.tsx
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import React, { Suspense, lazy, useEffect, useRef, useState, useMemo } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { GLTFLoader } from "three-stdlib";

import Home from "./sections/Home";
import About from "./sections/About";
import Skills from "./sections/Skills";
import Experience from "./sections/Experience";
import Contact from "./sections/Contact";

// Projects (the 3D solar system + 10 big models) is loaded only when needed
const loadProjects = () => import("./sections/Projects");
const Projects = lazy(loadProjects);

const PLANET_MODELS = [
  "sun", "mercury", "venus", "earth", "mars",
  "jupiter", "saturn", "uranus", "neptune", "pluto",
].map((n) => `/models/${n}.glb`);

// ---------- Starfield (1,000,000 stars, built on demand) ----------
// The sky is split into SLAB_COUNT slabs stacked vertically. Only the slabs
// near the camera exist at any moment, so you get the full 1M-star sky
// without building or drawing stars you can't see.
const STAR_RADIUS = 700;
const SLAB_HEIGHT = 500;
const SLAB_COUNT = 100; // 100 slabs x 10,000 stars = 1,000,000 stars
const STARS_PER_SLAB = 10000;
const SKY_HEIGHT = SLAB_HEIGHT * SLAB_COUNT; // 50,000
const VISIBLE_RANGE = 900; // how far above/below the camera to keep slabs

// Small seeded random generator: the same slab always has the same stars
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STAR_COLORS = [
  new THREE.Color("#ffffff"),
  new THREE.Color("#cceeff"),
  new THREE.Color("#ffe4b5"),
];

function StarSlab({
  index,
  material,
}: {
  index: number;
  material: THREE.ShaderMaterial;
}) {
  const [positions, sizes, colors, phases] = useMemo(() => {
    const rand = mulberry32(index * 9973 + 17);
    const n = STARS_PER_SLAB;
    const pos = new Float32Array(n * 3);
    const sizeArr = new Float32Array(n);
    const colorArr = new Float32Array(n * 3);
    const phaseArr = new Float32Array(n);
    const yStart = -SKY_HEIGHT / 2 + index * SLAB_HEIGHT;

    for (let i = 0; i < n; i++) {
      const r = STAR_RADIUS * Math.sqrt(rand());
      const theta = rand() * Math.PI * 2;
      pos[i * 3] = r * Math.cos(theta);
      pos[i * 3 + 1] = yStart + rand() * SLAB_HEIGHT;
      pos[i * 3 + 2] = r * Math.sin(theta);

      sizeArr[i] = rand() * 1.2 + 0.3;

      const c = STAR_COLORS[Math.floor(rand() * STAR_COLORS.length)];
      colorArr[i * 3] = c.r;
      colorArr[i * 3 + 1] = c.g;
      colorArr[i * 3 + 2] = c.b;

      phaseArr[i] = rand() * Math.PI * 2;
    }
    return [pos, sizeArr, colorArr, phaseArr];
  }, [index]);

  return (
    <points material={material}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-phase" args={[phases, 1]} />
      </bufferGeometry>
    </points>
  );
}

function Starfield({
  scrollOffsetRef,
}: {
  scrollOffsetRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null!);
  const [range, setRange] = useState<[number, number]>([0, -1]);

  // One shared material for every slab
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { time: { value: 0 } },
        vertexShader: `
          attribute float size;
          attribute vec3 color;
          attribute float phase;
          varying vec3 vColor;
          varying float vPhase;
          void main() {
            vColor = color;
            vPhase = phase;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = size * (300.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vPhase;
          uniform float time;
          void main() {
            float twinkle = 0.6 + 0.4 * sin(time * 3.0 + vPhase);
            gl_FragColor = vec4(vColor * twinkle, 1.0);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    const t = clock.elapsedTime;
    const offsetY = scrollOffsetRef.current * 0.4;

    material.uniforms.time.value = t;
    group.position.y = offsetY;
    group.rotation.y = t * 0.01;

    // Which slabs are near the camera right now? (camera sits at local y = -offsetY)
    const centerY = -offsetY;
    const first = Math.max(
      0,
      Math.floor((centerY - VISIBLE_RANGE + SKY_HEIGHT / 2) / SLAB_HEIGHT)
    );
    const last = Math.min(
      SLAB_COUNT - 1,
      Math.floor((centerY + VISIBLE_RANGE + SKY_HEIGHT / 2) / SLAB_HEIGHT)
    );
    setRange((prev) => (prev[0] === first && prev[1] === last ? prev : [first, last]));
  });

  const slabs: number[] = [];
  for (let i = range[0]; i <= range[1]; i++) slabs.push(i);

  return (
    <group ref={groupRef}>
      {slabs.map((i) => (
        <StarSlab key={i} index={i} material={material} />
      ))}
    </group>
  );
}

// ---------- Full-screen star background ----------
function BackgroundStars({
  scrollOffsetRef,
}: {
  scrollOffsetRef: React.MutableRefObject<number>;
}) {
  return (
    <Canvas
      style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}
      camera={{ position: [0, 0, 1], fov: 75 }}
      dpr={[1, 1.5]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#020611"]} />
      <Suspense fallback={null}>
        <Starfield scrollOffsetRef={scrollOffsetRef} />
      </Suspense>
    </Canvas>
  );
}

// ---------- Thruster Flames Component ----------
function ThrusterFlames({
  active,
  position = [0, 0, 0],
  topRadius = 0.05,
  baseRadius = 0.4,
  thrustLength = 1.5,
}: {
  active: boolean;
  position?: [number, number, number];
  topRadius?: number;
  baseRadius?: number;
  thrustLength?: number;
}) {
  const pointsRef = useRef<THREE.Points>(null!);
  const count = 200;

  const [positions, opacities, sizes, phases] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const op = new Float32Array(count);
    const sz = new Float32Array(count);
    const ph = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r = baseRadius * Math.sqrt(Math.random());
      const theta = Math.random() * 2 * Math.PI;
      pos[i * 3] = r * Math.cos(theta);
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = r * Math.sin(theta);

      op[i] = Math.random();
      sz[i] = Math.random() * 2 + 1;
      ph[i] = Math.random() * thrustLength;
    }

    return [pos, op, sz, ph];
  }, [count, baseRadius, thrustLength]);

  const uniforms = useMemo(
    () => ({
      time: { value: 0.0 },
      uIsActive: { value: 0.0 },
      thrustLength: { value: thrustLength },
      topRadius: { value: topRadius },
      baseRadius: { value: baseRadius },
      speed: { value: 5.0 },
    }),
    [thrustLength, topRadius, baseRadius]
  );

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    uniforms.time.value += delta;
    uniforms.uIsActive.value = THREE.MathUtils.lerp(
      uniforms.uIsActive.value,
      active ? 1.0 : 0.0,
      0.1
    );
  });

  return (
    <points ref={pointsRef} position={position}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-opacity" args={[opacities, 1]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-phase" args={[phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        depthWrite={false}
        transparent
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          uniform float time;
          uniform float thrustLength;
          uniform float topRadius;
          uniform float baseRadius;
          uniform float speed;
          attribute float opacity;
          attribute float size;
          attribute float phase;
          varying float vOpacity;
          varying float vFraction;

          void main() {
            vOpacity = opacity;
            vec3 pos = position;
            float y_offset = mod(time * speed + phase, thrustLength);
            pos.y -= y_offset;
            float fraction = y_offset / thrustLength;
            vFraction = fraction;
            float radiusFactor = (topRadius / baseRadius) + fraction * (1.0 - topRadius / baseRadius);
            pos.x *= radiusFactor;
            pos.z *= radiusFactor;
            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = size * (20.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          varying float vOpacity;
          varying float vFraction;
          uniform float uIsActive;

          void main() {
            float distance = length(gl_PointCoord - vec2(0.5));
            if (distance > 0.5) discard;
            float strength = 1.0 - distance * 2.0;
            float fade = 1.0 - vFraction * 0.5;
            gl_FragColor = vec4(1.0, 0.6, 0.2, strength * vOpacity * fade * uIsActive);
          }
        `}
      />
    </points>
  );
}

// ---------- Rocket Component ----------
function Rocket({
  scrollRef,
  isDragging,
  setIsDragging,
  dragStartY,
  rocketStartY,
  isScrolling,
  setIsScrolling,
  lastRocketY,
  scrollTimeout,
  ROCKET_SCALE,
  FLAME_OFFSET_Y,
  START_Y,
  TRAVEL_DISTANCE,
  END_Y,
  FLAME_TOP_RADIUS,
  FLAME_BASE_RADIUS,
  FLAME_THRUST_LENGTH,
}: {
  scrollRef: React.MutableRefObject<HTMLDivElement | null>;
  isDragging: boolean;
  setIsDragging: React.Dispatch<React.SetStateAction<boolean>>;
  dragStartY: React.MutableRefObject<number>;
  rocketStartY: React.MutableRefObject<number>;
  isScrolling: boolean;
  setIsScrolling: React.Dispatch<React.SetStateAction<boolean>>;
  lastRocketY: React.MutableRefObject<number>;
  scrollTimeout: React.MutableRefObject<number | null>;
  ROCKET_SCALE: number;
  FLAME_OFFSET_Y: number;
  START_Y: number;
  TRAVEL_DISTANCE: number;
  END_Y: number;
  FLAME_TOP_RADIUS: number;
  FLAME_BASE_RADIUS: number;
  FLAME_THRUST_LENGTH: number;
}) {
  const rocketRef = useRef<THREE.Group>(null!);
  const gltf = useLoader(GLTFLoader, "/rocket.glb");

  useFrame((_, delta) => {
    if (!rocketRef.current) return;
    if (!isScrolling && !isDragging) {
      rocketRef.current.rotation.y += delta * 0.5;
    }
  });

  useEffect(() => {
    const ref = scrollRef.current;
    if (!ref) return;

    const handleScroll = () => {
      if (!rocketRef.current) return;
      const progress = ref.scrollTop / Math.max(1, ref.scrollHeight - ref.clientHeight);
      const newY = START_Y - progress * TRAVEL_DISTANCE;
      rocketRef.current.position.y = newY;
      rocketRef.current.rotation.z = (progress - 0.5) * 0.2;

      if (Math.abs(newY - lastRocketY.current) > 0.01) {
        setIsScrolling(true);
        if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
        scrollTimeout.current = window.setTimeout(() => setIsScrolling(false), 150);
      }
      lastRocketY.current = newY;
    };

    ref.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => ref.removeEventListener("scroll", handleScroll);
  }, [scrollRef, START_Y, TRAVEL_DISTANCE, setIsScrolling, scrollTimeout, lastRocketY]);

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    setIsDragging(true);
    dragStartY.current = e.clientY ?? e.pointerY ?? 0;
    rocketStartY.current = rocketRef.current.position.y;
    gsap.to(rocketRef.current.rotation, { x: -0.2, duration: 0.15, yoyo: true, repeat: 1 });
  };

  const handlePointerMove = (e: any) => {
    if (!isDragging || !scrollRef.current) return;
    const currentY = e.clientY ?? e.pointerY ?? 0;
    const delta = (currentY - dragStartY.current) * 0.05;
    const newY = rocketStartY.current - delta;

    const clampedY = Math.max(END_Y, Math.min(START_Y, newY));
    rocketRef.current.position.y = clampedY;

    const progress = (START_Y - clampedY) / TRAVEL_DISTANCE;
    const targetScroll =
      progress * (scrollRef.current.scrollHeight - scrollRef.current.clientHeight);
    scrollRef.current.scrollTo({ top: targetScroll, behavior: "auto" });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    }
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isDragging, scrollRef, START_Y, TRAVEL_DISTANCE]);

  return (
    <group ref={rocketRef} position={[0, START_Y, 0]}>
      <primitive
        object={gltf.scene.clone()}
        scale={[ROCKET_SCALE, ROCKET_SCALE, ROCKET_SCALE]}
        onPointerDown={handlePointerDown}
      />
      <ThrusterFlames
        active={isScrolling || isDragging}
        position={[0, FLAME_OFFSET_Y, 0]}
        topRadius={FLAME_TOP_RADIUS}
        baseRadius={FLAME_BASE_RADIUS}
        thrustLength={FLAME_THRUST_LENGTH}
      />
    </group>
  );
}

// ---------- Rocket Scrollbar Component ----------
function RocketScrollbar({
  scrollRef,
  sectionCount: _sectionCount,
}: {
  scrollRef: React.MutableRefObject<HTMLDivElement | null>;
  sectionCount: number;
}) {
  // --- CUSTOMIZATION VARIABLES ---
  const ROCKET_SCALE = 2.0;
  const FLAME_OFFSET_Y = -0.8;
  const VERTICAL_PADDING = 3.5;
  const FLAME_TOP_RADIUS = 0.05;
  const FLAME_BASE_RADIUS = 2.4;
  const FLAME_THRUST_LENGTH = 2.5;
  // --- END CUSTOMIZATION VARIABLES ---

  const [isDragging, setIsDragging] = useState(false);
  const dragStartY = useRef(0);
  const rocketStartY = useRef(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const lastRocketY = useRef(0);
  const scrollTimeout = useRef<number | null>(null);

  const TRACK_HEIGHT = 18;
  const TRAVEL_DISTANCE = TRACK_HEIGHT - VERTICAL_PADDING * 2;
  const START_Y = TRAVEL_DISTANCE / 2;
  const END_Y = -TRAVEL_DISTANCE / 2;

  return (
    <Canvas
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        width: 80,
        height: "100vh",
        zIndex: 20,
        background: "transparent",
        pointerEvents: "auto",
      }}
      orthographic
      camera={{ zoom: 40, position: [0, 0, 10] }}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 5, 2]} intensity={1.2} />
      <Suspense fallback={null}>
        <Rocket
          scrollRef={scrollRef}
          isDragging={isDragging}
          setIsDragging={setIsDragging}
          dragStartY={dragStartY}
          rocketStartY={rocketStartY}
          isScrolling={isScrolling}
          setIsScrolling={setIsScrolling}
          lastRocketY={lastRocketY}
          scrollTimeout={scrollTimeout}
          ROCKET_SCALE={ROCKET_SCALE}
          FLAME_OFFSET_Y={FLAME_OFFSET_Y}
          START_Y={START_Y}
          TRAVEL_DISTANCE={TRAVEL_DISTANCE}
          END_Y={END_Y}
          FLAME_TOP_RADIUS={FLAME_TOP_RADIUS}
          FLAME_BASE_RADIUS={FLAME_BASE_RADIUS}
          FLAME_THRUST_LENGTH={FLAME_THRUST_LENGTH}
        />
      </Suspense>
      <mesh position={[0, 0, -1]}>
        <boxGeometry args={[0.1, TRACK_HEIGHT, 0.1]} />
        <meshStandardMaterial color={"#1f2937"} metalness={0.5} roughness={0.5} />
      </mesh>
    </Canvas>
  );
}

// ---------- Loads the Projects section only when it is close to the screen ----------
function LazyProjects({
  scrollRef,
}: {
  scrollRef: React.MutableRefObject<HTMLDivElement | null>;
}) {
  const holderRef = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = holderRef.current;
    if (!el || show) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      // start loading about 2 screens before you reach it
      { root: scrollRef.current, rootMargin: "200% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [scrollRef, show]);

  if (!show) {
    return (
      <div
        id="projects"
        ref={holderRef}
        style={{ minHeight: "100vh", scrollSnapAlign: "start" }}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <div
          id="projects"
          style={{
            minHeight: "100vh",
            scrollSnapAlign: "start",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Loading projects...
        </div>
      }
    >
      <Projects />
    </Suspense>
  );
}

// --- Main App ---
function App() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollOffsetRef = useRef(0);
  const [isLoading, setIsLoading] = useState(true);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element && scrollRef.current) {
      const top = element.offsetTop;
      scrollRef.current.scrollTo({ top, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const ref = scrollRef.current;
    if (!ref) return;

    const handleScroll = () => {
      scrollOffsetRef.current = ref.scrollTop;
    };

    ref.addEventListener("scroll", handleScroll);
    return () => ref.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!scrollRef.current) return;
      e.preventDefault();
      const direction = Math.sign(e.deltaY);
      if (direction === 0) return;
      const sectionHeight = window.innerHeight;
      const currentScroll = scrollRef.current.scrollTop;
      const nextScroll = currentScroll + direction * sectionHeight;
      scrollRef.current.scrollTo({ top: nextScroll, behavior: "smooth" });
    };
    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, []);

  // Hide the loading screen as soon as the first screen is ready.
  // (Before, it waited for EVERY 3D model on the site to download.)
  useEffect(() => {
    const t = window.setTimeout(() => setIsLoading(false), 800);
    return () => window.clearTimeout(t);
  }, []);

  // After the page is up, quietly download the Projects code + planet models
  // in the background so they are ready by the time you scroll there.
  useEffect(() => {
    const start = () => {
      loadProjects();
      PLANET_MODELS.forEach((m) => useGLTF.preload(m));
    };
    const w = window as any;
    const id: number =
      typeof w.requestIdleCallback === "function"
        ? w.requestIdleCallback(start, { timeout: 8000 })
        : window.setTimeout(start, 5000);
    return () => {
      if (typeof w.cancelIdleCallback === "function") w.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, []);

  return (
    <>
      {isLoading && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "#020611",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          Loading...
        </div>
      )}
      <BackgroundStars scrollOffsetRef={scrollOffsetRef} />
      <RocketScrollbar scrollRef={scrollRef} sectionCount={6} />

      {/* Top Navigation - Centered pill-style with yellow border */}
      <div
        style={{
          position: "fixed",
          top: "1rem",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          background: "rgba(192, 47, 144, 0.75)", // your pink color
          border: "2px solid #fbbf24", // yellow border (amber-400)
          borderRadius: "9999px", // fully rounded pill shape
          padding: "0.75rem 2rem",
          backdropFilter: "blur(10px)",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.3)",
        }}
      >
        <nav>
          <ul
            style={{
              display: "flex",
              listStyle: "none",
              margin: 0,
              padding: 0,
              gap: "2.5rem",
            }}
          >
            {[
              ["home", "Home"],
              ["about", "About"],
              ["skills", "Skills"],
              ["experience", "Experience"],
              ["projects", "Projects"],
              ["contact", "Contact"],
            ].map(([id, label]) => (
              <li key={id}>
                <button
                  onClick={() => scrollToSection(id)}
                  style={{
                    color: "white",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "1rem",
                    padding: "0.5rem 0",
                    transition: "color 0.3s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#fbbf24")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "white")}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Main scroll container */}
      <div
        id="scroll-container"
        ref={scrollRef}
        style={{
          width: "100%",
          height: "100vh",
          overflowY: "scroll",
          scrollSnapType: "y mandatory",
          background: "transparent",
          position: "relative",
          zIndex: 1,
          scrollBehavior: "smooth",
          scrollbarWidth: "none" as any,
          msOverflowStyle: "none",
        }}
      >
        <style>{`
          #scroll-container::-webkit-scrollbar { display: none; }
        `}</style>

        <Home />
        <About />
        <Skills />
        <Experience />
        <LazyProjects scrollRef={scrollRef} />
        <Contact />
      </div>
    </>
  );
}

export default App;