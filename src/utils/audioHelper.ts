// Web Audio Synthesizer to play gaming-style sound effects for fame rewards!
class AudioHelper {
  private ctx: AudioContext | null = null;
  private musicInterval: any = null;
  private musicActiveSources: AudioNode[] = [];
  private currentTrack: string | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    // Resume audio context if suspended (browser security autoplays)
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // A light satisfying "click" or "pop"
  public playClick() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(400, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
      
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {
      // Audio context might fail in iframe sandboxing
    }
  }

  // satisfying "double pop" / pop-pop sound for double click like
  public playLike() {
    try {
      this.init();
      if (!this.ctx) return;
      
      const playPop = (delay: number, freq: number) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + delay);
        osc.frequency.exponentialRampToValueAtTime(freq + 250, this.ctx!.currentTime + delay + 0.1);
        
        gain.gain.setValueAtTime(0.12, this.ctx!.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + delay + 0.1);
        
        osc.start(this.ctx!.currentTime + delay);
        osc.stop(this.ctx!.currentTime + delay + 0.1);
      };
      
      playPop(0, 330);
      playPop(0.06, 440);
    } catch (e) {}
  }

  // Chime sound running up scale for exponential growth of followers
  public playFollowerSurge() {
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.50]; // C5, E5, G5, B5, C6
      
      notes.forEach((freq, index) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + index * 0.08);
        
        gain.gain.setValueAtTime(0.06, now + index * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.2);
        
        osc.start(now + index * 0.08);
        osc.stop(now + index * 0.08 + 0.2);
      });
    } catch (e) {}
  }

  // Alarm/achievement synth fanfare for Viral Explosion
  public playViralExplosion() {
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      
      // Retro arpeggiator
      const playArp = (baseFreq: number, start: number) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(baseFreq, now + start);
        osc.frequency.setValueAtTime(baseFreq * 1.25, now + start + 0.06);
        osc.frequency.setValueAtTime(baseFreq * 1.5, now + start + 0.12);
        osc.frequency.setValueAtTime(baseFreq * 2.0, now + start + 0.18);
        
        gain.gain.setValueAtTime(0.05, now + start);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + 0.3);
        
        osc.start(now + start);
        osc.stop(now + start + 0.3);
      };

      playArp(220, 0);
      playArp(261.6, 0.15);
      playArp(329.6, 0.3);
    } catch (e) {}
  }

  public playMilestoneUnlocked() {
    try {
      this.playViralExplosion();
    } catch (e) {}
  }

  public playLevelUp() {
    try {
      this.playViralExplosion();
    } catch (e) {}
  }

  // --- PROCEDURAL BACKGROUND SOUNDTRACK SYNTH ENGINE ---
  public stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    this.musicActiveSources.forEach(src => {
      try {
        (src as any).stop();
      } catch (e) {}
    });
    this.musicActiveSources = [];
    this.currentTrack = null;
  }

  public playMusic(trackName: string) {
    try {
      this.init();
      if (!this.ctx) return;

      // Clean resume
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }

      if (this.currentTrack === trackName && this.musicInterval) {
        return;
      }

      this.stopMusic();
      this.currentTrack = trackName;

      // Soft master volume for elegant ambient procedural playback
      const masterVolume = 0.025; 
      let step = 0;
      const bpm = 125;
      const stepDuration = 60 / bpm / 2; // eighth notes (~240ms per step)

      const playSynthNote = (freq: number, type: OscillatorType, duration: number, volumeScale = 1) => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        
        // Soft envelope fade-out
        gain.gain.setValueAtTime(masterVolume * volumeScale, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.start(now);
        osc.stop(now + duration);
        this.musicActiveSources.push(osc);

        setTimeout(() => {
          this.musicActiveSources = this.musicActiveSources.filter(src => src !== osc);
        }, duration * 1000 + 100);
      };

      const nameLower = trackName.toLowerCase();
      const isLofi = nameLower.includes("lo-fi") || nameLower.includes("relax") || nameLower.includes("chill");
      const isTrap = nameLower.includes("trap") || nameLower.includes("funk") || nameLower.includes("cabelinho") || nameLower.includes("cabelo") || nameLower.includes("red");
      const isRetro = nameLower.includes("synth") || nameLower.includes("retro") || nameLower.includes("lights") || nameLower.includes("summer") || nameLower.includes("was");
      const isSertanejo = nameLower.includes("castela") || nameLower.includes("solteiro") || nameLower.includes("sertanejo");

      // Beat loop
      this.musicInterval = setInterval(() => {
        if (!this.ctx || this.ctx.state === "suspended") return;

        if (isLofi) {
          // Slow minor 7th laid back feel (Cmaj7 - Am7)
          const chords = [261.63, 329.63, 392.00, 493.88, 220.00, 261.63, 329.63, 392.00]; 
          if (step % 4 === 0) {
            const root = chords[Math.floor(step / 4) % chords.length];
            playSynthNote(root, "triangle", 1.8, 0.9);
            // soft chime melody
            if (Math.random() < 0.4) {
              playSynthNote(root * 2.0, "sine", 1.2, 0.35);
            }
          }
        } else if (isTrap) {
          // Brazilian Trap Funk with energetic bleeps and drop kicks
          if (step % 4 === 0) {
            playSynthNote(80, "triangle", 0.4, 3.0); // deep kick sub
          }
          if (step % 2 === 1) {
            playSynthNote(1600, "sine", 0.05, 0.2); // high hihat click
          }
          if (step % 8 === 4) {
            playSynthNote(350, "triangle", 0.15, 1.2); // snare syncOP
          }
          // Fast funk melody
          const melody = [587.33, 659.25, 698.46, 783.99]; 
          if (step % 4 === 2) {
            playSynthNote(melody[Math.floor(step/4)%melody.length], "sawtooth", 0.12, 0.5);
          }
        } else if (isRetro) {
          // Retro wave / Blinding lights upbeat synth arpeggiator
          const notes = [293.66, 329.63, 392.00, 440.00, 523.25];
          const synthNote = notes[step % notes.length];
          playSynthNote(synthNote, "sawtooth", 0.22, 0.55);
          if (step % 4 === 0) {
            playSynthNote(synthNote/2, "triangle", 0.5, 1.5); // pumping synthetic bass line
          }
        } else if (isSertanejo) {
          // Soft acoustic guitar guitar-like arpeggios
          const chords = [196.00, 220.00, 246.94, 293.66];
          const note = chords[step % chords.length];
          playSynthNote(note, "sine", 0.5, 1.0);
          if (step % 4 === 1) {
            playSynthNote(note * 1.5, "triangle", 0.3, 0.45);
          }
        } else {
          // Default happy radio pop hit melody
          const scales = [523.25, 587.33, 659.25, 783.99, 880.00];
          if (step % 2 === 0) {
            const index = Math.floor(step / 2) % scales.length;
            playSynthNote(scales[index], "sine", 0.35, 0.82);
          }
          if (step % 8 === 0) {
            playSynthNote(130.81, "triangle", 0.8, 1.8); // steady down beat bass notes
          }
        }

        step = (step + 1) % 16;
      }, stepDuration * 1000);

    } catch (e) {
      console.error("Failed to sequence procedural track", e);
    }
  }

  public getCurrentTrack(): string | null {
    return this.currentTrack;
  }
}

export const audio = new AudioHelper();

