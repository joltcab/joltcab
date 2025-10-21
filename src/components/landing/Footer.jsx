import React from "react";
import { Facebook, Instagram, Twitter, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="soporte" className="bg-gray-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">J</span>
              </div>
              <span className="text-2xl font-bold">JoltCab</span>
            </div>
            <p className="text-gray-400 leading-relaxed mb-4">
              Tu viaje, a tu precio. Transporte inteligente y sin complicaciones.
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
            <h3 className="font-bold text-lg mb-4">Servicios</h3>
            <ul className="space-y-3">
              <li>
                <a href="#usuarios" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  Para Pasajeros
                </a>
              </li>
              <li>
                <a href="#conductores" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  Para Conductores
                </a>
              </li>
              <li>
                <a href="#empresas" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  Para Empresas
                </a>
              </li>
              <li>
                <a href="#hoteles" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  Para Hoteles
                </a>
              </li>
              <li>
                <a href="#dispatcher" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  Para Dispatchers
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-bold text-lg mb-4">Legal</h3>
            <ul className="space-y-3">
              <li>
                <a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  Términos y Condiciones
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  Política de Privacidad
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  Aviso Legal
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">
                  Preguntas Frecuentes
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-lg mb-4">Contacto</h3>
            <ul className="space-y-4">
              <li>
                <a
                  href="mailto:info@joltcab.com"
                  className="flex items-center gap-3 text-gray-400 hover:text-[#15B46A] transition-colors"
                >
                  <Mail className="w-5 h-5 flex-shrink-0" />
                  <span>info@joltcab.com</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+XXXXXXXXXXX"
                  className="flex items-center gap-3 text-gray-400 hover:text-[#15B46A] transition-colors"
                >
                  <Phone className="w-5 h-5 flex-shrink-0" />
                  <span>+XX XXX XXX XXXX</span>
                </a>
              </li>
              <li>
                <div className="flex items-start gap-3 text-gray-400">
                  <MapPin className="w-5 h-5 flex-shrink-0 mt-1" />
                  <span>Ciudad de México, México</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-gray-800 text-center text-gray-400">
          <p>© {currentYear} JoltCab. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}