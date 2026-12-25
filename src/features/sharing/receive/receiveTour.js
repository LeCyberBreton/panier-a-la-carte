/**
 * The guided tour of "Receive a list" (2.10). It runs with the camera off,
 * which would hide the page. The scan button is missing on a phone without a
 * camera: its step then outlines nothing. The texts are under "tours.receive".
 */
export const RECEIVE_TOUR = {
  id: "receive",
  version: 1,
  textKey: "tours.receive",
  steps: [
    { target: "receive-scan" },
    { target: "receive-file" },
    { target: "receive-paste" },
    { target: null },
  ],
};
