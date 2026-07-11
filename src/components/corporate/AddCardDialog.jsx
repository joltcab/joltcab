import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

function detectBrand(num) {
  const n = num.replace(/\s/g, "");
  if (n.startsWith("4")) return "Visa";
  if (n.startsWith("5")) return "Mastercard";
  if (n.startsWith("3")) return "Amex";
  if (n.startsWith("6")) return "Discover";
  return "Card";
}

export default function AddCardDialog({ open, onClose, onAdd }) {
  const [cardNumber, setCardNumber] = useState("");
  const [expMonth, setExpMonth] = useState("");
  const [expYear, setExpYear] = useState("");
  const [cvv, setCvv] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const brand = detectBrand(cardNumber);
  const cvvMax = brand === "Amex" ? 4 : 3;

  const formatCardNumber = (val) => {
    return val.replace(/[^\d]/g, "").replace(/(.{4})/g, "$1 ").trim().slice(0, 19);
  };

  const reset = () => {
    setCardNumber(""); setExpMonth(""); setExpYear(""); setCvv(""); setError("");
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async () => {
    setError("");
    const digits = cardNumber.replace(/\s/g, "");
    if (digits.length < 13) { setError("Please enter a valid card number"); return; }
    if (expMonth.length < 2 || expYear.length < 2) { setError("Please enter a valid expiry date"); return; }
    if (cvv.length < 3) { setError("Please enter a valid CVV"); return; }

    setLoading(true);
    try {
      await onAdd({
        last4: digits.slice(-4),
        brand
      });
      reset();
      onClose();
    } catch (err) {
      setError(err.message || "Failed to add card");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Add New Card</DialogTitle>
        </DialogHeader>
        {error && (
          <Alert className="bg-destructive/10 border-destructive/30 text-destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="card_number">Card Number</Label>
            <Input
              id="card_number"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
              placeholder="0000 0000 0000 0000"
              inputMode="numeric"
              className="font-mono"
            />
            <p className="text-xs text-muted-foreground">{brand}</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="exp_month">Month</Label>
              <Input
                id="exp_month"
                value={expMonth}
                onChange={(e) => setExpMonth(e.target.value.replace(/\D/g, "").slice(0, 2))}
                placeholder="MM"
                inputMode="numeric"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exp_year">Year</Label>
              <Input
                id="exp_year"
                value={expYear}
                onChange={(e) => setExpYear(e.target.value.replace(/\D/g, "").slice(0, 2))}
                placeholder="YY"
                inputMode="numeric"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cvv">CVV</Label>
              <Input
                id="cvv"
                value={cvv}
                onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, cvvMax))}
                placeholder="CVV"
                inputMode="numeric"
                maxLength={cvvMax}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading} className="bg-brand hover:bg-brand-dark">
            {loading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : null} Submit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}