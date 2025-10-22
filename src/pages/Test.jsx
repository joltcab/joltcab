import React from "react";

export default function Test() {
  const [count, setCount] = React.useState(0);
  
  return (
    <div style={{ 
      padding: '40px', 
      backgroundColor: '#f5f5f5', 
      minHeight: '100vh',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '16px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ 
          fontSize: '42px', 
          color: '#15B46A', 
          marginBottom: '10px',
          fontWeight: 'bold'
        }}>
          ✅ ¡Sistema Funcionando!
        </h1>
        
        <p style={{ fontSize: '18px', color: '#666', marginBottom: '30px' }}>
          React está cargando correctamente
        </p>
        
        <div style={{
          backgroundColor: '#e8f5e9',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '20px',
          border: '2px solid #15B46A'
        }}>
          <h2 style={{ color: '#2e7d32', marginBottom: '15px', fontSize: '24px' }}>
            🎯 Prueba Interactiva
          </h2>
          <p style={{ marginBottom: '15px', color: '#333' }}>
            Has hecho click <strong style={{ color: '#15B46A', fontSize: '24px' }}>{count}</strong> veces
          </p>
          <button
            onClick={() => setCount(count + 1)}
            style={{
              padding: '12px 24px',
              backgroundColor: '#15B46A',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#0F9456'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#15B46A'}
          >
            ➕ Incrementar Contador
          </button>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px',
          marginTop: '30px'
        }}>
          <div style={{
            backgroundColor: '#e3f2fd',
            padding: '20px',
            borderRadius: '12px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>✅</div>
            <p style={{ fontWeight: 'bold', color: '#1976d2', margin: 0 }}>React</p>
            <p style={{ fontSize: '12px', color: '#666', margin: '5px 0 0 0' }}>Funcionando</p>
          </div>

          <div style={{
            backgroundColor: '#fff3e0',
            padding: '20px',
            borderRadius: '12px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>✅</div>
            <p style={{ fontWeight: 'bold', color: '#f57c00', margin: 0 }}>Routing</p>
            <p style={{ fontSize: '12px', color: '#666', margin: '5px 0 0 0' }}>Funcionando</p>
          </div>

          <div style={{
            backgroundColor: '#f3e5f5',
            padding: '20px',
            borderRadius: '12px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>✅</div>
            <p style={{ fontWeight: 'bold', color: '#7b1fa2', margin: 0 }}>State</p>
            <p style={{ fontSize: '12px', color: '#666', margin: '5px 0 0 0' }}>Funcionando</p>
          </div>
        </div>

        <div style={{ marginTop: '40px' }}>
          <h3 style={{ color: '#333', marginBottom: '15px', fontSize: '20px' }}>
            🔗 Navega a otras páginas:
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
                textAlign: 'center',
                display: 'block'
              }}
            >
              🏠 Volver a Home
            </a>
            
            <a 
              href="/pages/DriverRegister"
              style={{
                padding: '15px',
                backgroundColor: '#2196F3',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '8px',
                fontWeight: 'bold',
                textAlign: 'center',
                display: 'block'
              }}
            >
              🚗 Registro de Conductor
            </a>
          </div>
        </div>

        <div style={{
          marginTop: '40px',
          padding: '20px',
          backgroundColor: '#fff3cd',
          borderRadius: '12px',
          border: '2px solid #ffc107'
        }}>
          <p style={{ margin: 0, color: '#856404', fontWeight: 'bold' }}>
            💡 Tip: Si ves este mensaje, tu app está funcionando perfectamente
          </p>
          <p style={{ margin: '10px 0 0 0', color: '#856404', fontSize: '14px' }}>
            Si otras páginas no cargan, presiona F12 y revisa la consola
          </p>
        </div>
      </div>
    </div>
  );
}