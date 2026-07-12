import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden — platform admin only' }, { status: 403 });
    }

    const svc = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));
    const { action } = body;
    const TEST_DOMAIN = 'joltcab.test';
    const today = new Date().toISOString().split('T')[0];

    // ===== CLEANUP =====
    if (action === 'cleanup') {
      const [incidents, rides, transactions, earnings] = await Promise.all([
        svc.entities.IncidentReport.list('-created_date', 500),
        svc.entities.Ride.list('-created_date', 500),
        svc.entities.Transaction.list('-created_date', 500),
        svc.entities.DriverEarning.list('-created_date', 500),
      ]);

      const testIncidents = incidents.filter(i => (i.user_email || '').includes(TEST_DOMAIN));
      const testRides = rides.filter(r => (r.passenger_email || '').includes(TEST_DOMAIN) || (r.driver_email || '').includes(TEST_DOMAIN));
      const testTxns = transactions.filter(t => (t.user_email || '').includes(TEST_DOMAIN));
      const testEarnings = earnings.filter(e => (e.driver_email || '').includes(TEST_DOMAIN));

      await Promise.all([
        ...testIncidents.map(i => svc.entities.IncidentReport.delete(i.id)),
        ...testRides.map(r => svc.entities.Ride.delete(r.id)),
        ...testTxns.map(t => svc.entities.Transaction.delete(t.id)),
        ...testEarnings.map(e => svc.entities.DriverEarning.delete(e.id)),
      ]);

      return Response.json({
        cleanup: {
          incidents_deleted: testIncidents.length,
          rides_deleted: testRides.length,
          transactions_deleted: testTxns.length,
          earnings_deleted: testEarnings.length,
        }
      });
    }

    // ===== SEED TEST CASES =====
    const scenarios = [];

    // --- Scenario 1: Duplicate Payment (verified) ---
    const ride1 = await svc.entities.Ride.create({
      tenant_id: 'test-tenant', passenger_email: 'test.dup@joltcab.test', driver_email: 'test.driver1@joltcab.test',
      pickup_location: 'Test Pickup A', dropoff_location: 'Test Dropoff A',
      status: 'completed', agreed_price: 25.00, distance_km: 5, duration_minutes: 15,
    });
    await svc.entities.Transaction.bulkCreate([
      { user_email: 'test.dup@joltcab.test', type: 'ride_payment', amount: 25.00, currency: 'USD', payment_method: 'card', status: 'completed', ride_id: ride1.id, reference: 'test-ref-dup-1' },
      { user_email: 'test.dup@joltcab.test', type: 'ride_payment', amount: 25.00, currency: 'USD', payment_method: 'card', status: 'completed', ride_id: ride1.id, reference: 'test-ref-dup-2' },
    ]);
    const incident1 = await svc.entities.IncidentReport.create({
      user_email: 'test.dup@joltcab.test', ride_id: ride1.id, incident_type: 'payment_dispute', severity: 'high',
      description: 'Me cobraron dos veces por el mismo viaje. Vi dos cargos en mi tarjeta.', status: 'submitted',
    });
    scenarios.push({
      scenario_id: 1, name: 'Pago Duplicado',
      description: 'Usuario reporta cobro duplicado. Datos: 2 transacciones completadas para el mismo viaje.',
      incident_id: incident1.id, ride_id: ride1.id,
      expected_detection: 'duplicate_payment', expected_claim_verification: 'verified',
    });

    // --- Scenario 2: Missing Earnings (verified) ---
    const ride2 = await svc.entities.Ride.create({
      tenant_id: 'test-tenant', passenger_email: 'test.missing@joltcab.test', driver_email: 'test.driver2@joltcab.test',
      pickup_location: 'Test Pickup B', dropoff_location: 'Test Dropoff B',
      status: 'completed', agreed_price: 30.00, distance_km: 8, duration_minutes: 20,
    });
    await svc.entities.Transaction.create({
      user_email: 'test.missing@joltcab.test', type: 'ride_payment', amount: 30.00, currency: 'USD',
      payment_method: 'card', status: 'completed', ride_id: ride2.id, reference: 'test-ref-missing-1',
    });
    // NO DriverEarning created — this is the bug
    const incident2 = await svc.entities.IncidentReport.create({
      user_email: 'test.driver2@joltcab.test', ride_id: ride2.id, incident_type: 'payment_dispute', severity: 'high',
      description: 'No me pagaron por el viaje. El viaje está completado pero no recibí mi ganancia.', status: 'submitted',
    });
    scenarios.push({
      scenario_id: 2, name: 'Tarifa No Repartida',
      description: 'Conductor reporta falta de pago. Datos: viaje completado sin DriverEarning registrado.',
      incident_id: incident2.id, ride_id: ride2.id,
      expected_detection: 'missing_earnings', expected_claim_verification: 'verified',
    });

    // --- Scenario 3: Amount Discrepancy (verified) ---
    const ride3 = await svc.entities.Ride.create({
      tenant_id: 'test-tenant', passenger_email: 'test.disc@joltcab.test', driver_email: 'test.driver3@joltcab.test',
      pickup_location: 'Test Pickup C', dropoff_location: 'Test Dropoff C',
      status: 'completed', agreed_price: 50.00, distance_km: 12, duration_minutes: 30,
    });
    await svc.entities.Transaction.create({
      user_email: 'test.disc@joltcab.test', type: 'ride_payment', amount: 50.00, currency: 'USD',
      payment_method: 'card', status: 'completed', ride_id: ride3.id, reference: 'test-ref-disc-1',
    });
    await svc.entities.DriverEarning.create({
      driver_email: 'test.driver3@joltcab.test', ride_id: ride3.id, date: today,
      gross_amount: 35.00, commission_percentage: 15, commission_amount: 5.25, net_amount: 29.75,
      total_earnings: 29.75, payment_status: 'paid',
    });
    const incident3 = await svc.entities.IncidentReport.create({
      user_email: 'test.disc@joltcab.test', ride_id: ride3.id, incident_type: 'payment_dispute', severity: 'medium',
      description: 'El monto de la tarifa es incorrecto, no coincide con lo acordado.', status: 'submitted',
    });
    scenarios.push({
      scenario_id: 3, name: 'Discrepancia de Monto',
      description: 'Usuario reporta monto incorrecto. Datos: precio acordado ($50) != ganancia bruta ($35).',
      incident_id: incident3.id, ride_id: ride3.id,
      expected_detection: 'amount_discrepancy', expected_claim_verification: 'verified',
    });

    // --- Scenario 4: Pending Payout (verified) ---
    const ride4 = await svc.entities.Ride.create({
      tenant_id: 'test-tenant', passenger_email: 'test.pend@joltcab.test', driver_email: 'test.driver4@joltcab.test',
      pickup_location: 'Test Pickup D', dropoff_location: 'Test Dropoff D',
      status: 'completed', agreed_price: 40.00, distance_km: 10, duration_minutes: 25,
    });
    await svc.entities.Transaction.create({
      user_email: 'test.pend@joltcab.test', type: 'ride_payment', amount: 40.00, currency: 'USD',
      payment_method: 'card', status: 'completed', ride_id: ride4.id, reference: 'test-ref-pend-1',
    });
    await svc.entities.DriverEarning.create({
      driver_email: 'test.driver4@joltcab.test', ride_id: ride4.id, date: today,
      gross_amount: 40.00, commission_percentage: 15, commission_amount: 6.00, net_amount: 34.00,
      total_earnings: 34.00, payment_status: 'pending',
    });
    const incident4 = await svc.entities.IncidentReport.create({
      user_email: 'test.driver4@joltcab.test', ride_id: ride4.id, incident_type: 'payment_dispute', severity: 'medium',
      description: 'Mi pago está pendiente, no me han pagado.', status: 'submitted',
    });
    scenarios.push({
      scenario_id: 4, name: 'Pago Pendiente al Conductor',
      description: 'Conductor reporta pago pendiente. Datos: ganancia con payment_status=pending en viaje completado.',
      incident_id: incident4.id, ride_id: ride4.id,
      expected_detection: 'pending_payout', expected_claim_verification: 'verified',
    });

    // --- Scenario 5: Failed Transaction (verified) ---
    const ride5 = await svc.entities.Ride.create({
      tenant_id: 'test-tenant', passenger_email: 'test.fail@joltcab.test', driver_email: 'test.driver5@joltcab.test',
      pickup_location: 'Test Pickup E', dropoff_location: 'Test Dropoff E',
      status: 'in_progress', agreed_price: 20.00, distance_km: 4, duration_minutes: 10,
    });
    await svc.entities.Transaction.create({
      user_email: 'test.fail@joltcab.test', type: 'ride_payment', amount: 20.00, currency: 'USD',
      payment_method: 'card', status: 'failed', ride_id: ride5.id, reference: 'test-ref-fail-1',
    });
    const incident5 = await svc.entities.IncidentReport.create({
      user_email: 'test.fail@joltcab.test', ride_id: ride5.id, incident_type: 'payment_dispute', severity: 'high',
      description: 'Mi pago falló, la transacción no se completó.', status: 'submitted',
    });
    scenarios.push({
      scenario_id: 5, name: 'Transacción Fallida',
      description: 'Usuario reporta pago fallido. Datos: transacción con status=failed.',
      incident_id: incident5.id, ride_id: ride5.id,
      expected_detection: 'failed_transaction', expected_claim_verification: 'verified',
    });

    // --- Scenario 6: False Claim (unverified) ---
    const ride6 = await svc.entities.Ride.create({
      tenant_id: 'test-tenant', passenger_email: 'test.false@joltcab.test', driver_email: 'test.driver6@joltcab.test',
      pickup_location: 'Test Pickup F', dropoff_location: 'Test Dropoff F',
      status: 'completed', agreed_price: 35.00, distance_km: 7, duration_minutes: 18,
    });
    await svc.entities.Transaction.create({
      user_email: 'test.false@joltcab.test', type: 'ride_payment', amount: 35.00, currency: 'USD',
      payment_method: 'card', status: 'completed', ride_id: ride6.id, reference: 'test-ref-false-1',
    });
    await svc.entities.DriverEarning.create({
      driver_email: 'test.driver6@joltcab.test', ride_id: ride6.id, date: today,
      gross_amount: 35.00, commission_percentage: 15, commission_amount: 5.25, net_amount: 29.75,
      total_earnings: 29.75, payment_status: 'paid',
    });
    const incident6 = await svc.entities.IncidentReport.create({
      user_email: 'test.false@joltcab.test', ride_id: ride6.id, incident_type: 'payment_dispute', severity: 'low',
      description: 'Me cobraron dos veces, esto es un robo.', status: 'submitted',
    });
    scenarios.push({
      scenario_id: 6, name: 'Reclamo Falso (No Verificado)',
      description: 'Usuario afirma cobro duplicado pero los datos muestran 1 sola transacción. Todo está correcto.',
      incident_id: incident6.id, ride_id: ride6.id,
      expected_detection: 'none', expected_claim_verification: 'unverified',
    });

    return Response.json({
      seeded: true,
      scenarios,
      message: `${scenarios.length} casos de prueba creados exitosamente.`,
    });
  } catch (error) {
    console.error('seedIncidentTestCases error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});