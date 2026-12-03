import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEcosystem } from "@/lib/ecosystemStore";
import { EcoCashDialog } from "@/components/EcoCashDialog";
import { toast } from "sonner";
import {
  Wallet as WalletIcon,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Smartphone,
  Info,
} from "lucide-react";

const Wallet = () => {
  const { state, wallet, actions } = useEcosystem();
  const [filter, setFilter] = useState<string>("all");
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("15");
  const [withdrawPhone, setWithdrawPhone] = useState(state.myPassport.phone || "0771234567");
  const [payAmount, setPayAmount] = useState("25");
  const [payPurpose, setPayPurpose] = useState("Freelance Milestone Payment");

  const filteredTx = state.walletTransactions.filter((tx) => {
    if (filter === "all") return true;
    if (filter === "withdrawals") return tx.type === "withdrawal";
    return tx.type === filter;
  });

  const handleWithdraw = async () => {
    const amt = Number(withdrawAmount);
    if (!Number.isFinite(amt) || amt <= 0) return toast.error("Enter a valid amount");
    if (amt > wallet.availableBalance) return toast.error("Insufficient available balance");
    if (!/^07[7-8]\d{7}$/.test(withdrawPhone.trim())) {
      return toast.error("Enter a valid EcoCash number (077/078...)");
    }

    const res = await fetch("/api/ecocash/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: amt,
        phone: withdrawPhone.trim(),
        currency: "USD",
        purpose: "Wallet Withdrawal",
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return toast.error(data?.error || "Withdrawal failed");

    actions.recordWalletTransaction({
      type: "withdrawal",
      title: "EcoCash Wallet Withdrawal",
      counterparty: withdrawPhone.trim(),
      amountUsd: amt,
      currency: "USD",
      status: data.isSimulation ? "demonstration" : "completed",
      method: "EcoCash",
      reference: data.reference,
      phone: withdrawPhone.trim(),
    });
    toast.success(
      data.isSimulation
        ? "Demonstration Mode: Simulated withdrawal recorded."
        : "Withdrawal sent to your EcoCash wallet!"
    );
    setWithdrawOpen(false);
  };

  const simulateIncomingEarning = () => {
    actions.recordWalletTransaction({
      type: "earning",
      title: "Demo Client Job Payout",
      counterparty: "ZimCart Retail (Demo)",
      amountUsd: 40,
      currency: "USD",
      status: "demonstration",
      method: "EcoCash",
      reference: `DEMO-${Date.now().toString(36).toUpperCase()}`,
      phone: state.myPassport.phone || "0771234567",
    });
    toast.success("Demonstration Mode: $40.00 simulated payout added to ledger.");
  };

  return (
    <Layout>
      <div className="container py-8 md:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              <Smartphone className="h-3.5 w-3.5" /> EcoCash Financial Ecosystem
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-navy">
              Wallet & Earnings
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage service payments, employment earnings, freelancer payouts, and EcoCash withdrawals.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={simulateIncomingEarning}>
              Simulate Earning (+$40 Demo)
            </Button>
            <Button variant="outline" onClick={() => setPayOpen(true)}>
              Pay via EcoCash
            </Button>
            <Button onClick={() => setWithdrawOpen(true)} className="bg-gradient-mint text-navy">
              Withdraw to EcoCash
            </Button>
          </div>
        </div>

        {/* Clear Demonstration Mode Banner */}
        <Card className="mb-6 border-primary/30 bg-primary/5 p-4 flex items-start gap-3">
          <Info className="h-5 w-5 shrink-0 text-primary mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-navy">EcoCash Integration Status</p>
            <p className="text-muted-foreground">
              Live EcoCash Merchant API runs automatically when <code className="text-xs">ECOCASH_API_KEY</code> and{" "}
              <code className="text-xs">ECOCASH_MERCHANT_CODE</code> are set. Without live credentials, transactions run in clearly labelled <strong>Demonstration Mode</strong> and never pretend simulated transfers are real bank settlements.
            </p>
          </div>
        </Card>

        {/* Stat Strip */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-gradient-hero p-5 text-white">
            <p className="text-xs uppercase tracking-wider text-white/70">Available Balance</p>
            <p className="mt-2 font-display text-3xl font-bold text-primary-glow">
              ${wallet.availableBalance.toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-white/70">Ready for EcoCash withdrawal</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Total Earnings</p>
            <p className="mt-2 font-display text-3xl font-bold text-navy">
              ${wallet.totalEarnings.toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-emerald-400 flex items-center gap-1">
              <ArrowDownLeft className="h-3.5 w-3.5" /> Completed inflows
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Pending Payments</p>
            <p className="mt-2 font-display text-3xl font-bold text-navy">
              ${wallet.pendingPayments.toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-amber-400 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Awaiting confirmation
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Total Withdrawn</p>
            <p className="mt-2 font-display text-3xl font-bold text-navy">
              ${wallet.withdrawals.toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> {wallet.completedCount} completed txns
            </p>
          </Card>
        </div>

        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList className="flex h-auto flex-wrap justify-start gap-1.5 p-1.5">
            <TabsTrigger value="all">All Transactions</TabsTrigger>
            <TabsTrigger value="earning">Earnings</TabsTrigger>
            <TabsTrigger value="service_payment">Service Payments</TabsTrigger>
            <TabsTrigger value="freelancer_payout">Freelancer Payouts</TabsTrigger>
            <TabsTrigger value="course_payment">Course Payments</TabsTrigger>
            <TabsTrigger value="withdrawals">Withdrawal History</TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="mt-4">
            <Card className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="p-3.5">Description</th>
                    <th className="p-3.5">Counterparty</th>
                    <th className="p-3.5">Reference</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTx.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-10 text-center text-muted-foreground">
                        No transactions in this category yet.
                      </td>
                    </tr>
                  ) : (
                    filteredTx.map((tx) => {
                      const isInflow = tx.type === "earning";
                      return (
                        <tr key={tx.id} className="border-t border-border/60">
                          <td className="p-3.5">
                            <div className="flex items-center gap-2">
                              {isInflow ? (
                                <ArrowDownLeft className="h-4 w-4 text-emerald-400" />
                              ) : (
                                <ArrowUpRight className="h-4 w-4 text-amber-400" />
                              )}
                              <div>
                                <p className="font-medium text-navy">{tx.title}</p>
                                <p className="text-[11px] text-muted-foreground">
                                  {new Date(tx.createdAt).toLocaleString()} · {tx.method}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 text-muted-foreground">{tx.counterparty}</td>
                          <td className="p-3.5 font-mono text-xs text-muted-foreground">{tx.reference}</td>
                          <td className="p-3.5">
                            <Badge
                              variant={
                                tx.status === "completed"
                                  ? "default"
                                  : tx.status === "demonstration"
                                    ? "secondary"
                                    : "outline"
                              }
                            >
                              {tx.status === "demonstration" ? "Demonstration" : tx.status}
                            </Badge>
                          </td>
                          <td
                            className={`p-3.5 text-right font-display font-bold ${
                              isInflow ? "text-emerald-400" : "text-foreground"
                            }`}
                          >
                            {isInflow ? "+" : "-"}${tx.amountUsd.toFixed(2)} {tx.currency}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Withdraw Dialog */}
        <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <WalletIcon className="h-5 w-5 text-primary" /> Withdraw to EcoCash
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>EcoCash Number</Label>
                <Input
                  value={withdrawPhone}
                  onChange={(e) => setWithdrawPhone(e.target.value)}
                  placeholder="0771234567"
                />
              </div>
              <div>
                <Label>Amount (USD) — Available: ${wallet.availableBalance.toFixed(2)}</Label>
                <Input
                  type="number"
                  min="1"
                  step="0.01"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                />
              </div>
              <Button onClick={handleWithdraw} className="w-full bg-gradient-mint text-navy">
                Confirm Withdrawal
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <EcoCashDialog
          open={payOpen}
          onOpenChange={setPayOpen}
          amount={Math.max(1, Number(payAmount) || 25)}
          payeeId="freelancer-payout"
          purpose={payPurpose}
          counterpartyName="Service Provider"
          txType="freelancer_payout"
        />
      </div>
    </Layout>
  );
};

export default Wallet;
