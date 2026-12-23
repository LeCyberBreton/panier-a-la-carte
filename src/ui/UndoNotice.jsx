import { Button } from "./components/Button.jsx";
import { Notice } from "./components/Notice.jsx";
import styles from "./UndoNotice.module.css";

/**
 * Says what was just removed and offers to put it back (UX-02).
 * @param {{message: string|null, action: string, onUndo: () => void}} props
 *   The message, or null when there is nothing to undo, and the button.
 */
export function UndoNotice({ message, action, onUndo }) {
  return (
    <div role="status" className={styles.place}>
      {message && (
        <Notice
          action={
            <Button variant="quiet" onClick={onUndo}>
              {action}
            </Button>
          }
        >
          {message}
        </Notice>
      )}
    </div>
  );
}
