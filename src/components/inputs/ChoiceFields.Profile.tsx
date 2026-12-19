import { useId } from 'react';

export function RadioGroup({ label, options, value, onChange, disabled = false }: { label: string; options: { value: string; label: string; description?: string }[]; value: string; onChange: (value: string) => void; disabled?: boolean }) {
  const name = useId();
  return <fieldset className="min-w-0 space-y-3 disabled:opacity-50" disabled={disabled}><legend className="mb-2 text-sm font-medium text-content">{label}</legend><div className="grid gap-2">{options.map(option => <label key={option.value} className="flex cursor-pointer items-start gap-3 rounded-xl border border-stroke bg-surface p-4 transition has-[:checked]:border-brand has-[:checked]:bg-brand/5 hover:border-brand/50"><input className="mt-1 size-4 accent-brand" type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} /><span><strong className="block text-sm font-medium text-content">{option.label}</strong>{option.description && <small className="mt-1 block text-xs leading-relaxed text-muted">{option.description}</small>}</span></label>)}</div></fieldset>;
}
