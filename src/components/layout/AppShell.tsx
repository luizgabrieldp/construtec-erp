import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Menu, LogOut, X, AlertTriangle, RefreshCw } from 'lucide-react';
import { Sidebar, NavList } from './Sidebar';
import { UserInfoCard, ThemeSwitcher } from './Switchers';
import { NotificacoesPopover } from './NotificacoesPopover';
import { useQuick } from './quick';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui';
import { Dialog, acquireScrollLock, releaseScrollLock } from '@/components/ui/Dialog';
import { toast } from '@/components/ui/Toast';
import { NAV, navDoPerfil, podeAcessar } from '@/app/nav';
import { useUi } from '@/data/ui';
import { useAuth } from '@/data/auth';
import { useData } from '@/data/store';
import { useSyncStatus, forcarSincronizacaoAgora } from '@/data/repository';
import { iniciarVerificadorTarefas, verificarNotificacaoNovaVersao } from '@/lib/notifications';
import { isTyping, useHoje, usePerfil } from '@/hooks';
import { fmtDateLong } from '@/lib/format';
import { cn } from '@/lib/utils';

const codeDaTecla = (k: string) => (k === ',' ? 'Comma' : k === 's' ? 'KeyS' : `Digit${k}`);

function useAtalhos() {
  const navigate = useNavigate();
  const perfil = usePerfil();
  const toggle = useUi((s) => s.toggleSidebar);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.metaKey || e.ctrlKey) return;
      if (e.altKey) {
        const item = navDoPerfil(perfil).find((n) => codeDaTecla(n.key) === e.code);
        if (item) {
          e.preventDefault();
          navigate(item.to);
        }
        return;
      }
      if (e.key === '[') {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, perfil, toggle]);
}

function SyncStatusBadge() {
  const { online, syncing, latencyMs, pendingCount } = useSyncStatus();

  if (!online) {
    const labelOffline =
      pendingCount > 0 ? `Offline • ${pendingCount} pend.` : 'Offline • Local';

    return (
      <button
        type="button"
        onClick={() => void forcarSincronizacaoAgora()}
        title={`${labelOffline}. Sem conexão no momento — suas edições estão salvas neste aparelho e subirão automaticamente assim que a internet voltar.`}
        aria-label={labelOffline}
        className="inline-flex h-11 sm:h-9 px-2.5 sm:px-2.5 items-center justify-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 active:scale-95 transition-all cursor-pointer shrink-0"
      >
        <span className="relative flex size-2.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-amber-500" />
        </span>
        <span className="whitespace-nowrap">{labelOffline}</span>
      </button>
    );
  }

  if (syncing) {
    return (
      <button
        type="button"
        onClick={() => void forcarSincronizacaoAgora()}
        title="Sincronizando e mesclando alterações em tempo real com a nuvem..."
        aria-label="Sincronizando..."
        className="inline-flex h-11 sm:h-9 px-2.5 sm:w-9 sm:px-0 items-center justify-center gap-1.5 rounded-full hover:bg-brand/10 active:scale-95 transition-all cursor-pointer shrink-0"
      >
        <span className="inline-flex size-2.5 shrink-0 rounded-full bg-brand animate-pulse ring-4 ring-brand/20" />
        <span className="text-[11px] font-semibold text-brand sm:hidden">Sincronizando</span>
      </button>
    );
  }

  const msTexto = latencyMs !== null ? `${latencyMs}ms` : 'OK';

  return (
    <button
      type="button"
      onClick={() => void forcarSincronizacaoAgora()}
      title={`Online • ${msTexto}. Conectado em tempo real com a nuvem. Clique para verificar a latência e sincronizar agora.`}
      aria-label={`Online • ${msTexto}`}
      className="inline-flex size-11 sm:size-9 items-center justify-center rounded-full hover:bg-emerald-500/10 active:scale-95 transition-all cursor-pointer shrink-0"
    >
      <span className="inline-flex size-2.5 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
    </button>
  );
}

