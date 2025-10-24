import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Wallet, CreditCard, Building, Plus, Trash2, Check, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DriverPayments() {
  const [user, setUser] = useState(null);
  const [showAddWallet, setShowAddWallet] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [showAddBank, setShowAddBank] = useState(false);
  const [walletAmount, setWalletAmount] = useState("");
  
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
    }
  };

  // Fetch wallet
  const { data: wallet } = useQuery({
    queryKey: ["wallet", user?.email],
    queryFn: async () => {
      const wallets = await base44.entities.Wallet.filter({ user_email: user.email });
      return wallets[0] || { balance: 0 };
    },
    enabled: !!user,
  });

  // Fetch payment methods
  const { data: paymentMethods = [] } = useQuery({
    queryKey: ["paymentMethods", user?.email],
    queryFn: () => base44.entities.PaymentMethod.filter({ user_email: user.email }),
    enabled: !!user,
  });

  // Fetch driver profile for bank details
  const { data: driverProfile } = useQuery({
    queryKey: ["driverProfile", user?.email],
    queryFn: async () => {
      const profiles = await base44.entities.DriverProfile.filter({ user_email: user.email });
      return profiles[0];
    },
    enabled: !!user,
  });

  const addWalletMutation = useMutation({
    mutationFn: async (amount) => {
      const { data } = await base44.functions.invoke("stripePaymentIntent", {
        amount: parseFloat(amount),
        user_email: user.email,
        description: "Add funds to wallet",
      });
      
      if (data.success) {
        // Update wallet
        if (wallet?.id) {
          await base44.entities.Wallet.update(wallet.id, {
            balance: wallet.balance + parseFloat(amount),
          });
        } else {
          await base44.entities.Wallet.create({
            user_email: user.email,
            balance: parseFloat(amount),
            currency: "USD",
          });
        }
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      setShowAddWallet(false);
      setWalletAmount("");
    },
  });

  const deleteCardMutation = useMutation({
    mutationFn: (id) => base44.entities.PaymentMethod.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["paymentMethods"] });
    },
  });

  const selectCardMutation = useMutation({
    mutationFn: async (id) => {
      // Set all to not default
      await Promise.all(
        paymentMethods.map((pm) =>
          base44.entities.PaymentMethod.update(pm.id, { is_default: false })
        )
      );
      // Set selected as default
      await base44.entities.PaymentMethod.update(id, { is_default: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["paymentMethods"] });
    },
  });

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
      >
        <h1 className="text-3xl font-bold mb-2">Payments & Banking</h1>
        <p className="text-white/90">Manage your wallet, cards, and bank account</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Wallet Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-[#15B46A]" />
              Wallet
            </CardTitle>
            <Button
              size="icon"
              onClick={() => setShowAddWallet(true)}
              className="bg-[#15B46A] hover:bg-[#0F9456]"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-sm text-gray-600 mb-2">Balance</p>
              <p className="text-5xl font-bold text-[#15B46A]">
                ${wallet?.balance?.toFixed(2) || "0.00"}
              </p>
              <p className="text-sm text-gray-500 mt-2">USD</p>
            </div>
          </CardContent>
        </Card>

        {/* Cards Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#15B46A]" />
              Payment Cards
            </CardTitle>
            <Button
              size="icon"
              onClick={() => setShowAddCard(true)}
              className="bg-[#15B46A] hover:bg-[#0F9456]"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {paymentMethods.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No cards added yet</p>
                </div>
              ) : (
                paymentMethods.map((pm) => (
                  <div
                    key={pm.id}
                    className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      pm.is_default
                        ? "border-[#15B46A] bg-green-50"
                        : "border-gray-200 hover:border-[#15B46A]"
                    }`}
                    onClick={() => !pm.is_default && selectCardMutation.mutate(pm.id)}
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="font-semibold">**** **** **** {pm.last4}</p>
                        <p className="text-sm text-gray-600">{pm.brand}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {pm.is_default && (
                        <Check className="w-5 h-5 text-[#15B46A]" />
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteCardMutation.mutate(pm.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bank Details Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Building className="w-5 h-5 text-[#15B46A]" />
            Bank Account Details
          </CardTitle>
          {!driverProfile?.bank_account_number && (
            <Button
              onClick={() => setShowAddBank(true)}
              className="bg-[#15B46A] hover:bg-[#0F9456]"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Bank Account
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {driverProfile?.bank_account_number ? (
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label className="text-gray-600">Account Holder</Label>
                <p className="font-semibold text-gray-900">
                  {driverProfile.bank_account_holder || "N/A"}
                </p>
              </div>
              <div>
                <Label className="text-gray-600">Routing Number</Label>
                <p className="font-semibold text-gray-900">
                  {driverProfile.bank_routing_number || "N/A"}
                </p>
              </div>
              <div>
                <Label className="text-gray-600">Account Number</Label>
                <p className="font-semibold text-gray-900">
                  **** **** {driverProfile.bank_account_number?.slice(-4) || "N/A"}
                </p>
              </div>
              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => setShowAddBank(true)}
                  className="w-full"
                >
                  Update Bank Details
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Building className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600 mb-4">No bank account added</p>
              <p className="text-sm text-gray-500 mb-6">
                Add your bank account to receive payouts
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Wallet Dialog */}
      <Dialog open={showAddWallet} onOpenChange={setShowAddWallet}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Funds to Wallet</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Amount (USD)</Label>
              <Input
                type="number"
                step="0.01"
                value={walletAmount}
                onChange={(e) => setWalletAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>
            <Button
              onClick={() => addWalletMutation.mutate(walletAmount)}
              disabled={!walletAmount || addWalletMutation.isPending}
              className="w-full bg-[#15B46A] hover:bg-[#0F9456]"
            >
              {addWalletMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                "Add Funds"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Card Dialog */}
      <Dialog open={showAddCard} onOpenChange={setShowAddCard}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Payment Card</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Use Stripe integration to add a card securely
            </p>
            {/* TODO: Add Stripe Elements here */}
            <Button className="w-full bg-[#15B46A] hover:bg-[#0F9456]">
              Add Card with Stripe
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Bank Dialog */}
      <Dialog open={showAddBank} onOpenChange={setShowAddBank}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {driverProfile?.bank_account_number ? "Update" : "Add"} Bank Account
            </DialogTitle>
          </DialogHeader>
          <form className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Account Holder Name</Label>
                <Input placeholder="John Doe" />
              </div>
              <div>
                <Label>Routing Number</Label>
                <Input placeholder="110000000" />
              </div>
              <div>
                <Label>Account Number</Label>
                <Input placeholder="000123456789" />
              </div>
              <div>
                <Label>Confirm Account Number</Label>
                <Input placeholder="000123456789" />
              </div>
            </div>
            <Button type="submit" className="w-full bg-[#15B46A] hover:bg-[#0F9456]">
              {driverProfile?.bank_account_number ? "Update" : "Add"} Bank Account
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}