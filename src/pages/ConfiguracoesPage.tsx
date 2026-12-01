import { useState, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  User,
  Users,
  KeyRound,
  Copy,
  Check,
  Bell,
  Building2,
  Smartphone,
  Globe,
  LogOut,
  CheckCircle2,
  ShieldCheck,
  HardHat,
  History,
  Download,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, Field, Input, SegmentedTabs, Select, PageHeader } from '@/components/ui';
import { toast } from '@/components/ui/Toast';
import { ThemeSwitcher } from '@/components/layout/Switchers';
import { useQuick } from '@/components/layout/quick';
import { useAuth } from '@/data/auth';
import { useData, useErp } from '@/data/store';
import { useIsAdmin } from '@/hooks';
import { fmtDate } from '@/lib/format';
import {
  getNotificationPermission,
  requestNotificationPermission,
  sendNotification,
  testarNotificacaoSegundoPlano,
} from '@/lib/notifications';
import type { Perfil } from '@/domain/types';

import { AtualizacoesTab } from '@/features/atualizacoes/AtualizacoesTab';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type TabConfig = 'perfil' | 'empresa' | 'usuarios' | 'notificacoes' | 'atualizacoes';

const TABS_VALIDAS: TabConfig[] = ['perfil', 'empresa', 'usuarios', 'notificacoes', 'atualizacoes'];

