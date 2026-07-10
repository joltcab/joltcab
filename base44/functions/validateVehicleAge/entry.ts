import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * VALIDATE VEHICLE AGE - Valida antigüedad del vehículo
 * Rechaza vehículos muy antiguos según configuración
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { vehicle_year, country_code } = await req.json();

    if (!vehicle_year) {
      return Response.json({ 
        valid: false,
        error: 'Vehicle year is required' 
      }, { status: 400 });
    }

    const currentYear = new Date().getFullYear();
    const vehicleAge = currentYear - parseInt(vehicle_year);

    // Get max vehicle age from system config or use default
    const config = await base44.asServiceRole.entities.SystemConfiguration.filter({
      config_key: 'max_vehicle_age_years'
    });

    const maxAge = config && config[0] ? parseInt(config[0].config_value) : 15;

    // Validation result
    const isValid = vehicleAge <= maxAge;

    if (!isValid) {
      return Response.json({
        valid: false,
        error: `Vehicle too old. Maximum age: ${maxAge} years`,
        max_age: maxAge,
        vehicle_age: vehicleAge,
        details: {
          year: parseInt(vehicle_year),
          current_year: currentYear,
          age: vehicleAge,
          max_allowed: maxAge
        }
      });
    }

    return Response.json({
      valid: true,
      vehicle_age: vehicleAge,
      max_age: maxAge,
      message: 'Vehicle age is acceptable'
    });

  } catch (error) {
    console.error('❌ [ValidateVehicleAge] Error:', error);
    return Response.json({ 
      valid: false,
      error: error.message 
    }, { status: 500 });
  }
});