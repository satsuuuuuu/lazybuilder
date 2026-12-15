import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, Trash2, X } from "lucide-react";

export function ConfirmModal({
  open = false,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCancel?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const isDanger = variant === "danger";
  const isTrash = variant === "trash";

  const badgeClass = isDanger
    ? "bg-[#EF4444]/15 text-[#EF4444]"
    : isTrash
    ? "bg-[#F59E0B]/25 text-[#111827]"
    : "bg-blue-50 text-[#2563EB]";

  const confirmBtnClass = isDanger
    ? "bg-[#EF4444] text-white hover:bg-red-600"
    : isTrash
    ? "bg-[#F59E0B] text-[#111827] hover:opacity-90"
    : "bg-[#2563EB] text-white hover:bg-blue-700";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lb-confirm-title"
      onClick={onCancel}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border-2 border-[#111827] bg-white p-6 text-[#111827] shadow-[6px_6px_0px_#111827]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#111827] ${badgeClass}`}
            >
              {isDanger ? (
                <AlertTriangle className="size-4" />
              ) : isTrash ? (
                <Trash2 className="size-4" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
            </span>
            <h2 id="lb-confirm-title" className="font-display text-base font-extrabold text-[#111827]">
              {title}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 p-1 text-slate-500 transition hover:border-[#111827] hover:text-[#111827]"
          >
            <X className="size-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">{message}</p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border-2 border-[#111827] bg-[#F4F5F7] px-4 py-2 text-xs font-bold text-[#111827] transition hover:bg-white"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl border-2 border-[#111827] px-4 py-2 text-xs font-bold shadow-[2px_2px_0px_#111827] transition ${confirmBtnClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
