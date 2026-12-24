import { useEffect, useState, useSyncExternalStore } from "react";

const speech = () => globalThis.speechSynthesis ?? null;

// A voice of the device itself: the others send the text to a server, which
// this application never does (ARC-20). Android writes "fr_FR" or "fr-FR".
const deviceVoice = (language) =>
  speech()
    ?.getVoices()
    .find(
      ({ lang, localService }) =>
        localService && lang.toLowerCase().split(/[-_]/)[0] === language,
    ) ?? null;

// The voices come some time after the page, and the browser says when.
function onVoices(listener) {
  const source = speech();
  source?.addEventListener?.("voiceschanged", listener);
  return () => source?.removeEventListener?.("voiceschanged", listener);
}

/**
 * Reads a text aloud with a voice of the device, without any network.
 * @param {string} language The language of the text, "fr" or "en".
 * @returns {{supported: boolean, speaking: boolean,
 *   speak: (text: string) => void, stop: () => void}} Whether the device has
 *   a voice for this language that works offline, and what to do with it.
 */
export function useVoice(language) {
  const [speaking, setSpeaking] = useState(false);
  const name = useSyncExternalStore(
    onVoices,
    () => deviceVoice(language)?.voiceURI ?? null,
  );

  const stop = () => {
    speech()?.cancel();
    setSpeaking(false);
  };
  const speak = (text) => {
    const voice = deviceVoice(language);
    if (!voice) {
      return;
    }
    speech().cancel();
    const words = new SpeechSynthesisUtterance(text);
    words.voice = voice;
    words.lang = voice.lang;
    // A text cut short by another one ends too: only the last one counts.
    const done = () => setSpeaking((current) => current !== words && current);
    words.onend = done;
    words.onerror = done;
    setSpeaking(words);
    speech().speak(words);
  };

  useEffect(() => () => speech()?.cancel(), []);

  return {
    ...{ supported: name !== null, speaking: Boolean(speaking) },
    ...{ speak, stop },
  };
}
