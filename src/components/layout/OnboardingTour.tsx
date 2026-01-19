"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/useStore";
import { X, ArrowRight, Leaf, Target, Music, Wind } from "lucide-react";

const STEPS = [
  {
    title: "Welcome to Fallow",
    description:
      "Your sustainable digital sanctuary for deep work and restoration.",
    Icon: Leaf,
    color: "text-emerald-500",
  },
  {
    title: "Set Your Intention",
    description:
      "Type your one goal to anchor your focus. The interface will clear away distractions.",
    Icon: Target,
    color: "text-red-500",
  },
  {
    title: "Curate Your Sound",
    description:
      "Mix rain, forest, or cafe sounds. Drag and drop your own audio files to customize your space.",
    Icon: Music,
    color: "text-blue-500",
  },
  {
    title: "Flow & Release",
    description:
      "Press Enter to focus. When finished, hold the glowing orb to 'dissolve' your task mindfully.",
    Icon: Wind,
    color: "text-purple-500",
  },
];

export function OnboardingTour() {
  const { showOnboarding, setShowOnboarding } = useStore();
  const [currentStep, setCurrentStep] = useState(0);
  const CurrentIcon = STEPS[currentStep].Icon;

  // Auto-show on first visit
  useEffect(() => {
    const hasSeen = localStorage.getItem("fallow_onboarding_completed");
    if (!hasSeen) {
      setTimeout(() => setShowOnboarding(true), 1000);
    }
  }, [setShowOnboarding]);

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleClose = () => {
    setShowOnboarding(false);
    localStorage.setItem("fallow_onboarding_completed", "true");
    setTimeout(() => setCurrentStep(0), 500);
  };

  return (
    <AnimatePresence>
      {showOnboarding && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-md bg-white shadow-2xl rounded-3xl p-8 overflow-hidden border border-white/40"
          >
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-secondary/50 via-primary/50 to-secondary/50" />

            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 text-foreground/30 hover:text-foreground transition-colors rounded-full hover:bg-black/5"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Content */}
            <div className="flex flex-col items-center text-center space-y-6 mt-4">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.5, rotate: 20 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className={`p-6 rounded-full bg-foreground/5 mb-2 ${STEPS[currentStep].color}`}
              >
                <CurrentIcon className="w-12 h-12" />
              </motion.div>

              <div className="space-y-2 min-h-[120px]">
                <motion.h3
                  key={`title-${currentStep}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-2xl font-serif font-bold text-foreground"
                >
                  {STEPS[currentStep].title}
                </motion.h3>
                <motion.p
                  key={`desc-${currentStep}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="text-foreground/60 leading-relaxed"
                >
                  {STEPS[currentStep].description}
                </motion.p>
              </div>
            </div>

            {/* Footer / Controls */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-foreground/5">
              <div className="flex gap-2">
                {STEPS.map((_, idx) => (
                  <motion.div
                    key={idx}
                    animate={{
                      scale: idx === currentStep ? 1.2 : 1,
                      backgroundColor:
                        idx === currentStep
                          ? "var(--primary)"
                          : "rgba(0,0,0,0.1)",
                    }}
                    className={`w-2 h-2 rounded-full`}
                  />
                ))}
              </div>

              <div className="flex gap-3">
                {currentStep > 0 && (
                  <button
                    onClick={handlePrev}
                    className="px-4 py-2 text-sm font-medium text-foreground/60 hover:text-foreground transition-colors"
                  >
                    Back
                  </button>
                )}
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-6 py-2.5 bg-foreground text-background rounded-full text-sm font-medium shadow-lg hover:bg-foreground/90 hover:scale-105 transition-all"
                >
                  {currentStep === STEPS.length - 1 ? "Start Flowing" : "Next"}
                  {currentStep < STEPS.length - 1 && (
                    <ArrowRight className="w-4 h-4 ml-1" />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
