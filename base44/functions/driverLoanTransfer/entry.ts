import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { toArray, getLoanSettings } from "../../shared/driverLoans.ts";

/**
 * DRIVER LOAN TRANSFER
 * A verified driver lends from their wallet balance to another verified driver.
 * Requires explicit acceptance of the legal notice. Records a DriverLoan + evidence.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { borrower_email, amount, accepted_terms } = body;
    if (!accepted_terms) return Response.json({ error: "Debes aceptar el aviso legal antes de prestar." }, { status: 400 });

    const amt = Number(amount);
    if (!borrower_email || !(amt > 0)) return Response.json({ error: "Datos inválidos" }, { status: 400 });
    if (borrower_email === user.email) return Response.json({ error: "No puedes prestarte a ti mismo." }, { status: 400 });

    const sr = base44.asServiceRole.entities;
    const settings = await getLoanSettings(base44);
    if (amt > settings.max_loan_amount) {
      return Response.json({ error: `El máximo por préstamo es $${settings.max_loan_amount}.` }, { status: 400 });
    }

    const lenderProfiles = toArray(await sr.DriverProfile.filter({ user_email: user.email }, "-created_date", 1).catch(() => []));
    const borrowerProfiles = toArray(await sr.DriverProfile.filter({ user_email: borrower_email }, "-created_date", 1).catch(() => []));
    const isVerified = (p: any) => p && p.registration_status === "active" && p.identity_verified === true && p.background_check_status === "approved";
    if (!isVerified(lenderProfiles[0])) return Response.json({ error: "Tu cuenta de conductor debe estar verificada." }, { status: 403 });
    if (!isVerified(borrowerProfiles[0])) return Response.json({ error: "El conductor destinatario no está verificado." }, { status: 404 });

    const activeLoans = toArray(await sr.DriverLoan.filter({ lender_email: user.email, status: "active" }, "-created_date", 200).catch(() => []));
    if (activeLoans.length >= settings.max_active_loans) {
      return Response.json({ error: `Máximo ${settings.max_active_loans} préstamos activos.` }, { status: 400 });
    }

    const lenderWallets = toArray(await sr.Wallet.filter({ user_email: user.email }, "-created_date", 1).catch(() => []));
    if (!lenderWallets[0] || (lenderWallets[0].balance || 0) < amt) {
      return Response.json({ error: "Saldo insuficiente en tu cartera." }, { status: 400 });
    }
    const lenderWallet = lenderWallets[0];

    let borrowerWallet = toArray(await sr.Wallet.filter({ user_email: borrower_email }, "-created_date", 1).catch(() => []))[0];
    if (!borrowerWallet) borrowerWallet = await sr.Wallet.create({ user_email: borrower_email, balance: 0, currency: "USD" });

    await sr.Wallet.update(lenderWallet.id, { balance: (lenderWallet.balance || 0) - amt });
    await sr.Wallet.update(borrowerWallet.id, { balance: (borrowerWallet.balance || 0) + amt });

    const lenderName = lenderProfiles[0].full_name || user.full_name || user.email;
    const borrowerName = borrowerProfiles[0].full_name || borrower_email;

    const loan = await sr.DriverLoan.create({
      lender_email: user.email,
      lender_name: lenderName,
      borrower_email,
      borrower_name: borrowerName,
      amount: amt,
      amount_repaid: 0,
      status: "active",
      accepted_terms: true,
    });

    await sr.Transaction.create({
      user_email: user.email, type: "withdrawal", amount: -amt, currency: "USD",
      payment_method: "wallet", status: "completed", reference: `loan_out_${loan.id}`,
      description: `Préstamo a ${borrowerName}`,
    });
    await sr.Transaction.create({
      user_email: borrower_email, type: "deposit", amount: amt, currency: "USD",
      payment_method: "wallet", status: "completed", reference: `loan_in_${loan.id}`,
      description: `Préstamo de ${lenderName}`,
    });

    await base44.asServiceRole.functions.invoke("sendNotification", {
      user_email: borrower_email, type: "payment", title: "Préstamo recibido",
      message: `${lenderName} te prestó $${amt.toFixed(2)}. Se reembolsará automáticamente de tus ganancias.`,
      data: { loan_id: loan.id },
    }).catch(() => {});
    await base44.asServiceRole.functions.invoke("sendNotification", {
      user_email: user.email, type: "payment", title: "Préstamo enviado",
      message: `Prestaste $${amt.toFixed(2)} a ${borrowerName}.`,
      data: { loan_id: loan.id },
    }).catch(() => {});

    return Response.json({ success: true, loan });
  } catch (error: any) {
    return Response.json({ error: error.message || "No se pudo procesar el préstamo" }, { status: 500 });
  }
}