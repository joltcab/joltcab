import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import CorporateSidebar from "@/components/corporate/CorporateSidebar";
import WalletBalanceCard from "@/components/corporate/WalletBalanceCard";
import CorporateCardList from "@/components/corporate/CorporateCardList";
import AddCardDialog from "@/components/corporate/AddCardDialog";
import AddWalletDialog from "@/components/corporate/AddWalletDialog";
import TransactionTable from "@/components/corporate/TransactionTable";
import { Loader2, DollarSign } from "lucide-react";

export default function CorporatePayments() {
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [cards, setCards] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [walletDialog, setWalletDialog] = useState(false);
  const [cardDialog, setCardDialog] = useState(false);

  useEffect(() => { loadUser(); }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch {
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  useEffect(() => {
    if (!user) return;
    loadAll();
  }, [user]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [wallets, cardList, txList] = await Promise.all([
        base44.entities.Wallet.filter({ user_email: user.email }),
        base44.entities.PaymentMethod.filter({ user_email: user.email }),
        base44.entities.Transaction.filter({ user_email: user.email }, "-created_date", 50)
      ]);
      setWallet(wallets[0] || null);
      setCards(cardList);
      setTransactions(txList);
    } catch (err) {
      console.error("Load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFunds = async (amount) => {
    if (!wallet) {
      const created = await base44.entities.Wallet.create({
        user_email: user.email,
        balance: amount,
        currency: "USD"
      });
      setWallet(created);
    } else {
      const updated = await base44.entities.Wallet.update(wallet.id, {
        balance: (wallet.balance || 0) + amount
      });
      setWallet(updated);
    }
    await base44.entities.Transaction.create({
      user_email: user.email,
      type: "deposit",
      amount,
      currency: "USD",
      payment_method: "card",
      status: "completed",
      description: "Wallet top-up"
    });
    loadAll();
  };

  const handleAddCard = async ({ last4, brand }) => {
    await base44.entities.PaymentMethod.create({
      user_email: user.email,
      gateway: "stripe",
      token: "manual_" + Date.now(),
      last4,
      brand,
      is_default: cards.length === 0
    });
    loadAll();
  };

  const handleSelectCard = async (card) => {
    await Promise.all(
      cards.map((c) =>
        base44.entities.PaymentMethod.update(c.id, { is_default: c.id === card.id })
      )
    );
    loadAll();
  };

  const handleRemoveCard = async (card) => {
    await base44.entities.PaymentMethod.delete(card.id);
    loadAll();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} title="Payments" user={user} />

      <div className="flex-1 flex">
        <CorporateSidebar user={user} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 p-6 space-y-4">
          <div>
            <h2 className="text-3xl font-extrabold text-foreground flex items-center gap-2">
              <DollarSign className="w-7 h-7 text-brand" /> Payments
            </h2>
            <p className="text-muted-foreground mt-1">Wallet, cards, and transaction history</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-brand" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-1 space-y-4">
                <WalletBalanceCard wallet={wallet} onAddFunds={() => setWalletDialog(true)} />
                <CorporateCardList
                  cards={cards}
                  onAddCard={() => setCardDialog(true)}
                  onSelect={handleSelectCard}
                  onRemove={handleRemoveCard}
                />
              </div>
              <div className="lg:col-span-2">
                <TransactionTable transactions={transactions} loading={loading} currency={wallet?.currency || "USD"} />
              </div>
            </div>
          )}
        </div>
      </div>

      <AddWalletDialog
        open={walletDialog}
        onClose={() => setWalletDialog(false)}
        user={user}
        onAdd={handleAddFunds}
      />
      <AddCardDialog
        open={cardDialog}
        onClose={() => setCardDialog(false)}
        onAdd={handleAddCard}
      />
    </div>
  );
}