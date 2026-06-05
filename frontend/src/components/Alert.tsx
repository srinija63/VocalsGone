interface AlertProps {
  variant: 'error' | 'success' | 'info';
  message: string;
}

const variantStyles = {
  error: 'border-red-500/30 bg-red-500/10 text-red-200',
  success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
  info: 'border-brand-500/30 bg-brand-500/10 text-brand-100',
};

export function Alert({ variant, message }: AlertProps) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 text-sm ${variantStyles[variant]}`}
      role="alert"
    >
      {message}
    </div>
  );
}
