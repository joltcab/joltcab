import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";

// 🚨🚨🚨 SI VES ESTA PANTALLA ROJA = SISTEMA FUNCIONANDO
console.log("🚨 HOME PAGE VERSION TEST");

export default function Home() {
  return (
    <div className="min-h-screen bg-red-600 flex items-center justify-center">
      <div className="max-w-4xl mx-auto text-center p-8">
        <div className="bg-white rounded-3xl shadow-2xl p-12">
          <h1 className="text-8xl font-bold text-red-600 mb-8">
            🚨 TEST DE ACTUALIZACIÓN 🚨
          </h1>
          <p className="text-4xl font-bold text-gray-900 mb-6">
            SI VES ESTA PANTALLA ROJA
          </p>
          <p className="text-3xl text-gray-700 mb-8">
            = El sistema SÍ está guardando cambios
          </p>
          <div className="bg-yellow-100 border-4 border-yellow-500 rounded-xl p-8 mb-8">
            <p className="text-2xl font-bold text-yellow-900">
              ⚠️ ESTO ES UNA PRUEBA ⚠️
            </p>
            <p className="text-xl text-yellow-800 mt-4">
              Por favor toma screenshot y envíamela
            </p>
          </div>
          <div className="text-left bg-gray-100 p-6 rounded-lg">
            <p className="font-mono text-sm mb-2"><strong>¿Qué hacer ahora?</strong></p>
            <ol className="list-decimal list-inside space-y-2">
              <li>Toma screenshot de ESTA pantalla</li>
              <li>Ve a la consola (F12) y copia TODOS los mensajes</li>
              <li>Dime si estás en:
                <ul className="ml-6 mt-2 space-y-1">
                  <li>✅ Editor de Base44 (modo desarrollo)</li>
                  <li>✅ URL publicada/deployada</li>
                </ul>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}