// Contact.tsx
import Canvas from "../components/ViewCanvas";
import { Sparkles } from "@react-three/drei";
import { motion, useReducedMotion } from "framer-motion";
import type { MotionStyle } from "framer-motion";
import React, { Suspense, useEffect, useState } from "react";

// ========================================
// Your details (edit here)
// ========================================
const EMAIL = "heranweyessa61@gmail.com";
const PHONE_DISPLAY = "+251-989013989";
const PHONE_LINK = "+251989013989";
const WHATSAPP_LINK = "https://wa.me/251989013989";
const LINKEDIN_URL = "https://www.linkedin.com/in/heran-weyessa-a22170192/";
const LINKEDIN_TEXT = "linkedin.com/in/heran-weyessa-a22170192";
const GITHUB_URL = "https://github.com/heran26";
const GITHUB_TEXT = "github.com/heran26";
const RESUME_URL = "/Heran_Resume.pdf";
const TIME_ZONE = "Africa/Addis_Ababa";

// To receive messages straight to your inbox without opening an email app:
// 1) Create a free form at https://formspree.io
// 2) Paste its URL here, e.g. "https://formspree.io/f/abcdwxyz"
// Leave it empty and the form opens the visitor's email app with the message filled in.
const FORM_ENDPOINT = "";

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

// Live local time in Ethiopia
function useLocalTime() {
  const read = () => {
    const now = new Date();
    const time = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: TIME_ZONE,
    }).format(now);
    const hour = Number(
      new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        hour12: false,
        timeZone: TIME_ZONE,
      }).format(now)
    );
    return { time, likelyOnline: hour >= 8 && hour < 21 };
  };
  const [value, setValue] = useState(read);
  useEffect(() => {
    const id = window.setInterval(() => setValue(read()), 30000);
    return () => window.clearInterval(id);
  }, []);
  return value;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  }
}

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const cardBase: MotionStyle = {
  background: "rgba(15, 23, 42, 0.68)",
  backdropFilter: "blur(14px)",
  border: "1px solid rgba(34, 211, 238, 0.25)",
  borderRadius: 18,
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35), 0 0 24px rgba(34, 211, 238, 0.06)",
};

// ========================================
// Contact row (email, phone, ...) with copy button
// ========================================
function ContactRow({
  icon,
  label,
  value,
  href,
  external,
  copyValue,
  extra,
  delay,
  accent,
  reduceMotion,
}: {
  icon: string;
  label: string;
  value: string;
  href: string;
  external?: boolean;
  copyValue: string;
  extra?: React.ReactNode;
  delay: number;
  accent: string;
  reduceMotion: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (await copyText(copyValue)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ x: 4 }}
      style={{
        ...cardBase,
        display: "flex",
        alignItems: "center",
        gap: "0.9rem",
        padding: "0.8rem 1rem",
        borderRadius: 14,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 42,
          height: 42,
          flexShrink: 0,
          borderRadius: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.25rem",
          background: `${accent}1f`,
          border: `1px solid ${accent}66`,
        }}
      >
        {icon}
      </span>

      <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
        <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
          <strong style={{ fontWeight: 600 }}>{label}:</strong>
        </div>
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          style={{
            color: "#22d3ee",
            textDecoration: "underline",
            fontSize: "0.95rem",
            wordBreak: "break-all",
          }}
        >
          {value}
        </a>
      </div>

      {extra}

      <button
        onClick={handleCopy}
        aria-label={`Copy ${label}`}
        title={`Copy ${label}`}
        style={{
          flexShrink: 0,
          minWidth: 64,
          padding: "0.4rem 0.7rem",
          borderRadius: 9,
          fontSize: "0.78rem",
          fontWeight: 600,
          cursor: "pointer",
          color: copied ? "#4ade80" : "#cbd5e1",
          background: copied ? "rgba(74, 222, 128, 0.12)" : "rgba(148, 163, 184, 0.1)",
          border: `1px solid ${copied ? "rgba(74, 222, 128, 0.5)" : "rgba(148, 163, 184, 0.3)"}`,
          transition: "all 0.2s ease",
        }}
      >
        {copied ? "Copied ✓" : "Copy"}
      </button>
    </motion.div>
  );
}

