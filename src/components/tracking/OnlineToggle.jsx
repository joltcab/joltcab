import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Radio, Circle } from "lucide-react";
import { motion } from "framer-motion";

export default function OnlineToggle({ isOnline, onToggle, disabled = false }) {
  return (
    <Card className={`border-2 transition-all ${
      isOnline ? 'border-green-500 bg-green-50' : 'border-gray-200'
    }`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              animate={{
                scale: isOnline ? [1, 1.2, 1] : 1,
              }}
              transition={{
                duration: 2,
                repeat: isOnline ? Infinity : 0,
                repeatType: "reverse",
              }}
              className={`w-16 h-16 rounded-full flex items-center justify-center ${
                isOnline 
                  ? 'bg-green-500' 
                  : 'bg-gray-300'
              }`}
            >
              {isOnline ? (
                <Radio className="w-8 h-8 text-white" />
              ) : (
                <Circle className="w-8 h-8 text-white" />
              )}
            </motion.div>
            
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                {isOnline ? "You're Online" : "You're Offline"}
              </h3>
              <p className="text-sm text-gray-600">
                {isOnline 
                  ? "Ready to accept ride requests" 
                  : "Turn on to start receiving requests"
                }
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <Switch
              checked={isOnline}
              onCheckedChange={onToggle}
              disabled={disabled}
              className="data-[state=checked]:bg-green-500"
            />
            <Badge className={isOnline ? "bg-green-500" : "bg-gray-500"}>
              {isOnline ? "Active" : "Inactive"}
            </Badge>
          </div>
        </div>

        {isOnline && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mt-4 pt-4 border-t"
          >
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span>GPS tracking is active</span>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}