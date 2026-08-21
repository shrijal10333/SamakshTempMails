/**
 * High-Fidelity Web Audio Synthesizer for Notifications
 * Generates rich, melodic, non-intrusive sound effects without external audio files.
 */

export type SoundTheme = 'crystal' | 'bubble' | 'marimba' | 'cyber' | 'retro';

export interface SoundOption {
  id: SoundTheme;
  name: string;
  description: string;
}

export const AVAILABLE_SOUNDS: SoundOption[] = [
  {
    id: 'crystal',
    name: 'Crystal Bell (Default)',
    description: 'Modern, sparkling 3-tone harmonic glass chime',
  },
  {
    id: 'bubble',
    name: 'Bubble Pop',
    description: 'Crisp, satisfying water droplet pop',
  },
  {
    id: 'marimba',
    name: 'Warm Marimba',
    description: 'Gentle, organic wooden mallet acoustics',
  },
  {
    id: 'cyber',
    name: 'Cyber Pulse',
    description: 'Futuristic clean sci-fi shimmer',
  },
  {
    id: 'retro',
    name: 'Retro Arcade',
    description: 'Nostalgic 8-bit melodic chime',
  },
];

let globalAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!globalAudioCtx || globalAudioCtx.state === 'closed') {
      globalAudioCtx = new AudioContextClass();
    }
    if (globalAudioCtx.state === 'suspended') {
      globalAudioCtx.resume();
    }
    return globalAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Plays a notification chime based on selected theme.
 */
export function playNotificationSound(theme: SoundTheme | string = 'crystal', volume = 0.3) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.min(Math.max(volume, 0.05), 1.0), now);
    masterGain.connect(ctx.destination);

    switch (theme) {
      case 'bubble': {
        // Crisp bubble pop
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.04);
        osc.frequency.exponentialRampToValueAtTime(540, now + 0.12);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }

      case 'marimba': {
        // Warm organic wooden mallet
        const notes = [783.99, 1046.5]; // G5, C6
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const delay = idx * 0.09;

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + delay);

          gain.gain.setValueAtTime(0.35, now + delay);
          gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.3);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(now + delay);
          osc.stop(now + delay + 0.32);
        });
        break;
      }

      case 'cyber': {
        // High-tech shimmering pulse
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'triangle';

        osc1.frequency.setValueAtTime(600, now);
        osc1.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
        osc1.frequency.exponentialRampToValueAtTime(900, now + 0.25);

        osc2.frequency.setValueAtTime(605, now);
        osc2.frequency.exponentialRampToValueAtTime(1210, now + 0.1);
        osc2.frequency.exponentialRampToValueAtTime(905, now + 0.25);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(masterGain);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.36);
        osc2.stop(now + 0.36);
        break;
      }

      case 'retro': {
        // 8-bit coin/bell arpeggio
        const notes = [987.77, 1318.51, 1661.22]; // B5, E6, G#6
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const noteTime = now + idx * 0.06;

          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, noteTime);

          gain.gain.setValueAtTime(0.12, noteTime);
          gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.12);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(noteTime);
          osc.stop(noteTime + 0.13);
        });
        break;
      }

      case 'crystal':
      default: {
        // Modern 3-tone Crystal Glass Chime (E5 -> A5 -> C#6 with overtone sparkle)
        const chimeNotes = [
          { freq: 659.25, time: 0, dur: 0.35, gain: 0.22 },   // E5
          { freq: 880.00, time: 0.07, dur: 0.4, gain: 0.25 }, // A5
          { freq: 1108.73, time: 0.14, dur: 0.5, gain: 0.28 }, // C#6
        ];

        chimeNotes.forEach((note) => {
          const osc = ctx.createOscillator();
          const overtone = ctx.createOscillator();
          const gainNode = ctx.createGain();
          const startTime = now + note.time;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(note.freq, startTime);

          overtone.type = 'sine';
          overtone.frequency.setValueAtTime(note.freq * 2.01, startTime); // subtle harmonic sparkle

          gainNode.gain.setValueAtTime(note.gain, startTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + note.dur);

          osc.connect(gainNode);
          overtone.connect(gainNode);
          gainNode.connect(masterGain);

          osc.start(startTime);
          overtone.start(startTime);
          osc.stop(startTime + note.dur + 0.05);
          overtone.stop(startTime + note.dur + 0.05);
        });
        break;
      }
    }
  } catch (err) {
    console.debug('Audio playback blocked or unavailable:', err);
  }
}
