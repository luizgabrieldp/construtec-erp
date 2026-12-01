import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Circle,
  Clock,
  History,
  ExternalLink,
  Settings,
  X,
  Calendar,
  AlertCircle,
  ChevronRight,
  User,
  Users,
  Sun,
  Trash2,
} from 'lucide-react';
import { useErp, useData } from '@/data/store';
import { useAuth } from '@/data/auth';
import { useHoje } from '@/hooks';
import { ATUALIZACOES_SISTEMA, type ReleaseVersao } from '@/data/atualizacoes';
import {
  isTarefaNotificavelParaUsuario,
  getStorageKeyNotificacoes,
  getNotificacoesLidas,
  saveNotificacoesLidas,
  getNotificationPermission,
  requestNotificationPermission,
} from '@/lib/notifications';
import { toast } from '@/components/ui/Toast';
import { Badge, Button } from '@/components/ui';
import { Dialog } from '@/components/ui/Dialog';
import { diffDays } from '@/lib/dates';
import { fmtDateShort } from '@/lib/format';
import { cn, uid } from '@/lib/utils';
import { gerarProximaTarefaRecorrente } from '@/domain/engine';
import type { Tarefa } from '@/domain/types';

export { getStorageKeyNotificacoes as getStorageKey, getNotificacoesLidas, saveNotificacoesLidas };

