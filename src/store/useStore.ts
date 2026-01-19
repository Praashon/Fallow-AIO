import { create } from "zustand";

export type SoundTrack = "rain" | "forest" | "whiteNoise" | "cafe";

interface AppState {
  // Audio State
  soundLevels: Record<string, number>;
  setSoundLevel: (track: string, level: number) => void;

  // Focus State
  currentTask: string | null;
  isFocusMode: boolean;
  setTask: (task: string | null) => void;
  setFocusMode: (isActive: boolean) => void;
  suggestSoundPreset: (task: string) => void;

  // Custom Audio
  customTracks: { id: string; name: string; url: string }[];
  addCustomTrack: (track: { id: string; name: string; url: string }) => void;
  removeCustomTrack: (id: string) => void;

  // Global Control
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;

  // Onboarding
  showOnboarding: boolean;
  setShowOnboarding: (show: boolean) => void;

  // Neural Waves
  binauralBeat: "gamma" | "alpha" | "off";
  setBinauralBeat: (type: "gamma" | "alpha" | "off") => void;

  // Mindful Garden
  totalFocusMinutes: number;
  sessionsCompleted: number;
  targetDuration: number | null;
  setTargetDuration: (minutes: number | null) => void;
  addFocusMinute: () => void;
  incrementSessionCount: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  soundLevels: {
    rain: 0,
    forest: 0,
    whiteNoise: 0,
    cafe: 0,
  },
  setSoundLevel: (track, level) =>
    set((state) => ({
      soundLevels: { ...state.soundLevels, [track]: level },
    })),

  currentTask: null,
  isFocusMode: false,
  setTask: (task) => {
    set({ currentTask: task });
    if (task) get().suggestSoundPreset(task);
  },
  setFocusMode: (isActive) => set({ isFocusMode: isActive }),

  suggestSoundPreset: (task) => {
    const t = task.toLowerCase();
    let newLevels = { ...get().soundLevels };

    // Reset levels first for a clean slate? Or maybe blend? Let's blend/override.
    // Actually, user might want to keep their settings, but the request was "automatically suggested".
    // Let's set a preset but allow override.

    // Default preset logic...
    if (t.match(/(code|program|dev|study|work|write)/)) {
      newLevels = {
        ...newLevels,
        rain: 0,
        forest: 0,
        whiteNoise: 25,
        cafe: 50,
      };
    } else if (t.match(/(meditate|breathe|yoga|relax|sleep)/)) {
      newLevels = {
        ...newLevels,
        rain: 30,
        forest: 60,
        whiteNoise: 0,
        cafe: 0,
      };
    } else if (t.match(/(read|book|think|focus)/)) {
      newLevels = {
        ...newLevels,
        rain: 60,
        forest: 20,
        whiteNoise: 0,
        cafe: 0,
      };
    }

    // Only apply if keyword matches to avoid overriding user custom mix on random typing
    const isKeywordMatch = t.match(
      /(code|program|dev|study|work|write|meditate|breathe|yoga|relax|sleep|read|book|think|focus)/,
    );
    if (isKeywordMatch) {
      set({ soundLevels: newLevels, isPlaying: true });
    }
  },

  customTracks: [],
  addCustomTrack: (track) =>
    set((state) => ({ customTracks: [...state.customTracks, track] })),
  removeCustomTrack: (id) =>
    set((state) => ({
      customTracks: state.customTracks.filter((t) => t.id !== id),
    })),

  isPlaying: true, // Auto-play by default if volumes are up
  setIsPlaying: (playing) => set({ isPlaying: playing }),

  showOnboarding: false,
  setShowOnboarding: (show) => set({ showOnboarding: show }),

  // Neural Waves
  binauralBeat: "off",
  setBinauralBeat: (type: "gamma" | "alpha" | "off") =>
    set({ binauralBeat: type }),

  // Mindful Garden
  totalFocusMinutes: 0,
  sessionsCompleted: 0,
  targetDuration: null, // null = open ended
  setTargetDuration: (minutes: number | null) =>
    set({ targetDuration: minutes }),
  addFocusMinute: () =>
    set((state) => ({ totalFocusMinutes: state.totalFocusMinutes + 1 })),
  incrementSessionCount: () =>
    set((state) => ({ sessionsCompleted: state.sessionsCompleted + 1 })),
}));
