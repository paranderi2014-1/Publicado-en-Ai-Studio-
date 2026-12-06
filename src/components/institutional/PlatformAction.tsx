import React, { useEffect, useState } from 'react';
import { AppEntryIntent, resolveIntegrationTargetUrl } from '../../config/integration';

interface PlatformActionProps {
  intent: AppEntryIntent;
  onFallbackAction: (intent: AppEntryIntent) => void;
  onNavigate?: () => void;
  className?: string;
  children: React.ReactNode;
}

export const PlatformAction: React.FC<PlatformActionProps> = ({
  intent,
  onFallbackAction,
  onNavigate,
  className = '',
  children,
}) => {
  const targetUrl = resolveIntegrationTargetUrl(intent);
  const [inIframe, setInIframe] = useState(false);

  useEffect(() => {
    try {
      setInIframe(window.self !== window.top);
    } catch {
      setInIframe(true);
    }
  }, []);

  if (targetUrl) {
    return (
      <a
        href={targetUrl}
        target={inIframe ? '_blank' : undefined}
        rel={inIframe ? 'noopener noreferrer' : undefined}
        onClick={() => {
          onNavigate?.();
        }}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onFallbackAction(intent)}
      className={className}
    >
      {children}
    </button>
  );
};
