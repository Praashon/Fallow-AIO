"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { ReactNode } from "react";
import { useStore } from "@/store/useStore";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function BreathingBackground({ children }: { children: ReactNode }) {
  // Mouse interaction state
  const mouseX = useSpring(0, { stiffness: 50, damping: 20 });
  const mouseY = useSpring(0, { stiffness: 50, damping: 20 });

  function handleMouseMove({
    clientX,
    clientY,
  }: {
    clientX: number;
    clientY: number;
  }) {
    const { innerWidth, innerHeight } = window;
    mouseX.set(clientX / innerWidth - 0.5);
    mouseY.set(clientY / innerHeight - 0.5);
  }

  // Floating orb transforms - move opposite to mouse for depth
  const moveX = useTransform(mouseX, [-0.5, 0.5], [50, -50]);
  const moveY = useTransform(mouseY, [-0.5, 0.5], [50, -50]);

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-background text-foreground transition-colors duration-700 font-sans"
      onMouseMove={handleMouseMove}
    >
      {/* Breathing Gradient Layer */}
      <motion.div
        className="absolute inset-0 z-0 bg-gradient-to-br from-secondary/10 via-background to-primary/5 pointer-events-none"
        animate={{
          scale: [1, 1.05, 1],
          opacity: [0.8, 1, 0.8],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Floating Interactive Orb */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"
        style={{ x: moveX, y: moveY }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-3xl pointer-events-none"
        style={{
          x: useTransform(mouseX, [-0.5, 0.5], [-30, 30]),
          y: useTransform(mouseY, [-0.5, 0.5], [-30, 30]),
        }}
        animate={{ scale: [1.2, 1, 1.2] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Visual Breathing Pacer */}
      <motion.div
        className="absolute bottom-12 left-0 right-0 text-center pointer-events-none z-0"
        animate={{ opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      >
        <motion.span
          className="text-sm font-serif tracking-[0.3em] uppercase text-foreground/40"
          // We want text to change: Inhale (5s) -> Exhale (5s).
          // Framer motion for text content is tricky, simple opacity fade is safer for now.
          // Or we can use keyframes for content if we use a pseudo element or state.
          // Let's keep it simple: "Breathe" pulsing.
        >
          Breathe
        </motion.span>
      </motion.div>

      {/* Content Layer */}
      <div className="relative z-10 w-full min-h-screen flex flex-col">
        {children}
      </div>
    </div>
  );
}
