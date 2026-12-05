import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallModal: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // If already installed in standalone mode, do not show prompt
  if (isInstalled) {
    return null;
  }

  const handleCopyLink = () => {
    const currentUrl = window.location.href;
    navigator.clipboard?.writeText(currentUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleTriggerInstall = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) setShowModal(false);
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      {/* Header / Top Action Button */}
      <button
        onClick={handleTriggerInstall}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[12px] font-bold shadow-md shadow-emerald-700/30 transition-all cursor-pointer"
        title="Descargar app en Android / iOS / PC"
      >
        <span className="text-sm">📲</span>
        <span>Instalar App en Celular</span>
        <span className="bg-white/20 px-1.5 py-0.2 rounded text-[10px] font-mono">APK / PWA</span>
      </button>

      {/* Guide Modal for downloading APK / PWA on Android & iPhone */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-[#0f172a] text-white rounded-[24px] border border-slate-700 shadow-2xl p-6 sm:p-7">
            {/* Ambient glow */}
            <div className="absolute -top-16 -right-16 w-48 h-48 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />

            <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-lg">
                  📲
                </div>
                <div>
                  <h3 className="font-bold text-[17px] text-white leading-tight">
                    Descargar LexIAParaguay
                  </h3>
                  <p className="text-[11px] text-emerald-400 font-mono">
                    Instalación nativa sin Play Store (WebAPK)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Direct 1-Click Install if supported */}
            {isInstallable && (
              <div className="mb-4">
                <button
                  onClick={async () => {
                    const res = await install();
                    if (res) setShowModal(false);
                  }}
                  className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[14px] shadow-lg flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <span>⬇️ Descargar e Instalar Ahora (1 Clic)</span>
                </button>
              </div>
            )}

            {/* Step-by-step instructions for Android & iOS */}
            <div className="space-y-3.5 text-[12.5px] leading-relaxed text-slate-300">
              {/* Android Instructions */}
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-700/80">
                <div className="flex items-center gap-2 font-bold text-white text-[13px] mb-1">
                  <span>🤖</span>
                  <span>En Android (Google Chrome / Brave / Edge):</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-300 pl-1">
                  <li>
                    Tocá los <strong>tres puntos (⋮)</strong> en la esquina superior derecha del navegador.
                  </li>
                  <li>
                    Seleccioná <strong>"Instalar aplicación"</strong> o <strong>"Agregar a la pantalla principal"</strong>.
                  </li>
                  <li>
                    Aparecerá el ícono oficial de <strong>LexIAParaguay</strong> en tu lista de aplicaciones y pantalla de inicio, funcionando como APK nativa con acceso offline y pantalla completa.
                  </li>
                </ol>
              </div>

              {/* iPhone / iOS Instructions */}
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-700/80">
                <div className="flex items-center gap-2 font-bold text-white text-[13px] mb-1">
                  <span>🍎</span>
                  <span>En iPhone / iPad (Safari):</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-300 pl-1">
                  <li>
                    Tocá el botón de <strong>Compartir (icono con flecha hacia arriba)</strong> en la barra inferior de Safari.
                  </li>
                  <li>
                    Deslizá hacia abajo y elegí <strong>"Agregar al inicio"</strong> (Add to Home Screen).
                  </li>
                  <li>Tocá <strong>"Agregar"</strong> en la esquina superior derecha.</li>
                </ol>
              </div>
            </div>

            {/* Link Copy Tool for opening in mobile browser */}
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400">¿Estás en la PC? Copiá el enlace para abrirlo en tu cel:</span>
              <button
                onClick={handleCopyLink}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold transition cursor-pointer flex-shrink-0"
              >
                {copiedLink ? '✓ Copiado' : 'Copiar Link'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
