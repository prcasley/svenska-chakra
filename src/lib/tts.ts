let svVoices: SpeechSynthesisVoice[] = [];
let voicesLoaded = false;

function loadVoices(): SpeechSynthesisVoice[] {
  const all = window.speechSynthesis.getVoices();
  // Prefer voices with sv-SE or sv language tag
  const sv = all.filter(v => v.lang.startsWith('sv'));
  // Sort: sv-SE first, then sv, then any
  sv.sort((a, b) => {
    const aScore = a.lang === 'sv-SE' ? 0 : a.lang.startsWith('sv') ? 1 : 2;
    const bScore = b.lang === 'sv-SE' ? 0 : b.lang.startsWith('sv') ? 1 : 2;
    return aScore - bScore;
  });
  return sv;
}

export function initTTS(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (voicesLoaded) { resolve(svVoices); return; }

    const voices = loadVoices();
    if (voices.length > 0) {
      svVoices = voices;
      voicesLoaded = true;
      resolve(svVoices);
      return;
    }

    // Some browsers load voices asynchronously
    window.speechSynthesis.onvoiceschanged = () => {
      svVoices = loadVoices();
      voicesLoaded = true;
      resolve(svVoices);
    };

    // Fallback timeout
    setTimeout(() => {
      svVoices = loadVoices();
      voicesLoaded = true;
      resolve(svVoices);
    }, 1000);
  });
}

export function getSvVoices(): SpeechSynthesisVoice[] {
  return voicesLoaded ? svVoices : loadVoices();
}

export function getAllVoices(): SpeechSynthesisVoice[] {
  return window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('sv'));
}

export interface SpeakOptions {
  voiceName?: string | null;
  speed?: number;
  pitch?: number;
}

export function speak(text: string, options: SpeakOptions = {}): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      reject(new Error('TTS not supported'));
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'sv-SE';
    utterance.rate = options.speed ?? 1.0;
    utterance.pitch = options.pitch ?? 1.0;

    const voices = getSvVoices();
    const allVoices = window.speechSynthesis.getVoices();

    if (options.voiceName) {
      const named = allVoices.find(v => v.name === options.voiceName);
      if (named) utterance.voice = named;
    } else if (voices.length > 0) {
      utterance.voice = voices[0];
    }

    utterance.onend = () => resolve();
    utterance.onerror = (e) => reject(new Error(`TTS error: ${e.error}`));

    window.speechSynthesis.speak(utterance);
  });
}

export function cancelSpeech(): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function isTTSSupported(): boolean {
  return 'speechSynthesis' in window;
}
