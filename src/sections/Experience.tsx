// Experience.tsx
import React, { Suspense, useEffect, useRef, useState } from "react";
import Canvas from "../components/ViewCanvas";
import { motion, useReducedMotion } from "framer-motion";

// ========================================
// Experience data (edit here)
// ========================================
interface Job {
  icon: string;
  role: string;
  company: string;
  date?: string;
  timelineLabel: string; // short date shown on the timeline
  current?: boolean;
  accent: string;
  tags: string[];
  description: React.ReactNode;
  long?: boolean; // long descriptions get a "Read more" button
}

const JOBS: Job[] = [
  {
    icon: "🚀",
    role: "Founding Full Stack Developer",
    company: "EduJoy",
    date: "2025 – Present",
    timelineLabel: "2025",
    current: true,
    accent: "#fbbf24",
    tags: ["Node.js", "Flutter", "EdTech"],
    description: (
      <>
        Launched an <strong>inclusive edtech startup</strong> using{" "}
        <strong>Node.js</strong> + <strong>Flutter</strong> to deliver animated,
        sign-language-enabled lessons for children with disabilities in Ethiopia.
      </>
    ),
  },
  {
    icon: "🎫",
    role: "Full Stack Engineer",
    company: "MESOB",
    date: "Oct 2024 – Apr 2025",
    timelineLabel: "2024–25",
    accent: "#22d3ee",
    tags: ["Node.js", "TypeScript", "Real-time"],
    description: (
      <>
        Built a <strong>real-time queue system</strong> in Node.js, reducing
        wait times by <strong>50%</strong>. Designed a TypeScript document portal
        for multi-org submissions.
      </>
    ),
  },
  {
    icon: "📱",
    role: "Mobile AI Developer (Intern)",
    company: "Kifiya",
    date: "Jun – Sep 2024",
    timelineLabel: "2024",
    accent: "#f472b6",
    tags: ["Flutter", "Computer Vision", "Analytics"],
    description: (
      <>
        Developed a <strong>Flutter app</strong> with AI image recognition to audit
        supermarket planograms and generate compliance analytics.
      </>
    ),
  },
  {
    icon: "🛡️",
    role: "Cyber Security Engineer",
    company: "Ethiopian Artificial Intelligence Institute",
    timelineLabel: "EAII",
    accent: "#4ade80",
    tags: ["Penetration Testing", "Ethical Hacking", "Security Audits"],
    long: true,
    description: (
      <>
        Worked as a Cyber Security Engineer conducting authorized penetration testing
        and ethical hacking on multiple government web platforms. Identified security
        vulnerabilities, assessed system weaknesses, and provided actionable remediation
        recommendations to strengthen infrastructure security, improve resilience
        against cyber threats, and ensure compliance with national security standards.
      </>
    ),
  },
  {
    icon: "🎓",
    role: "Head of GDG",
    company: "GDG",
    date: "Dec 2023 – Apr 2024",
    timelineLabel: "2023–24",
    accent: "#a78bfa",
    tags: ["DSA", "Mentoring", "Leadership"],
    description: (
      <>
        Led DSA training for <strong>100+ students</strong>, preparing them for
        interviews at <strong>Google, Meta, Amazon</strong>.
      </>
    ),
  },
];

const CARD_MIN_WIDTH = 300; // smallest a card can be
const CARD_MAX_WIDTH = 380; // largest a card can grow to fill space
const CARD_GAP = 24;

