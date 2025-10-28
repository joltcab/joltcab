import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Rocket, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SetupPrompt({ onStartSetup }) {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    checkSetupStatus();
  }, []);

  const checkSetupStatus = async () => {
    try {
      // Check if critical configs exist
      const configs = await base44.entities.SystemConfiguration.filter({
        config_key: 'google_maps_api_key'
      });

      const emailSettings = await base44.entities.EmailSettings.filter({
        config_key: 'smtp'
      });

      // Show prompt if not configured and not dismissed
      const setupComplete = configs.length > 0 && emailSettings.length > 0;
      const wasDismissed = localStorage.getItem('joltcab_setup_dismissed') === 'true';
      
      setShow(!setupComplete && !wasDismissed);
    } catch (error) {
      console.error('Error checking setup status:', error);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('joltcab_setup_dismissed', 'true');
    setDismissed(true);
    setShow(false);
  };

  if (!show || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed top-20 right-6 z-50 max-w-md"
      >
        <Card className="border-2 border-[#15B46A] shadow-2xl">
          <CardHeader className="relative bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
            <button
              onClick={handleDismiss}
              className="absolute top-3 right-3 text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <Rocket className="w-8 h-8" />
              <CardTitle className="text-xl">Quick Setup Required</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <p className="text-gray-700 mb-4">
              Complete the 5-minute setup wizard to configure:
            </p>
            <ul className="space-y-2 mb-6">
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <span className="w-2 h-2 bg-[#15B46A] rounded-full"></span>
                Google Maps (Navigation)
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <span className="w-2 h-2 bg-[#15B46A] rounded-full"></span>
                Stripe (Payments)
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <span className="w-2 h-2 bg-[#15B46A] rounded-full"></span>
                Twilio (SMS)
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <span className="w-2 h-2 bg-[#15B46A] rounded-full"></span>
                Email (SMTP)
              </li>
            </ul>
            <Button
              onClick={() => {
                setShow(false);
                onStartSetup();
              }}
              className="w-full bg-[#15B46A] hover:bg-[#0F9456]"
            >
              <Rocket className="w-4 h-4 mr-2" />
              Start Setup Wizard
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}