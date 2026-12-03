import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ecosystemActions } from "@/lib/ecosystemStore";
import { toast } from "sonner";
import { Smartphone, Check, Info } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  amount: number;
  payeeId: string;
  serviceId?: string;
  jobRequestId?: string;
  bidId?: string;
  purpose?: string;
  counterpartyName?: string;
  txType?: "service_payment" | "freelancer_payout" | "course_payment" | "withdrawal";
  onSuccess?: () => void;
}

export const EcoCashDialog = ({
  open,
  onOpenChange,
  amount,
  payeeId,
  serviceId,
  jobRequestId,
  bidId,
  purpose = "Platform Payment",
  counterpartyName = "ZimHustle Provider",
  txType = "service_payment",
  onSuccess,
}: Props) => {
  const { user } = useAuth();
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"input" | "pending" | "done">("input");
  const [resultInfo, setResultInfo] = useState<{
    mode: string;
    isSimulation: boolean;
    reference: string;
    message: string;
  } | null>(null);

  const submit = async () => {
    if (!/^07[7-8]\d{7}$/.test(phone.trim())) {
      return toast.error("Enter a valid EcoCash number (e.g. 0771234567)");
    }
    setStep("pending");

    try {
      const apiRes = await fetch("/api/ecocash/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          phone: phone.trim(),
          currency: "USD",
          purpose,
        }),
      });
      const data = await apiRes.json().catch(() => ({}));
      if (!apiRes.ok) {
        setStep("input");
        return toast.error(data?.error || "EcoCash request failed");
      }

      // Persist to Supabase payments table if authenticated & configured
      if (user) {
        try {
          const client = supabase as unknown as {
            from: (table: string) => {
              insert: (row: Record<string, unknown>) => PromiseLike<unknown>;
            };
          };
          await client.from("payments").insert({
            payer_id: user.id,
            payee_id: payeeId,
            amount,
            currency: "USD",
            method: "ecocash",
            phone: phone.trim(),
            provider_reference: data.reference,
            status: data.isSimulation ? "pending" : data.status || "pending",
            service_id: serviceId ?? null,
            job_request_id: jobRequestId ?? null,
            bid_id: bidId ?? null,
            raw_response: data,
          });
        } catch {
          // Ignore Supabase persistence failure in unconfigured/demo mode
        }
      }

      ecosystemActions.recordWalletTransaction({
        type: txType,
        title: purpose,
        counterparty: counterpartyName,
        amountUsd: amount,
        currency: "USD",
        status: data.isSimulation ? "demonstration" : "completed",
        method: "EcoCash",
        reference: data.reference,
        phone: phone.trim(),
      });

      setResultInfo({
        mode: data.mode || "demonstration",
        isSimulation: Boolean(data.isSimulation),
        reference: data.reference,
        message: data.message,
      });
      setStep("done");
      toast.success(
        data.isSimulation
          ? "Demonstration Mode: Simulated EcoCash prompt completed."
          : "EcoCash payment prompt sent to your phone."
      );
      onSuccess?.();
    } catch (err) {
      setStep("input");
      toast.error(err instanceof Error ? err.message : "Network error");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          setStep("input");
          setResultInfo(null);
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary" /> Pay with EcoCash
            </span>
            <Badge variant="outline" className="text-[11px] border-primary/40 text-primary">
              EcoCash ZW
            </Badge>
          </DialogTitle>
        </DialogHeader>

        {step === "input" && (
          <div className="space-y-4">
            <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-xs text-foreground/90 flex gap-2">
              <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" />
              <span>
                <strong>EcoCash Integration:</strong> Uses live EcoCash Merchant API when configured; otherwise runs in clearly labelled <strong>Demonstration Mode</strong> (no real funds charged).
              </span>
            </div>

            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{purpose}</p>
              <p className="font-display text-3xl font-bold text-forest">${amount.toFixed(2)} USD</p>
            </div>

            <div>
              <Label>EcoCash phone number</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0771234567"
                inputMode="tel"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Supports Econet 077 / 078 mobile money numbers.
              </p>
            </div>
            <Button onClick={submit} className="w-full bg-gradient-mint text-navy">
              Send EcoCash request
            </Button>
          </div>
        )}

        {step === "pending" && (
          <div className="py-8 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="mt-4 text-sm text-muted-foreground">Connecting to EcoCash gateway...</p>
          </div>
        )}

        {step === "done" && (
          <div className="py-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/20">
              <Check className="h-8 w-8 text-forest" />
            </div>
            <div className="mt-3 flex justify-center">
              <Badge variant={resultInfo?.isSimulation ? "secondary" : "default"}>
                {resultInfo?.isSimulation ? "Demonstration Mode (Simulated)" : "Live EcoCash Transaction"}
              </Badge>
            </div>
            <p className="mt-2 font-display text-lg font-semibold text-navy">
              {resultInfo?.isSimulation ? "Simulated USSD Prompt Complete" : "Prompt sent!"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {resultInfo?.message}
            </p>
            {resultInfo?.reference && (
              <p className="mt-2 font-mono text-xs text-muted-foreground">
                Ref: {resultInfo.reference}
              </p>
            )}
            <Button onClick={() => onOpenChange(false)} variant="outline" className="mt-4">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
