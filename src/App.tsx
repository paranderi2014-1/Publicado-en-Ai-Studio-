import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from './components/institutional/Navbar';
import { HeroSection } from './components/institutional/HeroSection';
import { ArchitectureSection } from './components/institutional/ArchitectureSection';
import { ModulesSection } from './components/institutional/ModulesSection';
import { LexiaAISection } from './components/institutional/LexiaAISection';
import { SpecialtiesAndLibrarySection } from './components/institutional/SpecialtiesAndLibrarySection';
import { SecurityAndTechSection } from './components/institutional/SecurityAndTechSection';
import { PlansAndAccessSection } from './components/institutional/PlansAndAccessSection';
import { InstitutionalFooter } from './components/institutional/InstitutionalFooter';
import { IntegrationBridgeModal } from './components/institutional/IntegrationBridgeModal';
import {
  AppEntryIntent,
  resolveIntegrationTargetUrl,
} from './config/integration';
import ExistingAppWorkspace from './ExistingAppWorkspace';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('lexiaparaguay_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return 'light';
  });

  const [bridgeIntent, setBridgeIntent] = useState<AppEntryIntent | null>(null);
  const [viewExistingWorkspace, setViewExistingWorkspace] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.location.hash === '#/app-existente';
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('lexiaparaguay_theme', theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      setViewExistingWorkspace(window.location.hash === '#/app-existente');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handlePlatformAction = (intent: AppEntryIntent) => {
    const configuredUrl = resolveIntegrationTargetUrl(intent);
    if (configuredUrl) {
      window.open(configuredUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setBridgeIntent(intent);
  };

  const handleOpenLocalExistingApp = () => {
    window.location.hash = '#/app-existente';
    setViewExistingWorkspace(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnToInstitutional = () => {
    window.location.hash = '';
    setViewExistingWorkspace(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Preserved existing application workspace (untouched, independent)
  if (viewExistingWorkspace) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="bg-[#0A1F3D] text-white px-4 py-2 text-xs flex items-center justify-between border-b border-[#292D33]">
          <span>Entorno de aplicación jurídica existente (preservado independientemente)</span>
          <button
            type="button"
            onClick={handleReturnToInstitutional}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Volver al sitio institucional</span>
          </button>
        </div>
        <div className="flex-1">
          <ExistingAppWorkspace />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#111318] text-[#111318] dark:text-white transition-colors">
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onPlatformAction={handlePlatformAction}
      />

      <main className="flex-1">
        <HeroSection onPlatformAction={handlePlatformAction} />
        <ArchitectureSection />
        <ModulesSection />
        <LexiaAISection onPlatformAction={handlePlatformAction} />
        <SpecialtiesAndLibrarySection />
        <SecurityAndTechSection />
        <PlansAndAccessSection onPlatformAction={handlePlatformAction} />
      </main>

      <InstitutionalFooter />

      <IntegrationBridgeModal
        intent={bridgeIntent}
        onClose={() => setBridgeIntent(null)}
        onOpenLocalExistingApp={handleOpenLocalExistingApp}
      />
    </div>
  );
}
