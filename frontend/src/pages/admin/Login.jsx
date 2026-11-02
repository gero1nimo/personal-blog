import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi, setToken, getErrorMessage } from '../../services/api';
import Icon from '../../components/ui/Icon';
import { CornerBrackets } from '../../components/ui/Decor';

// Login tasarımındaki "sol cyan ray + koyu iç yüzey" girdi çerçevesi
const fieldFrame =
  'relative flex items-center bg-surface-container-lowest border border-outline-variant focus-within:border-brand-accent focus-within:shadow-[0_0_12px_rgba(0,240,255,0.25)] transition-all';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Backend OAuth2 form verisi bekler (JSON değil); detaylar authApi.login içinde.
      const { access_token } = await authApi.login(email, password);

      if (access_token) {
        setToken(access_token);
        navigate('/admin/dashboard');
      }
    } catch (err) {
      console.error("Giriş hatası:", err);
      setError(getErrorMessage(err, 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div lang="tr" className="bg-surface-container-lowest text-on-surface engineering-grid min-h-screen flex flex-col justify-between">
      <header className="w-full flex items-center justify-between gap-4 px-4 md:px-6 py-3 border-b border-outline-variant bg-surface-container-low/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="w-2 h-2 bg-brand-accent inline-block animate-pulse"></span>
          <span className="font-mono text-title-tech text-brand-accent">YÖNETİM PANELİ</span>
        </div>
        <span className="hidden sm:inline font-mono text-label-mono-xs text-on-surface-variant">YETKİLİ ERİŞİM</span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[440px] bg-surface-container-low border border-outline-variant shadow-[0_0_24px_rgba(0,240,255,0.08)] relative">
          <CornerBrackets inset="-top-px -left-px -right-px -bottom-px" />

          <div className="flex items-center justify-between border-b border-outline-variant px-5 py-2.5 bg-surface-container">
            <span className="font-mono text-label-mono-xs text-brand-accent">// GÜVENLİ ERİŞİM</span>
            <span aria-hidden="true" className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-outline-variant"></span>
              <span className="w-1.5 h-1.5 bg-outline-variant"></span>
              <span className="w-1.5 h-1.5 bg-brand-accent"></span>
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <div className="mb-6">
              <div className="border-l-2 border-brand-accent pl-3 py-1 my-3 bg-surface-container-lowest/50">
                <h1 className="font-display text-headline-sm text-on-surface font-bold">YÖNETİCİ GİRİŞİ</h1>
              </div>
              <p className="text-body-sm text-on-surface-variant mt-1">
                Portfolyo ve içerik yönetimi için kimlik doğrulaması yapın.
              </p>
            </div>

            {error && (
              <div role="alert" className="mb-6 border border-error-container bg-error-container/20 p-3.5 relative overflow-hidden">
                <span aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-1 bg-error"></span>
                <div className="flex items-start gap-2.5">
                  <Icon name="warning" className="text-error text-[18px] shrink-0 mt-0.5" />
                  <div className="font-mono text-label-mono text-error font-semibold">[!] HATA: {error}</div>
                </div>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block font-mono text-label-mono text-on-surface-variant mb-1.5" htmlFor="email">
                  E-POSTA ADRESİ <span className="text-brand-accent">*</span>
                </label>
                <div className={fieldFrame}>
                  <span aria-hidden="true" className="w-1 self-stretch bg-brand-accent shrink-0"></span>
                  <input
                    id="email"
                    type="email"
                    autoComplete="username"
                    placeholder="ornek@eposta.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-transparent border-0 px-3.5 py-2.5 min-h-11 text-on-surface text-body-md placeholder:text-outline-variant focus:outline-none"
                  />
                  <Icon name="alternate_email" className="pr-3 text-outline text-[18px] shrink-0" />
                </div>
              </div>

              <div>
                <label className="block font-mono text-label-mono text-on-surface-variant mb-1.5" htmlFor="password">
                  ŞİFRE <span className="text-brand-accent">*</span>
                </label>
                <div className={fieldFrame}>
                  <span aria-hidden="true" className="w-1 self-stretch bg-brand-accent shrink-0"></span>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-transparent border-0 px-3.5 py-2.5 min-h-11 text-on-surface text-body-md placeholder:text-outline-variant focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    aria-pressed={showPassword}
                    className="w-11 h-11 shrink-0 flex items-center justify-center text-outline hover:text-brand-accent transition-colors"
                  >
                    <Icon name={showPassword ? 'visibility' : 'visibility_off'} className="text-[18px]" />
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-12 bg-brand-accent text-surface-container-lowest font-display text-headline-sm font-bold py-3 px-6 rounded-full flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(0,240,255,0.35)] hover:brightness-110 active:scale-[0.99] transition-all disabled:bg-outline-variant disabled:text-on-surface-variant disabled:shadow-none disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Icon name="progress_activity" className="text-[20px] animate-spin" />
                      <span>YÜKLENİYOR...</span>
                    </>
                  ) : (
                    <>
                      <span>GİRİŞ YAP</span>
                      <Icon name="arrow_forward" className="text-[20px]" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div aria-hidden="true" className="my-6 flex items-center gap-3">
              <div className="h-px bg-outline-variant flex-1"></div>
              <span className="font-mono text-label-mono-xs text-outline tracking-widest">-///-</span>
              <div className="h-px bg-outline-variant flex-1"></div>
            </div>

            <div className="space-y-3 text-center">
              <div className="font-mono text-label-mono-xs text-outline">Güvenli bağlantı sağlanmaktadır.</div>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 min-h-11 font-mono text-label-mono text-on-surface-variant hover:text-brand-accent transition-colors px-2 hover:bg-surface-container"
              >
                <Icon name="arrow_back" className="text-[16px]" />
                <span>Siteye Geri Dön</span>
              </Link>
            </div>
          </div>

          <div className="border-t border-outline-variant bg-surface-container-lowest px-5 py-2 flex items-center justify-between text-outline font-mono text-label-mono-xs">
            <span>OTURUM: {loading ? 'DOĞRULANIYOR' : 'BEKLENİYOR'}</span>
            <span aria-hidden="true">// AUTH</span>
          </div>
        </div>
      </main>

      <footer className="w-full border-t border-outline-variant bg-surface-container-low/60 px-4 md:px-6 py-2.5 text-center sm:text-left">
        <div className="font-mono text-label-mono-xs text-outline">© {new Date().getFullYear()} // TÜM HAKLARI SAKLIDIR.</div>
      </footer>
    </div>
  );
};

export default Login;
