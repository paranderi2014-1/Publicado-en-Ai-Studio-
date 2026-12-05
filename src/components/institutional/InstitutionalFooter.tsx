import React, { useState } from 'react';
import { ExternalLink, Mail, MapPin, MessageSquare, X } from 'lucide-react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { INSTITUTIONAL_SOURCES } from '../../data/institutionalContent';

export const InstitutionalFooter: React.FC = () => {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const configuredSocials = SITE_CONFIG.socials.filter((s) => Boolean(s.href));

  return (
    <footer
      id="contacto"
      className="bg-[#111318] text-[#C0C5CC] border-t border-[#292D33]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Identity & Description */}
          <div className="lg:col-span-4 space-y-4">
            <div className="font-serif-display text-2xl font-semibold text-white tracking-tight">
              {SITE_CONFIG.brandName}
            </div>
            <p className="text-sm text-[#C0C5CC] leading-relaxed">
              {SITE_CONFIG.centralConcept}
            </p>
            <p className="text-xs text-[#949CA6] leading-relaxed">
              {SITE_CONFIG.aiPositioningNote}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Navegación
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#inicio" className="hover:text-white transition-colors">
                  Inicio
                </a>
              </li>
              <li>
                <a href="#arquitectura" className="hover:text-white transition-colors">
                  Arquitectura
                </a>
              </li>
              <li>
                <a href="#modulos" className="hover:text-white transition-colors">
                  Los 15 módulos
                </a>
              </li>
              <li>
                <a href="#lexia-ai" className="hover:text-white transition-colors">
                  LEXIA AI
                </a>
              </li>
              <li>
                <a href="#especialidades" className="hover:text-white transition-colors">
                  Especialidades
                </a>
              </li>
              <li>
                <a href="#seguridad" className="hover:text-white transition-colors">
                  Seguridad
                </a>
              </li>
              <li>
                <a href="#planes-acceso" className="hover:text-white transition-colors">
                  Planes y acceso
                </a>
              </li>
            </ul>
          </div>

          {/* Official Legal Sources */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Fuentes jurídicas oficiales
            </h3>
            <ul className="space-y-2.5 text-sm">
              {INSTITUTIONAL_SOURCES.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <span>{source.linkLabel}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Configurable Socials */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Contacto institucional
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#949CA6]" aria-hidden="true" />
                <span>
                  {SITE_CONFIG.contact.address}
                  <br />
                  {SITE_CONFIG.contact.city}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0 text-[#949CA6]" aria-hidden="true" />
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 shrink-0 text-[#949CA6]" aria-hidden="true" />
                <a
                  href={SITE_CONFIG.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors font-mono-tech text-xs"
                >
                  {SITE_CONFIG.contact.whatsappDisplay}
                </a>
              </li>
            </ul>

            <div className="pt-2">
              <p className="text-xs text-[#949CA6]">
                {configuredSocials.length > 0 ? 'Redes institucionales:' : 'Redes sociales configurables desde administración central.'}
              </p>
              {configuredSocials.length > 0 && (
                <div className="flex flex-wrap gap-3 mt-1.5 text-xs">
                  {configuredSocials.map((s) => (
                    <a
                      key={s.id}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#C0C5CC] hover:text-white underline underline-offset-4"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Legal Notice Bar */}
        <div className="mt-12 pt-6 border-t border-[#292D33] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#949CA6]">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.brandName}. Ecosistema LegalTech · República del Paraguay.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white transition-colors underline underline-offset-4 cursor-pointer"
            >
              Política de privacidad
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white transition-colors underline underline-offset-4 cursor-pointer"
            >
              Términos y condiciones
            </button>
          </div>
        </div>
      </div>

      {/* Privacy & Terms Modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#111318] text-[#111318] dark:text-white border border-[#E4E7EC] dark:border-[#292D33] rounded-xl max-w-xl w-full p-6 sm:p-7 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E7EC] dark:border-[#292D33] pb-4">
              <h3
                id="legal-modal-title"
                className="font-serif-display text-2xl font-semibold"
              >
                {legalModal === 'privacy'
                  ? SITE_CONFIG.legalNotices.privacyTitle
                  : SITE_CONFIG.legalNotices.termsTitle}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Cerrar aviso legal"
                className="w-9 h-9 rounded-lg border border-[#E4E7EC] dark:border-[#292D33] flex items-center justify-center text-[#475467] dark:text-[#C0C5CC] hover:text-[#111318] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-5 overflow-auto space-y-3 text-sm text-[#475467] dark:text-[#C0C5CC] leading-relaxed">
              {(legalModal === 'privacy'
                ? SITE_CONFIG.legalNotices.privacyParagraphs
                : SITE_CONFIG.legalNotices.termsParagraphs
              ).map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E4E7EC] dark:border-[#292D33] flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 min-h-[40px] rounded-lg bg-[#0A1F3D] dark:bg-white text-white dark:text-[#111318] text-xs font-semibold cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
