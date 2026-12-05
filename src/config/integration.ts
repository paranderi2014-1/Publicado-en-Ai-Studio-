/**
 * Configuración central de integración futura con la aplicación LEXIAPARAGUAY.
 *
 * IMPORTANTE:
 * - No inventar direcciones ni credenciales.
 * - Definir estos valores mediante variables de entorno (VITE_APP_URL, VITE_API_BASE_URL,
 *   VITE_AUTH_REDIRECT_URL) o actualizarlos centralizadamente al autorizar la integración.
 * - No crea una segunda base de datos ni un sistema de autenticación paralelo.
 */

export interface IntegrationConfig {
  APP_URL: string;
  API_BASE_URL: string;
  AUTH_REDIRECT_URL: string;
  ENABLE_LOCAL_EXISTING_APP_LINK: boolean;
  SUPABASE_COMPATIBLE: boolean;
}

export const INTEGRATION_CONFIG: IntegrationConfig = {
  APP_URL: (import.meta.env.VITE_APP_URL as string | undefined)?.trim() || '',
  API_BASE_URL: (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '',
  AUTH_REDIRECT_URL: (import.meta.env.VITE_AUTH_REDIRECT_URL as string | undefined)?.trim() || '',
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
    return config.AUTH_REDIRECT_URL;
  }
  if (config.APP_URL) {
    const base = config.APP_URL.replace(/\/+$/, '');
    if (intent === 'lexia_ai') return `${base}/?module=lexia-ai`;
    if (intent === 'trial') return `${base}/?mode=access`;
    return base;
  }
  if (config.AUTH_REDIRECT_URL) {
    return config.AUTH_REDIRECT_URL;
  }
  return null;
}

/**
 * Contrato preparado para comunicación futura mediante API con el backend existente.
 * No ejecuta llamadas no autorizadas mientras API_BASE_URL permanezca sin configurar.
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
