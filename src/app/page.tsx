"use client";

import { SingleTaskMode } from "@/components/focus/SingleTaskMode";
import { SoundscapeMixer } from "@/components/audio/SoundscapeMixer";
import { useStore } from "@/store/useStore";
import { motion } from "framer-motion";
import { OnboardingTour } from "@/components/layout/OnboardingTour";

export default function Home() {
  const isFocusMode = useStore((state) => state.isFocusMode);

  return (
    <main className="flex flex-col items-center justify-between min-h-[90vh] p-6 md:p-12 transition-all">
      <OnboardingTour />

      {/* Header / Logo */}
      <motion.div
        animate={{
          opacity: isFocusMode ? 0 : 1,
          filter: isFocusMode ? "blur(10px)" : "blur(0px)",
          y: isFocusMode ? -50 : 0,
        }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        whileHover={
          isFocusMode ? { opacity: 0.8, filter: "blur(0px)", y: 0 } : {}
        }
        className="w-full max-w-6xl flex justify-between items-center mb-0 md:mb-12"
      >
        <h1 className="text-3xl md:text-4xl font-serif font-bold tracking-tight text-foreground/80">
          Fallow.
        </h1>

        <div className="flex items-center gap-4">
          <button
            onClick={() => useStore.getState().setShowOnboarding(true)}
            className="text-sm font-medium text-foreground/40 hover:text-primary transition-colors uppercase tracking-widest text-[10px]"
          >
            Guide
          </button>
          <span className="text-sm font-mono text-foreground/40 hidden md:block">
            v1.0.0
          </span>
        </div>
      </motion.div>

      {/* Main Focus Area */}
      <div className="flex-grow flex flex-col justify-center w-full z-20">
        <SingleTaskMode />
      </div>

      {/* Audio Controls - Fade out but hoverable in focus mode */}
      <motion.div
        animate={{
          opacity: isFocusMode ? 0 : 1,
          filter: isFocusMode ? "blur(20px)" : "blur(0px)",
          y: isFocusMode ? 100 : 0,
        }}
        whileHover={
          isFocusMode ? { opacity: 0.8, filter: "blur(0px)", y: 0 } : {}
        }
        transition={{ duration: 0.8, ease: "easeInOut" }}
        className="w-full max-w-fit mx-auto mt-12 z-10"
      >
        <SoundscapeMixer />
        <p
          className={`text-center mt-4 text-sm text-foreground/40 transition-opacity duration-500 ${isFocusMode ? "opacity-0" : "opacity-100"}`}
        >
          Mix your sanctuary
        </p>
      </motion.div>
    </main>
  );
}
