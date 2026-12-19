import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  RotateCcw,
  Send,
  TerminalSquare,
} from 'lucide-react';
import { GitHubIcon, LinkedInIcon, XSocialIcon } from '../ui/BrandIcons';
import { portfolioConfig } from '../../data/portfolio';
import { SectionHeading } from '../ui/SectionHeading';
import { MagneticButton } from '../ui/MagneticButton';
import type { SocialLink } from '../../types/portfolio';

export interface ContactFormPayload {
  name: string;
  email: string;
  topic: string;
  message: string;
}

interface ContactSectionProps {
  onNotify: (kind: 'success' | 'error', text: string) => void;
  onSubmitInquiry?: (payload: ContactFormPayload) => Promise<void>;
}

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values: ContactFormPayload): FieldErrors {
  const errors: FieldErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (values.message.trim().length < 12) {
    errors.message = 'Please include a short message (at least 12 characters).';
  }
  return errors;
}

async function defaultDispatchInquiry(payload: ContactFormPayload): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('You appear to be offline. Please retry or use the direct email link.');
  }
  // Simulated async API latency; replace with Formspree / EmailJS / backend endpoint
  await new Promise((resolve) => window.setTimeout(resolve, 480));
  if (!payload.email) {
    throw new Error('Invalid inquiry payload.');
  }
}

function renderSocialIcon(id: SocialLink['id']) {
  if (id === 'github') return <GitHubIcon className="h-4 w-4" />;
  if (id === 'linkedin') return <LinkedInIcon className="h-4 w-4" />;
  if (id === 'leetcode') return <TerminalSquare className="h-4 w-4" />;
  return <XSocialIcon className="h-4 w-4" />;
}

/**
 * Validated Contact section with real-time field validation, accessible error states,
 * realistic async dispatch with retry & mailto fallback, and clipboard copy micro-interaction.
 */
