import { Howl } from 'howler';

const sounds: Record<string, Howl> = {};

const soundUrls: Record<string, string> = {
  default: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=',
  soft: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=',
  wave: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=',
};

export const playSound = (soundName: string) => {
  if (soundName === 'none') return;
  try {
    const name = soundName || 'default';
    if (!sounds[name]) {
      sounds[name] = new Howl({
        src: [soundUrls[name] || soundUrls.default],
        volume: 0.5,
      });
    }
    sounds[name].play();
  } catch {
    // Sound not available, silently fail
  }
};

// White noise
const whiteNoiseUrls: Record<string, string> = {
  rain: '',
  waveNoise: '',
  campfire: '',
  piano: '',
};

let whiteNoise: Howl | undefined;

export const playWhiteNoise = (_type: string) => {
  if (whiteNoise) whiteNoise.stop();
  // Simplified - in production, use actual audio files
};

export const stopWhiteNoise = () => {
  if (whiteNoise) whiteNoise.stop();
};
