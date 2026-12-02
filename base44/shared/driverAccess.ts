/**
 * Driver access helpers.
 * Access = an active/trial subscription OR a day pass for today with credits left.
 */

export function toArray(res: any): any[] {
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res.items)) return res.items;
  return [];
}

/** Today's date as YYYY-MM-DD in the business timezone (America/New_York). */
export function nyDateString(d: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export async function getDriverAccess(base44: any, email: string) {
  const sr = base44.asServiceRole.entities;
  const now = new Date();
  const today = nyDateString();

  const subs = toArray(await sr.DriverSubscription.filter({ driver_email: email }, "-created_date", 20).catch(() => []));
  const sub = subs.find((s: any) =>
    (s.status === "active" || s.status === "trial") &&
    (!s.current_period_end || new Date(s.current_period_end) >= now)
  ) || null;

  const passes = toArray(await sr.DriverDayPass.filter({ driver_email: email, date: today }, "-created_date", 50).catch(() => []));
  const activePasses = passes.filter((p: any) => p.status === "active" && (p.credits_remaining || 0) > 0);
  const remaining = activePasses.reduce((sum: number, p: any) => sum + (p.credits_remaining || 0), 0);
  const dayPass = activePasses[0] || null;

  const hasAccess = !!sub || activePasses.length > 0;
  return {
    hasAccess,
    mode: sub ? "subscription" : (dayPass ? "day_pass" : null),
    subscription: sub,
    day_pass: dayPass,
    credits_remaining: dayPass ? remaining : null,
    date: today,
    reason: hasAccess ? null : "no_active_access",
  };
}

/** Set of driver emails (from the given list) that currently have access. */
export async function getAccessEmails(base44: any, emails: string[]) {
  const set = new Set<string>();
  if (!emails || emails.length === 0) return set;
  const sr = base44.asServiceRole.entities;
  const now = new Date();
  const today = nyDateString();

  const [subs, passes] = await Promise.all([
    sr.DriverSubscription.filter({ driver_email: { $in: emails } }, "-created_date", 2000).catch(() => []),
    sr.DriverDayPass.filter({ driver_email: { $in: emails }, date: today }, "-created_date", 2000).catch(() => []),
  ]);

  toArray(subs).forEach((s: any) => {
    if ((s.status === "active" || s.status === "trial") && (!s.current_period_end || new Date(s.current_period_end) >= now)) {
      set.add(s.driver_email);
    }
  });
  toArray(passes).forEach((p: any) => {
    if (p.status === "active" && (p.credits_remaining || 0) > 0) set.add(p.driver_email);
  });
  return set;
}