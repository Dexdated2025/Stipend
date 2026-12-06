import type { ReactNode } from "react";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "md" | "lg";
  /** "danger" marks a destructive confirmation: a tangerine rule under the header. */
  tone?: "default" | "danger";
  /** Forms keep the dialog open on a stray backdrop click once someone has typed. */
  purpose?: "info" | "form";
}

/**
 * The dashboard's dialog, built on Astryx's Dialog and Layout: focus on open, Escape,
 * the inert page behind it and focus return all come from the design system.
 */
export function Modal({ open, onClose, title, description, children, footer, size = "md", tone = "default", purpose = "info" }: ModalProps) {
  const close = (next: boolean) => {
    if (!next) onClose();
  };
  return (
    <Dialog isOpen={open} onOpenChange={close} width={size === "md" ? 520 : 720} maxHeight="90dvh" purpose={purpose}>
      <Layout
        header={<DialogHeader title={title} subtitle={description} onOpenChange={close} />}
        content={
          <LayoutContent>
            <div className={cn("night bg-transparent text-ink", tone === "danger" && "-mt-px border-t-2 border-signal pt-4")}>{children}</div>
          </LayoutContent>
        }
        footer={
          footer ? (
            <LayoutFooter>
              <div className="night flex flex-wrap justify-end gap-2 bg-transparent">{footer}</div>
            </LayoutFooter>
          ) : undefined
        }
      />
    </Dialog>
  );
}
