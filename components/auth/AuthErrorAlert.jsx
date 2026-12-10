export default function AuthErrorAlert({ message, className = "" }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`rounded-xl border border-error/25 bg-error/5 px-4 py-3 text-sm font-medium text-error ${className}`}
    >
      {message}
    </div>
  );
}
