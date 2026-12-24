import { createCollector } from "../../../domain/sharing/codeFrames.js";
import { createReader } from "./readCode.js";

// The pause between two pictures, so that the phone stays responsive.
const PAUSE_MS = 40;

const CAMERA = {
  audio: false,
  video: {
    // The camera at the back, when there is one.
    facingMode: "environment",
    width: { ideal: 1280 },
    height: { ideal: 1280 },
  },
};

const release = (stream) =>
  stream?.getTracks().forEach((track) => track.stop());

// Reads picture after picture, for as long as onRead does not say it is over.
function readPictures(video, onRead) {
  const read = createReader();
  let timer = null;
  const next = () => {
    const frame = read(video);
    if (!frame || !onRead(frame)) {
      timer = setTimeout(next, PAUSE_MS);
    }
  };
  timer = setTimeout(next, PAUSE_MS);
  return () => clearTimeout(timer);
}

/**
 * Reads the codes of a list with the camera, which is let go as soon as the
 * list is complete.
 * @param {HTMLVideoElement} video Where to show what the camera sees.
 * @param {{onProgress: (progress: object) => void,
 *   onList: (bytes: Uint8Array) => void,
 *   onRefused: () => void}} handlers What was read so far, the whole list,
 *   and what to do when the camera cannot be used.
 * @returns {() => void} Stops everything.
 */
export function scan(video, { onProgress, onList, onRefused }) {
  const collector = createCollector();
  let left = false;
  let stream = null;
  let halt = null;

  const onRead = (frame) => {
    const { bytes, ...found } = collector.add(frame);
    onProgress(found);
    if (bytes) {
      release(stream);
      onList(bytes);
    }
    return Boolean(bytes);
  };
  const start = async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia(CAMERA);
      if (left) {
        release(stream);
        return;
      }
      video.srcObject = stream;
      await video.play();
      halt = left ? null : readPictures(video, onRead);
    } catch {
      release(stream);
      if (!left) {
        onRefused();
      }
    }
  };
  start();
  return () => {
    left = true;
    halt?.();
    release(stream);
  };
}
