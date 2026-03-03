interface FilterBarProps {
  label: string;
  options: string[];
  selected: string;
  onChange: (value: string) => void;
}

export default function FilterBar({ label, options, selected, onChange }: FilterBarProps) {
  return (
    <div className="flex items-center gap-2 mb-6">
      <span className="text-xs text-text-muted uppercase tracking-wider mr-2">{label}</span>
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
            selected === opt
              ? "bg-gold text-bg-primary font-medium"
              : "bg-bg-card text-text-secondary border border-border hover:border-gold-dim"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
