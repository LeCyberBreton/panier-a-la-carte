import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BackLink } from "../../../ui/components/BackLink.jsx";
import { Button } from "../../../ui/components/Button.jsx";
import { ScanQrCode } from "../../../ui/icons/index.js";
import { Scanner } from "../codes/Scanner.jsx";
import { canScan } from "../codes/useScanner.js";
import { BriefPreview } from "./BriefPreview.jsx";
import { CameraRefused } from "./CameraRefused.jsx";
import { ReceiveOutcome } from "./ReceiveOutcome.jsx";
import { ReceivePreview } from "./ReceivePreview.jsx";
import styles from "./Receive.module.css";
import { SourceInput } from "./SourceInput.jsx";
import { useReceive } from "./useReceive.js";

function ScanButton({ onOpen }) {
  const { t } = useTranslation();
  return (
    <Button wide icon={ScanQrCode} onClick={onOpen} data-tour="receive-scan">
      {t("receive.scan.start")}
    </Button>
  );
}

// The ways to receive: the camera first, then a file or a text.
function Sources({ flow, onTour }) {
  const { state } = flow;
  // On at once, unless there is something to say first; closed to use a file
  // instead; or refused.
  const [camera, setCamera] = useState(() =>
    canScan() && state.step === "idle" ? "on" : "closed",
  );
  if (camera === "on") {
    return (
      <Scanner
        onList={(bytes) => {
          setCamera("closed");
          flow.checkCodes(bytes);
        }}
        onRefused={() => setCamera("refused")}
        onFile={() => setCamera("closed")}
        onHelp={() => {
          // The tour shows the page, which the camera hides.
          setCamera("closed");
          onTour();
        }}
        onClose={() => {
          window.location.hash = "#/shopping";
        }}
      />
    );
  }
  const open = () => setCamera("on");
  return (
    <>
      <div role="status">
        <ReceiveOutcome state={state} />
      </div>
      {camera === "refused" && <CameraRefused onRetry={open} />}
      {camera === "closed" && canScan() && <ScanButton onOpen={open} />}
      <SourceInput onFile={flow.checkFile} onText={flow.check} />
    </>
  );
}

function Undo({ flow }) {
  const { t } = useTranslation();
  return flow.canUndo ? (
    <button type="button" className={styles.button} onClick={flow.undo}>
      {t("receive.undo")}
    </button>
  ) : null;
}

/**
 * Receives a list sent from another phone (CRS-14): with the camera, or from
 * a file or a text. A list read with the camera opens at once when it is new
 * here; otherwise its changes are shown first (FUS-40).
 * @param {{backup: object, openList: (options: {listId: string,
 *   onUndo: () => void}) => import("react").ReactNode,
 *   tourEntry: import("react").ReactNode, onTour: () => void}} props The
 *   repository that reads and writes, what shows the list just received, and
 *   the entry of the guided tour with what starts it from the camera.
 */
export function ReceiveScreen({ backup, openList, tourEntry, onTour }) {
  const { t } = useTranslation();
  const flow = useReceive(backup);
  const { state } = flow;
  const { step, brief } = state;
  if (step === "done" && brief) {
    return openList({ listId: state.target.id, onUndo: flow.undo });
  }
  return (
    <>
      {step !== "preview" && tourEntry}
      <BackLink href="#/shopping">{t("shopping.back")}</BackLink>
      {step === "preview" && brief && (
        <BriefPreview
          preview={state}
          onMerge={flow.merge}
          onLines={() => flow.update({ brief: false })}
        />
      )}
      {!(step === "preview" && brief) && <h1>{t("receive.title")}</h1>}
      {step === "preview" && !brief && (
        <ReceivePreview
          preview={state}
          onChange={flow.update}
          onMerge={flow.merge}
          onCancel={flow.reset}
        />
      )}
      {step !== "preview" && (
        <>
          <Sources {...{ flow, onTour }} />
          <Undo flow={flow} />
        </>
      )}
    </>
  );
}