export function ConfiguracoesPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const data = useData();
  const atualizarConfig = useErp((s) => s.atualizarConfig);
  const openQuick = useQuick((s) => s.open);
  const { usuarioAtual, usuarios, convites, atualizarPerfil, criarConvite, alternarStatusUsuario } = useAuth();
  const isAdmin = useIsAdmin();

  const abaInicialParam = searchParams.get('aba') as TabConfig | null;
  const abaInicialState = (location.state as { tab?: TabConfig } | null)?.tab;
  const abaInicial =
    abaInicialParam && TABS_VALIDAS.includes(abaInicialParam)
      ? abaInicialParam
      : abaInicialState && TABS_VALIDAS.includes(abaInicialState)
      ? abaInicialState
      : 'perfil';

  const [abaAtiva, setAbaAtiva] = useState<TabConfig>(abaInicial);

  // Suporte a redirecionamento direto para abas (ex: via popover de notificações ou query ?aba=)
  useEffect(() => {
    const queryTab = searchParams.get('aba') as TabConfig | null;
    if (queryTab && TABS_VALIDAS.includes(queryTab)) {
      setAbaAtiva(queryTab);
      return;
    }
    const stateTab = (location.state as { tab?: TabConfig } | null)?.tab;
    if (stateTab && TABS_VALIDAS.includes(stateTab)) {
      setAbaAtiva(stateTab);
    }
  }, [location.state, searchParams]);

  // Garante que o encarregado nunca caia em abas restritas ao administrador
  useEffect(() => {
    if (!isAdmin && (abaAtiva === 'usuarios' || abaAtiva === 'empresa')) {
      setAbaAtiva('perfil');
    }
  }, [isAdmin, abaAtiva]);

  // Estados Dados da Empresa (Admin)
  const detalhes = data.config.empresaDetalhes;
  const [empNomeFantasia, setEmpNomeFantasia] = useState(detalhes?.nomeFantasia || data.config.empresa || 'CONSTRUTEC');
  const [empRazaoSocial, setEmpRazaoSocial] = useState(detalhes?.razaoSocial || '');
  const [empCnpj, setEmpCnpj] = useState(detalhes?.cnpj || '');
  const [empEndereco, setEmpEndereco] = useState(detalhes?.endereco || '');
  const [empCidadeUf, setEmpCidadeUf] = useState(detalhes?.cidadeUf || detalhes?.cidade || '');
  const [empTelefone, setEmpTelefone] = useState(detalhes?.telefone || '');

  useEffect(() => {
    const det = data.config.empresaDetalhes;
    setEmpNomeFantasia(det?.nomeFantasia || data.config.empresa || 'CONSTRUTEC');
    setEmpRazaoSocial(det?.razaoSocial || '');
    setEmpCnpj(det?.cnpj || '');
    setEmpEndereco(det?.endereco || '');
    setEmpCidadeUf(det?.cidadeUf || det?.cidade || '');
    setEmpTelefone(det?.telefone || '');
  }, [data.config.empresa, data.config.empresaDetalhes]);

  // Estados Meu Perfil
  const [nomePerfil, setNomePerfil] = useState(usuarioAtual?.nome || '');
  const [loginPerfil, setLoginPerfil] = useState(usuarioAtual?.emailOuLogin || '');
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');

  useEffect(() => {
    if (usuarioAtual) {
      setNomePerfil(usuarioAtual.nome);
      setLoginPerfil(usuarioAtual.emailOuLogin);
    }
  }, [usuarioAtual?.id, usuarioAtual?.nome, usuarioAtual?.emailOuLogin]);

  // Estados Gerador de Convite
  const [perfilConvite, setPerfilConvite] = useState<Perfil>('encarregado');
  const [ultimoConviteGerado, setUltimoConviteGerado] = useState<string | null>(null);
  const [linkCopiado, setLinkCopiado] = useState(false);

  // Estados Notificações & PWA
  const [notifPermissao, setNotifPermissao] = useState(getNotificationPermission());
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPromptEvent(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstallPromptEvent(null);
      toast('CONSTRUTEC instalado neste dispositivo!', 'success');
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleSalvarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomePerfil.trim() || !loginPerfil.trim()) {
      toast('Nome e Login são obrigatórios.', 'error');
      return;
    }
    const res = await atualizarPerfil({
      nome: nomePerfil,
      emailOuLogin: loginPerfil,
      senhaAtual: senhaAtual.trim() || undefined,
      senha: novaSenha.trim() || undefined,
    });
    if (!res.ok) {
      toast(res.error || 'Erro ao atualizar perfil.', 'error');
      return;
    }
    setSenhaAtual('');
    setNovaSenha('');
    toast('Perfil atualizado com sucesso!', 'success');
  };

  const handleLogout = () => {
    openQuick('logout');
  };

  const handleGerarConvite = () => {
    if (!isAdmin) return;
    const res = criarConvite(perfilConvite);
    if (!res.ok) {
      toast(res.error, 'error');
      return;
    }
    const linkCompleto = `${window.location.origin}/cadastro?convite=${res.convite.codigo}`;
    setUltimoConviteGerado(linkCompleto);
    setLinkCopiado(false);
    toast(`Convite para ${perfilConvite === 'admin' ? 'Administrador' : 'Encarregado'} gerado!`, 'success');
  };

  const handleSalvarEmpresa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const nomeLimpo = empNomeFantasia.trim() || 'CONSTRUTEC';
    atualizarConfig({
      empresa: nomeLimpo,
      empresaDetalhes: {
        nomeFantasia: nomeLimpo,
        nome: nomeLimpo,
        razaoSocial: empRazaoSocial.trim() || undefined,
        cnpj: empCnpj.trim() || undefined,
        endereco: empEndereco.trim() || undefined,
        cidadeUf: empCidadeUf.trim() || undefined,
        cidade: empCidadeUf.trim() || undefined,
        telefone: empTelefone.trim() || undefined,
      },
    });
    toast('Dados da empresa salvos! Eles serão aplicados aos recibos e impressões.', 'success');
  };

  const handleCopiarLink = async (url: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        throw new Error('Clipboard indisponível');
      }
      setLinkCopiado(true);
      toast('Link copiado para a área de transferência!', 'success');
      setTimeout(() => setLinkCopiado(false), 2500);
    } catch {
      toast('Não foi possível copiar automaticamente. Selecione o link e copie manualmente.', 'error');
    }
  };

  const handlePedirNotificacao = async () => {
    const p = await requestNotificationPermission();
    setNotifPermissao(p);
    if (p === 'granted') {
      toast('Permissão de notificações concedida!', 'success');
    } else {
      toast('Permissão de notificações recusada ou bloqueada no navegador.', 'error');
    }
  };

  const handleTestarNotificacao = async () => {
    let perm = getNotificationPermission();
    setNotifPermissao(perm);
    if (perm !== 'granted') {
      perm = await requestNotificationPermission();
      setNotifPermissao(perm);
    }
    const enviada = await sendNotification('CONSTRUTEC ERP - Notificação de Teste', {
      body: 'O serviço de alertas e lembretes de canteiro está operando normalmente!',
    });
    if (enviada) {
      toast('Notificação de teste disparada!', 'success');
    } else {
      toast('Permita as notificações no navegador antes de disparar o teste.', 'error');
    }
  };

  const handleInstalarPwa = async () => {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    await installPromptEvent.userChoice.catch(() => null);
    setInstallPromptEvent(null);
  };

  const handleTestarSegundoPlano = async () => {
    let p = notifPermissao;
    if (p !== 'granted') {
      p = await requestNotificationPermission();
      setNotifPermissao(p);
      if (p !== 'granted') {
        toast('Permissão de notificações necessária para testar o recebimento.', 'error');
        return;
      }
    }
    await testarNotificacaoSegundoPlano(3000);
  };

  return (
    <>
      <PageHeader
        title="Configurações do Sistema"
        subtitle="Meu perfil, credenciais de acesso e notificações do canteiro"
        actions={
          <Button variant="ghost" className="text-red-500 hover:bg-red-500/10" icon={<LogOut className="size-4" />} onClick={handleLogout}>
            Sair da Conta
          </Button>
        }
      />

      {/* Navegação entre Abas */}
      <div className="mb-6">
        <SegmentedTabs<TabConfig>
          value={abaAtiva}
          onChange={setAbaAtiva}
          items={[
            { id: 'perfil', label: 'Meu Perfil', icon: <User className="size-4" /> },
            ...(isAdmin
              ? [
                  { id: 'empresa' as TabConfig, label: 'Dados da Empresa', icon: <Building2 className="size-4" /> },
                  { id: 'usuarios' as TabConfig, label: 'Gestão de Usuários & Convites', icon: <Users className="size-4" /> },
                ]
              : []),
            { id: 'notificacoes', label: 'Notificações & PWA', icon: <Bell className="size-4" /> },
            { id: 'atualizacoes', label: 'Atualizações', icon: <History className="size-4" /> },
          ]}
        />
      </div>

      {/* CONTEÚDO DAS ABAS */}

      {/* ABA 0: ATUALIZAÇÕES DO SISTEMA */}
      {abaAtiva === 'atualizacoes' && <AtualizacoesTab />}

      {/* ABA 1: MEU PERFIL */}
      {abaAtiva === 'perfil' && (
        <div className="grid gap-6 max-w-2xl">
          <Card>
            <CardHeader
              title="Informações da Minha Conta"
              subtitle="Gerencie seus dados de acesso e credenciais"
              action={
                <Badge tone={isAdmin ? 'orange' : 'amber'}>
                  {isAdmin ? 'Administrador' : 'Encarregado da Obra'}
                </Badge>
              }
            />

            <form onSubmit={handleSalvarPerfil} className="p-5 space-y-4">
              <div className="rounded-xl border border-line bg-surface-2 p-3.5 text-xs text-muted space-y-1">
                <div className="font-semibold text-fg flex items-center gap-1.5">
                  {isAdmin ? <ShieldCheck className="size-4 text-brand" /> : <HardHat className="size-4 text-amber-500" />}
                  <span>Nível de Acesso: {isAdmin ? 'Administrador' : 'Encarregado da Obra'}</span>
                </div>
                <p className="leading-relaxed">
                  {isAdmin
                    ? 'Você possui permissões administrativas completas, podendo gerenciar usuários, emitir convites e acompanhar a folha de pagamento.'
                    : 'Sua conta possui acesso operacional ao canteiro de obras (apontamento de presenças, tarefas e obras). A gestão de usuários e acesso financeiro são restritos ao Administrador.'}
                </p>
              </div>

              <Field label="Nome Completo">
                <Input
                  required
                  value={nomePerfil}
                  onChange={(e) => setNomePerfil(e.target.value)}
                  placeholder="Seu nome"
                />
              </Field>

              <Field label="Login ou E-mail">
                <Input
                  required
                  value={loginPerfil}
                  onChange={(e) => setLoginPerfil(e.target.value)}
                  placeholder="login ou email"
                />
              </Field>

              <Field label="Senha Atual (necessária para alterar login ou senha)">
                <Input
                  type="password"
                  autoComplete="current-password"
                  value={senhaAtual}
                  onChange={(e) => setSenhaAtual(e.target.value)}
                  placeholder="Informe sua senha atual se for alterar login ou senha"
                />
              </Field>

              <Field label="Nova Senha (mínimo 8 caracteres; deixe em branco para manter a atual)">
                <Input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  placeholder="Nova senha (opcional)"
                />
              </Field>

              <div className="pt-2 flex items-center justify-end">
                <Button type="submit">Salvar Alterações</Button>
              </div>
            </form>
          </Card>

          <Card>
            <CardHeader title="Aparência do Painel" subtitle="Defina o tema da interface para este dispositivo" />
            <div className="flex items-center justify-between p-5">
              <span className="text-sm font-medium text-fg">Modo de Exibição</span>
              <ThemeSwitcher />
            </div>
          </Card>
        </div>
      )}

      {/* ABA EMPRESA: DADOS DA EMPRESA (ADMIN EXCLUSIVO) */}
      {isAdmin && abaAtiva === 'empresa' && (
        <div className="grid gap-6 max-w-2xl">
          <Card>
            <CardHeader
              title="Dados da Empresa"
              subtitle="Informações exibidas automaticamente nos recibos de folha, contratos e documentos para impressão"
              action={<Building2 className="size-5 text-brand" />}
            />
            <form onSubmit={handleSalvarEmpresa} className="p-5 space-y-4">
              <Field label="Nome Fantasia / Identificação no Sistema">
                <Input
                  required
                  value={empNomeFantasia}
                  onChange={(e) => setEmpNomeFantasia(e.target.value)}
                  placeholder="Ex.: CONSTRUTEC ENGENHARIA"
                />
              </Field>

              <Field label="Razão Social">
                <Input
                  value={empRazaoSocial}
                  onChange={(e) => setEmpRazaoSocial(e.target.value)}
                  placeholder="Ex.: Construtec Engenharia e Obras Ltda"
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="CNPJ">
                  <Input
                    value={empCnpj}
                    onChange={(e) => setEmpCnpj(e.target.value)}
                    placeholder="00.000.000/0001-00"
                  />
                </Field>
                <Field label="Telefone / Contato">
                  <Input
                    value={empTelefone}
                    onChange={(e) => setEmpTelefone(e.target.value)}
                    placeholder="(00) 90000-0000"
                  />
                </Field>
              </div>

              <Field label="Endereço">
                <Input
                  value={empEndereco}
                  onChange={(e) => setEmpEndereco(e.target.value)}
                  placeholder="Rua, número, bairro"
                />
              </Field>

              <Field label="Cidade / UF (exibida em recibos e cabeçalhos)">
                <Input
                  value={empCidadeUf}
                  onChange={(e) => setEmpCidadeUf(e.target.value)}
                  placeholder="Ex.: Petrolina - PE"
                />
              </Field>

              <div className="pt-2 flex justify-end">
                <Button type="submit" icon={<CheckCircle2 className="size-4" />}>
                  Salvar Dados da Empresa
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* ABA 2: GESTÃO DE USUÁRIOS & CONVITES (ADMIN EXCLUSIVO) */}
      {isAdmin && abaAtiva === 'usuarios' && (
        <div className="space-y-6">
          {/* Gerador de Convite */}
          <Card>
            <CardHeader
              title="Gerador de Links de Convite"
              subtitle="Gere links com papéis pré-definidos para convidar encarregados ou outros administradores"
              action={<KeyRound className="size-5 text-brand" />}
            />
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div className="sm:col-span-2">
                  <Field label="Perfil do Convidado">
                    <Select
                      value={perfilConvite}
                      onChange={(e) => setPerfilConvite(e.target.value as Perfil)}
                    >
                      <option value="encarregado">Encarregado da Obra (Acesso operacional)</option>
                      <option value="admin">Administrador (Acesso total)</option>
                    </Select>
                  </Field>
                </div>
                <Button icon={<KeyRound className="size-4" />} onClick={handleGerarConvite}>
                  Gerar Link de Convite
                </Button>
              </div>

              {ultimoConviteGerado && (
                <div className="rounded-xl border border-brand/30 bg-brand/5 p-4 space-y-2">
                  <span className="text-xs font-semibold text-brand">Link de Convite Gerado:</span>
                  <div className="flex items-center gap-2">
                    <Input readOnly value={ultimoConviteGerado} className="font-mono bg-surface" />
                    <Button
                      variant={linkCopiado ? 'primary' : 'secondary'}
                      icon={linkCopiado ? <Check className="size-4" /> : <Copy className="size-4" />}
                      onClick={() => handleCopiarLink(ultimoConviteGerado)}
                    >
                      {linkCopiado ? 'Copiado!' : 'Copiar'}
                    </Button>
                  </div>
                  <p className="text-[11px] text-muted">
                    Envie este link via WhatsApp para o novo colaborador se cadastrar. O papel já estará fixado.
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Listagem de Convites */}
          <Card>
            <CardHeader
              title="Histórico de Convites de Acesso"
              subtitle="Convites disponíveis e utilizados"
              action={
                <span className="text-xs text-muted font-medium">
                  {convites.filter((c) => !c.usado).length} disponíveis / {convites.length} total
                </span>
              }
            />
            <div className="divide-y divide-line max-h-72 overflow-y-auto">
              {convites.map((c) => {
                const link = `${window.location.origin}/cadastro?convite=${c.codigo}`;
                return (
                  <div key={c.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-fg bg-surface-2 px-2.5 py-1 rounded-lg border border-line">
                        {c.codigo}
                      </span>
                      <Badge tone={c.perfil === 'admin' ? 'orange' : 'amber'}>
                        {c.perfil === 'admin' ? 'Administrador' : 'Encarregado'}
                      </Badge>
                      <span className="text-muted text-[11px]">
                        Criado em {fmtDate(c.criadoEm.slice(0, 10))}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {c.usado ? (
                        <Badge tone="neutral" className="gap-1">
                          <CheckCircle2 className="size-3 text-emerald-500" />
                          <span>Utilizado por {c.usadoPor || 'Usuário'}</span>
                        </Badge>
                      ) : (
                        <>
                          <Badge tone="green">Disponível</Badge>
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={<Copy className="size-3" />}
                            onClick={() => handleCopiarLink(link)}
                          >
                            Copiar Link
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
              {!convites.length && (
                <div className="p-8 text-center text-xs text-muted">Nenhum convite gerado até o momento.</div>
              )}
            </div>
          </Card>

          {/* Listagem de Usuários */}
          <Card>
            <CardHeader
              title="Usuários Cadastrados"
              subtitle="Colaboradores com acesso ativo ao sistema"
              action={<Badge tone="blue">{usuarios.length} usuários</Badge>}
            />
            <div className="divide-y divide-line max-h-80 overflow-y-auto">
              {usuarios.map((u) => {
                const isProprio = u.id === usuarioAtual?.id;
                return (
                  <div key={u.id} className="flex items-center justify-between p-4 gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-fg truncate">{u.nome}</span>
                        {isProprio && (
                          <span className="rounded-md bg-brand/10 text-brand px-1.5 py-0.5 text-[10px] font-bold">
                            Você
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-muted mt-0.5">
                        Login: <span className="font-mono text-fg">{u.emailOuLogin}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Badge tone={u.perfil === 'admin' ? 'orange' : 'amber'}>
                        {u.perfil === 'admin' ? 'Administrador' : 'Encarregado'}
                      </Badge>

                      <Badge tone={u.ativo ? 'green' : 'red'}>
                        {u.ativo ? 'Ativo' : 'Inativo'}
                      </Badge>

                      {!isProprio && isAdmin && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (!isAdmin) return;
                            const res = alternarStatusUsuario(u.id);
                            if (!res.ok) {
                              toast(res.error || 'Erro ao alterar status.', 'error');
                              return;
                            }
                            toast(`Status de ${u.nome} alterado.`);
                          }}
                        >
                          {u.ativo ? 'Desativar' : 'Ativar'}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* ABA 3: NOTIFICAÇÕES & PWA */}
      {abaAtiva === 'notificacoes' && (
        <div className="space-y-6">
          {/* Status e Controles de Notificação */}
          <Card>
            <CardHeader
              title="Permissões de Notificações"
              subtitle="Permita que o navegador envie avisos de tarefas e lembretes da obra"
              action={<Bell className="size-5 text-brand" />}
            />
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2 p-3.5">
                <div>
                  <div className="text-xs font-semibold text-fg">Status no Navegador:</div>
                  <div className="text-[11px] text-muted">
                    {notifPermissao === 'granted'
                      ? 'Notificações habilitadas e ativas'
                      : notifPermissao === 'denied'
                      ? 'Notificações bloqueadas pelo navegador'
                      : notifPermissao === 'unsupported'
                      ? 'Navegador não possui suporte nativo'
                      : 'Permissão pendente de autorização'}
                  </div>
                </div>

                <Badge
                  tone={
                    notifPermissao === 'granted'
                      ? 'green'
                      : notifPermissao === 'denied'
                      ? 'red'
                      : 'amber'
                  }
                >
                  {notifPermissao === 'granted'
                    ? 'Concedida'
                    : notifPermissao === 'denied'
                    ? 'Bloqueada'
                    : notifPermissao === 'unsupported'
                    ? 'Indisponível'
                    : 'Pendente'}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-2">
                {notifPermissao !== 'granted' && (
                  <Button icon={<Bell className="size-4" />} onClick={handlePedirNotificacao}>
                    Solicitar Permissão
                  </Button>
                )}
                <Button variant="secondary" icon={<CheckCircle2 className="size-4" />} onClick={handleTestarNotificacao}>
                  Disparar Notificação de Teste
                </Button>
              </div>

              <div className="rounded-xl border border-line bg-surface-2/40 p-3 text-xs text-muted space-y-1">
                <p className="font-medium text-fg">Como o CONSTRUTEC entrega seus alertas (Web Push VAPID):</p>
                <p>
                  • <strong>Segunda a Sexta às 07:30 (Resumo Matinal):</strong> Lembra de apontar a presença dos funcionários e resume as tarefas atrasadas e do dia inteiro.
                </p>
                <p>
                  • <strong>Horários Específicos (HH:mm) e Fins de Semana:</strong> Dispara alertas exatos no horário programado da atividade (sábado e domingo notificam apenas tarefas agendadas para o fim de semana), mesmo com a página ou navegador fechados.
                </p>
              </div>
            </div>
          </Card>

          {/* Card Consolidado: Notificações no Celular & Instalação como Aplicativo (PWA) */}
          <Card className="border-brand/30 bg-surface">
            <CardHeader
              title="Notificações em Segundo Plano & Instalação como App (PWA)"
              subtitle="Configure o aplicativo no celular ou computador para receber alertas nativos com a tela bloqueada"
              action={<Smartphone className="size-5 text-brand" />}
            />
            <div className="p-5 space-y-4 text-xs">
              {installPromptEvent && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-fg flex items-center gap-1.5">
                      <Download className="size-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Instalação direta disponível neste dispositivo</span>
                    </div>
                    <p className="text-[11px] text-muted">
                      Instale o CONSTRUTEC como aplicativo independente para acesso rápido e melhor entrega de notificações.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={handleInstalarPwa}
                    icon={<Download className="size-4" />}
                    className="w-full sm:w-auto shrink-0"
                  >
                    Instalar Aplicativo
                  </Button>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-3">
                {/* iPhone / iOS */}
                <div className="rounded-xl border border-line bg-surface-2/60 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-fg">
                      <Smartphone className="size-4 text-brand" />
                      <span>iPhone / iPad (iOS)</span>
                    </div>
                    <Badge tone="amber" className="text-[10px]">Safari PWA</Badge>
                  </div>
                  <p className="text-muted leading-relaxed">
                    No iOS (16.4+), alertas com tela bloqueada exigem instalar o app na Tela de Início pelo Safari.
                  </p>
                  <ol className="list-decimal list-inside text-[11px] text-muted space-y-1">
                    <li>Abra o link no <strong>Safari</strong> e toque em <strong>Compartilhar</strong>.</li>
                    <li>Selecione <strong>"Adicionar à Tela de Início"</strong>.</li>
                    <li>Abra o app pelo ícone instalado e autorize os avisos.</li>
                  </ol>
                </div>

                {/* Android / Chrome */}
                <div className="rounded-xl border border-line bg-surface-2/60 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-fg">
                      <Smartphone className="size-4 text-emerald-500" />
                      <span>Android (Chrome / Edge)</span>
                    </div>
                    <Badge tone="green" className="text-[10px]">Suporte Nativo</Badge>
                  </div>
                  <p className="text-muted leading-relaxed">
                    O Android entrega alertas Web Push pelo Service Worker mesmo com navegador fechado ou app em segundo plano.
                  </p>
                  <ol className="list-decimal list-inside text-[11px] text-muted space-y-1">
                    <li>Toque em <strong>"Solicitar Permissão"</strong> acima e autorize.</li>
                    <li>No menu do Chrome (3 pontos), toque em <strong>"Instalar aplicativo"</strong>.</li>
                    <li>Evite restrição agressiva de bateria para o navegador.</li>
                  </ol>
                </div>

                {/* Desktop */}
                <div className="rounded-xl border border-line bg-surface-2/60 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-fg">
                      <Globe className="size-4 text-sky-500" />
                      <span>Computador (Mac / Windows)</span>
                    </div>
                    <Badge tone="blue" className="text-[10px]">Desktop App</Badge>
                  </div>
                  <p className="text-muted leading-relaxed">
                    Receba alertas mesmo com a aba fechada e abra o sistema em janela própria.
                  </p>
                  <ol className="list-decimal list-inside text-[11px] text-muted space-y-1">
                    <li>Clique no ícone de instalação na barra de endereço do Chrome/Edge.</li>
                    <li>Mantenha as notificações do navegador autorizadas no sistema operacional.</li>
                  </ol>
                </div>
              </div>

              {/* Botão Testar Notificação Agora */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-brand/20 bg-brand/5 p-4">
                <div className="space-y-0.5">
                  <div className="font-semibold text-fg flex items-center gap-1.5">
                    <Bell className="size-4 text-brand" />
                    <span>Testar Notificação em Segundo Plano</span>
                  </div>
                  <p className="text-[11px] text-muted">
                    Agenda um alerta em 3 segundos via Service Worker. Bloqueie a tela ou mude de janela para validar o recebimento.
                  </p>
                </div>

                <Button
                  onClick={handleTestarSegundoPlano}
                  icon={<Bell className="size-4" />}
                  className="w-full sm:w-auto shrink-0"
                >
                  Testar Notificação Agora
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
