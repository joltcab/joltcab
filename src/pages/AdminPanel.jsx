import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

// 🚨 LÍNEA DE DIAGNÓSTICO - DEBES VER ESTO EN LA CONSOLA
console.log("🚨🚨🚨 ADMINPANEL VERSION 3.0 CARGADO 🚨🚨🚨");
console.log("Si ves este mensaje, el archivo se actualizó correctamente");

export default function AdminPanel() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
    // 🚨 OTRO MENSAJE DE DIAGNÓSTICO
    alert("⚠️ ADMINPANEL v3.0 - SI VES ESTE ALERT, EL ARCHIVO SE ACTUALIZÓ");
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setUser(userData);
    } catch (error) {
      window.location.href = '/';
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-purple-500 to-pink-500">
        <div className="text-center text-white">
          <h1 className="text-6xl font-bold mb-4">🚨 VERSION 3.0 TEST 🚨</h1>
          <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-2xl font-semibold">Loading...</p>
          <p className="text-lg mt-4">Si ves este mensaje en MORADO/ROSA, el archivo se actualizó</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-500 to-pink-500 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
          <h1 className="text-6xl font-bold mb-8 text-purple-600">
            🚨 ADMINPANEL VERSION 3.0 🚨
          </h1>
          <p className="text-3xl mb-8">
            Si ves esta pantalla MORADA, el archivo se actualizó correctamente
          </p>
          <div className="bg-yellow-100 border-4 border-yellow-500 rounded-xl p-8 mb-8">
            <p className="text-2xl font-bold text-yellow-900">
              ✅ CAMBIOS APLICADOS EXITOSAMENTE
            </p>
          </div>
          <p className="text-xl text-gray-600 mb-4">
            Usuario: <strong>{user.full_name}</strong>
          </p>
          <p className="text-xl text-gray-600">
            Email: <strong>{user.email}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}