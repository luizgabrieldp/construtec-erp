import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link, Navigate } from 'react-router-dom';
import { ShieldCheck, HardHat, ArrowRight, AlertCircle, KeyRound, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ThemeSwitcher } from '@/components/layout/Switchers';
import { Button, Input, Field, Badge } from '@/components/ui';
import { useAuth } from '@/data/auth';
import { toast } from '@/components/ui/Toast';

export function CadastroPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { usuarioAtual, validarConvite, cadastrarComConvite, convites } = useAuth();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const conviteQuery = searchParams.get('convite') || '';
  const [codigo, setCodigo] = useState(conviteQuery);
  const [conviteVerificado, setConviteVerificado] = useState(() =>
    conviteQuery ? validarConvite(conviteQuery) : null
  );

  const [nome, setNome] = useState('');
  const [emailOuLogin, setEmailOuLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  // Se já houver convite na URL ao carregar ou assim que sincronizar da nuvem, valida imediatamente
  useEffect(() => {
    if (conviteQuery) {
      const c = validarConvite(conviteQuery);
      setConviteVerificado(c);
      if (!c) {
        setErro('O código de convite informado na URL é inválido ou já foi utilizado.');
      } else {
        setErro(null);
      }
    }
  }, [conviteQuery, validarConvite, convites]);

  if (usuarioAtual && !sucesso) {
    return <Navigate to="/" replace />;
  }

  const handleValidarCodigo = (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    const c = validarConvite(codigo);
    if (!c) {
      setErro('Código de convite não encontrado ou já expirado/utilizado.');
      setConviteVerificado(null);
    } else {
      setConviteVerificado(c);
      setErro(null);
    }
  };

  const handleSubmitCadastro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (carregando) return;
    setErro(null);

    if (!conviteVerificado) {
      setErro('Valide o código de convite antes de continuar.');
      return;
    }

    if (!nome.trim() || !emailOuLogin.trim() || !senha.trim()) {
      setErro('Preencha todos os campos obrigatórios.');
      return;
    }

    if (senha !== confirmarSenha) {
      setErro('As senhas informadas não coincidem.');
      return;
    }

    if (senha.trim().length < 8) {
      setErro('A senha deve ter no mínimo 8 caracteres.');
      return;
    }

    setCarregando(true);
    try {
      const resultado = await cadastrarComConvite(conviteVerificado.codigo, {
        nome,
        emailOuLogin,
        senha,
      });

      if (resultado.ok) {
        setSucesso(true);
        toast('Cadastro concluído com sucesso! Bem-vindo à CONSTRUTEC.', 'success');
        redirectTimerRef.current = setTimeout(() => {
          navigate('/');
        }, 1000);
      } else {
        setErro(resultado.error || 'Erro ao realizar cadastro.');
      }
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-center bg-bg px-4 py-8 relative">
      <div className="fixed right-4 top-[calc(env(safe-area-inset-top,0px)+1rem)] z-10">
        <ThemeSwitcher />
      </div>
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-line border-t-4 border-t-brand-solid bg-surface p-7 sm:p-8 shadow-xl">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <Logo size="lg" />
            </div>
            <h1 className="text-xl font-bold text-fg tracking-tight">Ativar Convite de Acesso</h1>
            <p className="text-xs text-muted mt-1">
              Cadastre suas credenciais para acessar o ambiente corporativo
            </p>
          </div>

          {erro && (
            <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-500">
              <AlertCircle className="size-4 shrink-0 mt-0.5" />
              <span>{erro}</span>
            </div>
          )}

          {sucesso ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle2 className="size-12 text-emerald-500 mx-auto" />
              <h2 className="text-base font-bold text-fg">Conta criada com sucesso!</h2>
              <p className="text-xs text-muted">Redirecionando para o sistema...</p>
            </div>
          ) : !conviteVerificado ? (
            /* Passo 1: Informar código do convite caso não validado */
            <form onSubmit={handleValidarCodigo} className="space-y-4">
              <Field label="Código do Convite">
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted pointer-events-none" />
                  <Input
                    required
                    autoFocus
                    placeholder="Ex.: ADM-X8K9L2 ou OBRA2026"
                    value={codigo}
                    onChange={(e) => {
                      setCodigo(e.target.value.toUpperCase());
                      if (erro) setErro(null);
                    }}
                    className="pl-9 font-mono uppercase"
                  />
                </div>
              </Field>

              <Button type="submit" className="w-full" icon={<ArrowRight className="size-4" />}>
                Verificar Convite
              </Button>
            </form>
          ) : (
            /* Passo 2: Formulário de cadastro com o papel já fixado e não editável */
            <form onSubmit={handleSubmitCadastro} className="space-y-4">
              {/* Papel Atribuído (Fixo e Não Editável) */}
              <div className="rounded-2xl border border-line bg-surface-2/60 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted">Nível de Acesso Atribuído:</span>
                  <div className="flex items-center gap-1.5">
                    {conviteVerificado.perfil === 'admin' ? (
                      <Badge tone="orange" className="gap-1 px-2.5 py-1 text-xs">
                        <ShieldCheck className="size-3.5" />
                        Administrador
                      </Badge>
                    ) : (
                      <Badge tone="amber" className="gap-1 px-2.5 py-1 text-xs">
                        <HardHat className="size-3.5" />
                        Encarregado da Obra
                      </Badge>
                    )}
                  </div>
                </div>
                <p className="text-[11px] text-muted mt-2">
                  Papel definido pelo convite ({conviteVerificado.codigo}). Não pode ser alterado pelo convidado.
                </p>
              </div>

              <Field label="Nome Completo">
                <Input
                  name="name"
                  autoComplete="name"
                  required
                  autoFocus
                  placeholder="Seu nome completo"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                />
              </Field>

              <Field label="Login ou E-mail para Acesso">
                <Input
                  name="username"
                  autoComplete="username"
                  required
                  placeholder="login.usuario ou email@empresa.com"
                  value={emailOuLogin}
                  onChange={(e) => setEmailOuLogin(e.target.value)}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Senha (mín. 8 caracteres)">
                  <div className="relative">
                    <Input
                      name="new-password"
                      type={mostrarSenha ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={8}
                      required
                      placeholder="Mínimo 8 caracteres"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha((v) => !v)}
                      aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-fg cursor-pointer"
                    >
                      {mostrarSenha ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </Field>

                <Field label="Confirmar Senha">
                  <Input
                    name="confirm-password"
                    type={mostrarSenha ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={8}
                    required
                    placeholder="Repita a senha"
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                  />
                </Field>
              </div>

              <Button type="submit" disabled={carregando} className="w-full mt-2" icon={<ArrowRight className="size-4" />}>
                {carregando ? 'Concluindo cadastro...' : 'Concluir Cadastro e Acessar'}
              </Button>
            </form>
          )}

          <div className="mt-6 text-center pt-4 border-t border-line">
            <Link to="/login" className="text-xs font-semibold text-muted hover:text-fg hover:underline">
              Já possui uma conta? Voltar para o Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
