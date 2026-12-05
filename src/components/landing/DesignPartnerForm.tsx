import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Check, LoaderCircle } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/Button";
import {
  AGENT_COUNT_OPTIONS,
  MONTHLY_SPEND_OPTIONS,
  submitSignup,
  validateSignup,
  type SignupErrors,
  type SignupInput,
} from "@/lib/signups";
import { cn } from "@/lib/utils";

const EMPTY: SignupInput = { name: "", email: "", company: "", agent_count: "", monthly_spend: "", note: "" };

const perks = ["Early access to the SDK and dashboard", "A direct line to the founders", "A say in what we build next"];

export function DesignPartnerSection() {
  return (
    <section id="design-partners" aria-labelledby="partners-title" className="py-24 sm:py-32">
      <div className="page grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h2 id="partners-title" className="max-w-[12ch] text-section">
            Build Stipend with us.
          </h2>
          <p className="mt-5 max-w-[26rem] text-lead text-ink-2">For teams whose agents already spend money.</p>
          <ul className="mt-8 space-y-3">
            {perks.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[17px] text-ink">
                <Check className="mt-1 h-4 w-4 shrink-0 text-accent-ink" strokeWidth={2} aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <DesignPartnerForm />
      </div>
    </section>
  );
}

function ChipGroup({
  label,
  name,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  name: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div
        role="radiogroup"
        aria-label={label}
        aria-describedby={error ? errorId : undefined}
        className="grid grid-cols-2 gap-2 xl:grid-cols-4"
      >
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              name={name}
              onClick={() => onChange(o.value)}
              className={cn(
                "h-11 whitespace-nowrap rounded-lg border px-2 text-[15px] transition-colors duration-150",
                on
                  ? "border-ink bg-ink text-paper"
                  : cn("bg-paper-2 text-ink-2 hover:border-ink/45 hover:text-ink", error ? "border-signal-ink" : "border-ink/45"),
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      <FieldError text={error} id={errorId} />
    </fieldset>
  );
}

function FieldError({ text, id }: { text?: string; id?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-1.5 text-[13px] text-signal-ink">
      {text}
    </p>
  );
}

function DesignPartnerForm() {
  const [values, setValues] = useState<SignupInput>(EMPTY);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const set = (key: keyof SignupInput, v: string) => {
    setValues((x) => ({ ...x, [key]: v }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    if (honeypot) {
      setStatus("done");
      return;
    }
    const found = validateSignup(values);
    setErrors(found);
    if (Object.keys(found).length) {
      // Take the person to the first field that needs them.
      const first = Object.keys(found)[0];
      const el = formRef.current?.querySelector<HTMLElement>(`#${first}, [name="${first}"]`);
      el?.focus();
      return;
    }
    setStatus("submitting");
    const res = await submitSignup(values);
    if (res.ok) setStatus("done");
    else {
      setStatus("idle");
      setServerError(res.error);
    }
  };

  if (status === "done") {
    return (
      <div className="flex flex-col items-start justify-center rounded-3xl border border-ink/10 bg-paper-2 p-8 sm:p-12" role="status">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-paper-2">
          <Check className="h-6 w-6" strokeWidth={2.25} aria-hidden />
        </span>
        <h3 className="mt-6 text-title">You are on the list</h3>
        <p className="mt-2 text-[17px] text-ink-2">
          Thanks{values.name ? `, ${values.name.trim().split(" ")[0]}` : ""}. We reply within two working days.
        </p>
        <Link to="/app" viewTransition className={buttonClass("halo", "lg", "mt-8")}>
          Open the demo
        </Link>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6 rounded-3xl border border-ink/10 bg-paper-2 p-6 shadow-lift sm:p-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">
            Name
          </label>
          <input
            id="name"
            autoComplete="name"
            className="field"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            placeholder="Your name"
          />
          <FieldError text={errors.name} id="name-error" />
        </div>
        <div>
          <label htmlFor="email" className="label">
            Work email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className="field"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            placeholder="you@company.com"
          />
          <FieldError text={errors.email} id="email-error" />
        </div>
      </div>
      <div>
        <label htmlFor="company" className="label">
          Company
        </label>
        <input
          id="company"
          autoComplete="organization"
          className="field"
          value={values.company}
          onChange={(e) => set("company", e.target.value)}
          aria-invalid={!!errors.company}
          aria-describedby={errors.company ? "company-error" : undefined}
          placeholder="Company name"
        />
        <FieldError text={errors.company} id="company-error" />
      </div>
      <ChipGroup
        label="AI agents in production"
        name="agent_count"
        options={AGENT_COUNT_OPTIONS}
        value={values.agent_count}
        onChange={(v) => set("agent_count", v)}
        error={errors.agent_count}
      />
      <ChipGroup
        label="Monthly agent spend"
        name="monthly_spend"
        options={MONTHLY_SPEND_OPTIONS}
        value={values.monthly_spend}
        onChange={(v) => set("monthly_spend", v)}
        error={errors.monthly_spend}
      />
      <div>
        <label htmlFor="note" className="label">
          Anything else? <span className="font-normal text-muted">Optional</span>
        </label>
        <textarea
          id="note"
          rows={3}
          className="field resize-none"
          value={values.note}
          onChange={(e) => set("note", e.target.value)}
          aria-invalid={!!errors.note}
          aria-describedby={errors.note ? "note-error" : undefined}
          placeholder="What do your agents pay for today?"
        />
        <FieldError text={errors.note} id="note-error" />
      </div>

      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      {serverError && (
        <p role="alert" className="rounded-lg border border-signal-ink/40 bg-signal/10 px-3 py-2.5 text-[15px] text-signal-ink">
          {serverError}
        </p>
      )}

      <div>
        <Button type="submit" variant="primary" size="lg" className="w-full" disabled={status === "submitting"}>
          {status === "submitting" && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />}
          {status === "submitting" ? "Sending" : "Become a design partner"}
        </Button>
        <p className="mt-3 text-center text-[13px] text-muted">Only used to contact you about Stipend.</p>
      </div>
    </form>
  );
}
