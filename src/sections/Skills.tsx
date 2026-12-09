// Skills.tsx
import { useFrame } from "@react-three/fiber";
import Canvas from "../components/ViewCanvas";
import { OrbitControls, Html, Line, Stars } from "@react-three/drei";
import React, { Suspense, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import * as THREE from "three";

// ========================================
// Types
// ========================================
type Vec3 = [number, number, number];

interface Skill {
  name: string;
  pos: Vec3;
}

interface SkillGroup {
  id: string;
  name: string;
  color: string;
  offset: Vec3;
  baseScale: number;
  skills: Skill[];
  links: [number, number][]; // pairs of skill indexes to connect
}

// ========================================
// Skill data (edit here)
// Each group is one constellation with its own color
// ========================================
const GROUPS: SkillGroup[] = [
  {
    id: "core",
    name: "Core focus",
    color: "#fbbf24",
    offset: [0, 0.8, 0],
    baseScale: 0.28,
    skills: [{ name: "Full Stack Web Development", pos: [0, 0, 0] }],
    links: [],
  },
  {
    id: "web",
    name: "Web & Data",
    color: "#22d3ee",
    offset: [-1.8, 0, 0],
    baseScale: 0.1,
    skills: [
      { name: "HTML", pos: [-0.35, 0.6, 0] },
      { name: "CSS", pos: [-0.1, 1.1, 0] },
      { name: "JavaScript", pos: [0.4, 0.45, 0] },
      { name: "NoSQL", pos: [0.1, -0.3, 0] },
      { name: "Git", pos: [0.55, -0.8, 0] },
      { name: "Advanced SQL", pos: [1.05, -0.3, 0] },
      { name: "DevOps", pos: [0.8, 0.1, 0] },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
      [2, 6],
    ],
  },
  {
    id: "languages",
    name: "Languages",
    color: "#a78bfa",
    offset: [2.2, 0, 0],
    baseScale: 0.16,
    skills: [
      { name: "Python", pos: [-0.7, -0.1, 0] },
      { name: "C++", pos: [-0.2, -0.1, 0] },
      { name: "Java", pos: [-0.7, -0.5, 0] },
      { name: "SQL", pos: [-0.2, -0.5, 0] },
    ],
    links: [
      [0, 1],
      [1, 3],
      [3, 2],
      [2, 0],
    ],
  },
  {
    id: "mobile",
    name: "Mobile & AI",
    color: "#f472b6",
    offset: [2.2, 0.7, 0],
    baseScale: 0.16,
    skills: [
      { name: "Mobile Dev", pos: [0.3, 0, 0] },
      { name: "Flutter", pos: [-0.8, 0.4, 0] },
      { name: "Machine Learning", pos: [-0.5, 0, 0] },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 0],
    ],
  },
];

// Faint dashed lines from the core star to one star in each constellation
const CORE_LINKS: { groupId: string; skillIndex: number }[] = [
  { groupId: "web", skillIndex: 2 }, // JavaScript
  { groupId: "languages", skillIndex: 0 }, // Python
  { groupId: "mobile", skillIndex: 2 }, // Machine Learning
];

const SKILL_TO_GROUP: Record<string, string> = Object.fromEntries(
  GROUPS.flatMap((g) => g.skills.map((s) => [s.name, g.id]))
);

const worldPos = (group: SkillGroup, skill: Skill): Vec3 => [
  group.offset[0] + skill.pos[0],
  group.offset[1] + skill.pos[1],
  group.offset[2] + skill.pos[2],
];

