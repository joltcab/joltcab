import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, MapPin, DollarSign, Car } from "lucide-react";

export default function NewRideAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const userEmailRef = useRef(null);

  useEffect(() => {
    let unsubscribe = () => {};

    const init = async () => {
      try {
        const user = await base44.auth.me();
        if (!user) return;
        userEmailRef.current = user.email;

        // Load existing unread ride_request notifications
        const existing = await base44.entities.Notification.filter(
          { user_email: user.email, type: "ride_request", is_read: false },
          "-created_date",
          10
        );
        setAlerts(existing);
      } catch (e) {
        console.error("NewRideAlerts init error:", e);
      }

      // Subscribe to real-time notification creates
      unsubscribe = base44.entities.Notification.subscribe((event) => {
        if (event.type !== "create") return;
        const n = event.data;
        if (!n || n.type !== "ride_request") return;
        if (userEmailRef.current && n.user_email !== userEmailRef.current) return;
        setAlerts((prev) => [n, ...prev.filter((a) => a.id !== n.id)].slice(0, 10));
      });
    };

    init();
    return () => unsubscribe();
  }, []);

  const dismiss = async (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    try {
      await base44.entities.Notification.update(id, { is_read: true });
    } catch (e) {
      /* ignore */
    }
  };

  const dismissAll = async () => {
    const ids = alerts.map((a) => a.id);
    setAlerts([]);
    try {
      await base44.entities.Notification.bulkUpdate(
        ids.map((id) => ({ id, is_read: true }))
      );
    } catch (e) {
      /* ignore */
    }
  };

  const count = alerts.length;
  if (count === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-[100] w-80 max-w-[calc(100vw-2rem)]">
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.95 }}
        className="bg-card border border-brand/40 shadow-2xl rounded-xl overflow-hidden"
      >
        <div className="flex items-center justify-between bg-brand/10 px-4 py-3 border-b border-brand/20">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Bell className="w-5 h-5 text-brand" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand text-brand-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                {count}
              </span>
            </div>
            <span className="text-sm font-semibold text-foreground">
              New Ride Requests
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={dismissAll}
              className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded hover:bg-accent"
            >
              Clear all
            </button>
            <button
              onClick={() => setExpanded((e) => !e)}
              className="p-1 rounded hover:bg-accent text-muted-foreground text-lg leading-none"
            >
              {expanded ? "−" : "+"}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              className="overflow-y-auto max-h-80"
            >
              {alerts.map((n) => (
                <div
                  key={n.id}
                  className="px-4 py-3 border-b border-border last:border-0 hover:bg-accent/5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {n.data?.passenger_email || n.message?.split(" ")[0] || "Passenger"}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">
                          {n.data?.pickup_location || "—"} → {n.data?.dropoff_location || "—"}
                        </span>
                      </p>
                      {n.data?.passenger_offer != null && Number(n.data.passenger_offer) > 0 && (
                        <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1 mt-1">
                          <DollarSign className="w-3 h-3" />
                          {Number(n.data.passenger_offer).toFixed(2)}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => dismiss(n.id)}
                      className="p-1 rounded hover:bg-accent text-muted-foreground shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {!expanded && (
          <button
            onClick={() => setExpanded(true)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-left"
          >
            <p className="text-xs text-muted-foreground truncate">
              {alerts[0]?.data?.pickup_location || "—"} → {alerts[0]?.data?.dropoff_location || "—"}
            </p>
            <Car className="w-4 h-4 text-brand shrink-0" />
          </button>
        )}
      </motion.div>
    </div>
  );
}