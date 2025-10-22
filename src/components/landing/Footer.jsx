
import React from "react";
import { Facebook, Instagram, Twitter } from "lucide-react"; // Removed Mail, MapPin, Phone as they are no longer used

export default function Footer({ language }) {
  const currentYear = new Date().getFullYear();

  const translations = {
    en: {
      company: "Company",
      about: "About Us",
      careers: "Careers",
      press: "Press",
      blog: "Blog",
      support: "Support",
      help: "Help Center",
      safety: "Safety",
      contact: "Contact Us",
      legal: "Legal",
      terms: "Terms of Service",
      privacy: "Privacy Policy",
      cookies: "Cookie Policy",
      followUs: "Follow Us",
      rights: "All rights reserved",
      description: "The ride-hailing platform where you negotiate your fare.",
      downloadApp: "Download the App"
    },
    es: {
      company: "Empresa",
      about: "Sobre Nosotros",
      careers: "Carreras",
      press: "Prensa",
      blog: "Blog",
      support: "Soporte",
      help: "Centro de Ayuda",
      safety: "Seguridad",
      contact: "Contacto",
      legal: "Legal",
      terms: "Términos de Servicio",
      privacy: "Política de Privacidad",
      cookies: "Política de Cookies",
      followUs: "Síguenos",
      rights: "Todos los derechos reservados",
      description: "La plataforma de transporte donde tú negocias tu tarifa.",
      downloadApp: "Descargar la App"
    },
    fr: {
      company: "Entreprise",
      about: "À Propos",
      careers: "Carrières",
      press: "Presse",
      blog: "Blog",
      support: "Support",
      help: "Centre d'Aide",
      safety: "Sécurité",
      contact: "Contact",
      legal: "Légal",
      terms: "Conditions d'Utilisation",
      privacy: "Politique de Confidentialité",
      cookies: "Politique des Cookies",
      followUs: "Suivez-nous",
      rights: "Tous droits réservés",
      description: "La plateforme de covoiturage où vous négociez votre tarif.",
      downloadApp: "Télécharger l'App"
    },
    pt: {
      company: "Empresa",
      about: "Sobre Nós",
      careers: "Carreiras",
      press: "Imprensa",
      blog: "Blog",
      support: "Suporte",
      help: "Centro de Ajuda",
      safety: "Segurança",
      contact: "Contato",
      legal: "Legal",
      terms: "Termos de Serviço",
      privacy: "Política de Privacidade",
      cookies: "Política de Cookies",
      followUs: "Siga-nos",
      rights: "Todos os direitos reservados",
      description: "A plataforma de transporte onde você negocia sua tarifa.",
      downloadApp: "Baixar o App"
    }
  };

  const t = translations[language] || translations.en;

  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Logo & Description */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                alt="JoltCab"
                className="h-12 w-12 rounded-xl"
              />
              <span className="text-2xl font-bold">JoltCab</span>
            </div>
            <p className="text-gray-400 leading-relaxed mb-4">
              {t.description}
            </p>
            <p className="text-gray-400 leading-relaxed">
              {t.downloadApp}
            </p>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t.company}</h3>
            <ul className="space-y-3">
              <li>
                <a href="#about" className="text-gray-400 hover:text-white transition-colors">
                  {t.about}
                </a>
              </li>
              <li>
                <a href="#careers" className="text-gray-400 hover:text-white transition-colors">
                  {t.careers}
                </a>
              </li>
              <li>
                <a href="#press" className="text-gray-400 hover:text-white transition-colors">
                  {t.press}
                </a>
              </li>
              <li>
                <a href="/blog" className="text-gray-400 hover:text-white transition-colors">
                  {t.blog}
                </a>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t.support}</h3>
            <ul className="space-y-3">
              <li>
                <a href="#help-center" className="text-gray-400 hover:text-white transition-colors">
                  {t.help}
                </a>
              </li>
              <li>
                <a href="#safety" className="text-gray-400 hover:text-white transition-colors">
                  {t.safety}
                </a>
              </li>
              <li>
                <a href="#contact" className="text-gray-400 hover:text-white transition-colors">
                  {t.contact}
                </a>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t.legal}</h3>
            <ul className="space-y-3">
              <li>
                <a href="#terms" className="text-gray-400 hover:text-white transition-colors">
                  {t.terms}
                </a>
              </li>
              <li>
                <a href="#privacy" className="text-gray-400 hover:text-white transition-colors">
                  {t.privacy}
                </a>
              </li>
              <li>
                <a href="#cookies" className="text-gray-400 hover:text-white transition-colors">
                  {t.cookies}
                </a>
              </li>
            </ul>
          </div>

          {/* Follow Us */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t.followUs}</h3>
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
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-gray-800 text-center text-gray-400">
          <p>© {currentYear} {t.rights}</p>
        </div>
      </div>
    </footer>
  );
}
