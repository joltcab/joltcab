import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

/**
 * REGISTER CARRIER
 * Registro de compañía afiliada (limosina Clase B o taxi).
 * Crea el Carrier y su tarjeta de tarifas inicial:
 *  - taxi: copia bloqueada de la tarifa oficial de la Ciudad de Atlanta
 *  - limosina: tarjeta propia editable por el carrier
 */

const DEFAULTS = {
  base_fare: 3.5,
  included_distance_miles: 0.125,
  per_additional_eighth: 0.3,
  waiting_per_hour: 24,
  extra_passenger_fee: 2,
  airport_initial_charge: 1.5,
};

const ATL_FLATS = [
  { zone_name: "ATL - Downtown", amount: 36 },
  { zone_name: "ATL - Midtown", amount: 38 },
  { zone_name: "ATL - Buckhead", amount: 48 },
];

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const required = ["company_name", "ein", "carrier_type", "contact_email", "contact_phone"];
    const missing = required.filter((f) => !body[f]);
    if (missing.length) return Response.json({ error: `Missing fields: ${missing.join(", ")}` }, { status: 400 });
    if (!["limo_class_b", "taxi"].includes(body.carrier_type)) {
      return Response.json({ error: "carrier_type must be limo_class_b or taxi" }, { status: 400 });
    }

    const sr = base44.asServiceRole.entities;
    const ein = String(body.ein).trim();

    const dupEin = await sr.Carrier.filter({ ein });
    if (dupEin.length) return Response.json({ error: "A carrier with this EIN is already registered" }, { status: 409 });

    if (body.dps_certificate_number) {
      const dupDps = await sr.Carrier.filter({ dps_certificate_number: String(body.dps_certificate_number).trim() });
      if (dupDps.length) return Response.json({ error: "This DPS certificate is already registered" }, { status: 409 });
    }

    const dupOwner = await sr.Carrier.filter({ owner_email: user.email });
    if (dupOwner.length) return Response.json({ error: "You already registered a carrier account" }, { status: 409 });

    const docsComplete = Boolean(
      body.dps_certificate_file && body.insurance_file && body.dps_certificate_expiry && body.insurance_expiry
    );

    const carrier = await sr.Carrier.create({
      company_name: body.company_name,
      legal_name: body.legal_name || body.company_name,
      ein,
      carrier_type: body.carrier_type,
      dps_certificate_number: body.dps_certificate_number || "",
      dps_certificate_expiry: body.dps_certificate_expiry || null,
      dps_certificate_file: body.dps_certificate_file || "",
      insurance_carrier: body.insurance_carrier || "",
      insurance_policy_number: body.insurance_policy_number || "",
      insurance_coverage_amount: body.insurance_coverage_amount || 0,
      insurance_expiry: body.insurance_expiry || null,
      insurance_file: body.insurance_file || "",
      contact_name: body.contact_name || "",
      contact_email: body.contact_email,
      contact_phone: body.contact_phone,
      address: body.address || "",
      city: body.city || "",
      state: body.state || "GA",
      zip: body.zip || "",
      owner_email: user.email,
      status: docsComplete ? "pending_verification" : "pending_documents",
      compliance_status: "ok",
      stripe_connect_status: "not_connected",
    });

    const official = (await sr.OfficialRateTable.filter({}, "-created_date", 1).catch(() => []))[0];
    const nowIso = new Date().toISOString();

    const cardFields =
      body.carrier_type === "taxi"
        ? {
            card_type: "taxi_official",
            locked: true,
            locked_reason: "Tarifa oficial de la Ciudad de Atlanta (§ 162-118)",
            base_fare: official?.base_fare ?? DEFAULTS.base_fare,
            included_distance_miles: official?.included_distance_miles ?? DEFAULTS.included_distance_miles,
            per_additional_eighth: official?.per_additional_eighth ?? DEFAULTS.per_additional_eighth,
            waiting_per_hour: official?.waiting_per_hour ?? DEFAULTS.waiting_per_hour,
            extra_passenger_fee: official?.extra_passenger_fee ?? DEFAULTS.extra_passenger_fee,
            airport_initial_charge: official?.airport_initial_charge ?? DEFAULTS.airport_initial_charge,
            flat_rates: official?.flat_rates?.length ? official.flat_rates : ATL_FLATS,
            demand_multipliers: [],
          }
        : {
            card_type: "limo_custom",
            locked: false,
            base_fare: 10,
            included_distance_miles: 0,
            per_mile: 3.5,
            per_minute: 0,
            waiting_per_hour: 45,
            extra_passenger_fee: 0,
            airport_initial_charge: 0,
            cancellation_fee: 25,
            stop_fee: 10,
            minimum_fare: 25,
            hourly_rate: 75,
            flat_rates: [],
            demand_multipliers: [],
          };

    await sr.CarrierRateCard.create({
      carrier_id: carrier.id,
      carrier_name: carrier.company_name,
      carrier_owner_email: user.email,
      ...cardFields,
      effective_from: nowIso,
      last_changed_at: nowIso,
      history: [
        {
          changed_at: nowIso,
          changed_by: "system",
          changed_by_email: "system",
          changes: "Tarjeta inicial creada en el registro del carrier",
        },
      ],
    });

    return Response.json({ success: true, carrier });
  } catch (error: any) {
    console.error("registerCarrier error:", error);
    return Response.json({ error: error.message || "Failed to register carrier" }, { status: 500 });
  }
}