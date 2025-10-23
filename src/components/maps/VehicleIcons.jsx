// Vehicle Icon Configuration usando imagen real

export const VEHICLE_ICON_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/bad25235c_5ddc59f65a1e953c8aced0a2tH9tI.png";

export const getVehicleIcon = (serviceTypeName = 'sedan') => {
  // Por ahora todos usan la misma imagen de auto verde
  // Puedes agregar más imágenes para diferentes tipos después
  const type = serviceTypeName.toLowerCase();
  
  return {
    type: type.includes('xl') || type.includes('suv') ? 'suv' :
          type.includes('van') || type.includes('plus') ? 'van' :
          type.includes('black') || type.includes('luxury') ? 'luxury' :
          type.includes('moto') || type.includes('bike') ? 'moto' : 'sedan',
    iconUrl: VEHICLE_ICON_URL
  };
};

export const createVehicleMarkerIcon = (serviceTypeName, heading = 0, scale = 1) => {
  const vehicleInfo = getVehicleIcon(serviceTypeName);
  
  // Retornar objeto plano que Google Maps puede interpretar
  return {
    url: vehicleInfo.iconUrl,
    scaledSize: { width: 50 * scale, height: 50 * scale },
    anchor: { x: 25 * scale, y: 25 * scale },
    rotation: heading, // Rotación según dirección del conductor
  };
};

// Para Mapbox (si lo usas)
export const createMapboxVehicleIcon = (serviceTypeName, heading = 0, scale = 1) => {
  return {
    'icon-image': 'vehicle-marker',
    'icon-size': scale,
    'icon-rotate': heading,
    'icon-rotation-alignment': 'map',
    'icon-allow-overlap': true,
  };
};

// Función para rotar la imagen del marcador
export const rotateMarkerIcon = (marker, heading) => {
  if (!marker) return;
  
  const icon = marker.getIcon();
  if (icon && icon.url) {
    marker.setIcon({
      ...icon,
      rotation: heading
    });
  }
};