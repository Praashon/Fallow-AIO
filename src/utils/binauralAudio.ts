export type BinauralType = "gamma" | "alpha" | "off";

class BinauralAudio {
  private ctx: AudioContext | null = null;
  private leftOsc: OscillatorNode | null = null;
  private rightOsc: OscillatorNode | null = null;
  private leftGain: GainNode | null = null;
  private rightGain: GainNode | null = null;
  private merger: ChannelMergerNode | null = null;
  private masterGain: GainNode | null = null;
  private fadeInterval: NodeJS.Timeout | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
    }
  }

  async play(type: BinauralType) {
    if (type === "off") {
      this.stop();
      return;
    }

    this.init();
    if (!this.ctx) return;

    // Resume if suspended (browser autoplay policy)
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }

    // Stop existing if any
    this.stop(false); // Don't close context, just stop oscillators

    const baseFreq = 220; // A3, comfortable base
    let diff = 0;

    if (type === "gamma") diff = 40; // High focus
    if (type === "alpha") diff = 10; // Relaxed focus

    // Create Nodes
    this.leftOsc = this.ctx.createOscillator();
    this.rightOsc = this.ctx.createOscillator();
    this.leftGain = this.ctx.createGain();
    this.rightGain = this.ctx.createGain();
    this.merger = this.ctx.createChannelMerger(2);
    this.masterGain = this.ctx.createGain();

    // Configure Oscillators
    this.leftOsc.frequency.value = baseFreq;
    this.rightOsc.frequency.value = baseFreq + diff;

    // Soft sine waves
    this.leftOsc.type = "sine";
    this.rightOsc.type = "sine";

    // Routing: Osc -> Gain -> Merger(L/R) -> MasterGain -> Dest
    this.leftOsc.connect(this.leftGain);
    this.rightOsc.connect(this.rightGain);

    this.leftGain.connect(this.merger, 0, 0); // Input 0 to Channel 0 (Left)
    this.rightGain.connect(this.merger, 0, 1); // Input 0 to Channel 1 (Right)

    this.merger.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // Initial Volume (ramp up)
    this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);

    // Boost Alpha slightly as low freqs are harder to hear
    const targetVol = type === "alpha" ? 0.25 : 0.15;

    this.masterGain.gain.linearRampToValueAtTime(
      targetVol,
      this.ctx.currentTime + 2,
    );

    // Start
    this.leftOsc.start();
    this.rightOsc.start();
  }

  stop(closeCtx = false) {
    if (this.masterGain && this.ctx) {
      // Ramp down
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(
        this.masterGain.gain.value,
        this.ctx.currentTime,
      );
      this.masterGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1);

      setTimeout(() => {
        this.leftOsc?.stop();
        this.rightOsc?.stop();
        this.leftOsc?.disconnect();
        this.rightOsc?.disconnect();
        this.leftGain?.disconnect();
        this.rightGain?.disconnect();
        this.merger?.disconnect();
        this.masterGain?.disconnect();
      }, 1000);
    }
  }
}

export const binauralAudio = new BinauralAudio();
