"use client";

import { useState, useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Leaf, Clock, Plus, Check } from "lucide-react";
import { clsx } from "clsx";
import { ResolveOrb } from "./ResolveOrb";
import { Affirmation } from "./Affirmation";
import { ZenPlant } from "../garden/ZenPlant";
import { parseDuration } from "@/utils/timeParser";
import { Howler } from "howler";

export function SingleTaskMode() {
  const {
    currentTask,
    setTask,
    isFocusMode,
    setFocusMode,
    addFocusMinute,
    totalFocusMinutes,
    targetDuration,
    setTargetDuration,
  } = useStore();
  const [inputVal, setInputVal] = useState("");
  const [durationVal, setDurationVal] = useState("");
  const [step, setStep] = useState<"task" | "duration">("task");
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Track Focus Time (High resolution for smooth UI)
  useEffect(() => {
    if (isFocusMode) {
      const startTime = Date.now();
      // Adjust start time by sessionSeconds to handle resumes if we implemented pause (not yet, but good practice)
      // Actually simpler: just increment.

      intervalRef.current = setInterval(() => {
        setSessionSeconds((prev) => {
          const next = prev + 1;
          // Check for timer completion
          if (
            targetDuration &&
            next === targetDuration * 60 &&
            !timerFinished
          ) {
            setTimerFinished(true);
          }
          return next;
        });

        // Sync with global store every 60s (approx)
        // Note: checking modulo on sessionSeconds is reliable enough for this
        if ((sessionSeconds + 1) % 60 === 0) {
          addFocusMinute();
        }
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [
    isFocusMode,
    addFocusMinute,
    targetDuration,
    timerFinished,
    sessionSeconds,
  ]);

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Unlock Audio Context on user interaction
    if (Howler.ctx && Howler.ctx.state === "suspended") {
      Howler.ctx.resume();
    }

    if (inputVal.trim()) {
      setTask(inputVal);
      setStep("duration");
    }
  };

  const handleDurationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Howler.ctx && Howler.ctx.state === "suspended") {
      Howler.ctx.resume();
    }

    // Parse duration logic
    const minutes = parseDuration(durationVal);
    setTargetDuration(minutes); // null if empty or invalid -> open ended

    setFocusMode(true);
    setSessionSeconds(0);
    setTimerFinished(false);
    setShowSummary(false);
  };

  const handleComplete = () => {
    setFocusMode(false);
    setTask(null);
    setInputVal("");
    setDurationVal("");
    setStep("task");
    setShowSummary(true);
    setTimerFinished(false);
    useStore.getState().incrementSessionCount();
  };

  const handleExtend = (addMinutes: number) => {
    if (targetDuration) {
      setTargetDuration(targetDuration + addMinutes);
      setTimerFinished(false);
    }
  };

  // Calculate progress for timed sessions (Smooth)
  // targetDuration is in minutes, so convert to seconds
  const progress = targetDuration
    ? Math.min(sessionSeconds / (targetDuration * 60), 1)
    : 1;
  const sessionMinutesDisplay = Math.floor(sessionSeconds / 60);

  return (
    <div
      className={clsx(
        "relative z-50 flex flex-col items-center justify-center w-full max-w-2xl mx-auto transition-all duration-700",
        isFocusMode ? "scale-105" : "scale-100",
      )}
    >
      <AnimatePresence mode="wait">
        {!isFocusMode && !showSummary ? (
          step === "task" ? (
            <motion.form
              key="input-task"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              onSubmit={handleTaskSubmit}
              className="w-full relative"
            >
              <div className="relative group">
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => {
                    // Unlock Audio Context on user interaction
                    if (Howler.ctx && Howler.ctx.state === "suspended") {
                      Howler.ctx.resume();
                    }

                    setInputVal(e.target.value);
                    // Real-time suggestion
                    useStore.getState().suggestSoundPreset(e.target.value);
                  }}
                  onFocus={() => {
                    // Unlock here too just in case
                    if (Howler.ctx && Howler.ctx.state === "suspended") {
                      Howler.ctx.resume();
                    }
                  }}
                  placeholder="What is your one goal right now?"
                  className="w-full px-8 py-6 text-2xl md:text-3xl bg-white/40 backdrop-blur-xl border-2 border-white/60 rounded-full text-center placeholder:text-foreground/40 focus:placeholder-transparent text-foreground focus:outline-none focus:border-primary/50 focus:bg-white/60 transition-all shadow-2xl hover:shadow-primary/5"
                  autoFocus
                />

                {/* Submit Arrow */}
                {inputVal.trim() && (
                  <motion.button
                    type="submit"
                    initial={{ opacity: 0, x: -10, scale: 0.8 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-primary text-white rounded-full hover:bg-primary/90 transition-colors shadow-lg hover:shadow-primary/30"
                    aria-label="Next"
                  >
                    <ArrowRight className="w-6 h-6" />
                  </motion.button>
                )}
              </div>

              <p className="mt-4 text-center text-foreground/50 font-medium tracking-wide">
                Enter your goal to begin flow state
              </p>
            </motion.form>
          ) : (
            <motion.form
              key="input-duration"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              onSubmit={handleDurationSubmit}
              className="w-full relative text-center"
            >
              <div className="relative group max-w-md mx-auto">
                <input
                  type="text"
                  value={durationVal}
                  onChange={(e) => setDurationVal(e.target.value)}
                  placeholder="For how long? (e.g. 45m)"
                  className="w-full px-8 py-6 text-2xl md:text-3xl bg-white/40 backdrop-blur-xl border-2 border-white/60 rounded-full text-center placeholder:text-foreground/40 text-foreground focus:outline-none focus:border-primary/50 focus:bg-white/60 transition-all shadow-2xl hover:shadow-primary/5"
                  autoFocus
                />
                <motion.button
                  type="submit"
                  initial={{ opacity: 0, x: -10, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-primary/80 text-white rounded-full hover:bg-primary transition-colors shadow-lg"
                >
                  {durationVal ? (
                    <ArrowRight className="w-6 h-6" />
                  ) : (
                    <Clock className="w-6 h-6" />
                  )}
                </motion.button>
              </div>
              <p className="mt-4 text-center text-foreground/50 font-medium tracking-wide">
                Or press Enter for open-ended flow
              </p>
              <button
                type="button"
                onClick={() => setStep("task")}
                className="mt-6 text-sm text-foreground/40 hover:text-foreground transition-colors"
              >
                Back to task
              </button>
            </motion.form>
          )
        ) : showSummary ? (
          <motion.div
            key="summary-mode"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center justify-center p-8 bg-white/20 backdrop-blur-2xl rounded-3xl border border-white/40 shadow-2xl"
          >
            <div className="text-center mb-6">
              <h2 className="text-3xl font-serif font-bold text-foreground mb-2">
                Restored
              </h2>
              <p className="text-foreground/60">
                + {sessionMinutesDisplay} minutes of focus
              </p>
            </div>

            <div className="mb-8 scale-125">
              <ZenPlant progress={1} />
            </div>

            <button
              onClick={() => setShowSummary(false)}
              className="group flex items-center gap-2 px-6 py-2 bg-white/10 hover:bg-white/20 text-foreground/80 rounded-full transition-all border border-white/20"
            >
              Begin Anew
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="focus-mode"
            initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.9, filter: "blur(0px)" }}
            transition={{ duration: 1.5, ease: "easeInOut" }} // Slower transition for Zen feel
            className="flex flex-col items-center justify-center space-y-16 min-h-[50vh]"
          >
            {/* Drifting Task Text */}
            <motion.div
              animate={{
                y: [0, -10, 0],
                scale: [1, 1.02, 1],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative z-10 text-center px-4"
            >
              <h2 className="text-5xl md:text-8xl font-serif font-medium text-foreground/90 leading-tight drop-shadow-2xl mix-blend-multiply tracking-tight">
                {currentTask}
              </h2>
            </motion.div>

            {/* Plant Visualization (Timed Mode) */}
            {targetDuration && (
              <div className="absolute inset-0 z-0 flex items-center justify-center opacity-50 blur-sm pointer-events-none">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1 }}
                  className="scale-[2.5] origin-bottom translate-y-20"
                >
                  <ZenPlant progress={progress} />
                </motion.div>
              </div>
            )}

            {/* Timer Finished Overlay - Minimal Bottom Bar */}
            <AnimatePresence>
              {timerFinished && (
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 50 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="absolute bottom-12 z-50 flex flex-col items-center justify-center w-full"
                >
                  <div className="flex flex-col items-center space-y-4 p-6 bg-white/20 backdrop-blur-xl border border-white/30 rounded-full shadow-2xl">
                    <h3 className="text-lg font-serif text-foreground/80">
                      The cycle is complete
                    </h3>

                    <div className="flex items-center gap-4">
                      <div className="flex gap-2">
                        {[15, 30, 60].map((mins) => (
                          <button
                            key={mins}
                            onClick={() => handleExtend(mins)}
                            className="px-4 py-2 bg-white/30 hover:bg-white/50 text-foreground/70 rounded-full text-xs font-medium transition-all"
                          >
                            +{mins}m
                          </button>
                        ))}
                      </div>
                      <div className="w-px h-8 bg-white/30 mx-2" />
                      <button
                        onClick={handleComplete}
                        className="px-6 py-2 bg-primary/90 hover:bg-primary text-white rounded-full text-sm font-medium shadow-lg hover:shadow-primary/20 transition-all flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Harvest
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Resolve Orb & Affirmation - Fade out when timer finishes */}
            <motion.div
              animate={{ opacity: timerFinished ? 0 : 1 }}
              className="relative z-10 space-y-8 flex flex-col items-center"
            >
              <ResolveOrb onComplete={handleComplete} />
              <Affirmation />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