function Topbar() {
  const hoje = useHoje();
  const { pathname } = useLocation();
  const open = useQuick((s) => s.open);
  const atual = [...NAV].sort((a, b) => b.to.length - a.to.length).find((n) => (n.to === '/' ? pathname === '/' : pathname.startsWith(n.to)));

  return (
    <header
      className="no-print sticky top-0 z-30 border-b border-line bg-surface px-4 md:px-6"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      <div className="flex h-16 items-center gap-2.5 sm:gap-3">
        {/* Botão Hambúrguer acessível com alvo de toque padrão Apple HIG (44x44px) */}
        <button
          type="button"
          onClick={() => open('menu')}
          className="lg:hidden size-11 inline-flex items-center justify-center rounded-xl border border-line bg-surface-2/70 text-fg hover:bg-surface-2 active:scale-95 transition-all cursor-pointer shrink-0 shadow-xs"
          aria-label="Abrir menu de navegação"
        >
          <Menu className="size-5" />
        </button>

        {/* Ícone oficial CONSTRUTEC visível apenas no mobile/tablet (no desktop já aparece na Sidebar) */}
        <div className="flex items-center lg:hidden">
          <img
            src="/logo-emblema-trim.png"
            alt="CONSTRUTEC"
            className="size-8 object-contain shrink-0 select-none"
          />
        </div>

        {/* Título e data da página no desktop */}
        <div className="hidden min-w-0 flex-1 lg:block">
          <div className="truncate text-sm font-semibold text-fg">{atual?.label ?? 'CONSTRUTEC'}</div>
          <div className="text-xs capitalize text-muted">{fmtDateLong(hoje)}</div>
        </div>

        {/* Título sucinto no tablet/mobile */}
        <div className="min-w-0 flex-1 truncate text-xs font-semibold text-fg lg:hidden">
          {atual?.label}
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-2.5 shrink-0">
          <SyncStatusBadge />
          <NotificacoesPopover />
        </div>
      </div>
    </header>
  );
}

function MobileDrawer() {
  const openMenu = useQuick((s) => s.menu);
  const openQuick = useQuick((s) => s.open);
  const close = useQuick((s) => s.close);
  const data = useData();
  const subtituloEmpresa = data.config.empresaDetalhes?.cidadeUf || data.config.empresaDetalhes?.cidade || data.config.empresa || 'CONSTRUTEC';
  const touchStartX = useRef<number | null>(null);

  // Controle de gesto swipe para fechar deslizando para a esquerda
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.touches[0].clientX - touchStartX.current;
    if (diff < -50) {
      touchStartX.current = null;
      close('menu');
    }
  };

  const handleTouchEnd = () => {
    touchStartX.current = null;
  };

  // Trava de rolagem corporal do iOS/navegadores e atalho de teclado Esc
  useEffect(() => {
    if (!openMenu) return;

    acquireScrollLock();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close('menu');
    };
    window.addEventListener('keydown', onKey);

    return () => {
      releaseScrollLock();
      window.removeEventListener('keydown', onKey);
    };
  }, [openMenu, close]);

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 lg:hidden transition-[visibility] duration-300',
        openMenu ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
      )}
      style={{
        transitionDelay: openMenu ? '0ms' : '300ms',
      }}
      inert={!openMenu}
      aria-hidden={!openMenu}
    >
      {/* Backdrop escurecido suave e com blur */}
      <div
        className={cn(
          'fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 ease-out',
          openMenu ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => close('menu')}
        aria-hidden="true"
      />

      {/* Gaveta deslizante lateral da esquerda com safe area adaptativa */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 flex h-dvh w-[min(340px,85vw)] flex-col border-r border-line bg-surface shadow-2xl transition-transform duration-300 ease-out',
          openMenu ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        )}
        style={{
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.5rem)',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.5rem)',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        role="dialog"
        aria-modal="true"
        aria-label="Menu de Navegação do Sistema"
      >
        {/* Topo da Gaveta com safe area respeitada e botão de fechar confortável */}
        <div className="flex h-16 items-center justify-between border-b border-line px-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Logo size="sm" />
            <span className="truncate text-[10px] uppercase font-bold tracking-wider text-muted">{subtituloEmpresa}</span>
          </div>
          <button
            type="button"
            onClick={() => close('menu')}
            className="size-11 inline-flex items-center justify-center rounded-xl border border-line bg-surface-2/60 text-muted hover:bg-surface-2 hover:text-fg active:scale-95 transition-all cursor-pointer"
            aria-label="Fechar menu"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Conteúdo rolável da gaveta com overscroll contido */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4 overscroll-contain relative">
          <div className="flex flex-col gap-2">
            <UserInfoCard full />
            <div className="flex items-center justify-between rounded-xl border border-line px-3 py-2 bg-surface-2/30">
              <span className="text-xs font-semibold text-muted">Tema da Interface</span>
              <ThemeSwitcher />
            </div>
          </div>

          <NavList onNavigate={() => close('menu')} />
        </div>

        {/* Rodapé da gaveta respeitando safe area inferior do iPhone */}
        <div className="border-t border-line p-4 shrink-0 bg-surface flex flex-col gap-2 relative z-10">
          <Button
            variant="ghost"
            className="w-full text-red-600 dark:text-red-400 hover:bg-red-500/10 justify-start text-xs font-semibold py-3"
            icon={<LogOut className="size-4" />}
            onClick={() => {
              close('menu');
              openQuick('logout');
            }}
          >
            Sair da Conta (Logout)
          </Button>
        </div>
      </aside>
    </div>
  );
}

