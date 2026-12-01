import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { ShieldCheck, HardHat, Lock, User, ArrowRight, AlertCircle, KeyRound, Eye, EyeOff } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ThemeSwitcher } from '@/components/layout/Switchers';
import { Button, Input, Field } from '@/components/ui';
import { useAuth } from '@/data/auth';
import { toast } from '@/components/ui/Toast';

export function LoginPage() {
  const navigate = useNavigate();
  const { usuarioAtual, login, loginRapido } = useAuth();

  const [loginInput, setLoginInput] = useState('');
  const [senhaInput, setSenhaInput] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  // Se já estiver logado, redireciona para a raiz
  if (usuarioAtual) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!loginInput.trim() || !senhaInput.trim()) {
      setErro('Preencha seu login/e-mail e senha.');
      return;
    }

    setCarregando(true);
    try {
      const resultado = await login(loginInput, senhaInput);
      if (resultado.ok) {
        toast('Login realizado com sucesso!', 'success');
        navigate('/');
      } else {
        setErro(resultado.error || 'Credenciais inválidas.');
      }
    } finally {
      setCarregando(false);
    }
  };

  const handleDemo = (perfil: 'admin' | 'encarregado') => {
    const res = loginRapido(perfil);
    if (res.ok) {
      toast(`Conectado como ${perfil === 'admin' ? 'Administrador' : 'Encarregado'}!`, 'success');
      navigate('/');
    } else {
      setErro(res.error || 'Acesso rápido indisponível.');
    }
  };

  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-center bg-bg px-4 py-8 relative">
      <div className="fixed right-4 top-[calc(env(safe-area-inset-top,0px)+1rem)] z-10">
        <ThemeSwitcher />
      </div>
      <div className="w-full max-w-md">
        {/* Card Principal */}
        <div className="rounded-2xl border border-line border-t-4 border-t-brand-solid bg-surface p-7 sm:p-8 shadow-xl">
          {/* Logo e Cabeçalho */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Logo size="lg" />
            </div>
            <h1 className="text-xl font-bold text-fg tracking-tight">Acesso ao Sistema</h1>
            <p className="text-xs text-muted mt-1">
              Gestão de Obras, Canteiro, Equipes & Folha
            </p>
          </div>

          {/* Mensagem de Erro */}
          {erro && (
            <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="size-4 shrink-0 mt-0.5" />
              <span>{erro}</span>
            </div>
          )}

          {/* Formulário de Login */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Login ou E-mail">
              <div className="relative">
                <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted pointer-events-none" />
                <Input
                  name="username"
                  autoComplete="username"
                  required
                  autoFocus
                  placeholder="Seu usuário ou e-mail"
                  value={loginInput}
                  onChange={(e) => {
                    setLoginInput(e.target.value);
                    if (erro) setErro(null);
                  }}
                  className="pl-9"
                />
              </div>
            </Field>

            <Field label="Senha">
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted pointer-events-none" />
                <Input
                  name="password"
                  type={mostrarSenha ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={senhaInput}
                  onChange={(e) => {
                    setSenhaInput(e.target.value);
                    if (erro) setErro(null);
                  }}
                  className="pl-9 pr-10"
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

            <Button
              type="submit"
              disabled={carregando}
              className="w-full mt-2"
              icon={<ArrowRight className="size-4" />}
            >
              {carregando ? 'Entrando...' : 'Entrar no Sistema'}
            </Button>
          </form>

          {import.meta.env.DEV && (
            <>
              {/* Divisor */}
              <div className="relative my-6 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-line" />
                </div>
                <span className="relative bg-surface px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Ou acesse demonstração
                </span>
              </div>

              {/* Atalhos Rápidos para Demonstração */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDemo('admin')}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface-2/60 hover:bg-surface-2 hover:border-brand/40 p-3 text-center transition-all cursor-pointer group"
                >
                  <div className="grid size-8 place-items-center rounded-xl bg-brand/10 text-brand group-hover:scale-105 transition-transform">
                    <ShieldCheck className="size-4" />
                  </div>
                  <span className="text-xs font-semibold text-fg">Administrador</span>
                  <span className="text-[10px] text-muted">admin / admin123</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemo('encarregado')}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface-2/60 hover:bg-surface-2 hover:border-amber-500/40 p-3 text-center transition-all cursor-pointer group"
                >
                  <div className="grid size-8 place-items-center rounded-xl bg-amber-500/10 text-amber-500 group-hover:scale-105 transition-transform">
                    <HardHat className="size-4" />
                  </div>
                  <span className="text-xs font-semibold text-fg">Encarregado</span>
                  <span className="text-[10px] text-muted">encarregado / obra123</span>
                </button>
              </div>
            </>
          )}

          {/* Link para Ativação de Convite */}
          <div className="mt-8 text-center pt-4 border-t border-line">
            <Link
              to="/cadastro"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              <KeyRound className="size-3.5" />
              <span>Possui um código de convite? Ativar Acesso</span>
            </Link>
          </div>
        </div>

        {/* Rodapé institucional */}
        <p className="text-center text-[11px] text-muted/60 mt-6">
          CONSTRUTEC ERP © {new Date().getFullYear()} — Plataforma de Gestão da Construção Civil
        </p>
      </div>
    </div>
  );
}
