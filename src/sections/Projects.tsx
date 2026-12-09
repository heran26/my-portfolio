// src/sections/Projects.tsx
import Canvas from "../components/ViewCanvas";
import { OrbitControls, Html } from "@react-three/drei";
import SolarSystem from "../components/SolarSystem";
import { planets } from "../components/SolarSystem";
import type { Planet } from "../components/SolarSystem";
import React, { Suspense, useRef, useState, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import * as THREE from "three";

// ========================================
// Helpers
// ========================================

// Each planet gives its project a color theme
const PLANET_COLORS: Record<string, { main: string; dark: string }> = {
  Mercury: { main: "#cbd5e1", dark: "#64748b" },
  Venus: { main: "#fbbf24", dark: "#b45309" },
  Earth: { main: "#38bdf8", dark: "#1d4ed8" },
  Mars: { main: "#f87171", dark: "#b91c1c" },
  Jupiter: { main: "#fb923c", dark: "#9a3412" },
  Saturn: { main: "#facc15", dark: "#a16207" },
  Uranus: { main: "#67e8f9", dark: "#0e7490" },
  Neptune: { main: "#818cf8", dark: "#3730a3" },
  Pluto: { main: "#c4b5fd", dark: "#5b21b6" },
};

const getColors = (name: string) =>
  PLANET_COLORS[name] ?? { main: "#22d3ee", dark: "#0e7490" };

// Images are listed like "1.jpg"; make sure they always point to the site root
const toSrc = (s: string) =>
  /^(https?:)?\/\//.test(s) || s.startsWith("/") ? s : `/${s}`;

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
// Project detail overlay (opens when a planet is clicked)
// ========================================
function ProjectDetail({
  planet,
  index,
  total,
  onBack,
  onNavigate,
}: {
  planet: Planet;
  index: number;
  total: number;
  onBack: () => void;
  onNavigate: (i: number) => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const isMobile = useMediaQuery("(max-width: 860px)");
  const colors = getColors(planet.name);
  const accent = colors.main;

  const allImages = planet.images || (planet.image ? [planet.image] : []);
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const images = allImages.map(toSrc).filter((src) => !failed.has(src));
  const markFailed = (src: string) =>
    setFailed((prev) => new Set(prev).add(src));

  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const safeActive = Math.min(active, Math.max(0, images.length - 1));
  const prevPlanet = planets[(index - 1 + total) % total];
  const nextPlanet = planets[(index + 1) % total];

  const goTo = (i: number) => {
    if (images.length === 0) return;
    setActive((i + images.length) % images.length);
  };

  // Keyboard: Esc closes, arrow keys flip through screenshots
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightbox !== null) setLightbox(null);
        else onBack();
      } else if (e.key === "ArrowRight") {
        if (lightbox !== null) setLightbox((l) => (l! + 1) % images.length);
        else goTo(safeActive + 1);
      } else if (e.key === "ArrowLeft") {
        if (lightbox !== null) setLightbox((l) => (l! - 1 + images.length) % images.length);
        else goTo(safeActive - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const circleButton: React.CSSProperties = {
    width: 40,
    height: 40,
    borderRadius: "50%",
    border: "1px solid rgba(255,255,255,0.25)",
    background: "rgba(2, 6, 17, 0.6)",
    color: "#e2e8f0",
    fontSize: "1.1rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s ease",
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      onClick={onBack}
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: isMobile ? "5.5rem 0.75rem 0.75rem" : "6rem 1.5rem 1.5rem",
        boxSizing: "border-box",
        background: `radial-gradient(ellipse 60% 60% at 25% 50%, ${accent}26, transparent 70%), rgba(2, 6, 17, 0.72)`,
      }}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={reduceMotion ? false : { opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 160, damping: 20 }}
        style={{
          position: "relative",
          width: "min(1180px, 100%)",
          maxHeight: "100%",
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          overflowY: isMobile ? "auto" : "hidden",
          borderRadius: 22,
          color: "white",
          background: "rgba(10, 15, 30, 0.9)",
          backdropFilter: "blur(14px)",
          border: `1px solid ${accent}55`,
          boxShadow: `0 24px 80px rgba(0,0,0,0.6), 0 0 60px ${accent}22`,
        }}
      >
        {/* Close button */}
        <button
          onClick={onBack}
          aria-label="Close project"
          style={{
            ...circleButton,
            position: "absolute",
            top: "1rem",
            right: "1rem",
            zIndex: 10,
            fontSize: "1.5rem",
            lineHeight: 1,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = accent;
            e.currentTarget.style.color = "#0f172a";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(2, 6, 17, 0.6)";
            e.currentTarget.style.color = "#e2e8f0";
          }}
        >
          ×
        </button>

        {/* ---------- Left sidebar ---------- */}
        <div
          style={{
            flex: isMobile ? "none" : "0 0 300px",
            padding: "2rem 1.6rem",
            display: "flex",
            flexDirection: "column",
            gap: "1.4rem",
            background: `linear-gradient(180deg, ${accent}1a, transparent 70%)`,
            borderRight: isMobile ? "none" : `1px solid ${accent}30`,
            borderBottom: isMobile ? `1px solid ${accent}30` : "none",
            overflowY: isMobile ? "visible" : "auto",
          }}
        >
          {/* Planet badge */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}
          >
            <motion.span
              aria-hidden="true"
              animate={reduceMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
              style={{
                width: 56,
                height: 56,
                flexShrink: 0,
                borderRadius: "50%",
                background: `radial-gradient(circle at 32% 30%, #ffffffcc, ${accent} 35%, ${colors.dark} 100%)`,
                boxShadow: `0 0 24px ${accent}88, inset -8px -8px 16px rgba(0,0,0,0.45)`,
              }}
            />
            <div>
              <div style={{ fontSize: "0.78rem", color: accent, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                Project {index + 1} of {total}
              </div>
              <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>{planet.name}</div>
            </div>
          </motion.div>

          {/* Technologies */}
          <div>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#22d3ee", margin: "0 0 0.8rem" }}>
              Technologies
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {planet.technologies.map((t, i) => (
                <motion.span
                  key={t}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.25 + i * 0.05, type: "spring", stiffness: 260, damping: 18 }}
                  whileHover={{ scale: 1.08, y: -2 }}
                  style={{
                    fontSize: "0.85rem",
                    color: "#e2e8f0",
                    padding: "0.32rem 0.8rem",
                    borderRadius: 999,
                    background: "rgba(148, 163, 184, 0.1)",
                    border: `1px solid ${accent}55`,
                    cursor: "default",
                  }}
                >
                  {t}
                </motion.span>
              ))}
            </div>
          </div>

          {/* View project */}
          <motion.a
            href={planet.link}
            target="_blank"
            rel="noreferrer"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            style={{
              background: `linear-gradient(135deg, ${accent}, ${colors.dark})`,
              padding: "0.85rem 1.4rem",
              borderRadius: 12,
              color: "#0b1120",
              fontWeight: 700,
              textDecoration: "none",
              textAlign: "center",
              boxShadow: `0 0 22px ${accent}55`,
            }}
          >
            View Project →
          </motion.a>

          {/* Jump to neighbouring projects */}
          <div
            style={{
              marginTop: isMobile ? 0 : "auto",
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
            }}
          >
            {[
              { label: "← Previous", target: prevPlanet, i: (index - 1 + total) % total },
              { label: "Next →", target: nextPlanet, i: (index + 1) % total },
            ].map(({ label, target, i }) => (
              <button
                key={label}
                onClick={() => onNavigate(i)}
                style={{
                  textAlign: "left",
                  padding: "0.6rem 0.9rem",
                  borderRadius: 10,
                  background: "rgba(148, 163, 184, 0.08)",
                  border: "1px solid rgba(148, 163, 184, 0.2)",
                  color: "#cbd5e1",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = getColors(target.name).main;
                  e.currentTarget.style.background = "rgba(148, 163, 184, 0.16)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(148, 163, 184, 0.2)";
                  e.currentTarget.style.background = "rgba(148, 163, 184, 0.08)";
                }}
              >
                <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>{label}</div>
                <div
                  style={{
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {target.name}: {target.project}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ---------- Right content ---------- */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            padding: isMobile ? "1.6rem 1.2rem 2rem" : "2rem 2.2rem",
            overflowY: isMobile ? "visible" : "auto",
          }}
        >
          <motion.h2
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              fontSize: isMobile ? "1.6rem" : "2.1rem",
              fontWeight: 800,
              lineHeight: 1.2,
              margin: "0 3rem 1.2rem 0",
              color: "#22d3ee",
              textShadow: "0 0 24px rgba(34, 211, 238, 0.35)",
            }}
          >
            {planet.project}
          </motion.h2>

          {/* Gallery */}
          {images.length > 0 ? (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{ marginBottom: "1.5rem" }}
            >
              {/* Featured image */}
              <div
                style={{
                  position: "relative",
                  height: isMobile ? 240 : 330,
                  borderRadius: 16,
                  overflow: "hidden",
                  background: "rgba(0, 0, 0, 0.35)",
                  border: `1px solid ${accent}40`,
                  boxShadow: `0 10px 30px rgba(0,0,0,0.4)`,
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={images[safeActive]}
                    src={images[safeActive]}
                    alt={`${planet.project} screenshot ${safeActive + 1}`}
                    onError={() => markFailed(images[safeActive])}
                    onClick={() => setLightbox(safeActive)}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      cursor: "zoom-in",
                      display: "block",
                    }}
                  />
                </AnimatePresence>

                {images.length > 1 && (
                  <>
                    <button
                      aria-label="Previous screenshot"
                      onClick={() => goTo(safeActive - 1)}
                      style={{ ...circleButton, position: "absolute", left: 12, top: "50%", marginTop: -20 }}
                    >
                      ‹
                    </button>
                    <button
                      aria-label="Next screenshot"
                      onClick={() => goTo(safeActive + 1)}
                      style={{ ...circleButton, position: "absolute", right: 12, top: "50%", marginTop: -20 }}
                    >
                      ›
                    </button>
                  </>
                )}

                <span
                  style={{
                    position: "absolute",
                    bottom: 10,
                    right: 12,
                    fontSize: "0.78rem",
                    padding: "0.2rem 0.65rem",
                    borderRadius: 999,
                    background: "rgba(2, 6, 17, 0.7)",
                    color: "#cbd5e1",
                    pointerEvents: "none",
                  }}
                >
                  {safeActive + 1} / {images.length} · click to enlarge
                </span>
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div
                  style={{
                    display: "flex",
                    gap: "0.6rem",
                    marginTop: "0.8rem",
                    overflowX: "auto",
                    padding: "0.4rem 0.2rem",
                  }}
                >
                  {images.map((src, i) => (
                    <motion.img
                      key={src}
                      src={src}
                      alt={`${planet.project} thumbnail ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      onClick={() => setActive(i)}
                      onError={() => markFailed(src)}
                      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: i === safeActive ? 1 : 0.6, y: 0 }}
                      transition={{ delay: 0.4 + i * 0.04 }}
                      whileHover={{ opacity: 1, y: -3 }}
                      style={{
                        width: 72,
                        height: 72,
                        flexShrink: 0,
                        objectFit: "cover",
                        borderRadius: 10,
                        cursor: "pointer",
                        border: `2px solid ${i === safeActive ? accent : "#334155"}`,
                        boxShadow: i === safeActive ? `0 0 14px ${accent}88` : "none",
                      }}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <div
              style={{
                height: 140,
                marginBottom: "1.5rem",
                borderRadius: 16,
                border: `1px dashed ${accent}55`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#94a3b8",
                background: "rgba(148, 163, 184, 0.05)",
              }}
            >
              🪐 Screenshots coming soon
            </div>
          )}

          {/* Description */}
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            style={{
              color: "#d1d5db",
              lineHeight: 1.85,
              fontSize: "1.05rem",
              margin: 0,
            }}
          >
            {planet.description}
          </motion.p>
        </div>
      </motion.div>

      {/* Full-screen image viewer */}
      <AnimatePresence>
        {lightbox !== null && images[lightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              setLightbox(null);
            }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.94)",
              zIndex: 200,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "2rem",
            }}
          >
            {images.length > 1 && (
              <button
                aria-label="Previous screenshot"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((lightbox - 1 + images.length) % images.length);
                }}
                style={{ ...circleButton, width: 52, height: 52, fontSize: "1.8rem", marginRight: "1rem", flexShrink: 0 }}
              >
                ‹
              </button>
            )}

            <motion.img
              key={lightbox}
              src={images[lightbox]}
              alt="Full size project screenshot"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "100%",
                maxHeight: "88vh",
                objectFit: "contain",
                borderRadius: 14,
                boxShadow: `0 0 50px ${accent}66`,
              }}
            />

            {images.length > 1 && (
              <button
                aria-label="Next screenshot"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((lightbox + 1) % images.length);
                }}
                style={{ ...circleButton, width: 52, height: 52, fontSize: "1.8rem", marginLeft: "1rem", flexShrink: 0 }}
              >
                ›
              </button>
            )}

            <button
              aria-label="Close image"
              onClick={() => setLightbox(null)}
              style={{ ...circleButton, position: "absolute", top: "1.5rem", right: "1.5rem", fontSize: "1.6rem", lineHeight: 1 }}
            >
              ×
            </button>
            <span
              style={{
                position: "absolute",
                bottom: "1.5rem",
                left: "50%",
                transform: "translateX(-50%)",
                color: "#94a3b8",
                fontSize: "0.9rem",
              }}
            >
              {lightbox + 1} / {images.length}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ========================================
// Projects Section
// ========================================
const Projects: React.FC = () => {
  const [selectedPlanet, setSelectedPlanet] = useState<number | null>(null);
  const [isZoomComplete, setIsZoomComplete] = useState(false);
  const [currentGuideIndex, setCurrentGuideIndex] = useState(-1);
  const orbitRef = useRef<THREE.Object3D>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && currentGuideIndex === -1) {
          setCurrentGuideIndex(0);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [currentGuideIndex]);

  const closeProject = () => {
    setSelectedPlanet(null);
    setIsZoomComplete(false);

    if (selectedPlanet === currentGuideIndex) {
      setCurrentGuideIndex((prev) => {
        const next = prev + 1;
        return next < planets.length ? next : -1;
      });
    }
  };

  // Fly the camera to another planet; its project opens when the camera arrives
  const goToPlanet = (i: number) => {
    setIsZoomComplete(false);
    setSelectedPlanet(i);
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      style={{
        minHeight: "100vh",
        scrollSnapAlign: "start",
        position: "relative",
        zIndex: 1,
      }}
    >
      <Canvas
        style={{ width: "100%", height: "100vh", position: "absolute", inset: 0 }}
        camera={{ position: [80, 60, 80], fov: 50 }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={1.6} />
        <directionalLight position={[10, 10, 10]} intensity={1.8} />
        <pointLight position={[0, 5, 0]} intensity={4.5} />

        <Suspense
          fallback={
            <Html center style={{ color: "white", fontSize: "2rem", fontWeight: "bold" }}>
              Loading Solar System...
            </Html>
          }
        >
          <SolarSystem
            selectedPlanet={selectedPlanet}
            setSelectedPlanet={setSelectedPlanet}
            setIsZoomComplete={setIsZoomComplete}
            currentGuideIndex={currentGuideIndex}
          />
          <OrbitControls ref={orbitRef as any} enableZoom enablePan={false} />
        </Suspense>
      </Canvas>

      {/* Hint shown while exploring the solar system */}
      <AnimatePresence>
        {selectedPlanet === null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ delay: 0.5 }}
            style={{
              position: "absolute",
              bottom: "1.8rem",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 5,
              pointerEvents: "none",
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              padding: "0.6rem 1.2rem",
              borderRadius: 999,
              fontSize: "0.9rem",
              color: "#e2e8f0",
              background: "rgba(15, 23, 42, 0.7)",
              border: "1px solid rgba(251, 191, 36, 0.45)",
              boxShadow: "0 0 22px rgba(251, 191, 36, 0.2)",
              backdropFilter: "blur(8px)",
              whiteSpace: "nowrap",
            }}
          >
            <motion.span
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              style={{ display: "inline-block" }}
            >
              🪐
            </motion.span>
            Click a planet to explore its project, drag to look around
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isZoomComplete && selectedPlanet !== null && (
          <ProjectDetail
            key={selectedPlanet}
            planet={planets[selectedPlanet]}
            index={selectedPlanet}
            total={planets.length}
            onBack={closeProject}
            onNavigate={goToPlanet}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;