import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { AlertCircle, Rocket, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import QuickSetupWizard from "./QuickSetupWizard";

export default function SetupPrompt() {
  const [configStatus, setConfigStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWizard, setShowWizard] = useState(false);

  useEffect(() => {
    checkConfig();
  }, []);

  const checkConfig = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('verifyConfigStatus', {});
      console.log('📊 Config Status:', response.data);
      setConfigStatus(response.data);
    } catch (error) {
      console.error('Error checking config:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="mb-6 border-blue-200 bg-blue-50">
        <CardContent className="p-6 flex items-center gap-3">
          <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
          <p className="text-blue-900">Verificando configuración...</p>
        </CardContent>
      </Card>
    );
  }

  if (!configStatus) return null;

  const criticalApis = configStatus.database_configs?.critical_apis || {};
  const missingApis = Object.entries(criticalApis).filter(([key, status]) => !status.exists);
  const configuredApis = Object.entries(criticalApis).filter(([key, status]) => status.exists);

  // Si todo está configurado, no mostrar nada
  if (missingApis.length === 0) {
    return null;
  }

  if (showWizard) {
    return <QuickSetupWizard onComplete={() => {
      setShowWizard(false);
      checkConfig();
    }} />;
  }

  return (
    <Card className="mb-6 border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-900">
          <AlertCircle className="w-6 h-6" />
          Configuración Incompleta
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className="bg-white border-orange-200">
          <AlertDescription>
            <div className="space-y-2">
              <p className="font-semibold text-orange-900">
                APIs Configuradas: {configuredApis.length}/{Object.keys(criticalApis).length}
              </p>
              
              {configuredApis.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm text-green-700 font-medium">✅ Configuradas:</p>
                  <ul className="text-sm text-green-600 ml-4 mt-1">
                    {configuredApis.map(([key]) => (
                      <li key={key}>• {key}</li>
                    ))}
                  </ul>
                </div>
              )}

              {missingApis.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm text-orange-700 font-medium">❌ Faltantes:</p>
                  <ul className="text-sm text-orange-600 ml-4 mt-1">
                    {missingApis.map(([key]) => (
                      <li key={key}>• {key}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </AlertDescription>
        </Alert>

        <div className="flex gap-3">
          <Button 
            onClick={() => setShowWizard(true)}
            className="bg-[#15B46A] hover:bg-[#0F9456] flex items-center gap-2"
          >
            <Rocket className="w-4 h-4" />
            Abrir Setup Wizard
          </Button>
          <Button 
            variant="outline"
            onClick={checkConfig}
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refrescar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}