import { Switch } from "@astryxdesign/core/Switch";

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}

/** An on/off control that applies at once. Astryx's Switch, with its label kept for screen readers. */
export function Toggle({ checked, onChange, label, disabled }: ToggleProps) {
  return <Switch label={label} isLabelHidden value={checked} onChange={(v) => onChange(v)} isDisabled={disabled} size="sm" />;
}
