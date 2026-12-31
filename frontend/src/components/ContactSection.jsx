import { useEffect, useState } from 'react';
import { contactApi } from '../services/api';
import { useProfile } from '../context/profile';
import { FramedTitle, ZigzagDivider } from './ui/SectionTitle';
import { availabilityLabel } from '../utils/profile';
import FormField from './ui/FormField';
import { underlineInput } from './ui/fieldStyles';
import Icon from './ui/Icon';
import Button from './ui/Button';
import { Alert } from './ui/States';

const EMPTY_FORM = { name: '', email: '', subject: '', message: '', website: '' }; // website: honeypot
const LIMITS = { name: 50, subject: 50, message: 1000 }; // backend ContactCreate sınırları
const FIELD_ORDER = ['name', 'email', 'subject', 'message']; // ekrandaki sıra
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// İstemci tarafı doğrulama: backend şemasıyla aynı kurallar (zorunlu alanlar + uzunluk + e-posta biçimi)
const validate = (data) => {
  const errors = {};
  if (!data.name.trim()) errors.name = 'Please enter your name.';
  else if (data.name.length > LIMITS.name) errors.name = `Name must be at most ${LIMITS.name} characters.`;
  if (!data.email.trim()) errors.email = 'Please enter your email address.';
  else if (!EMAIL_RE.test(data.email.trim())) errors.email = 'Please enter a valid email address.';
  if (!data.subject.trim()) errors.subject = 'Please enter a subject.';
  else if (data.subject.length > LIMITS.subject) errors.subject = `Subject must be at most ${LIMITS.subject} characters.`;
  if (!data.message.trim()) errors.message = 'Message cannot be empty.';
  else if (data.message.length > LIMITS.message) errors.message = `Message must be at most ${LIMITS.message} characters.`;
  return errors;
};

// Public sayfa İngilizce: getErrorMessage ile aynı durumları İngilizce metinle ele alır.
const publicErrorMessage = (err) => {
  if (!err?.response) return 'Could not reach the server. Please check your connection.';
  const { status, data } = err.response;
  if (status === 429) return 'Too many attempts. Please wait a while and try again.';
  const detail = data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) return detail.map((d) => d.msg).join(' ');
  return 'Your message could not be sent. Please try again.';
};

// 422 cevabındaki alan hataları: { email: '...' }. FastAPI alanın adını loc'un sonunda verir: ["body", "email"].
const serverFieldErrors = (err) => {
  const detail = err?.response?.data?.detail;
  if (!Array.isArray(detail)) return {};
  const errors = {};
  detail.forEach(({ loc, msg }) => {
    const field = loc?.at(-1);
    if (FIELD_ORDER.includes(field) && !errors[field]) errors[field] = msg;
  });
  return errors;
};

const formatCooldown = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
};

