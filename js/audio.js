/**
 * MUSEUM AUDIO GUIDE & TEXT-TO-SPEECH NARRATOR
 * Provides spoken curatorial narration for artifacts and periods using Web Speech API.
 */

let currentUtterance = null;
let isSpeaking = false;
let activeSpeakerButton = null;

export function initAudio() {
  // Check browser support
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported in this browser.');
    return;
  }
}

/**
 * Toggles speech narration for given text
 */
export function toggleNarration(text, buttonElement) {
  if (!('speechSynthesis' in window)) return;

  if (isSpeaking && activeSpeakerButton === buttonElement) {
    stopNarration();
    return;
  }

  stopNarration();

  currentUtterance = new SpeechSynthesisUtterance(text);
  currentUtterance.rate = 0.95; // Clear museum curatorial pace
  currentUtterance.pitch = 1.0;

  // Prefer natural English voices if available
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(v => (v.lang.includes('en-IN') || v.lang.includes('en-GB') || v.lang.includes('en-US')) && v.name.includes('Natural')) ||
                         voices.find(v => v.lang.includes('en-IN') || v.lang.includes('en-GB') || v.lang.includes('en-US')) ||
                         voices[0];
  if (preferredVoice) {
    currentUtterance.voice = preferredVoice;
  }

  activeSpeakerButton = buttonElement;
  if (activeSpeakerButton) {
    activeSpeakerButton.classList.add('playing');
    activeSpeakerButton.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
      <span>Pause Audio Guide</span>
    `;
  }

  isSpeaking = true;

  currentUtterance.onend = () => {
    stopNarration();
  };

  currentUtterance.onerror = () => {
    stopNarration();
  };

  window.speechSynthesis.speak(currentUtterance);
}

export function stopNarration() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  if (activeSpeakerButton) {
    activeSpeakerButton.classList.remove('playing');
    activeSpeakerButton.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
      <span>Listen to Audio Guide</span>
    `;
  }
  isSpeaking = false;
  activeSpeakerButton = null;
  currentUtterance = null;
}
