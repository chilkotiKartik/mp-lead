"use client";

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ComponentProps,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Paperclip, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, type ButtonSize, type ButtonVariant } from "./ui";
import { createClient } from "@/lib/supabase/client";

/** Must match ActionState in lib/actions.ts (kept local so this file stays client-only). */
export type FormActionState = {
  ok: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
  data?: Record<string, unknown>;
  at?: number;
};
type ServerAction = (prev: FormActionState, formData: FormData) => Promise<FormActionState>;

const FieldErrors = createContext<Record<string, string> | undefined>(undefined);

/**
 * Form wired to a server action: shows a toast with the result, exposes field
 * errors to <Field>, and can reset, refresh or redirect on success.
 */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  successRedirect,
  onSuccess,
  toastOnSuccess = true,
  ...rest
}: Omit<ComponentProps<"form">, "action" | "onSubmit"> & {
  action: ServerAction;
  resetOnSuccess?: boolean;
  successRedirect?: string;
  onSuccess?: (state: FormActionState) => void;
  toastOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, { ok: false });
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const lastAt = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!state.at || state.at === lastAt.current) return;
    lastAt.current = state.at;
    if (state.ok) {
      if (toastOnSuccess && state.message) toast.success(state.message);
      if (resetOnSuccess) formRef.current?.reset();
      onSuccess?.(state);
      if (successRedirect) router.push(successRedirect);
      else router.refresh();
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state, resetOnSuccess, successRedirect, onSuccess, router, toastOnSuccess]);

  return (
    <FieldErrors.Provider value={state.ok ? undefined : state.fieldErrors}>
      <form ref={formRef} action={formAction} className={className} {...rest}>
        {children}
      </form>
    </FieldErrors.Provider>
  );
}

export function useFieldError(name?: string) {
  const errors = useContext(FieldErrors);
  return name ? errors?.[name] : undefined;
}

const CONTROL =
  "w-full rounded-lg border border-[#d9d5cb] bg-white px-3 text-[14px] text-ink placeholder:text-ink-mute transition-[border-color,box-shadow] outline-none focus:border-gold focus:ring-3 focus:ring-gold/15 disabled:bg-[#f4f2ec] disabled:text-ink-mute aria-invalid:border-bad aria-invalid:ring-bad/10";

export function Field({
  label,
  name,
  hint,
  required,
  children,
  className,
}: {
  label: ReactNode;
  name?: string;
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const error = useFieldError(name);
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <span className="text-[12.5px] font-semibold text-ink">
        {label}
        {required && <span className="ml-0.5 text-rajya">*</span>}
      </span>
      {children}
      {error ? (
        <span className="text-[12px] font-medium text-bad">{error}</span>
      ) : hint ? (
        <span className="text-[12px] text-ink-mute">{hint}</span>
      ) : null}
    </div>
  );
}

export function Input({ className, name, ...props }: ComponentProps<"input">) {
  const error = useFieldError(name);
  return <input name={name} aria-invalid={error ? true : undefined} className={cn(CONTROL, "h-10", className)} {...props} />;
}

export function Textarea({ className, name, ...props }: ComponentProps<"textarea">) {
  const error = useFieldError(name);
  return (
    <textarea name={name} aria-invalid={error ? true : undefined} className={cn(CONTROL, "min-h-[96px] py-2.5 leading-relaxed", className)} {...props} />
  );
}

export function Select({
  className,
  name,
  options,
  placeholder,
  ...props
}: ComponentProps<"select"> & { options: { value: string; label: string }[] | readonly string[]; placeholder?: string }) {
  const error = useFieldError(name);
  return (
    <select name={name} aria-invalid={error ? true : undefined} className={cn(CONTROL, "h-10 pr-8", className)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) =>
        typeof o === "string" ? (
          <option key={o} value={o}>
            {o}
          </option>
        ) : (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ),
      )}
    </select>
  );
}

export function Checkbox({ label, className, ...props }: ComponentProps<"input"> & { label: ReactNode }) {
  const id = useId();
  return (
    <label htmlFor={props.id ?? id} className={cn("inline-flex cursor-pointer items-center gap-2.5 text-[13.5px] text-ink", className)}>
      <input id={props.id ?? id} type="checkbox" className="size-4 rounded border-[#cfcabe] accent-[var(--lok)]" {...props} />
      {label}
    </label>
  );
}

export function SubmitButton({
  children,
  pendingText,
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { pendingText?: string; variant?: ButtonVariant; size?: ButtonSize }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || props.disabled} className={buttonClass(variant, size, className)} {...props}>
      {pending && <Loader2 className="animate-spin" />}
      {pending && pendingText ? pendingText : children}
    </button>
  );
}

/**
 * A button that runs a server action outside a form (optionally after a confirm prompt).
 * The action receives FormData built from `payload`.
 */