function ConfirmarLogoutDialog() {
  const aberto = useQuick((s) => s.logout);
  const close = useQuick((s) => s.close);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();
  const { online, pendingCount } = useSyncStatus();
  const [sincronizando, setSincronizando] = useState(false);

  const encerrarAgora = () => {
    close('logout');
    logout();
    toast('Sessão encerrada.');
    navigate('/login');
  };

  const sincronizarAntes = async () => {
    setSincronizando(true);
    try {
      await forcarSincronizacaoAgora();
      toast('Sincronização concluída! Agora você pode sair com segurança.', 'success');
    } finally {
      setSincronizando(false);
    }
  };

  return (
    <Dialog
      open={aberto}
      onClose={() => close('logout')}
      title="Sair da Conta"
      subtitle="Confirme antes de encerrar sua sessão neste aparelho"
    >
      <div className="space-y-4 text-sm">
        {pendingCount > 0 ? (
          <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5">
            <AlertTriangle className="size-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <div className="space-y-1">
              <p className="font-bold">
                Existem {pendingCount} alteração(ões) salva(s) offline ainda não enviadas para a nuvem!
              </p>
              <p>
                {online
                  ? 'Clique em "Sincronizar antes de sair" para enviar seus lançamentos antes de encerrar a sessão.'
                  : 'Você está sem internet agora. Se sair da conta neste momento, os dados locais não sincronizados serão apagados deste aparelho.'}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-muted">
            Deseja realmente sair da sua conta agora? Ao sair, os dados armazenados em cache e notificações deste aparelho serão limpos.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={() => close('logout')}>
            Cancelar
          </Button>
          {pendingCount > 0 && online && (
            <Button
              type="button"
              variant="secondary"
              disabled={sincronizando}
              onClick={sincronizarAntes}
              icon={<RefreshCw className={cn('size-4', sincronizando && 'animate-spin')} />}
            >
              {sincronizando ? 'Sincronizando...' : 'Sincronizar antes de sair'}
            </Button>
          )}
          <Button type="button" variant="danger" onClick={encerrarAgora} icon={<LogOut className="size-4" />}>
            {pendingCount > 0 ? 'Sair Mesmo Assim' : 'Sim, Sair da Conta'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function AppShell() {
  useAtalhos();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const usuarioAtual = useAuth((s) => s.usuarioAtual);
  const perfilEfetivo = usuarioAtual?.perfil ?? 'encarregado';

  useEffect(() => {
    if (usuarioAtual && useUi.getState().perfil !== usuarioAtual.perfil) {
      useUi.getState().setPerfil(usuarioAtual.perfil);
    }
  }, [usuarioAtual]);

  useEffect(() => {
    if (!usuarioAtual) return;
    verificarNotificacaoNovaVersao(usuarioAtual.id);
    const cancelar = iniciarVerificadorTarefas(60000, usuarioAtual.id);
    return cancelar;
  }, [usuarioAtual?.id]);

  // Navegação fluida SPA ao clicar em notificações Web Push (sem recarregar a janela inteira)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const onSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'NAVIGATE' && typeof event.data?.url === 'string') {
        navigate(event.data.url);
      }
    };
    navigator.serviceWorker.addEventListener('message', onSwMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onSwMessage);
  }, [navigate]);

  if (!usuarioAtual) {
    return <Navigate to="/login" replace />;
  }

  if (!podeAcessar(pathname, perfilEfetivo)) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main
          className="relative mx-auto w-full max-w-[1600px] flex-1 px-4 pt-6 md:px-6 lg:px-8"
          style={{
            paddingBottom: 'calc(2.5rem + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <Outlet />
        </main>
      </div>
      <MobileDrawer />
      <ConfirmarLogoutDialog />
    </div>
  );
}
