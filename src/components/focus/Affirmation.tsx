"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const AFFIRMATIONS = [
  "Stay present",
  "You are flowing",
  "Breathe",
  "One thing at a time",
  "Gentle attention",
  "Here and now",
  "Soft focus",
  "Let go of the rest",
];

export function Affirmation() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % AFFIRMATIONS.length);
    }, 8000); // Change every 8s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-8 flex items-center justify-center pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
          animate={{ opacity: 0.6, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
          transition={{ duration: 2, ease: "easeInOut" }}
          className="text-sm md:text-base font-serif italic text-foreground/50"
        >
          {AFFIRMATIONS[index]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