export function ActionButton({
  action,
  payload,
  confirm: confirmText,
  children,
  variant = "outline",
  size = "sm",
  className,
  successMessage,
}: {
  action: ServerAction;
  payload: Record<string, string | number | boolean | null | undefined>;
  confirm?: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  successMessage?: string;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={pending}
      className={buttonClass(variant, size, className)}
      onClick={() => {
        if (confirmText && !window.confirm(confirmText)) return;
        start(async () => {
          const fd = new FormData();
          for (const [k, v] of Object.entries(payload)) if (v !== undefined && v !== null) fd.set(k, String(v));
          const res = await action({ ok: false }, fd);
          if (res.ok) {
            toast.success(res.message ?? successMessage ?? "Saved");
            router.refresh();
          } else toast.error(res.error ?? "Something went wrong");
        });
      }}
    >
      {pending && <Loader2 className="animate-spin" />}
      {children}
    </button>
  );
}

/**
 * Upload a file straight to Supabase Storage from the browser, then submit its
 * storage path in a hidden input named `name`.
 * Paths: documents bucket must start with the user's id (or "shared/" for admins);
 * applications bucket must start with "incoming/".
 */
export function FileUpload({
  name,
  bucket,
  folder,
  accept = ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png",
  maxMb = 10,
  defaultPath,
  label = "Upload a file",
  onUploaded,
}: {
  name: string;
  bucket: "documents" | "applications" | "avatars" | "media";
  folder: string;
  accept?: string;
  maxMb?: number;
  defaultPath?: string | null;
  label?: string;
  onUploaded?: (path: string, publicUrl?: string) => void;
}) {
  const [path, setPath] = useState(defaultPath ?? "");
  const [fileName, setFileName] = useState(defaultPath ? defaultPath.split("/").pop() ?? "" : "");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const error = useFieldError(name);

  async function handle(file: File) {
    if (file.size > maxMb * 1024 * 1024) {
      toast.error(`File is larger than ${maxMb} MB`);
      return;
    }
    setBusy(true);
    const safe = file.name.replace(/[^\w.\-]+/g, "_").slice(-80);
    const key = `${folder.replace(/\/$/, "")}/${Date.now()}-${safe}`;
    const supabase = createClient();
    const { error: upErr } = await supabase.storage.from(bucket).upload(key, file, { contentType: file.type || undefined });
    setBusy(false);
    if (upErr) {
      toast.error(`Upload failed: ${upErr.message}`);
      return;
    }
    setPath(key);
    setFileName(file.name);
    const publicUrl =
      bucket === "avatars" || bucket === "media" ? supabase.storage.from(bucket).getPublicUrl(key).data.publicUrl : undefined;
    onUploaded?.(key, publicUrl);
    toast.success("File uploaded");
  }

  return (
    <div>
      <input type="hidden" name={name} value={path} />
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handle(f);
          e.target.value = "";
        }}
      />
      {path ? (
        <div className="flex items-center gap-3 rounded-lg border border-dash-line bg-[#faf9f6] px-3 py-2.5">
          <Paperclip className="size-4 shrink-0 text-ink-soft" />
          <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{fileName}</span>
          <button type="button" className="text-[12.5px] font-semibold text-lok hover:underline" onClick={() => inputRef.current?.click()}>
            Replace
          </button>
          <button
            type="button"
            aria-label="Remove file"
            className="rounded p-1 text-ink-mute hover:bg-black/5 hover:text-ink"
            onClick={() => {
              setPath("");
              setFileName("");
            }}
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) handle(f);
          }}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-5 text-center transition-colors",
            error ? "border-bad bg-bad-soft/40" : "border-[#cfcabe] bg-[#faf9f6] hover:border-gold hover:bg-gold-soft/40",
          )}
        >
          {busy ? <Loader2 className="size-5 animate-spin text-gold" /> : <UploadCloud className="size-5 text-gold" />}
          <span className="text-[13.5px] font-semibold text-ink">{busy ? "Uploading…" : label}</span>
          <span className="text-[12px] text-ink-mute">Drag a file here or click · up to {maxMb} MB</span>
        </button>
      )}
      {error && <span className="mt-1 block text-[12px] font-medium text-bad">{error}</span>}
    </div>
  );
}

/** Controlled modal built on <dialog>. */
export function Modal({
  trigger,
  title,
  description,
  children,
  wide,
}: {
  trigger: (open: () => void) => ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children: (close: () => void) => ReactNode;
  wide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const show = () => setOpen(true);
  const close = () => setOpen(false);
  return (
    <>
      {trigger(show)}
      {open && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onClose={() => setOpen(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          className={cn(
            "m-auto w-[calc(100%-32px)] rounded-2xl border border-dash-line bg-white p-0 text-ink shadow-2xl backdrop:bg-[#0c1512]/55 backdrop:backdrop-blur-[2px]",
            wide ? "max-w-3xl" : "max-w-lg",
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-dash-line px-6 py-4">
            <div>
              <h2 className="serif text-[21px] font-[450]">{title}</h2>
              {description && <p className="mt-0.5 text-[13px] text-ink-soft">{description}</p>}
            </div>
            <button type="button" onClick={close} aria-label="Close" className="rounded-lg p-1.5 text-ink-mute hover:bg-black/5 hover:text-ink">
              <X className="size-5" />
            </button>
          </div>
          <div className="dash-scroll max-h-[75vh] overflow-y-auto px-6 py-5">{children(close)}</div>
        </dialog>
      )}
    </>
  );
}