export function NotificacoesPopover() {
  const [aberto, setAberto] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState<'tarefas' | 'sistema'>('tarefas');
  const [tarefaParaExcluir, setTarefaParaExcluir] = useState<Tarefa | null>(null);
  const [permissaoNotif, setPermissaoNotif] = useState(() => getNotificationPermission());

  const data = useData();
  const mutate = useErp((s) => s.mutate);
  const usuarioAtual = useAuth((s) => s.usuarioAtual);
  const usuarioId = usuarioAtual?.id;

  const [notificacoesLidas, setNotificacoesLidas] = useState<Set<string>>(() =>
    getNotificacoesLidas(usuarioId),
  );

  const hoje = useHoje();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const containerRef = useRef<HTMLDivElement>(null);

  // Recarrega lista de lidas se o usuário mudar ou se outro componente disparar atualização
  useEffect(() => {
    const recarregar = () => {
      setNotificacoesLidas(getNotificacoesLidas(usuarioId));
    };
    recarregar();
    window.addEventListener('construtec:notificacoes:lidas', recarregar);
    window.addEventListener('storage', recarregar);
    return () => {
      window.removeEventListener('construtec:notificacoes:lidas', recarregar);
      window.removeEventListener('storage', recarregar);
    };
  }, [usuarioId]);

  // Fecha o popover automaticamente se houver navegação de rota
  useEffect(() => {
    setAberto(false);
  }, [pathname]);

  // Fecha ao clicar fora ou pressionar ESC
  useEffect(() => {
    setPermissaoNotif(getNotificationPermission());
  }, [aberto]);

  useEffect(() => {
    if (!aberto) return;
    const handleClickFora = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setAberto(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(false);
    };

    document.addEventListener('pointerdown', handleClickFora);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleClickFora);
      document.removeEventListener('keydown', handleKey);
    };
  }, [aberto]);

  // Tarefas relevantes para hoje ou atrasadas (atrasadas no topo acumulativas)
  const tarefasPendentes = useMemo(() => {
    const lista = data?.tarefas || [];
    return lista
      .filter((t) => {
        if (t.concluida) return false;
        // Notificar tarefas de hoje ou pendentes que venceram antes
        if (t.data > hoje) return false;
        return isTarefaNotificavelParaUsuario(t, usuarioAtual);
      })
      .sort((a, b) => {
        const atrasadaA = a.data < hoje;
        const atrasadaB = b.data < hoje;
        if (atrasadaA !== atrasadaB) return atrasadaA ? -1 : 1;
        if (a.data !== b.data) return a.data.localeCompare(b.data);
        const pesoPrio = { alta: 3, media: 2, baixa: 1 };
        const pA = pesoPrio[a.prioridade || 'media'];
        const pB = pesoPrio[b.prioridade || 'media'];
        return pB - pA;
      });
  }, [data?.tarefas, hoje, usuarioAtual]);

  const versaoRecente: ReleaseVersao | undefined = ATUALIZACOES_SISTEMA[0];

  // Marca como lida apenas a aba que o usuário está visualizando explicitamente
  useEffect(() => {
    if (!aberto || abaAtiva !== 'sistema' || !versaoRecente) return;
    const novasLidas = new Set(getNotificacoesLidas(usuarioId));
    const k = `versao-${versaoRecente.versao}`;
    if (!novasLidas.has(k)) {
      novasLidas.add(k);
      setNotificacoesLidas(novasLidas);
      saveNotificacoesLidas(novasLidas, usuarioId);
    }
  }, [aberto, abaAtiva, versaoRecente, usuarioId]);

  // Identificadores não lidos
  const tarefasNaoLidas = useMemo(() => {
    return tarefasPendentes.filter((t) => !notificacoesLidas.has(`tarefa-${t.id}`));
  }, [tarefasPendentes, notificacoesLidas]);

  const versaoNaoLida = useMemo(() => {
    if (!versaoRecente) return false;
    return !notificacoesLidas.has(`versao-${versaoRecente.versao}`);
  }, [versaoRecente, notificacoesLidas]);

  const totalNaoLidas = tarefasNaoLidas.length + (versaoNaoLida ? 1 : 0);

  const marcarTodasComoLidas = () => {
    const novasLidas = new Set(notificacoesLidas);
    tarefasPendentes.forEach((t) => novasLidas.add(`tarefa-${t.id}`));
    if (versaoRecente) {
      novasLidas.add(`versao-${versaoRecente.versao}`);
    }
    setNotificacoesLidas(novasLidas);
    saveNotificacoesLidas(novasLidas, usuarioId);
    toast('Todas as notificações foram marcadas como lidas!', 'success');
  };

  const concluirTarefa = (t: Tarefa, e: React.MouseEvent) => {
    e.stopPropagation();
    let proximaGerada: Tarefa | null = null;
    mutate(
      (d) => {
        d.tarefas ??= [];
        const idx = d.tarefas.findIndex((tar) => tar.id === t.id);
        if (idx !== -1) {
          const atualizada: Tarefa = {
            ...d.tarefas[idx],
            concluida: true,
            concluidaEm: new Date().toISOString(),
          };
          d.tarefas[idx] = atualizada;
          const proxima = gerarProximaTarefaRecorrente(atualizada, d.tarefas, uid('tar'));
          if (proxima) {
            d.tarefas.push(proxima);
            proximaGerada = proxima;
          }
        }
      },
      { acao: 'Tarefas', descricao: `Concluiu tarefa "${t.titulo}" via Notificações In-App` },
    );

    const novasLidas = new Set(notificacoesLidas);
    novasLidas.add(`tarefa-${t.id}`);
    setNotificacoesLidas(novasLidas);
    saveNotificacoesLidas(novasLidas, usuarioId);
    if (proximaGerada) {
      toast(`Tarefa "${t.titulo}" concluída! Próxima agendada para ${fmtDateShort((proximaGerada as Tarefa).data)}.`, 'success');
    } else {
      toast(`Tarefa "${t.titulo}" marcada como concluída!`, 'success');
    }
  };

  const excluirTarefa = (t: Tarefa, e: React.MouseEvent) => {
    e.stopPropagation();
    setTarefaParaExcluir(t);
    setAberto(false);
  };

  const confirmarExclusaoTarefa = () => {
    if (!tarefaParaExcluir) return;
    const t = tarefaParaExcluir;
    mutate(
      (d) => {
        d.tarefas = (d.tarefas || []).filter((x) => x.id !== t.id);
      },
      {
        acao: 'Tarefas',
        descricao: `Excluiu tarefa "${t.titulo}" via Notificações In-App`,
      },
    );

    const novasLidas = new Set(notificacoesLidas);
    novasLidas.delete(`tarefa-${t.id}`);
    setNotificacoesLidas(novasLidas);
    saveNotificacoesLidas(novasLidas, usuarioId);

    setTarefaParaExcluir(null);
    toast(`Tarefa "${t.titulo}" excluída com sucesso.`, 'success');
  };

  const irParaTarefas = (t?: Tarefa) => {
    if (t) {
      const novasLidas = new Set(notificacoesLidas);
      novasLidas.add(`tarefa-${t.id}`);
      setNotificacoesLidas(novasLidas);
      saveNotificacoesLidas(novasLidas, usuarioId);
    }
    setAberto(false);
    navigate('/tarefas');
  };

  const irParaAtualizacoes = () => {
    if (versaoRecente) {
      const novasLidas = new Set(notificacoesLidas);
      novasLidas.add(`versao-${versaoRecente.versao}`);
      setNotificacoesLidas(novasLidas);
      saveNotificacoesLidas(novasLidas, usuarioId);
    }
    setAberto(false);
    navigate('/configuracoes', { state: { tab: 'atualizacoes' } });
  };

  const irParaConfigNotificacoes = () => {
    setAberto(false);
    navigate('/configuracoes', { state: { tab: 'notificacoes' } });
  };

  return (
    <>
    <div ref={containerRef} className="relative inline-block">
      {/* Botão de Sino no Topbar */}
      <button
        type="button"
        onClick={() => setAberto((prev) => !prev)}
        aria-label="Central de Notificações"
        title={
          totalNaoLidas > 0
            ? `Central de Notificações: ${totalNaoLidas} aviso(s) não lido(s)`
            : 'Central de Notificações (em dia)'
        }
        className={cn(
          'relative inline-flex size-11 sm:size-9 items-center justify-center rounded-xl border border-line transition-all cursor-pointer shrink-0 select-none',
          aberto
            ? 'bg-brand/10 text-brand border-brand/40 shadow-xs ring-2 ring-brand/20'
            : 'bg-surface-2/70 text-fg hover:bg-surface-2 hover:border-brand/30 active:scale-95 shadow-xs',
        )}
      >
        <Bell className="size-4 sm:size-4.5" />

        {/* Badge vermelho de contagem */}
        {totalNaoLidas > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white shadow-xs">
            {totalNaoLidas > 9 ? '9+' : totalNaoLidas}
          </span>
        )}
      </button>

      {/* Painel Popover */}
      {aberto && (
        <div className="absolute right-0 top-full mt-2 w-[340px] sm:w-[390px] max-w-[calc(100vw-1.5rem)] rounded-2xl border border-line bg-surface shadow-xl z-50 overflow-hidden">
          {/* Cabeçalho do Popover */}
          <div className="flex items-center justify-between border-b border-line px-4 py-3 bg-surface-2/40">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-brand/10 text-brand">
                <Bell className="size-4" />
              </span>
              <div>
                <h3 className="text-xs font-bold text-fg leading-tight">Notificações In-App</h3>
                <p className="text-[10px] text-muted">Lembretes e novidades da plataforma</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {totalNaoLidas > 0 && (
                <button
                  type="button"
                  onClick={marcarTodasComoLidas}
                  title="Marcar todas como lidas"
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-brand hover:bg-brand/10 transition-colors cursor-pointer"
                >
                  <CheckCheck className="size-3.5" />
                  <span className="hidden sm:inline">Marcar lidas</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setAberto(false)}
                className="rounded-lg p-1 text-muted hover:text-fg hover:bg-surface-2 transition-colors cursor-pointer"
                aria-label="Fechar painel"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Abas do Popover */}
          <div className="flex border-b border-line bg-surface px-3 pt-2 gap-1.5">
            <button
              type="button"
              onClick={() => setAbaAtiva('tarefas')}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2 text-xs font-semibold transition-colors cursor-pointer',
                abaAtiva === 'tarefas'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-fg',
              )}
            >
              <span>Lembretes & Tarefas</span>
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px]',
                  abaAtiva === 'tarefas'
                    ? 'bg-brand/15 text-brand font-bold'
                    : 'bg-surface-2 text-muted',
                )}
              >
                {tarefasPendentes.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAbaAtiva('sistema')}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2 text-xs font-semibold transition-colors cursor-pointer',
                abaAtiva === 'sistema'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-fg',
              )}
            >
              <span>Atualizações</span>
              {versaoNaoLida && (
                <span className="size-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>
          </div>

          {/* Conteúdo das Abas */}
          <div className="max-h-[340px] overflow-y-auto p-3 space-y-2.5">
            {abaAtiva === 'tarefas' && (
              <>
                {tarefasPendentes.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center px-4">
                    <CheckCircle2 className="size-10 text-emerald-500/40 mb-2" />
                    <p className="text-xs font-semibold text-fg">Tudo em dia!</p>
                    <p className="text-[11px] text-muted max-w-[220px] mt-0.5">
                      Você não possui tarefas pendentes ou lembretes agendados para hoje.
                    </p>
                  </div>
                ) : (
                  tarefasPendentes.map((t) => {
                    const atrasada = t.data < hoje;
                    const diasAtraso = atrasada ? Math.max(1, diffDays(t.data, hoje)) : 0;
                    const lida = notificacoesLidas.has(`tarefa-${t.id}`);

                    return (
                      <div
                        key={t.id}
                        className={cn(
                          'group relative flex items-start gap-2 rounded-xl border p-2.5 transition-all hover:border-brand/40',
                          lida ? 'border-line bg-surface/60 opacity-80' : 'border-line/80 bg-surface shadow-xs',
                          atrasada && 'border-red-500/30 bg-red-500/5',
                        )}
                      >
                        {/* Ações Rápidas: Concluir e Excluir espaçados contra toque acidental */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => concluirTarefa(t, e)}
                            title="Marcar como concluída"
                            aria-label={`Concluir tarefa ${t.titulo}`}
                            className="p-1.5 rounded-md text-muted hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors shrink-0 cursor-pointer"
                          >
                            <Circle className="size-4.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => excluirTarefa(t, e)}
                            title="Excluir tarefa"
                            aria-label={`Excluir tarefa ${t.titulo}`}
                            className="p-1.5 rounded-md text-muted/70 hover:text-red-500 hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => irParaTarefas(t)}
                          className="flex-1 min-w-0 text-left flex items-start gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg"
                        >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-semibold text-fg truncate">
                              {t.titulo}
                            </span>
                            {atrasada && (
                              <Badge tone="red" className="text-[9px] py-0 px-1.5 font-bold flex items-center gap-1">
                                <AlertCircle className="size-2.5" />
                                <span>Atrasada ({diasAtraso} {diasAtraso === 1 ? 'dia' : 'dias'})</span>
                              </Badge>
                            )}
                            {t.prioridade === 'alta' && (
                              <Badge tone="red" className="text-[9px] py-0 px-1.5">
                                Urgente
                              </Badge>
                            )}
                          </div>

                          {t.observacoes && (
                            <p className="text-[11px] text-muted line-clamp-1 mt-0.5">
                              {t.observacoes}
                            </p>
                          )}

                          <div className="flex items-center gap-2 text-[10px] text-muted mt-1.5 flex-wrap">
                            {atrasada && (
                              <span className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400">
                                <Calendar className="size-3" />
                                <span>{fmtDateShort(t.data)} ({diasAtraso}d atrás)</span>
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 font-medium">
                              {t.diaInteiro ? (
                                <>
                                  <Sun className="size-3 text-amber-500" />
                                  <span>07:30 (Dia todo)</span>
                                </>
                              ) : (
                                <>
                                  <Clock className="size-3 text-brand" />
                                  <span>{t.horario || '07:30'}</span>
                                </>
                              )}
                            </span>

                            {t.destinatarioTipo === 'todos' ? (
                              <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-medium">
                                <Users className="size-3" />
                                <span>Para todos</span>
                              </span>
                            ) : t.destinatarioNome || t.destinatarioTipo === 'eu' ? (
                              <span className="inline-flex items-center gap-1 text-fg truncate max-w-[120px]">
                                <User className="size-3 text-brand" />
                                <span className="truncate">{t.destinatarioNome || 'Apenas para mim'}</span>
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <ChevronRight className="size-4 text-muted/60 group-hover:text-brand group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                        </button>
                      </div>
                    );
                  })
                )}
              </>
            )}

            {abaAtiva === 'sistema' && versaoRecente && (
              <div className="rounded-xl border border-line bg-surface p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-fg">
                    <History className="size-3.5 text-brand" />
                    <span>Versão {versaoRecente.versao}</span>
                  </span>
                  <Badge tone="green" className="text-[10px]">
                    Mais Recente
                  </Badge>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-fg leading-tight">
                    {versaoRecente.titulo}
                  </h4>
                  <p className="text-[10px] text-muted mt-0.5">
                    Publicada em {versaoRecente.dataPublicacao}
                  </p>
                </div>

                <div className="space-y-1.5 pt-1 border-t border-line/60">
                  {versaoRecente.mudancas.slice(0, 3).map((m, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-[11px] text-muted">
                      <span className="text-brand shrink-0 font-bold">•</span>
                      <span className="line-clamp-2 leading-relaxed">{m.texto}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={irParaAtualizacoes}
                  className="w-full mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand/10 hover:bg-brand/15 text-brand px-3 py-2 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>Ver Guia Completo & Passo a Passo</span>
                  <ExternalLink className="size-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Rodapé do Popover com atalhos */}
          {permissaoNotif === 'denied' && (
            <div className="border-t border-line bg-amber-500/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-300">
              Notificações bloqueadas no navegador. Libere nas configurações do site (ícone de cadeado na barra de endereço) para receber alertas em segundo plano.
            </div>
          )}

          {permissaoNotif === 'default' && (
            <div className="flex items-center justify-between gap-2 border-t border-line bg-brand/5 px-3 py-2 text-[11px]">
              <span className="text-muted">Receber alertas mesmo com o app fechado:</span>
              <button
                type="button"
                onClick={async () => {
                  const p = await requestNotificationPermission();
                  setPermissaoNotif(p);
                  if (p === 'granted') {
                    toast('Notificações Web Push ativadas neste aparelho!');
                  } else if (p === 'denied') {
                    toast('Permissão bloqueada pelo navegador. Libere nas configurações do site.', 'error');
                  }
                }}
                className="shrink-0 rounded-lg bg-brand-solid px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-brand-solid-hover transition-colors cursor-pointer"
              >
                Ativar agora
              </button>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-line bg-surface-2/50 px-3 py-2 text-[11px]">
            <button
              type="button"
              onClick={irParaConfigNotificacoes}
              className="inline-flex items-center gap-1 text-muted hover:text-fg transition-colors cursor-pointer"
            >
              <Settings className="size-3.5" />
              <span>Configurações</span>
            </button>

            <button
              type="button"
              onClick={() => irParaTarefas()}
              className="inline-flex items-center gap-1 font-semibold text-brand hover:underline cursor-pointer"
            >
              <span>Ver todas as tarefas</span>
              <ChevronRight className="size-3" />
            </button>
          </div>
        </div>
      )}
    </div>

    <Dialog
      open={!!tarefaParaExcluir}
      onClose={() => setTarefaParaExcluir(null)}
      title="Excluir Tarefa?"
    >
      {tarefaParaExcluir && (
        <div className="space-y-4">
          <p className="text-sm text-muted">
            Deseja realmente excluir a tarefa <strong className="text-fg">"{tarefaParaExcluir.titulo}"</strong>? Esta ação não pode ser desfeita.
          </p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setTarefaParaExcluir(null)}>
              Cancelar
            </Button>
            <Button type="button" variant="danger" onClick={confirmarExclusaoTarefa}>
              Excluir Tarefa
            </Button>
          </div>
        </div>
      )}
    </Dialog>
    </>
  );
}
