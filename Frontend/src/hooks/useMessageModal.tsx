import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import MessageModal, { type MessageType } from "../components/common/MessageModal";

interface QueuedMessage {
  id: number;
  type: MessageType;
  message: ReactNode;
  title?: string; // a title of this message only (else the hook's title)
}

/* A message window instead of a toast (a port of STOCK's hook):
     const { notify, dialog } = useMessageModal("Ticket Sales");
     notify.success("Saved successfully");   // also error / warning / info
     ... {dialog}
   The messages wait in a queue: each one is closed (OK / Enter / Esc) before the next one shows. */
export const useMessageModal = (title?: string) => {
  const [queue, setQueue] = useState<QueuedMessage[]>([]);
  const idRef = useRef(0);

  const push = useCallback((type: MessageType, message: ReactNode, title?: string) => {
    idRef.current += 1;
    const id = idRef.current;
    setQueue((current) => [...current, { id, type, message, title }]);
  }, []);

  const close = useCallback(() => setQueue((current) => current.slice(1)), []);

  // the same method names as react-toastify (warn -> warning), and a stable reference
  const notify = useMemo(
    () => ({
      success: (m: ReactNode, t?: string) => push("success", m, t),
      error: (m: ReactNode, t?: string) => push("error", m, t),
      warning: (m: ReactNode, t?: string) => push("warning", m, t),
      info: (m: ReactNode, t?: string) => push("info", m, t),
    }),
    [push],
  );

  const current = queue[0];

  const dialog = (
    <MessageModal
      key={current?.id}
      open={!!current}
      type={current?.type}
      title={current?.title ?? title}
      message={current?.message ?? ""}
      onClose={close}
    />
  );

  return { notify, dialog };
};
