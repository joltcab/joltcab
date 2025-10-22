import React from "react";
import { Facebook, Instagram, Twitter, Mail, MapPin, Phone } from "lucide-react";

export default function Footer({ t }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="support" className="bg-gray-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                alt="JoltCab"
                className="h-12 w-12 rounded-xl"
              />
              <span className="text-2xl font-bold">JoltCab</span>
            </div>
            <p className="text-gray-400 leading-relaxed mb-4">
              {t.tagline}
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 bg-gray-800 hover:bg-[#15B46A] rounded-full flex items-center justify-center transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-gray-800 hover:bg-[#15B46A] rounded-full flex items-center justify-center transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-gray-800 hover:bg-[#15B46A] rounded-full flex items-center justify-center transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t.services.title}</h3>
            <ul className="space-y-3">
              <li>
                <a href="#passengers" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  {t.services.passengers}
                </a>
              </li>
              <li>
                <a href="#drivers" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  {t.services.drivers}
                </a>
              </li>
              <li>
                <a href="#corporate" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  {t.services.corporate}
                </a>
              </li>
              <li>
                <a href="#hotels" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  {t.services.hotels}
                </a>
              </li>
              <li>
                <a href="#dispatcher" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  {t.services.dispatcher}
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t.legal.title}</h3>
            <ul className="space-y-3">
              <li>
                <a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  {t.legal.terms}
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  {t.legal.privacy}
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  {t.legal.notice}
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  {t.legal.faq}
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t.contact.title}</h3>
            <ul className="space-y-4">
              <li>
                <a
                  href={`mailto:${t.contact.email}`}
                  className="flex items-center gap-3 text-gray-400 hover:text-[#15B46A] transition-colors"
                >
                  <Mail className="w-5 h-5 flex-shrink-0" />
                  <span>{t.contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${t.contact.phone.replace(/\s/g, '')}`}
                  className="flex items-center gap-3 text-gray-400 hover:text-[#15B46A] transition-colors"
                >
                  <Phone className="w-5 h-5 flex-shrink-0" />
                  <span>{t.contact.phone}</span>
                </a>
              </li>
              <li>
                <div className="flex items-start gap-3 text-gray-400">
                  <MapPin className="w-5 h-5 flex-shrink-0 mt-1" />
                  <span>{t.contact.location}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-gray-800 text-center text-gray-400">
          <p>© {currentYear} {t.copyright}</p>
        </div>
      </div>
    </footer>
  );
}