import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import DJAnnouncer from "../components/dj/DJAnnouncer";

export default function DJStudio() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      
      // Solo admins pueden acceder
      if (userData.role !== 'admin') {
        alert("Solo administradores pueden acceder al DJ Studio");
        window.location.href = createPageUrl("Home");
      }
    } catch (error) {
      console.error("Error loading user");
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => window.location.href = createPageUrl("AdminPanel")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Panel Admin
          </Button>
        </div>

        {/* DJ Announcer Component */}
        <DJAnnouncer />
      </div>
    </div>
  );
}