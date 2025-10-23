// Vehicle Icons SVG Data
export const vehicleIcons = {
  sedan: `M12 3c-1.1 0-2 .9-2 2v3H5c-1.1 0-2 .9-2 2v5c0 1.1.9 2 2 2h1v2c0 .6.4 1 1 1s1-.4 1-1v-2h8v2c0 .6.4 1 1 1s1-.4 1-1v-2h1c1.1 0 2-.9 2-2v-5c0-1.1-.9-2-2-2h-5V5c0-1.1-.9-2-2-2zm-5 7h10v3H7v-3zm-.5 4.5c.6 0 1 .4 1 1s-.4 1-1 1-1-.4-1-1 .4-1 1-1zm11 0c.6 0 1 .4 1 1s-.4 1-1 1-1-.4-1-1 .4-1 1-1z`,
  
  suv: `M5 11l1.5-4.5h11L19 11m-1.5 5a1.5 1.5 0 0 1-1.5-1.5a1.5 1.5 0 0 1 1.5-1.5a1.5 1.5 0 0 1 1.5 1.5a1.5 1.5 0 0 1-1.5 1.5m-11 0A1.5 1.5 0 0 1 5 14.5A1.5 1.5 0 0 1 6.5 13A1.5 1.5 0 0 1 8 14.5A1.5 1.5 0 0 1 6.5 16M18.92 6c-.2-.58-.76-1-1.42-1h-11c-.66 0-1.22.42-1.42 1L3 12v8a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-8l-2.08-6z`,
  
  van: `M18 18.5a1.5 1.5 0 0 1-1.5-1.5a1.5 1.5 0 0 1 1.5-1.5a1.5 1.5 0 0 1 1.5 1.5a1.5 1.5 0 0 1-1.5 1.5m1.5-9l1.96 2.5H17V9.5m-11 9A1.5 1.5 0 0 1 4.5 17A1.5 1.5 0 0 1 6 15.5A1.5 1.5 0 0 1 7.5 17A1.5 1.5 0 0 1 6 18.5M20 8h-3V4H6C3.79 4 2 5.79 2 8v9h2a3 3 0 0 0 3 3a3 3 0 0 0 3-3h6a3 3 0 0 0 3 3a3 3 0 0 0 3-3h2v-5l-3-4z`,
  
  luxury: `M12 3C6.5 3 2 6.58 2 11c0 2.5 1.5 4.72 3.79 6.21L4 21h2l1.5-3h9L18 21h2l-1.79-3.79C20.5 15.72 22 13.5 22 11c0-4.42-4.5-8-10-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9s1.5.67 1.5 1.5S7.33 12 6.5 12zm11 0c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm-5.5-5c-2.14 0-4 .86-5.27 2.19C8.18 8.72 9.97 8.5 12 8.5s3.82.22 4.27.69C15 7.86 13.14 7 12 7z`,
  
  moto: `M12 11c-1.1 0-2 .9-2 2s.9 2 2 2s2-.9 2-2s-.9-2-2-2zm6 0c-1.1 0-2 .9-2 2s.9 2 2 2s2-.9 2-2s-.9-2-2-2zm-5-9H7v2h6V2zm4.5 5c-.66 0-1.21.42-1.42 1.01L14 12v8h3v-5h1v5h2v-8l-1.5-3.5c-.88.06-1.8.2-2.42.58l-1.05-1.55c1.25-.77 2.68-1.23 4.32-1.37L19 8.5c.21-.59.76-1 1.42-1H23V6h-2.5c-1.38 0-2.62.8-3.17 2.04C15.33 8.36 13.25 9 12 9c-2.23 0-4.26-.96-5.65-2.5L7.5 5H4v2h2.5l1.5 1.5C6.46 9.35 5.28 10 4 10v2c1.68 0 3.25-.69 4.42-1.79C9.88 11.35 11.89 12 14 12l1.5-3c1.5 0 2.91.34 4.17.91L22.5 7c.39-.78 1.13-1.32 2-1.5V4c-1.39.18-2.6.93-3.33 2H17.5z`,
};

export const getVehicleIcon = (serviceTypeName = 'sedan') => {
  const type = serviceTypeName.toLowerCase();
  
  if (type.includes('xl') || type.includes('suv')) return 'suv';
  if (type.includes('van') || type.includes('plus')) return 'van';
  if (type.includes('black') || type.includes('luxury') || type.includes('premium')) return 'luxury';
  if (type.includes('moto') || type.includes('bike')) return 'moto';
  
  return 'sedan'; // default
};

export const createVehicleMarkerIcon = (serviceTypeName, heading = 0, color = '#15B46A') => {
  const iconType = getVehicleIcon(serviceTypeName);
  const svgPath = vehicleIcons[iconType];
  
  // Create SVG with rotation
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48">
      <g transform="rotate(${heading} 12 12)">
        <circle cx="12" cy="12" r="11" fill="white" opacity="0.9"/>
        <path d="${svgPath}" fill="${color}"/>
      </g>
    </svg>
  `;
  
  return {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
    scaledSize: { width: 48, height: 48 },
    anchor: { x: 24, y: 24 },
  };
};