export function ContactSection({ onNotify, onSubmitInquiry }: ContactSectionProps) {
  const { contactSection, student } = portfolioConfig;

  const [values, setValues] = useState<ContactFormPayload>({
    name: '',
    email: '',
    topic: contactSection.preferredRoles[0] ?? 'Software Engineering Intern',
    message: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [submitError, setSubmitError] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(student.email);
      } else {
        throw new Error('Clipboard unavailable');
      }
      setCopiedEmail(true);
      onNotify('success', `Copied ${student.email} to clipboard.`);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      onNotify('error', `Copy blocked by browser — address is ${student.email}`);
    }
  };

  const dispatchSubmission = async () => {
    setSubmitState('submitting');
    setSubmitError('');
    try {
      const handler = onSubmitInquiry ?? defaultDispatchInquiry;
      await handler(values);
      setSubmitState('success');
      onNotify('success', 'Inquiry logged successfully. Thank you for reaching out!');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Message delivery failed. Please retry or email directly.';
      setSubmitError(msg);
      setSubmitState('error');
      onNotify('error', msg);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      onNotify('error', 'Please fix the highlighted form fields before sending.');
      return;
    }

    await dispatchSubmission();
  };

  const handleReset = () => {
    setValues({
      name: '',
      email: '',
      topic: contactSection.preferredRoles[0] ?? 'Software Engineering Intern',
      message: '',
    });
    setErrors({});
    setSubmitError('');
    setSubmitState('idle');
  };

  const mailtoHref = `mailto:${student.email}?subject=${encodeURIComponent(
    `[Portfolio] ${values.topic}`,
  )}&body=${encodeURIComponent(values.message || `Hi ${student.firstName},`)}`;

  return (
    <section
      id="contact"
      aria-label="Contact and Collaboration"
      className="relative z-10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={contactSection.eyebrow}
          title={contactSection.title}
          subtitle={contactSection.subtitle}
        />

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Direct Email, Roles, Socials */}
          <div className="space-y-6 lg:col-span-5">
            <div className="glass-panel rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-primary)]">
                  Direct Channel
                </span>
                <span className="font-mono text-[11px] text-[var(--accent-success)]">
                  {contactSection.responseTime}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-4 py-3">
                <div className="min-w-0">
                  <div className="text-[11px] text-[var(--text-muted)]">Email Address</div>
                  <a
                    href={`mailto:${student.email}`}
                    className="block truncate font-mono text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                  >
                    {student.email}
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--accent-success)]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="mt-5">
                <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Target Internship Tracks
                </div>
                <div className="flex flex-wrap gap-2">
                  {contactSection.preferredRoles.map((role) => (
                    <span
                      key={role}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <div className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Engineering Profiles
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {contactSection.socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3.5 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-[var(--accent-primary)]">
                        {renderSocialIcon(social.id)}
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-[var(--text-primary)]">
                          {social.label}
                        </div>
                        <div className="font-mono text-[10px] text-[var(--text-muted)]">
                          {social.handle}
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Validated Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="glass-panel rounded-2xl p-6 sm:p-8">
              {submitState === 'success' ? (
                <div className="space-y-4 py-8 text-center" role="status">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--accent-success)]/40 bg-[var(--accent-success)]/15 text-[var(--accent-success)]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    Message Ready &amp; Logged
                  </h3>
                  <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                    Thanks, <strong className="text-[var(--text-primary)]">{values.name}</strong>!
                    Your inquiry about{' '}
                    <span className="text-[var(--accent-primary)]">{values.topic}</span> was
                    validated. You can also launch your email client directly with this message
                    pre-filled.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <MagneticButton variant="primary" href={mailtoHref}>
                      <Mail className="h-4 w-4" />
                      Open in Mail App
                    </MagneticButton>
                    <MagneticButton variant="secondary" onClick={handleReset}>
                      <RotateCcw className="h-4 w-4" />
                      Send Another Note
                    </MagneticButton>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {submitState === 'error' && (
                    <div
                      role="alert"
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-danger)]/50 bg-[var(--accent-danger)]/10 px-4 py-3 text-xs text-[var(--text-primary)]"
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--accent-danger)]" />
                        <span>{submitError}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={dispatchSubmission}
                          className="cursor-pointer rounded-md bg-[var(--accent-danger)] px-2.5 py-1 font-semibold text-white"
                        >
                          Retry
                        </button>
                        <a
                          href={mailtoHref}
                          className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 font-mono"
                        >
                          Use Mailto
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block font-mono text-xs font-medium text-[var(--text-primary)]"
                      >
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        value={values.name}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, name: e.target.value }));
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="Priya Nair"
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                      {errors.name && (
                        <p id="contact-name-error" role="alert" className="mt-1.5 text-xs text-[var(--accent-danger)]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-1.5 block font-mono text-xs font-medium text-[var(--text-primary)]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={values.email}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, email: e.target.value }));
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="priya@company.com"
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                      {errors.email && (
                        <p id="contact-email-error" role="alert" className="mt-1.5 text-xs text-[var(--accent-danger)]">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="mb-1.5 block font-mono text-xs font-medium text-[var(--text-primary)]"
                    >
                      Inquiry Focus
                    </label>
                    <select
                      id="contact-topic"
                      name="topic"
                      value={values.topic}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, topic: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    >
                      {contactSection.preferredRoles.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                      <option value="Project Collaboration / Open Source">
                        Project Collaboration / Open Source
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block font-mono text-xs font-medium text-[var(--text-primary)]"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      value={values.message}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, message: e.target.value }));
                        if (errors.message) {
                          setErrors((prev) => ({ ...prev, message: undefined }));
                        }
                      }}
                      placeholder="Share details about the internship role, team, or engineering problem..."
                      className="w-full resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-xs text-[var(--accent-danger)]"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      Static template hook — connect Formspree / API in ContactSection.tsx
                    </span>
                    <MagneticButton
                      type="submit"
                      variant="primary"
                      disabled={submitState === 'submitting'}
                      className="px-6 py-3"
                    >
                      {submitState === 'submitting' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Inquiry
                          <Send className="h-4 w-4" />
                        </>
                      )}
                    </MagneticButton>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
