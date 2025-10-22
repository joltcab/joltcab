import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Page() {
  const [slug, setSlug] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    setSlug(urlParams.get('slug'));
  }, []);

  const { data: pages = [], isLoading } = useQuery({
    queryKey: ['customPages', slug],
    queryFn: () => base44.entities.CustomPage.filter({ status: 'published' }),
    enabled: !!slug,
  });

  const page = pages.find(p => p.slug === slug);

  if (isLoading || !page) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
      </div>
    );
  }

  // Template-based rendering
  const renderContent = () => {
    switch (page.template) {
      case 'full-width':
        return (
          <div className="max-w-full">
            <div 
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          </div>
        );

      case 'landing':
        return (
          <div className="max-w-7xl mx-auto">
            {page.featured_image && (
              <div className="mb-12">
                <img
                  src={page.featured_image}
                  alt={page.title}
                  className="w-full h-[400px] object-cover rounded-2xl shadow-2xl"
                />
              </div>
            )}
            <div 
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          </div>
        );

      case 'contact':
        return (
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">
              <div 
                className="prose"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
              <div className="bg-gray-50 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold mb-6">Get in Touch</h3>
                <form className="space-y-4">
                  <input
                    type="text"
                    placeholder="Your Name"
                    className="w-full px-4 py-3 rounded-lg border"
                  />
                  <input
                    type="email"
                    placeholder="Your Email"
                    className="w-full px-4 py-3 rounded-lg border"
                  />
                  <textarea
                    placeholder="Your Message"
                    rows={4}
                    className="w-full px-4 py-3 rounded-lg border resize-none"
                  />
                  <button className="w-full bg-[#15B46A] hover:bg-[#0F9456] text-white py-3 rounded-lg font-semibold">
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        );

      default: // default template
        return (
          <div className="max-w-4xl mx-auto">
            {page.featured_image && (
              <div className="mb-8">
                <img
                  src={page.featured_image}
                  alt={page.title}
                  className="w-full h-[300px] object-cover rounded-2xl shadow-lg"
                />
              </div>
            )}
            <div 
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {page.title}
          </h1>
        </div>

        {renderContent()}
      </motion.div>
    </div>
  );
}