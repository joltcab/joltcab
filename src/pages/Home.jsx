import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";

export default function Home() {
  const [showAdminLink, setShowAdminLink] = useState(false);

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const user = await base44.auth.me();
      if (user && user.role === 'admin') {
        setShowAdminLink(true);
      }
    } catch (error) {
      // Not admin
    }
  };

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Admin Link */}
      {showAdminLink && (
        <a
          href={createPageUrl("AdminPanel")}
          style={{
            position: 'fixed',
            bottom: '32px',
            right: '32px',
            zIndex: 50,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(to right, #dc2626, #b91c1c)',
            color: 'white',
            padding: '12px 24px',
            borderRadius: '9999px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            textDecoration: 'none',
            fontWeight: 600,
            animation: 'pulse 2s infinite'
          }}
        >
          🛡️ Admin Panel
        </a>
      )}

      {/* Header */}
      <header style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 40,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '80px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
              alt="JoltCab"
              style={{ height: '48px', width: '48px', borderRadius: '12px' }}
            />
            <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>JoltCab</span>
          </div>
          
          <nav style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
            <a href="#passengers" style={{ color: '#374151', textDecoration: 'none', fontWeight: 500 }}>Passengers</a>
            <a href="#drivers" style={{ color: '#374151', textDecoration: 'none', fontWeight: 500 }}>Drivers</a>
            <a href="#business" style={{ color: '#374151', textDecoration: 'none', fontWeight: 500 }}>Business</a>
            <a href={createPageUrl("Blog")} style={{ color: '#374151', textDecoration: 'none', fontWeight: 500 }}>📰 Blog</a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{
        paddingTop: '160px',
        paddingBottom: '80px',
        background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ fontSize: '80px', marginBottom: '24px' }}>🚕</div>
          
          <h1 style={{ 
            fontSize: '64px', 
            fontWeight: 'bold', 
            color: '#111827', 
            marginBottom: '24px',
            lineHeight: 1.2
          }}>
            Your Ride, <span style={{ color: '#15B46A' }}>Your Price</span>
          </h1>
          
          <p style={{ 
            fontSize: '24px', 
            color: '#6B7280', 
            marginBottom: '48px',
            maxWidth: '600px',
            margin: '0 auto 48px'
          }}>
            Request a taxi, negotiate your fare, and travel safely.
          </p>
          
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href="https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#15B46A',
                color: 'white',
                padding: '16px 32px',
                borderRadius: '9999px',
                textDecoration: 'none',
                fontSize: '18px',
                fontWeight: 600,
                boxShadow: '0 10px 15px -3px rgba(21, 180, 106, 0.3)'
              }}
            >
              💬 Request via WhatsApp
            </a>
            
            <a
              href="#download"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'white',
                color: '#111827',
                padding: '16px 32px',
                borderRadius: '9999px',
                textDecoration: 'none',
                fontSize: '18px',
                fontWeight: 600,
                border: '2px solid #e5e7eb'
              }}
            >
              📱 Download App
            </a>
          </div>
        </div>
      </section>

      {/* Passengers Section */}
      <section id="passengers" style={{ padding: '80px 24px', backgroundColor: 'white' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '24px' }}>👥</div>
          <h2 style={{ fontSize: '48px', fontWeight: 'bold', color: '#111827', marginBottom: '16px' }}>
            For Passengers
          </h2>
          <p style={{ fontSize: '20px', color: '#6B7280', maxWidth: '600px', margin: '0 auto' }}>
            Negotiate your fare directly with drivers and get the best price for your ride.
          </p>
        </div>
      </section>

      {/* Drivers Section */}
      <section id="drivers" style={{ padding: '80px 24px', backgroundColor: '#f9fafb' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '24px' }}>🚗</div>
          <h2 style={{ fontSize: '48px', fontWeight: 'bold', color: '#111827', marginBottom: '16px' }}>
            For Drivers
          </h2>
          <p style={{ fontSize: '20px', color: '#6B7280', maxWidth: '600px', margin: '0 auto 32px' }}>
            Set your own prices and maximize your earnings. Join our driver network today.
          </p>
          <a
            href={createPageUrl("DriverRegister")}
            style={{
              display: 'inline-block',
              backgroundColor: '#15B46A',
              color: 'white',
              padding: '14px 28px',
              borderRadius: '9999px',
              textDecoration: 'none',
              fontSize: '16px',
              fontWeight: 600
            }}
          >
            Register as Driver
          </a>
        </div>
      </section>

      {/* Business Section */}
      <section id="business" style={{ padding: '80px 24px', backgroundColor: 'white' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '24px' }}>🏢</div>
          <h2 style={{ fontSize: '48px', fontWeight: 'bold', color: '#111827', marginBottom: '16px' }}>
            For Business
          </h2>
          <p style={{ fontSize: '20px', color: '#6B7280', maxWidth: '600px', margin: '0 auto' }}>
            Manage corporate transportation efficiently with our business solutions.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: '#111827', color: 'white', padding: '48px 24px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ marginBottom: '24px' }}>
            <span style={{ fontSize: '24px', fontWeight: 'bold' }}>JoltCab</span>
          </div>
          <p style={{ color: '#9CA3AF', marginBottom: '24px' }}>
            Your Ride, Your Price
          </p>
          <div style={{ display: 'flex', gap: '32px', justifyContent: 'center', marginBottom: '24px' }}>
            <a href="#" style={{ color: '#9CA3AF', textDecoration: 'none' }}>About</a>
            <a href={createPageUrl("Blog")} style={{ color: '#9CA3AF', textDecoration: 'none' }}>Blog</a>
            <a href="#" style={{ color: '#9CA3AF', textDecoration: 'none' }}>Contact</a>
            <a href="#" style={{ color: '#9CA3AF', textDecoration: 'none' }}>Privacy</a>
          </div>
          <p style={{ color: '#6B7280', fontSize: '14px' }}>
            © {new Date().getFullYear()} JoltCab. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}