// ========================================
// Star (Skill Point) Component
// ========================================
function Star({
  skill,
  group,
  hovered,
  dimmed,
  onHover,
  phase,
  animated,
}: {
  skill: Skill;
  group: SkillGroup;
  hovered: boolean;
  dimmed: boolean;
  onHover: (name: string | null) => void;
  phase: number;
  animated: boolean;
}) {
  const SKILL_TEXT_SIZE = 0.9;
  const ref = useRef<THREE.Mesh>(null);
  const isCore = group.id === "core";

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const pulse = animated
      ? 0.035 * Math.sin(clock.getElapsedTime() * 2.5 + phase)
      : 0;
    const target = (group.baseScale + pulse) * (hovered ? 1.8 : 1);
    const s = THREE.MathUtils.lerp(ref.current.scale.x, target, 0.15);
    ref.current.scale.setScalar(s);
  });

  return (
    <group position={skill.pos}>
      <mesh ref={ref} scale={group.baseScale}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshBasicMaterial
          color={group.color}
          transparent
          opacity={dimmed ? 0.25 : 1}
        />
      </mesh>

      <Html center distanceFactor={5} zIndexRange={[10, 0]}>
        <div
          onMouseEnter={() => onHover(skill.name)}
          onMouseLeave={() => onHover(null)}
          style={{
            color: "white",
            fontSize: `${SKILL_TEXT_SIZE}rem`,
            fontWeight: isCore ? 700 : 500,
            textAlign: "center",
            background: hovered ? "rgba(15, 23, 42, 0.97)" : "rgba(0,0,0,0.85)",
            padding: isCore ? "7px 13px" : "5px 9px",
            borderRadius: 6,
            border: `1px solid ${group.color}`,
            whiteSpace: "nowrap",
            boxShadow: hovered
              ? `0 0 18px ${group.color}, 0 0 36px ${group.color}66`
              : `0 0 8px ${group.color}99`,
            opacity: dimmed ? 0.3 : 1,
            transform: hovered ? "scale(1.15)" : "scale(1)",
            transition: "all 0.25s ease",
            cursor: "pointer",
            pointerEvents: "auto",
            userSelect: "none",
          }}
        >
          {skill.name}
          {hovered && (
            <div
              style={{
                fontSize: "0.65em",
                color: group.color,
                marginTop: 2,
                fontWeight: 600,
              }}
            >
              {group.name}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}

// ========================================
// Skill Constellation (Main 3D Scene)
// ========================================
function SkillConstellation({
  focusGroup,
  hoveredSkill,
  setHoveredSkill,
  animated,
}: {
  focusGroup: string | null;
  hoveredSkill: string | null;
  setHoveredSkill: (name: string | null) => void;
  animated: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null!);
  const directionRef = useRef(1);

  const phases = useMemo(
    () =>
      GROUPS.map((g) => g.skills.map(() => Math.random() * Math.PI * 2)),
    []
  );

  const core = GROUPS[0];
  const coreWorld = worldPos(core, core.skills[0]);

  // Gentle left-right swing, paused while a skill is hovered
  useFrame(() => {
    const group = groupRef.current;
    if (!group || !animated || hoveredSkill) return;
    const rotationSpeed = 0.004;
    const maxRotation = (40 * Math.PI) / 180;
    group.rotation.y += rotationSpeed * directionRef.current;
    if (group.rotation.y >= maxRotation || group.rotation.y <= -maxRotation) {
      directionRef.current *= -1;
    }
  });

  const isDimmed = (id: string) => focusGroup !== null && focusGroup !== id;
  const isLit = (id: string) => focusGroup === id;

  return (
    <group ref={groupRef} position={[0, 0.3, 0]} scale={[1.1, 1.1, 1.1]}>
      {/* Dashed lines from the core star to each constellation */}
      {CORE_LINKS.map(({ groupId, skillIndex }) => {
        const g = GROUPS.find((x) => x.id === groupId)!;
        const lit = isLit(groupId) || isLit("core");
        return (
          <Line
            key={`core-${groupId}`}
            points={[coreWorld, worldPos(g, g.skills[skillIndex])]}
            color={lit ? g.color : "#fbbf24"}
            lineWidth={lit ? 1.6 : 1}
            dashed
            dashSize={0.06}
            gapSize={0.05}
            transparent
            opacity={focusGroup && !lit ? 0.08 : lit ? 0.8 : 0.25}
          />
        );
      })}

      {GROUPS.map((g, gi) => (
        <group key={g.id} position={g.offset}>
          {/* Constellation lines */}
          {g.links.map(([a, b]) => (
            <Line
              key={`${g.id}-${a}-${b}`}
              points={[g.skills[a].pos, g.skills[b].pos]}
              color={g.color}
              lineWidth={isLit(g.id) ? 2 : 1}
              transparent
              opacity={isDimmed(g.id) ? 0.12 : isLit(g.id) ? 0.95 : 0.6}
            />
          ))}

          {/* Stars */}
          {g.skills.map((s, si) => (
            <Star
              key={s.name}
              skill={s}
              group={g}
              hovered={hoveredSkill === s.name}
              dimmed={isDimmed(g.id)}
              onHover={setHoveredSkill}
              phase={phases[gi][si]}
              animated={animated}
            />
          ))}
        </group>
      ))}
    </group>
  );
}

// ========================================
// Main Skills Section Component
// ========================================
const Skills: React.FC = () => {
  const reduceMotion = useReducedMotion() ?? false;
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [legendHover, setLegendHover] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  const focusGroup =
    (hoveredSkill && SKILL_TO_GROUP[hoveredSkill]) || legendHover || activeGroup;

  return (
    <section
      id="skills"
      style={{
        minHeight: "100vh",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        color: "white",
        scrollSnapAlign: "start",
        background: "transparent",
        position: "relative",
        zIndex: 1,
        padding: "2rem 2rem 0 2rem",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {/* Soft nebula glow in the group colors */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 30% 30% at 22% 60%, rgba(34, 211, 238, 0.10), transparent 70%)," +
            "radial-gradient(ellipse 25% 25% at 75% 75%, rgba(167, 139, 250, 0.12), transparent 70%)," +
            "radial-gradient(ellipse 25% 25% at 72% 45%, rgba(244, 114, 182, 0.10), transparent 70%)," +
            "radial-gradient(ellipse 25% 20% at 45% 50%, rgba(251, 191, 36, 0.07), transparent 70%)",
        }}
      />

      {/* Title & Description */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        style={{
          width: "100%",
          maxWidth: "800px",
          textAlign: "center",
          zIndex: 3,
          marginTop: "4rem",
          marginBottom: "0.5rem",
        }}
      >
        <h1
          style={{
            fontSize: "2.5rem",
            color: "#22d3ee",
            margin: "0 0 0.6rem",
            textShadow:
              "0 0 20px rgba(34, 211, 238, 0.6), 0 0 40px rgba(34, 211, 238, 0.3)",
          }}
        >
          Skills Constellation
        </h1>
        <p
          style={{
            color: "#d1d5db",
            fontSize: "1.1rem",
            margin: 0,
          }}
        >
          Explore my skills as a constellation of expertise. Hover over stars
          for emphasis and rotate to navigate!
        </p>
      </motion.div>

      {/* Legend: hover or click a group to light up its constellation */}
      <div
        style={{
          zIndex: 3,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0.6rem",
          marginTop: "1rem",
        }}
      >
        {GROUPS.map((g) => {
          const active = activeGroup === g.id;
          return (
            <button
              key={g.id}
              onMouseEnter={() => setLegendHover(g.id)}
              onMouseLeave={() => setLegendHover(null)}
              onClick={() => setActiveGroup(active ? null : g.id)}
              aria-pressed={active}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.4rem 0.9rem",
                borderRadius: 999,
                fontSize: "0.85rem",
                color: "#e2e8f0",
                background: active ? `${g.color}26` : "rgba(15, 23, 42, 0.65)",
                border: `1px solid ${active ? g.color : `${g.color}66`}`,
                boxShadow: active ? `0 0 14px ${g.color}88` : "none",
                backdropFilter: "blur(8px)",
                cursor: "pointer",
                transition: "all 0.25s ease",
              }}
            >
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: g.color,
                  boxShadow: `0 0 8px ${g.color}`,
                }}
              />
              {g.name}
              <span style={{ color: "#94a3b8" }}>{g.skills.length}</span>
            </button>
          );
        })}
      </div>

      {/* 3D Canvas */}
      <div
        style={{
          position: "relative",
          width: "100%",
          flex: 1,
          minHeight: 0,
          zIndex: 2,
        }}
      >
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
          <ambientLight intensity={1.8} />
          <pointLight position={[0, 0, 0]} intensity={2.2} color="#ffffff" />
          <Suspense fallback={null}>
            <Stars
              radius={30}
              depth={15}
              count={1200}
              factor={2}
              saturation={0}
              fade
              speed={reduceMotion ? 0 : 0.6}
            />
            <SkillConstellation
              focusGroup={focusGroup}
              hoveredSkill={hoveredSkill}
              setHoveredSkill={setHoveredSkill}
              animated={!reduceMotion}
            />
            <OrbitControls
              enableZoom={true}
              enablePan={true}
              minDistance={3}
              maxDistance={10}
            />
          </Suspense>
        </Canvas>

        {/* Controls hint */}
        <div
          style={{
            position: "absolute",
            bottom: "1rem",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "0.4rem 1rem",
            borderRadius: 999,
            fontSize: "0.8rem",
            color: "#94a3b8",
            background: "rgba(15, 23, 42, 0.6)",
            border: "1px solid rgba(148, 163, 184, 0.25)",
            backdropFilter: "blur(6px)",
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          Drag to rotate, scroll to zoom, hover a skill to light up its group
        </div>
      </div>
    </section>
  );
};

export default Skills;