const ContactSection = () => {
  const profile = useProfile();
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [sentName, setSentName] = useState('');
  const [error, setError] = useState('');
  // 429: form kilitlenir. retryAt varsa (Retry-After başlığı) geri sayım gösterilir.
  const [rateLimit, setRateLimit] = useState(null); // { retryAt: number | null }
  const [now, setNow] = useState(() => Date.now());
  // Odaklanılacak alan. Nesne tutulur: aynı alan üst üste hatalı olsa da her gönderimde effect yeniden çalışır.
  const [focusRequest, setFocusRequest] = useState(null); // { field }

  // Odak çizimden sonra verilir: gönderim sırasında alanlar disabled'dır ve odak almaz,
  // ayrıca hata metni alana bağlanmış olur ve ekran okuyucu ikisini birlikte okur.
  useEffect(() => {
    if (focusRequest) document.getElementById(`contact-${focusRequest.field}`)?.focus();
  }, [focusRequest]);

  useEffect(() => {
    if (!rateLimit?.retryAt) return undefined;
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= rateLimit.retryAt) setRateLimit(null);
    }, 1000);
    return () => clearInterval(timer);
  }, [rateLimit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...formData, [name]: value };
    setFormData(next);
    // Hatalı alan düzeltildikçe hatayı canlı olarak kaldır
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const { [name]: _omit, ...rest } = prev;
        const again = validate(next)[name];
        return again ? { ...rest, [name]: again } : rest;
      });
    }
  };

  const showFieldErrors = (errors) => {
    setFieldErrors(errors);
    const field = FIELD_ORDER.find((name) => errors[name]);
    if (field) setFocusRequest({ field });
    return Boolean(field);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (showFieldErrors(validate(formData))) return;

    setIsSubmitting(true);
    try {
      // Backend yalnızca şemadaki alanları kabul eder (extra="forbid").
      await contactApi.send(formData);
      setSentName(formData.name.trim().split(' ')[0]);
      setSubmitted(true);
      setFormData(EMPTY_FORM);
    } catch (err) {
      if (err.response?.status === 429) {
        const retryAfter = Number(err.response.headers?.['retry-after']);
        const t = Date.now();
        setNow(t);
        setRateLimit({ retryAt: Number.isFinite(retryAfter) && retryAfter > 0 ? t + retryAfter * 1000 : null });
      }
      // Hata bir alana bağlanabiliyorsa o alanda gösterilir, yoksa genel uyarı çıkar
      if (!showFieldErrors(serverFieldErrors(err))) setError(publicErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasFieldErrors = Object.keys(fieldErrors).length > 0;
  const locked = Boolean(rateLimit);
  const stateLabel = submitted ? 'PACKET_LOGGED' : locked ? 'RATE_LIMITED' : hasFieldErrors ? 'HALT_ERRORS' : 'READY';
  const stateColor = submitted ? 'text-brand-accent' : locked ? 'text-secondary-fixed' : hasFieldErrors ? 'text-error' : 'text-outline';

  const fieldProps = (name) => ({
    id: `contact-${name}`,
    name,
    value: formData[name],
    onChange: handleChange,
    disabled: locked || isSubmitting,
    'aria-invalid': Boolean(fieldErrors[name]),
    'aria-describedby': fieldErrors[name] ? `contact-${name}-error` : undefined,
  });

  return (
    <section id="contact" aria-labelledby="contact-title" className="py-20 md:py-28 border-b border-brand-border">
      <div className="max-w-4xl mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center mb-10 md:mb-14 text-center gap-6">
          <FramedTitle id="contact-title">Contact Me</FramedTitle>
          <p className="text-slate-400 text-base max-w-xl">
            Have a project in mind or just want to chat about opportunities? I'm always excited to discuss new ideas and
            collaborations.
          </p>
          <ZigzagDivider />
        </div>

        {/* İletişim bilgileri */}
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8 font-mono text-label-mono">
          <li>
            <a
              href={`mailto:${profile.email}`}
              className="flex items-center gap-3 min-h-14 px-4 py-3 border border-brand-border bg-brand-surface hover:border-brand-accent hover:text-brand-accent text-slate-300 transition-colors"
            >
              <Icon name="alternate_email" className="text-[20px] text-brand-accent" />
              <span className="truncate normal-case">{profile.email}</span>
            </a>
          </li>
          <li className="flex items-center gap-3 min-h-14 px-4 py-3 border border-brand-border bg-brand-surface text-slate-300">
            <Icon name="location_on" className="text-[20px] text-brand-accent" />
            <span>{profile.location}</span>
          </li>
          <li className={`flex items-center gap-3 min-h-14 px-4 py-3 border border-brand-border bg-brand-surface ${profile.availableForHire ? 'text-emerald-400' : 'text-slate-400'}`}>
            <span aria-hidden="true" className={`w-2 h-2 rounded-full ${profile.availableForHire ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></span>
            <span>{availabilityLabel(profile)}</span>
          </li>
        </ul>

        <div
          className={`bg-brand-surface border p-5 sm:p-8 md:p-10 shadow-2xl transition-colors ${
            submitted ? 'border-brand-accent cyber-glow' : locked ? 'border-secondary-container' : hasFieldErrors ? 'border-error/70' : 'border-brand-border focus-within:border-brand-accent/60'
          }`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-outline-variant pb-3 mb-6">
            <span className="font-mono text-title-tech text-brand-accent flex items-center gap-2">
              <span aria-hidden="true" className={`w-2 h-2 ${submitted || !hasFieldErrors ? 'bg-brand-accent' : 'bg-error'}`}></span>
              // MESSAGE
            </span>
            <span className={`font-mono text-label-mono uppercase tracking-wider ${stateColor}`}>{stateLabel}</span>
          </div>

          {submitted ? (
            <div role="status" className="space-y-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
                <div className="w-14 h-14 shrink-0 bg-surface-container-high border-2 border-brand-accent flex items-center justify-center cyber-glow">
                  <Icon name="check_circle" filled className="text-brand-accent text-[32px]" />
                </div>
                <div>
                  <h3 className="font-display text-headline-sm text-primary uppercase">Message sent!</h3>
                  <p className="font-mono text-label-mono-xs text-outline uppercase tracking-widest mt-1">Delivered to inbox</p>
                </div>
              </div>
              <p className="text-body-md text-on-surface-variant leading-relaxed">
                Thank you for reaching out{sentName ? `, ${sentName}` : ''}. I'll get back to you soon.
              </p>
              <Button variant="outline" icon="replay" onClick={() => setSubmitted(false)} className="w-full sm:w-auto">
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="relative space-y-6">
              {/* Honeypot: ekran dışı, gerçek kullanıcı görmez/doldurmaz */}
              <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', top: 0 }}>
                <label>
                  Website
                  <input
                    type="text"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </label>
              </div>

              {locked ? (
                <div className="border border-outline-variant bg-surface-container-low p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4" role="alert">
                  <div className="flex items-start gap-3">
                    <Icon name="hourglass_empty" className="text-secondary-fixed text-[24px]" />
                    <div>
                      <p className="font-mono text-title-tech text-on-surface normal-case">{error}</p>
                      <p className="text-body-sm text-outline mt-1">The form is temporarily locked to prevent spam.</p>
                    </div>
                  </div>
                  {rateLimit.retryAt ? (
                    <div className="px-4 py-2 border border-outline-variant bg-surface-container-highest flex items-center gap-2 self-stretch md:self-auto justify-center">
                      <span className="font-mono text-label-mono text-outline uppercase">Retry in</span>
                      <span className="font-mono text-code-md text-brand-accent font-bold">
                        {formatCooldown(rateLimit.retryAt - now)}
                      </span>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setRateLimit(null);
                        setError('');
                      }}
                    >
                      Try again
                    </Button>
                  )}
                </div>
              ) : error ? (
                <Alert tone="error">{error}</Alert>
              ) : hasFieldErrors ? (
                <Alert tone="error">Please fix the highlighted fields.</Alert>
              ) : null}

              <div className={`space-y-6 ${locked ? 'opacity-40 select-none' : ''}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField id="contact-name" label="Name" required rail error={fieldErrors.name}>
                    <input type="text" placeholder="Your name" autoComplete="name" maxLength={LIMITS.name} className={underlineInput(Boolean(fieldErrors.name))} {...fieldProps('name')} />
                  </FormField>
                  <FormField id="contact-email" label="Email" required rail error={fieldErrors.email}>
                    <input type="email" placeholder="you@example.com" autoComplete="email" className={underlineInput(Boolean(fieldErrors.email))} {...fieldProps('email')} />
                  </FormField>
                </div>

                <FormField id="contact-subject" label="Subject" required rail error={fieldErrors.subject}>
                  <input type="text" placeholder="What is it about?" maxLength={LIMITS.subject} className={underlineInput(Boolean(fieldErrors.subject))} {...fieldProps('subject')} />
                </FormField>

                <FormField
                  id="contact-message"
                  label="Message"
                  required
                  rail
                  error={fieldErrors.message}
                  aside={
                    <span className="font-mono text-label-mono-xs text-outline">
                      {formData.message.length}/{LIMITS.message}
                    </span>
                  }
                >
                  <textarea
                    rows={5}
                    placeholder="Tell me about your project..."
                    maxLength={LIMITS.message}
                    className={`${underlineInput(Boolean(fieldErrors.message))} resize-y`}
                    {...fieldProps('message')}
                  />
                </FormField>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 border-t border-brand-border/60">
                <span className="font-mono text-label-mono-xs text-outline">
                  <span className="text-brand-accent">*</span> Required fields
                </span>
                <Button type="submit" size="lg" disabled={isSubmitting || locked}>
                  {isSubmitting ? (
                    <>
                      <Icon name="progress_activity" className="text-[18px] animate-spin" /> Sending...
                    </>
                  ) : locked ? (
                    'Locked'
                  ) : (
                    'Send Message'
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
