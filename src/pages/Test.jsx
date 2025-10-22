import React from "react";

export default function Test() {
  return (
    <div style={{ padding: '40px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '48px', color: '#15B46A', marginBottom: '20px' }}>
        ✅ ¡La página funciona!
      </h1>
      
      <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h2 style={{ color: '#333', marginBottom: '15px' }}>Diagnóstico:</h2>
        
        <div style={{ backgroundColor: '#e8f5e9', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
          <p style={{ margin: 0, color: '#2e7d32', fontWeight: 'bold' }}>
            ✓ React está funcionando correctamente
          </p>
        </div>
        
        <div style={{ backgroundColor: '#e8f5e9', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
          <p style={{ margin: 0, color: '#2e7d32', fontWeight: 'bold' }}>
            ✓ El routing está funcionando
          </p>
        </div>
        
        <div style={{ backgroundColor: '#fff3e0', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
          <p style={{ margin: 0, color: '#e65100', fontWeight: 'bold' }}>
            ⚠️ Alguna otra página tiene un error
          </p>
        </div>

        <h3 style={{ color: '#333', marginTop: '30px', marginBottom: '15px' }}>
          Prueba estas páginas:
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <a 
            href="/" 
            style={{ 
              padding: '15px', 
              backgroundColor: '#15B46A', 
              color: 'white', 
              textDecoration: 'none', 
              borderRadius: '8px',
              fontWeight: 'bold',
              textAlign: 'center'
            }}
          >
            🏠 Ir a Home
          </a>
          
          <a 
            href="/pages/AdminPanel" 
            style={{ 
              padding: '15px', 
              backgroundColor: '#2196F3', 
              color: 'white', 
              textDecoration: 'none', 
              borderRadius: '8px',
              fontWeight: 'bold',
              textAlign: 'center'
            }}
          >
            👨‍💼 Ir a Admin Panel
          </a>
          
          <a 
            href="/pages/DriverRegister" 
            style={{ 
              padding: '15px', 
              backgroundColor: '#9C27B0', 
              color: 'white', 
              textDecoration: 'none', 
              borderRadius: '8px',
              fontWeight: 'bold',
              textAlign: 'center'
            }}
          >
            🚗 Ir a Registro de Conductor
          </a>
        </div>
      </div>
    </div>
  );
}