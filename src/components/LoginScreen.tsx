import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  Database,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  IdCard,
  Info,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Shield,
} from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { isSupabaseConfigured, PERSONNEL_TABLE, supabase } from '../lib/supabase';
import type { LoggedInUser } from '../services/personnelService';
import { emailFromMatricula, normalizeMatriculaDigits } from '../utils/matricula';

interface LoginScreenProps {
  onLoginSuccess: (user: LoggedInUser) => void;
}

type Phase = 'identify' | 'login';

export function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [matr, setMatr] = useState('');
  const [identifiedMatr, setIdentifiedMatr] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('identify');

  const [password, setPassword] = useState('');
  const [legacyEmail, setLegacyEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const resetState = () => {
    setIdentifiedMatr(null);
    setPhase('identify');
    setPassword('');
    setLegacyEmail('');
    setShowPassword(false);
    setError('');
    setInfo('');
  };

  const handleMatriculaChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError('');
    setInfo('');
    const raw = e.target.value;
    // Permite digitar dígitos, pontos, traço, barra e X no final, normalizando ao estilo SecAdmin
    const digits = normalizeMatriculaDigits(raw);
    if (raw === '' || digits) {
      setMatr(digits);
    }
    if (phase !== 'identify') {
      resetState();
    }
  };

  const handleIdentifySubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const cleanInput = normalizeMatriculaDigits(matr);
    if (cleanInput.length < 6) {
      setError('Informe uma matrícula válida (somente números, ou com dígito X).');
      return;
    }

    setIdentifiedMatr(cleanInput);
    setPhase('login');
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!identifiedMatr) return;

    if (!supabase || !isSupabaseConfigured) {
      setError(
        'Configuração do Supabase ausente. Preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.'
      );
      return;
    }

    setError('');
    setInfo('');
    setIsLoading(true);

    const pass = password.trim();
    if (!pass) {
      setError('Informe a senha.');
      setIsLoading(false);
      return;
    }

    try {
      const email =
        legacyEmail.trim().toLowerCase() || emailFromMatricula(identifiedMatr);

      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: pass,
      });

      if (authError) {
        setError('Credenciais inválidas ou usuário não autorizado.');
        setIsLoading(false);
        return;
      }

      if (!data.user) {
        setError('Erro inesperado ao autenticar.');
        setIsLoading(false);
        return;
      }

      const cleanMatr = normalizeMatriculaDigits(identifiedMatr);
      const { data: personnelRow, error: personnelError } = await supabase
        .from(PERSONNEL_TABLE)
        .select('*')
        .or(
          `auth_user_id.eq.${data.user.id},matr_norm.eq.${cleanMatr},matr.eq.${cleanMatr}`
        )
        .maybeSingle();

      const linkedMatr = normalizeMatriculaDigits(
        String(personnelRow?.matr || personnelRow?.matr_norm || '')
      );

      if (
        personnelError ||
        !personnelRow ||
        personnelRow.ativo === false ||
        linkedMatr !== cleanMatr
      ) {
        await supabase.auth.signOut({ scope: 'local' });
        setPassword('');
        setError(
          'Conta autenticada, mas sem vínculo funcional ativo. Contate o administrador para regularizar o cadastro.'
        );
        setIsLoading(false);
        return;
      }

      onLoginSuccess({
        id: String(personnelRow.id ?? data.user.id),
        nome: String(personnelRow.nome ?? ''),
        matr: String(personnelRow.matr || personnelRow.matr_norm || cleanMatr),
        grad: String(personnelRow.grad || personnelRow.posto_grad || ''),
        quadro:
          personnelRow.pttc === true
            ? 'PTTC'
            : String(personnelRow.quadro ?? ''),
        unid: String(personnelRow.unid ?? ''),
        secao: String(personnelRow.secao ?? ''),
        email: String(personnelRow.email || data.user.email || email),
        role: String(personnelRow.role || 'USER'),
      });
    } catch {
      setError('Falha na conexão com o Supabase.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex transition-colors duration-500">
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left Side: Brand Panel (mesma identidade visual do SecAdmin) */}
        <div className="hidden lg:flex lg:w-1/2 bg-slate-950 relative overflow-hidden flex-col justify-between p-16 select-none border-r border-slate-900">
          <img
            src="/login-pmdf-bg.png"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-75 pointer-events-none"
          />
          <div className="absolute inset-0 bg-slate-950/55 pointer-events-none" />

          {/* Top Info */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Shield className="w-5 h-5" />
            </div>
            <span className="font-black text-white text-lg tracking-tight">
              SecAdmin{' '}
              <span className="text-xs text-indigo-300 font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/25 ml-1">
                Publicações – Minuta
              </span>
            </span>
          </div>

          {/* Center Showcase */}
          <div className="relative z-10 my-auto max-w-lg">
            <h2 className="text-4xl xl:text-5xl font-black text-white tracking-tight leading-tight">
              A plataforma de{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
                publicações e minutas
              </span>{' '}
              inteligente.
            </h2>
            <p className="text-slate-300 font-medium mt-6 leading-relaxed">
              Desenvolvida para agilizar a redação de Boletim Ostensivo,
              requerimentos, abonos, reprogramações e elogios com integração
              direta ao efetivo da Corporação.
            </p>

            {/* Micro Features Showcase */}
            <div className="mt-12 space-y-5">
              {[
                {
                  Icon: Database,
                  text: 'Autocompletar integrado à base de efetivo da Seção Administrativa.',
                },
                {
                  Icon: FileCheck2,
                  text: 'Textos padronizados nos moldes oficiais de Boletim Ostensivo.',
                },
                {
                  Icon: FileText,
                  text: 'Montagem automática da Minuta pronta para copiar no SEI e Word.',
                },
              ].map(({ Icon, text }, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4 text-slate-200 font-semibold text-sm"
                >
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-indigo-300 shrink-0 shadow-sm">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="relative z-10 text-xs font-bold text-slate-400 uppercase tracking-widest">
            Polícia Militar do Distrito Federal
          </div>
        </div>

        {/* Right Side: Login Panel */}
        <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-8 bg-[#f8fafc] relative overflow-hidden transition-colors duration-500">
          <img
            src="/login-right-bg.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-center pointer-events-none"
          />

          <div className="w-full max-w-md relative z-10">
            {/* Logo/Icon Area for Mobile */}
            <div className="text-center mb-8 lg:hidden">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-200 mb-3">
                <Shield className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Publicações – Minuta
              </h1>
              <p className="text-slate-600 font-medium text-sm mt-1">
                Seção Administrativa • Boletim Ostensivo
              </p>
            </div>

            {/* Login Glass Card */}
            <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] border border-slate-200/80 shadow-2xl shadow-slate-900/10 p-8 lg:p-10 transition-all duration-300">
              {/* Header inside Card on Large Screen */}
              <div className="hidden lg:block mb-8">
                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
                  Acessar Sistema
                </h3>
                <p className="text-slate-500 font-medium text-xs mt-1.5 uppercase tracking-wide">
                  Insira suas credenciais do SecAdmin para continuar
                </p>
              </div>

              {!isSupabaseConfigured && (
                <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-amber-900 text-xs font-semibold leading-relaxed">
                    Configure <code>VITE_SUPABASE_URL</code> e{' '}
                    <code>VITE_SUPABASE_ANON_KEY</code> no arquivo <code>.env</code>{' '}
                    para habilitar o acesso.
                  </p>
                </div>
              )}

              {phase === 'identify' && (
                <form onSubmit={handleIdentifySubmit} className="space-y-6">
                  <div>
                    <label
                      htmlFor="login-matricula"
                      className="block text-sm font-bold text-slate-700 mb-2 ml-1"
                    >
                      Matrícula
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <IdCard className="w-5 h-5" />
                      </div>
                      <input
                        id="login-matricula"
                        type="text"
                        autoFocus
                        value={matr}
                        onChange={handleMatriculaChange}
                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50/70 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-lg font-medium text-slate-900"
                        placeholder="000.000-0"
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || matr.length < 6}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 text-lg cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        Continuar
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {phase === 'login' && identifiedMatr && (
                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  <div className="bg-indigo-50/70 rounded-2xl p-4 flex items-center gap-4 border border-indigo-100">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm shrink-0">
                      <IdCard className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                        Identificação informada
                      </p>
                      <p className="text-slate-900 font-bold truncate">
                        Matrícula {identifiedMatr}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-legacy-email"
                      className="block text-sm font-bold text-slate-700 mb-2 ml-1"
                    >
                      E-mail de acesso{' '}
                      <span className="font-medium text-slate-400">
                        (somente contas antigas)
                      </span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        id="login-legacy-email"
                        type="email"
                        value={legacyEmail}
                        onChange={(e) => setLegacyEmail(e.target.value)}
                        autoComplete="username"
                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50/70 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-base font-medium text-slate-900"
                        placeholder="Deixe vazio para usar a matrícula"
                        disabled={isLoading}
                      />
                    </div>
                    <p className="mt-1.5 ml-1 text-xs font-medium text-slate-500">
                      Preencha apenas se sua conta foi criada com e-mail institucional.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-bold text-slate-700 mb-2 ml-1"
                    >
                      Sua Senha
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoFocus
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        className="w-full pl-11 pr-12 py-3.5 bg-slate-50/70 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-lg font-medium text-slate-900"
                        placeholder="••••••••"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-indigo-600 transition-colors"
                        aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 text-lg cursor-pointer"
                    >
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        'Entrar no Sistema'
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setInfo(
                          'Para o primeiro acesso, utilize sua conta do sistema Seção Administrativa ou solicite ao administrador uma senha temporária individual.'
                        )
                      }
                      className="w-full bg-transparent hover:bg-indigo-50 text-indigo-600 font-bold py-2.5 rounded-2xl transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4" />
                      Primeiro Acesso / Criar Senha
                    </button>

                    <button
                      type="button"
                      onClick={resetState}
                      className="w-full bg-transparent hover:bg-slate-100 text-slate-500 font-bold py-2.5 rounded-2xl transition-all flex items-center justify-center gap-1.5 text-sm cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Voltar
                    </button>
                  </div>
                </form>
              )}

              {error && (
                <div className="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-rose-700 text-sm font-bold leading-tight">
                    {error}
                  </p>
                </div>
              )}

              {info && (
                <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                  <p className="text-blue-700 text-sm font-medium leading-tight">
                    {info}
                  </p>
                </div>
              )}
            </div>

            <div className="text-center mt-8">
              <p className="inline-block bg-white/80 backdrop-blur-sm px-4 py-1.5 rounded-full text-slate-700 text-xs font-bold uppercase tracking-widest shadow-sm border border-slate-200/60">
                &copy; 2026 Seção Administrativa • Publicações – Minuta
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
