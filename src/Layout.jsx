import React from "react";

export default function Layout({ children, currentPageName }) {
  // Lista de páginas públicas que no necesitan layout
  const publicPages = [
    "Home", 
    "Test", 
    "DriverRegister", 
    "CorporateRegister", 
    "HotelRegister", 
    "DispatcherRegister",
    "Blog",
    "BlogPost",
    "Events",
    "Event",
    "Page"
  ];
  
  // Páginas de admin con su propio layout
  const adminPages = ["AdminPanel"];
  
  // Si es página pública o admin, no aplicar layout
  if (publicPages.includes(currentPageName) || adminPages.includes(currentPageName)) {
    return <>{children}</>;
  }

  // Para el resto, simplemente mostrar el contenido
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', padding: '20px' }}>
      {children}
    </div>
  );
}