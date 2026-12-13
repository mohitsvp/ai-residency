import { Label } from "@/components/ui/label";

export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-extrabold uppercase tracking-wide">{label}</Label>
      {children}
      {error && <p role="alert" className="text-sm font-bold text-destructive">⚠ {error}</p>}
    </div>
  );
}
