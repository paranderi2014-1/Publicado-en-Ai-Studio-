import React from 'react';
import { ArrowUpRight, Link2, ShieldCheck, X } from 'lucide-react';
import {
  AppEntryIntent,
  INTEGRATION_CONFIG,
  resolveIntegrationTargetUrl,
} from '../../config/integration';

interface IntegrationBridgeModalProps {
  intent: AppEntryIntent | null;
  onClose: () => void;
  onOpenLocalExistingApp: () => void;
}

const INTENT_TITLES: Record<AppEntryIntent, string> = {
  lexia_ai: 'Ingresar a LEXIA AI',
  account: 'Acceder a mi cuenta',
  trial: 'Probar la plataforma',
};

export const IntegrationBridgeModal: React.FC<IntegrationBridgeModalProps> = ({
  intent,
  onClose,
  onOpenLocalExistingApp,
}) => {
  if (!intent) return null;

  const targetUrl = resolveIntegrationTargetUrl(intent);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="integration-bridge-title"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-[#111318] text-[#111318] dark:text-white border border-[#E4E7EC] dark:border-[#292D33] rounded-xl max-w-lg w-full p-6 sm:p-7 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E7EC] dark:border-[#292D33] pb-4">
          <div>
            <p className="text-xs font-mono-tech uppercase tracking-wider text-[#667085] dark:text-[#949CA6]">
              Conexión con la aplicación LEXIAPARAGUAY
            </p>
            <h3
              id="integration-bridge-title"
              className="font-serif-display text-2xl font-semibold mt-1"
            >
              {INTENT_TITLES[intent]}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de conexión"
            className="w-9 h-9 rounded-lg border border-[#E4E7EC] dark:border-[#292D33] flex items-center justify-center text-[#475467] dark:text-[#C0C5CC] hover:text-[#111318] dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-5 space-y-4 text-sm text-[#475467] dark:text-[#C0C5CC] leading-relaxed">
          <p>
            El sitio web institucional opera como una capa independiente y no duplica usuarios,
            autenticación ni bases de datos jurídicas. Al autorizarse el enlace en producción, este
            acceso redirigirá directamente a la aplicación publicada.
          </p>

          <div className="p-4 rounded-lg bg-[#F6F7F9] dark:bg-[#181B22] border border-[#E4E7EC] dark:border-[#292D33] space-y-2.5 text-xs font-mono-tech">
            <div className="flex items-start justify-between gap-3">
              <span className="text-[#667085] dark:text-[#949CA6] shrink-0">APP_URL</span>
              <span className="text-[#111318] dark:text-white break-all text-right">
                {INTEGRATION_CONFIG.APP_URL || 'Pendiente de configuración'}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-[#667085] dark:text-[#949CA6] shrink-0">API_BASE_URL</span>
              <span className="text-[#111318] dark:text-white break-all text-right">
                {INTEGRATION_CONFIG.API_BASE_URL || 'Pendiente de configuración'}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-[#667085] dark:text-[#949CA6] shrink-0">AUTH_REDIRECT_URL</span>
              <span className="text-[#111318] dark:text-white break-all text-right">
                {INTEGRATION_CONFIG.AUTH_REDIRECT_URL || 'Pendiente de configuración'}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-[#667085] dark:text-[#949CA6]">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#0A1F3D] dark:text-[#C0C5CC]" aria-hidden="true" />
            <span>
              Compatible con autenticación unificada en Supabase y comunicación mediante API sin
              sustituir la aplicación jurídica existente.
            </span>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E4E7EC] dark:border-[#292D33] flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          {targetUrl ? (
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0A1F3D] dark:bg-white text-white dark:text-[#111318] text-xs font-semibold flex items-center justify-center gap-2"
            >
              <span>Continuar a la aplicación</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          ) : (
            INTEGRATION_CONFIG.ENABLE_LOCAL_EXISTING_APP_LINK && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLocalExistingApp();
                }}
                className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0A1F3D] dark:bg-white text-white dark:text-[#111318] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Link2 className="w-4 h-4" aria-hidden="true" />
                <span>Abrir entorno existente preservado</span>
              </button>
            )
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-lg border border-[#E4E7EC] dark:border-[#292D33] text-xs font-medium text-[#111318] dark:text-white cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
