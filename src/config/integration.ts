/**
 * Configuración central de integración con la aplicación LEXIAPARAGUAY.
 *
 * Conectado a la aplicación publicada mediante configuración central.
 * Puede sobrescribirse mediante variables de entorno:
 * VITE_APP_URL, VITE_API_BASE_URL, VITE_AUTH_REDIRECT_URL.
 */

export interface IntegrationConfig {
  APP_URL: string;
  API_BASE_URL: string;
  AUTH_REDIRECT_URL: string;
  ENABLE_LOCAL_EXISTING_APP_LINK: boolean;
  SUPABASE_COMPATIBLE: boolean;
}

const CANONICAL_APP_URL = 'https://www.lexiapy.com';
export const BASE44_ORIGIN_URL = 'https://asistente-juridico-paraguayo-lexiapy.base44.app';

function normalizeExternalUrl(raw?: string): string {
  const trimmed = raw?.trim() || '';
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return withProtocol.replace(/\/+$/, '');
}

export const INTEGRATION_CONFIG: IntegrationConfig = {
  APP_URL: normalizeExternalUrl(import.meta.env.VITE_APP_URL as string | undefined) || CANONICAL_APP_URL,
  API_BASE_URL: normalizeExternalUrl(import.meta.env.VITE_API_BASE_URL as string | undefined),
  AUTH_REDIRECT_URL:
    normalizeExternalUrl(import.meta.env.VITE_AUTH_REDIRECT_URL as string | undefined) ||
    CANONICAL_APP_URL,
  ENABLE_LOCAL_EXISTING_APP_LINK: true,
  SUPABASE_COMPATIBLE: true,
};

export type AppEntryIntent = 'lexia_ai' | 'account' | 'trial';

export function isAppUrlConfigured(config: IntegrationConfig = INTEGRATION_CONFIG): boolean {
  return Boolean(config.APP_URL || config.AUTH_REDIRECT_URL);
}

export function resolveIntegrationTargetUrl(
  intent: AppEntryIntent,
  config: IntegrationConfig = INTEGRATION_CONFIG
): string | null {
  if (intent === 'account' && config.AUTH_REDIRECT_URL) {
    return normalizeExternalUrl(config.AUTH_REDIRECT_URL);
  }
  if (config.APP_URL) {
    return normalizeExternalUrl(config.APP_URL);
  }
  if (config.AUTH_REDIRECT_URL) {
    return normalizeExternalUrl(config.AUTH_REDIRECT_URL);
  }
  return null;
}

/**
 * Contrato preparado para comunicación futura mediante API con el backend existente.
 */
export async function pingPlatformBridge(
  config: IntegrationConfig = INTEGRATION_CONFIG
): Promise<{ configured: boolean; endpoint: string }> {
  if (!config.API_BASE_URL) {
    return { configured: false, endpoint: '' };
  }
  return {
    configured: true,
    endpoint: config.API_BASE_URL,
  };
}
