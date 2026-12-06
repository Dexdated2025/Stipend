import { OctagonX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useDemo } from "@/lib/demo/store";
import type { Agent } from "@/lib/demo/types";

/** The kill switch, confirmed. Shared by the agents list and an agent's page. */
export function KillModal({ agent, onClose }: { agent: Agent | null; onClose: () => void }) {
  const { setAgentStatus } = useDemo();
  const { toast } = useToast();
  return (
    <Modal
      open={!!agent}
      onClose={onClose}
      title={`Kill ${agent?.name ?? "agent"}?`}
      description="Freezes the wallet immediately."
      tone="danger"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="solid"
            onClick={() => {
              if (!agent) return;
              setAgentStatus(agent.id, "killed");
              toast({ title: `Kill switch on for ${agent.name}`, description: "Wallet frozen. Held payments rejected.", tone: "warning" });
              onClose();
            }}
          >
            <OctagonX className="h-4 w-4" aria-hidden /> Turn on the kill switch
          </Button>
        </>
      }
    >
      <dl className="grid grid-cols-2 border-t border-ink/10 text-[15px]">
        {[
          ["New payments", "Blocked at check 1"],
          ["Held payments", "Rejected"],
          ["Passport", "Signed and logged"],
          ["Undo", "Reinstate any time"],
        ].map(([k, v]) => (
          <div key={k} className="border-b border-ink/10 py-3 pr-4">
            <dt className="text-[13px] text-muted">{k}</dt>
            <dd className="mt-0.5 text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
