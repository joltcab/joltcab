import React from "react";

export default function Home() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #15B46A 0%, #0F9456 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '24px',
        padding: '60px 40px',
        maxWidth: '600px',
        textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <div style={{
          fontSize: '80px',
          marginBottom: '20px'
        }}>🚕</div>
        
        <h1 style={{
          fontSize: '48px',
          fontWeight: 'bold',
          color: '#15B46A',
          marginBottom: '20px'
        }}>
          JoltCab
        </h1>
        
        <p style={{
          fontSize: '24px',
          color: '#666',
          marginBottom: '40px'
        }}>
          Tu Viaje, a Tu Precio
        </p>
        
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px',
          marginTop: '40px'
        }}>
          <a 
            href="/pages/Test"
            style={{
              padding: '18px 36px',
              backgroundColor: '#15B46A',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: 'bold',
              display: 'block',
              transition: 'all 0.3s'
            }}
          >
            🧪 Página de Prueba
          </a>
          
          <a 
            href="/pages/DriverRegister"
            style={{
              padding: '18px 36px',
              backgroundColor: '#2196F3',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: 'bold',
              display: 'block'
            }}
          >
            🚗 Registro Conductor
          </a>
          
          <a 
            href="/pages/AdminPanel"
            style={{
              padding: '18px 36px',
              backgroundColor: '#9C27B0',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: 'bold',
              display: 'block'
            }}
          >
            👨‍💼 Admin Panel
          </a>
        </div>
        
        <div style={{
          marginTop: '40px',
          padding: '20px',
          backgroundColor: '#f0f0f0',
          borderRadius: '12px'
        }}>
          <p style={{
            margin: 0,
            color: '#333',
            fontSize: '14px'
          }}>
            ✅ <strong>Sistema funcionando correctamente</strong>
          </p>
          <p style={{
            margin: '10px 0 0 0',
            color: '#666',
            fontSize: '12px'
          }}>
            Si ves este mensaje, React está cargando bien
          </p>
        </div>
      </div>
    </div>
  );
}