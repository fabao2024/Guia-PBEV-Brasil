import { Component, Suspense, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { track } from '../utils/analytics';

interface ErrorBoundaryProps {
  /** Parte da tela, para a medição. */
  area: string;
  fallback: ReactNode;
  children: ReactNode;
}

/** Sem isto, um erro em qualquer componente deixa a página inteira em branco. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    track('screen_error', { area: this.props.area });
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const reload = () => window.location.reload();
const reloadClass = 'min-h-11 rounded-xl bg-[#00b4ff] px-5 py-2.5 text-sm font-bold text-black';

/** Página inteira: último recurso, no lugar da tela vazia. */
export function PageErrorNotice() {
  const { t } = useTranslation();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#05070d] p-6 text-center text-white">
      <h1 className="text-2xl font-bold">{t('loadError.pageTitle')}</h1>
      <p className="max-w-md text-white/70">{t('loadError.pageText')}</p>
      <button type="button" onClick={reload} className={reloadClass}>{t('loadError.reload')}</button>
    </main>
  );
}

function PanelErrorNotice({ onClose }: { onClose?: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="fixed inset-x-4 bottom-24 z-[200] mx-auto flex max-w-md flex-wrap items-center gap-3 rounded-2xl border border-white/15 bg-[#10151f] p-4 text-sm text-white shadow-2xl">
      <p className="basis-full">{t('loadError.panelText')}</p>
      <button type="button" onClick={reload} className={reloadClass}>{t('loadError.reload')}</button>
      {onClose && (
        <button type="button" onClick={onClose} className="min-h-11 px-3 text-sm font-bold text-white/70">{t('loadError.close')}</button>
      )}
    </div>
  );
}

interface LazyPanelProps {
  area: string;
  children: ReactNode;
  onClose?: () => void;
  /** Falha sem aviso: a parte some e o resto da página segue. */
  silent?: boolean;
}

/** Envolve cada componente baixado sob demanda: a falha fica só nele. */
export function LazyPanel({ area, children, onClose, silent = false }: LazyPanelProps) {
  return (
    <ErrorBoundary area={area} fallback={silent ? null : <PanelErrorNotice onClose={onClose} />}>
      <Suspense fallback={null}>{children}</Suspense>
    </ErrorBoundary>
  );
}