// ========================================
// Contact Section
// ========================================
type Status = "idle" | "sending" | "sent" | "mailto" | "error";

const Contact: React.FC = () => {
  const reduceMotion = useReducedMotion() ?? false;
  const isWide = useMediaQuery("(min-width: 960px)");
  const { time, likelyOnline } = useLocalTime();

  const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [status, setStatus] = useState<Status>("idle");

  const update = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key as "name" | "email" | "message"]) {
      setErrors((er) => ({ ...er, [key]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.website) return; // hidden spam trap: real people never fill it

    const next: typeof errors = {};
    if (form.name.trim().length < 2) next.name = "Please enter your name";
    if (!isValidEmail(form.email.trim())) next.email = "Please enter a valid email";
    if (form.message.trim().length < 10) next.message = "Message should be at least 10 characters";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (FORM_ENDPOINT) {
      setStatus("sending");
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            message: form.message.trim(),
          }),
        });
        if (!res.ok) throw new Error("Request failed");
        setStatus("sent");
        setForm({ name: "", email: "", message: "", website: "" });
      } catch {
        setStatus("error");
      }
    } else {
      const subject = `Portfolio message from ${form.name.trim()}`;
      const body = `${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`;
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus("mailto");
    }
  };

  const scrollToTop = () => {
    const container = document.getElementById("scroll-container");
    if (container) container.scrollTo({ top: 0, behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const fieldError = (msg?: string) =>
    msg ? (
      <div role="alert" style={{ color: "#fca5a5", fontSize: "0.78rem", marginTop: 4, textAlign: "left" }}>
        {msg}
      </div>
    ) : null;

  const smallLink: React.CSSProperties = {
    flexShrink: 0,
    padding: "0.4rem 0.7rem",
    borderRadius: 9,
    fontSize: "0.78rem",
    fontWeight: 600,
    textDecoration: "none",
    color: "#4ade80",
    background: "rgba(74, 222, 128, 0.1)",
    border: "1px solid rgba(74, 222, 128, 0.4)",
  };

  return (
    <section
      id="contact"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        scrollSnapAlign: "start",
        background: "transparent",
        position: "relative",
        zIndex: 1,
        padding: "5rem 2rem 1.5rem",
        boxSizing: "border-box",
      }}
    >
      {/* Styles for the form fields */}
      <style>{`
        .contact-input {
          width: 100%;
          box-sizing: border-box;
          padding: 0.7rem 0.9rem;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.3);
          background: rgba(2, 6, 17, 0.55);
          color: #e2e8f0;
          font: inherit;
          font-size: 0.95rem;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .contact-input::placeholder { color: #64748b; }
        .contact-input:focus {
          border-color: #22d3ee;
          box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.18), 0 0 16px rgba(34, 211, 238, 0.25);
        }
        .contact-input.invalid { border-color: #f87171; }
      `}</style>

      {/* Soft nebula glow */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 40% 35% at 15% 70%, rgba(34, 211, 238, 0.12), transparent 70%)," +
            "radial-gradient(ellipse 40% 35% at 85% 30%, rgba(167, 139, 250, 0.14), transparent 70%)",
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
          <Sparkles
            count={50}
            scale={[22, 12, 6]}
            size={2.5}
            speed={reduceMotion ? 0 : 0.3}
            color="#22d3ee"
            opacity={0.55}
          />
        </Suspense>
      </Canvas>

      {/* Title */}
      <motion.h1
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{
          fontSize: "2.5rem",
          color: "#22d3ee",
          zIndex: 2,
          margin: "0 0 0.4rem",
          textAlign: "center",
          textShadow: "0 0 20px rgba(34,211,238,0.6), 0 0 40px rgba(34,211,238,0.3)",
        }}
      >
        Contact Me
      </motion.h1>

      {/* Availability + live time */}
      <div
        style={{
          zIndex: 2,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0.6rem",
          marginBottom: "1.4rem",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.3rem 0.85rem",
            borderRadius: 999,
            fontSize: "0.82rem",
            color: "#bbf7d0",
            background: "rgba(74, 222, 128, 0.1)",
            border: "1px solid rgba(74, 222, 128, 0.4)",
          }}
        >
          <motion.span
            animate={reduceMotion ? undefined : { opacity: [1, 0.3, 1], scale: [1, 1.4, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 8px #4ade80" }}
          />
          Open to opportunities
        </span>
        <span
          style={{
            padding: "0.3rem 0.85rem",
            borderRadius: 999,
            fontSize: "0.82rem",
            color: "#cbd5e1",
            background: "rgba(15, 23, 42, 0.65)",
            border: "1px solid rgba(148, 163, 184, 0.3)",
          }}
        >
          📍 Ethiopia · {time} local time{likelyOnline ? " · likely online now" : ""}
        </span>
      </div>

      {/* Two columns: contact info + message form */}
      <div
        style={{
          zIndex: 2,
          width: "100%",
          maxWidth: 1050,
          display: "grid",
          gridTemplateColumns: isWide ? "1fr 1.1fr" : "1fr",
          gap: "1.4rem",
          alignItems: "start",
        }}
      >
        {/* ---------- Contact info ---------- */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
          <ContactRow
            icon="✉️"
            label="Email"
            value={EMAIL}
            href={`mailto:${EMAIL}`}
            copyValue={EMAIL}
            delay={0.1}
            accent="#22d3ee"
            reduceMotion={reduceMotion}
          />
          <ContactRow
            icon="📞"
            label="Phone"
            value={PHONE_DISPLAY}
            href={`tel:${PHONE_LINK}`}
            copyValue={PHONE_DISPLAY}
            extra={
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" style={smallLink}>
                WhatsApp
              </a>
            }
            delay={0.2}
            accent="#4ade80"
            reduceMotion={reduceMotion}
          />
          <ContactRow
            icon="💼"
            label="LinkedIn"
            value={LINKEDIN_TEXT}
            href={LINKEDIN_URL}
            external
            copyValue={LINKEDIN_URL}
            delay={0.3}
            accent="#38bdf8"
            reduceMotion={reduceMotion}
          />
          <ContactRow
            icon="💻"
            label="GitHub"
            value={GITHUB_TEXT}
            href={GITHUB_URL}
            external
            copyValue={GITHUB_URL}
            delay={0.4}
            accent="#a78bfa"
            reduceMotion={reduceMotion}
          />

          {/* Resume */}
          <motion.a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            initial={reduceMotion ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            style={{
              textAlign: "center",
              padding: "0.75rem 1rem",
              borderRadius: 14,
              fontWeight: 700,
              fontSize: "0.95rem",
              textDecoration: "none",
              color: "#22d3ee",
              border: "2px solid #22d3ee",
              background: "rgba(34, 211, 238, 0.06)",
            }}
          >
            📄 Download Resume
          </motion.a>
        </div>

        {/* ---------- Message form ---------- */}
        <motion.form
          onSubmit={handleSubmit}
          noValidate
          initial={reduceMotion ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          style={{ ...cardBase, padding: "1.4rem 1.5rem", textAlign: "left" }}
        >
          <h2 style={{ margin: "0 0 0.2rem", fontSize: "1.25rem", color: "#e2e8f0" }}>
            Send me a message
          </h2>
          <p style={{ margin: "0 0 1rem", fontSize: "0.85rem", color: "#94a3b8" }}>
            I usually reply within 24 hours.
          </p>

          {status === "sent" || status === "mailto" ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              role="status"
              style={{
                textAlign: "center",
                padding: "2.2rem 1rem",
                borderRadius: 14,
                background: "rgba(74, 222, 128, 0.08)",
                border: "1px solid rgba(74, 222, 128, 0.4)",
              }}
            >
              <div style={{ fontSize: "2.4rem" }}>🚀</div>
              <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "#4ade80", marginTop: "0.4rem" }}>
                {status === "sent" ? "Message launched!" : "Your email app is opening"}
              </div>
              <p style={{ color: "#cbd5e1", fontSize: "0.9rem", margin: "0.5rem 0 1rem" }}>
                {status === "sent"
                  ? "Thanks for reaching out. I'll get back to you soon."
                  : "Just press send there. If nothing opened, copy my email from the left."}
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                style={{
                  padding: "0.5rem 1.1rem",
                  borderRadius: 999,
                  border: "1px solid rgba(34, 211, 238, 0.5)",
                  background: "transparent",
                  color: "#22d3ee",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Send another message
              </button>
            </motion.div>
          ) : (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isWide ? "1fr 1fr" : "1fr",
                  gap: "0.8rem",
                  marginBottom: "0.8rem",
                }}
              >
                <div>
                  <input
                    className={`contact-input${errors.name ? " invalid" : ""}`}
                    type="text"
                    name="name"
                    placeholder="Your name"
                    aria-label="Your name"
                    autoComplete="name"
                    value={form.name}
                    onChange={update("name")}
                  />
                  {fieldError(errors.name)}
                </div>
                <div>
                  <input
                    className={`contact-input${errors.email ? " invalid" : ""}`}
                    type="email"
                    name="email"
                    placeholder="Your email"
                    aria-label="Your email"
                    autoComplete="email"
                    value={form.email}
                    onChange={update("email")}
                  />
                  {fieldError(errors.email)}
                </div>
              </div>

              <div style={{ marginBottom: "0.8rem" }}>
                <textarea
                  className={`contact-input${errors.message ? " invalid" : ""}`}
                  name="message"
                  placeholder="Tell me about your project or idea..."
                  aria-label="Your message"
                  rows={4}
                  value={form.message}
                  onChange={update("message")}
                  style={{ resize: "vertical", minHeight: 90 }}
                />
                {fieldError(errors.message)}
              </div>

              {/* Hidden spam trap */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.website}
                onChange={update("website")}
                style={{ position: "absolute", left: "-9999px", opacity: 0, height: 0, width: 0 }}
              />

              {status === "error" && (
                <div role="alert" style={{ color: "#fca5a5", fontSize: "0.85rem", marginBottom: "0.7rem" }}>
                  Something went wrong sending your message. Please try again, or email me directly.
                </div>
              )}

              <motion.button
                type="submit"
                disabled={status === "sending"}
                whileHover={status === "sending" ? undefined : { scale: 1.03 }}
                whileTap={status === "sending" ? undefined : { scale: 0.97 }}
                style={{
                  width: "100%",
                  padding: "0.8rem 1rem",
                  borderRadius: 12,
                  border: "none",
                  fontWeight: 700,
                  fontSize: "1rem",
                  cursor: status === "sending" ? "default" : "pointer",
                  color: "#0f172a",
                  background: "linear-gradient(135deg, #22d3ee, #a78bfa)",
                  boxShadow: "0 0 22px rgba(34, 211, 238, 0.4)",
                  opacity: status === "sending" ? 0.7 : 1,
                }}
              >
                {status === "sending" ? "Sending..." : "Send Message 🚀"}
              </motion.button>
            </>
          )}
        </motion.form>
      </div>

      {/* Footer */}
      <div
        style={{
          zIndex: 2,
          marginTop: "1.4rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: "0.85rem",
            color: "#64748b",
            textAlign: "center",
            fontStyle: "italic",
          }}
        >
          Let's build something amazing together.
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.78rem", color: "#475569" }}>
          <span>© {new Date().getFullYear()} Heran Weyessa</span>
          <button
            onClick={scrollToTop}
            style={{
              background: "none",
              border: "1px solid rgba(34, 211, 238, 0.35)",
              borderRadius: 999,
              padding: "0.25rem 0.8rem",
              color: "#22d3ee",
              fontSize: "0.78rem",
              cursor: "pointer",
            }}
          >
            ↑ Back to top
          </button>
        </div>
      </div>
    </section>
  );
};

export default Contact;