// ========================================
// Single experience card
// ========================================
function ExperienceCard({
  job,
  active,
  visible,
  width,
  reduceMotion,
}: {
  job: Job;
  active: boolean;
  visible: boolean;
  width: number;
  reduceMotion: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: visible ? 1 : 0, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.4 }}
      whileHover={visible ? { y: -6 } : undefined}
      aria-hidden={!visible}
      style={{
        position: "relative",
        flex: `0 0 ${width}px`,
        width,
        boxSizing: "border-box", // padding stays inside the width, so the math is exact
        alignSelf: "flex-start",
        pointerEvents: visible ? "auto" : "none",
        background: "rgba(15, 23, 42, 0.72)",
        backdropFilter: "blur(12px)",
        border: `1px solid ${active ? job.accent : "rgba(148, 163, 184, 0.18)"}`,
        borderRadius: 18,
        padding: "1.4rem 1.4rem 1.2rem",
        boxShadow: active
          ? `0 10px 36px rgba(0,0,0,0.4), 0 0 24px ${job.accent}40`
          : "0 8px 28px rgba(0, 0, 0, 0.35)",
        transition: "border-color 0.3s ease, box-shadow 0.3s ease",
        textAlign: "left",
        overflow: "hidden",
      }}
    >
      {/* Accent bar along the top */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${job.accent}, transparent)`,
        }}
      />

      {/* Header: icon + current badge */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.9rem",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.35rem",
            background: `${job.accent}1f`,
            border: `1px solid ${job.accent}66`,
          }}
        >
          {job.icon}
        </span>

        {job.current && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "#4ade80",
              padding: "0.25rem 0.65rem",
              borderRadius: 999,
              background: "rgba(74, 222, 128, 0.1)",
              border: "1px solid rgba(74, 222, 128, 0.4)",
            }}
          >
            <motion.span
              animate={reduceMotion ? undefined : { opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#4ade80",
              }}
            />
            Current
          </span>
        )}
      </div>

      <h3
        style={{
          color: job.accent,
          fontSize: "1.2rem",
          lineHeight: 1.3,
          margin: "0 0 0.35rem",
        }}
      >
        {job.role}
      </h3>

      <p style={{ color: "#cbd5e1", margin: "0 0 0.25rem", fontWeight: 600, fontSize: "0.95rem" }}>
        {job.company}
      </p>
      {job.date && (
        <p style={{ color: "#94a3b8", margin: "0 0 0.8rem", fontSize: "0.85rem" }}>
          {job.date}
        </p>
      )}
      {!job.date && <div style={{ height: "0.55rem" }} />}

      {/* Description (long ones are clamped with a Read more toggle) */}
      <p
        style={{
          color: "#e2e8f0",
          lineHeight: 1.55,
          fontSize: "0.93rem",
          margin: 0,
          ...(job.long && !expanded
            ? {
                display: "-webkit-box",
                WebkitLineClamp: 4,
                WebkitBoxOrient: "vertical" as const,
                overflow: "hidden",
              }
            : {}),
        }}
      >
        {job.description}
      </p>
      {job.long && (
        <button
          onClick={() => setExpanded((v) => !v)}
          style={{
            marginTop: "0.4rem",
            padding: 0,
            background: "none",
            border: "none",
            color: job.accent,
            fontSize: "0.85rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}

      {/* Tags */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "1rem" }}>
        {job.tags.map((tag) => (
          <span
            key={tag}
            style={{
              fontSize: "0.75rem",
              color: "#cbd5e1",
              padding: "0.2rem 0.6rem",
              borderRadius: 999,
              background: "rgba(148, 163, 184, 0.1)",
              border: "1px solid rgba(148, 163, 184, 0.25)",
            }}
          >
            {tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

// ========================================
// Experience Section
// ========================================
const Experience: React.FC = () => {
  const reduceMotion = useReducedMotion() ?? false;
  const areaRef = useRef<HTMLDivElement>(null);
  const [areaWidth, setAreaWidth] = useState(1000);
  const [activeIndex, setActiveIndex] = useState(0); // highlighted card
  const [startIndex, setStartIndex] = useState(0); // first card shown
  const swipeStartX = useRef<number | null>(null);

  // Measure the space available for cards
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setAreaWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Only as many cards as fit completely are shown, so none get cut off
  const visibleCount = Math.max(
    1,
    Math.min(JOBS.length, Math.floor((areaWidth + CARD_GAP) / (CARD_MIN_WIDTH + CARD_GAP)))
  );
  // Share the free space between the visible cards (rounded down so they always fit)
  const cardWidth = Math.floor(
    Math.min(CARD_MAX_WIDTH, (areaWidth - (visibleCount - 1) * CARD_GAP) / visibleCount)
  );
  const maxStart = JOBS.length - visibleCount;
  const viewportWidth = visibleCount * cardWidth + (visibleCount - 1) * CARD_GAP;

  // Keep the window valid when the screen is resized
  useEffect(() => {
    setStartIndex((s) => Math.min(s, maxStart));
  }, [maxStart]);

  // Right arrow reveals the next hidden card
  const goNext = () => {
    if (startIndex >= maxStart) return;
    const newStart = startIndex + 1;
    setStartIndex(newStart);
    setActiveIndex(newStart + visibleCount - 1);
  };

  // Left arrow brings back the previous hidden card
  const goPrev = () => {
    if (startIndex <= 0) return;
    const newStart = startIndex - 1;
    setStartIndex(newStart);
    setActiveIndex(newStart);
  };

  // Clicking a timeline dot highlights that card and slides it into view if needed
  const scrollToCard = (i: number) => {
    setActiveIndex(i);
    if (i < startIndex) setStartIndex(i);
    else if (i > startIndex + visibleCount - 1) setStartIndex(Math.min(maxStart, i - visibleCount + 1));
  };

  const prevDisabled = startIndex === 0;
  const nextDisabled = startIndex >= maxStart;

  const arrowStyle = (disabled: boolean): React.CSSProperties => ({
    width: 40,
    height: 40,
    flexShrink: 0,
    borderRadius: "50%",
    border: "1px solid rgba(34, 211, 238, 0.45)",
    background: "rgba(15, 23, 42, 0.7)",
    color: "#22d3ee",
    fontSize: "1.1rem",
    cursor: disabled ? "default" : "pointer",
    opacity: disabled ? 0.35 : 1,
    transition: "all 0.25s ease",
  });

  return (
    <section
      id="experience"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        color: "white",
        scrollSnapAlign: "start",
        position: "relative",
        overflow: "hidden",
        padding: "2rem 0",
        boxSizing: "border-box",
      }}
    >
      {/* Background Canvas */}
      <Canvas
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
        }}
        camera={{ position: [0, 0, 10], fov: 50 }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.3} />
          <pointLight position={[10, 10, 10]} intensity={0.8} color="#22d3ee" />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#a78bfa" />
        </Suspense>
      </Canvas>

      {/* Soft nebula glow */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 40% 30% at 20% 70%, rgba(34, 211, 238, 0.10), transparent 70%)," +
            "radial-gradient(ellipse 35% 30% at 80% 30%, rgba(167, 139, 250, 0.12), transparent 70%)",
        }}
      />

      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        style={{
          fontSize: "2.8rem",
          fontWeight: "bold",
          color: "#22d3ee",
          textAlign: "center",
          margin: "4rem 0 0.3rem",
          zIndex: 2,
          textShadow:
            "0 0 20px rgba(34, 211, 238, 0.6), 0 0 40px rgba(34, 211, 238, 0.3)",
        }}
      >
        Experience
      </motion.h1>
      <p
        style={{
          textAlign: "center",
          color: "#94a3b8",
          margin: "0 0 1.6rem",
          zIndex: 2,
          fontSize: "1rem",
        }}
      >
        My journey so far, newest first
      </p>

      {/* Timeline navigation */}
      <div
        style={{
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          width: "min(900px, calc(100% - 160px))",
          margin: "0 auto 1.6rem",
        }}
      >
        <button
          aria-label="Previous experience"
          onClick={goPrev}
          disabled={prevDisabled}
          style={arrowStyle(prevDisabled)}
        >
          ◀
        </button>

        <div style={{ position: "relative", flex: 1, display: "flex", justifyContent: "space-between" }}>
          {/* Base line */}
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 7,
              left: 8,
              right: 8,
              height: 2,
              background: "rgba(148, 163, 184, 0.25)",
            }}
          />
          {/* Progress line */}
          <motion.span
            aria-hidden="true"
            animate={{ width: `calc(${(activeIndex / (JOBS.length - 1)) * 100}% - 16px)` }}
            transition={{ duration: reduceMotion ? 0 : 0.4 }}
            style={{
              position: "absolute",
              top: 7,
              left: 8,
              height: 2,
              background: "linear-gradient(90deg, #22d3ee, #a78bfa)",
              boxShadow: "0 0 10px rgba(34, 211, 238, 0.7)",
            }}
          />

          {JOBS.map((job, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={job.company}
                onClick={() => scrollToCard(i)}
                aria-label={`${job.role} at ${job.company}`}
                aria-current={isActive}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.45rem",
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  color: isActive ? "#e2e8f0" : "#94a3b8",
                }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: i <= activeIndex ? job.accent : "#1e293b",
                    border: `2px solid ${job.accent}`,
                    boxShadow: isActive ? `0 0 0 5px ${job.accent}33, 0 0 16px ${job.accent}` : "none",
                    transform: isActive ? "scale(1.2)" : "scale(1)",
                    transition: "all 0.3s ease",
                  }}
                />
                <span style={{ fontSize: "0.78rem", fontWeight: isActive ? 700 : 500, whiteSpace: "nowrap" }}>
                  {job.timelineLabel}
                </span>
              </button>
            );
          })}
        </div>

        <button
          aria-label="Next experience"
          onClick={goNext}
          disabled={nextDisabled}
          style={arrowStyle(nextDisabled)}
        >
          ▶
        </button>
      </div>

      {/* Card area: shows only whole cards; arrows slide the next one in */}
      <div
        ref={areaRef}
        style={{
          zIndex: 2,
          margin: "0 110px 0 2rem", // right margin keeps cards clear of the rocket
        }}
      >
        <div
          onPointerDown={(e) => {
            swipeStartX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (swipeStartX.current === null) return;
            const dx = e.clientX - swipeStartX.current;
            swipeStartX.current = null;
            if (dx < -50) goNext();
            else if (dx > 50) goPrev();
          }}
          style={{
            width: viewportWidth,
            maxWidth: "100%",
            margin: "0 auto",
            overflow: "hidden",
            padding: "0.75rem 0 1.25rem",
            touchAction: "pan-y",
          }}
        >
          <motion.div
            animate={{ x: -startIndex * (cardWidth + CARD_GAP) }}
            transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeInOut" }}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: `${CARD_GAP}px`,
            }}
          >
            {JOBS.map((job, i) => (
              <ExperienceCard
                key={job.company}
                job={job}
                width={cardWidth}
                active={i === activeIndex}
                visible={i >= startIndex && i < startIndex + visibleCount}
                reduceMotion={reduceMotion}
              />
            ))}
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <p
        style={{
          marginTop: "1.2rem",
          fontSize: "0.85rem",
          color: "#64748b",
          textAlign: "center",
          zIndex: 2,
          fontStyle: "italic",
        }}
      >
        Building the future, one line of code at a time.
      </p>
    </section>
  );
};

export default Experience;