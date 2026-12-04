// Short spoken cues in Romanian through the browser's own speech (nothing is sent anywhere).

let roVoice: SpeechSynthesisVoice | null | undefined;

function pickVoice() {
  if (roVoice !== undefined || typeof window === "undefined" || !("speechSynthesis" in window)) return roVoice ?? null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  roVoice = voices.find((v) => v.lang?.toLowerCase().startsWith("ro")) ?? null;
  return roVoice;
}

/** Speak one cue, cutting off any cue still playing. Returns false where speech isn't available. */
export function speak(text: string, opts: { rate?: number } = {}) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ro-RO";
  const v = pickVoice();
  if (v) u.voice = v;
  u.rate = opts.rate ?? 1.05;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
  return true;
}

export const hasRomanianVoice = () => Boolean(pickVoice());
