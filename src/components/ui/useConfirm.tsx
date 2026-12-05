import { useCallback, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface ConfirmOptions {
  title: string;
  description?: string;
  body?: ReactNode;
  confirmLabel: string;
  tone?: "default" | "danger";
}

/** A promise-based confirmation in the dashboard's own dialog, in place of the browser's confirm(). */
export function useConfirm() {
  const [req, setReq] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    setReq(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const settle = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setReq(null);
  };

  const element = (
    <Modal
      open={!!req}
      onClose={() => settle(false)}
      title={req?.title ?? ""}
      description={req?.description}
      tone={req?.tone}
      footer={
        <>
          <Button variant="ghost" onClick={() => settle(false)}>
            Cancel
          </Button>
          <Button variant={req?.tone === "danger" ? "danger" : "solid"} onClick={() => settle(true)}>
            {req?.confirmLabel}
          </Button>
        </>
      }
    >
      {req?.body ?? <p className="text-[15px] text-ink-2">You can change this again at any time.</p>}
    </Modal>
  );

  return [confirm, element] as const;
}
