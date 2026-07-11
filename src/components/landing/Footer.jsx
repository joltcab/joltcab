import React from "react";
import { Facebook, Instagram, Twitter, Linkedin, Mail, Phone, MapPin } from "lucide-react";
import { useAppearanceSettings } from "../appearance/useAppearanceSettings";
import SubeUpLogo from "@/components/brand/SubeUpLogo";

export default function Footer({ language }) {
  const { footer } = useAppearanceSettings();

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
      contactInfo: "Contact Information"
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
      contactInfo: "Información de Contacto"
    }
  };

  const t = translations[language] || translations.en;

  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Logo & Description */}
          <div className="lg:col-span-1">
            <div className="mb-4">
              <SubeUpLogo size="md" variant="dark" />
            </div>
            <p className="text-muted-foreground leading-relaxed">
              The ride-hailing platform where you negotiate your fare.
            </p>
          </div>

          {/* Contact Info */}
          {(footer.contact_info?.email || footer.contact_info?.phone || footer.contact_info?.address) && (
            <div>
              <h3 className="font-bold text-lg mb-4">{t.contactInfo}</h3>
              <ul className="space-y-3">
                {footer.contact_info?.email && (
                  <li className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-4 h-4 text-brand" />
                    <a href={`mailto:${footer.contact_info.email}`} className="hover:text-white transition-colors">
                      {footer.contact_info.email}
                    </a>
                  </li>
                )}
                {footer.contact_info?.phone && (
                  <li className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-4 h-4 text-brand" />
                    <a href={`tel:${footer.contact_info.phone}`} className="hover:text-white transition-colors">
                      {footer.contact_info.phone}
                    </a>
                  </li>
                )}
                {footer.contact_info?.address && (
                  <li className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4 text-brand mt-1" />
                    <span>{footer.contact_info.address}</span>
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Company Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t.company}</h3>
            <ul className="space-y-3">
              <li>
                <a href="#about" className="text-muted-foreground hover:text-white transition-colors">
                  {t.about}
                </a>
              </li>
              <li>
                <a href="#careers" className="text-muted-foreground hover:text-white transition-colors">
                  {t.careers}
                </a>
              </li>
              <li>
                <a href="#press" className="text-muted-foreground hover:text-white transition-colors">
                  {t.press}
                </a>
              </li>
              <li>
                <a href="/blog" className="text-muted-foreground hover:text-white transition-colors">
                  {t.blog}
                </a>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">{t.legal}</h3>
            <ul className="space-y-3">
              <li>
                <a href="#terms" className="text-muted-foreground hover:text-white transition-colors">
                  {t.terms}
                </a>
              </li>
              <li>
                <a href="#privacy" className="text-muted-foreground hover:text-white transition-colors">
                  {t.privacy}
                </a>
              </li>
              <li>
                <a href="#cookies" className="text-muted-foreground hover:text-white transition-colors">
                  {t.cookies}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Links */}
        {(footer.social_links?.facebook || footer.social_links?.instagram || footer.social_links?.twitter || footer.social_links?.linkedin) && (
          <div className="mb-8 pb-8 border-b border-gray-800">
            <h3 className="font-bold text-lg mb-4">{t.followUs}</h3>
            <div className="flex gap-4">
              {footer.social_links?.facebook && (
                <a
                  href={footer.social_links.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 hover:bg-brand rounded-full flex items-center justify-center transition-colors"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {footer.social_links?.instagram && (
                <a
                  href={footer.social_links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 hover:bg-brand rounded-full flex items-center justify-center transition-colors"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {footer.social_links?.twitter && (
                <a
                  href={footer.social_links.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 hover:bg-brand rounded-full flex items-center justify-center transition-colors"
                >
                  <Twitter className="w-5 h-5" />
                </a>
              )}
              {footer.social_links?.linkedin && (
                <a
                  href={footer.social_links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 hover:bg-brand rounded-full flex items-center justify-center transition-colors"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Bottom */}
        <div className="pt-8 border-t border-gray-800 text-center text-muted-foreground">
          <p>{footer.footer_text}</p>
        </div>
      </div>
    </footer>
  );
}