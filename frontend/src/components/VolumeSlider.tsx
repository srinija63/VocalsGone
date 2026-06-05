interface VolumeSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  colorClass?: string;
}

export function VolumeSlider({
  label,
  value,
  onChange,
  colorClass = 'text-brand-400',
}: VolumeSliderProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-300">{label}</span>
        <span className={`text-sm font-semibold ${colorClass}`}>{value}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-brand-400"
        aria-label={label}
      />
    </div>
  );
}
