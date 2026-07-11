import React from "react";
import { Button } from "@/components/ui/button";
import { Hotel, Users, Star, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function HotelSection({ t }) {
  const benefitIcons = [Hotel, Users, Star, Zap];

  return (
    <section id="hotels" className="py-20 lg:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left - Visual */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative order-2 lg:order-1"
          >
            <div className="relative">
              <div className="w-full h-[500px] bg-gradient-to-br from-orange-50 to-brand/10 rounded-3xl flex items-center justify-center shadow-2xl">
                <span className="text-9xl">🏨</span>
              </div>
              
              <motion.div
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute bottom-10 -left-10 bg-card p-5 rounded-2xl shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">5★</p>
                    <p className="text-sm text-muted-foreground">Satisfaction</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Right - Content */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="order-1 lg:order-2"
          >
            <div className="inline-block mb-4">
              <span className="bg-orange-100 dark:bg-orange-500/15 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold">
                {t.badge}
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
              {t.title}
            </h2>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              {t.subtitle}
            </p>

            <div className="space-y-6 mb-10">
              {t.benefits.map((benefit, index) => {
                const Icon = benefitIcons[index];
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="flex items-start gap-4"
                  >
                    <div className="w-12 h-12 bg-orange-100 dark:bg-orange-500/15 rounded-full flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-1">
                        {benefit.title}
                      </h3>
                      <p className="text-muted-foreground">{benefit.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <Button
              size="lg"
              className="rounded-full bg-orange-600 hover:bg-orange-700 text-white px-10 shadow-lg"
              onClick={() => alert("Hotel registration form coming soon")}
            >
              {t.cta}
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}