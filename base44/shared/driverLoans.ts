/**
 * Driver community loans helpers.
 * Loans are private agreements between drivers; the platform provides the transfer,
 * the automatic withholding on in-platform earnings, and the record.
 */

export function toArray(res: any): any[] {
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res.items)) return res.items;
  return [];
}

export async function getLoanSettings(base44: any) {
  const sr = base44.asServiceRole.entities;
  const rows = toArray(await sr.DriverLoanSettings.list("-created_date", 1).catch(() => []));
  const s = rows[0] || {};
  return {
    max_loan_amount: s.max_loan_amount ?? 500,
    max_active_loans: s.max_active_loans ?? 3,
    withholding_percentage: s.withholding_percentage ?? 100,
  };
}

export async function getOutstandingLoans(base44: any, borrowerEmail: string) {
  const sr = base44.asServiceRole.entities;
  const loans = toArray(await sr.DriverLoan.filter({ borrower_email: borrowerEmail, status: "active" }, "-created_date", 200).catch(() => []));
  return loans
    .map((l: any) => ({ ...l, outstanding: Math.max(0, (l.amount || 0) - (l.amount_repaid || 0)) }))
    .filter((l: any) => l.outstanding > 0.001);
}

/**
 * Withhold up to the configured percentage of the borrower's payable amount and
 * pay each lender's wallet. Called at earnings settlement (before the driver can withdraw).
 */
export async function processLoanWithholding(base44: any, borrowerEmail: string, availableAmount: number) {
  const sr = base44.asServiceRole.entities;
  const settings = await getLoanSettings(base44);
  const pct = Math.min(100, Math.max(0, Number(settings.withholding_percentage) || 100)) / 100;
  let budget = Math.max(0, Math.min(availableAmount, availableAmount * pct));

  const loans = await getOutstandingLoans(base44, borrowerEmail);
  loans.sort((a: any, b: any) => new Date(a.created_date).getTime() - new Date(b.created_date).getTime());

  const repayments: any[] = [];
  let totalWithheld = 0;

  for (const loan of loans) {
    if (budget <= 0.001) break;
    const pay = Math.min(loan.outstanding, budget);
    if (pay <= 0.001) continue;

    // Credit the lender's wallet
    const lenderWallets = toArray(await sr.Wallet.filter({ user_email: loan.lender_email }, "-created_date", 1).catch(() => []));
    let lw = lenderWallets[0];
    if (!lw) lw = await sr.Wallet.create({ user_email: loan.lender_email, balance: 0, currency: "USD" });
    await sr.Wallet.update(lw.id, { balance: (lw.balance || 0) + pay });

    // Update the loan
    const newRepaid = (loan.amount_repaid || 0) + pay;
    const settled = newRepaid >= (loan.amount || 0) - 0.001;
    await sr.DriverLoan.update(loan.id, {
      amount_repaid: newRepaid,
      status: settled ? "settled" : "active",
      last_repayment_at: new Date().toISOString(),
    });

    const note = `Reembolso del préstamo de ${loan.borrower_name || borrowerEmail}`;

    // Evidence: repayment record + wallet transaction
    await sr.DriverLoanRepayment.create({
      loan_id: loan.id,
      lender_email: loan.lender_email,
      borrower_email: borrowerEmail,
      amount: pay,
      note,
      source: "payout_withholding",
    });
    await sr.Transaction.create({
      user_email: loan.lender_email,
      type: "deposit",
      amount: pay,
      currency: "USD",
      payment_method: "wallet",
      status: "completed",
      reference: `loan_repay_${loan.id}_${Date.now()}`,
      description: note,
    });

    // Notify both parties
    await base44.asServiceRole.functions.invoke("sendNotification", {
      user_email: loan.lender_email,
      type: "payment",
      title: "Reembolso de préstamo recibido",
      message: `Recibiste $${pay.toFixed(2)} de ${loan.borrower_name || borrowerEmail} por el préstamo.`,
      data: { loan_id: loan.id },
    }).catch(() => {});
    await base44.asServiceRole.functions.invoke("sendNotification", {
      user_email: borrowerEmail,
      type: "payment",
      title: "Reembolso de préstamo",
      message: `Se retuvieron $${pay.toFixed(2)} de tus ganancias para pagar tu préstamo a ${loan.lender_name || loan.lender_email}.`,
      data: { loan_id: loan.id },
    }).catch(() => {});

    totalWithheld += pay;
    budget -= pay;
    repayments.push({ loan_id: loan.id, amount: pay, lender_email: loan.lender_email, settled });
  }

  return { total_withheld: Math.round(totalWithheld * 100) / 100, repayments };
}