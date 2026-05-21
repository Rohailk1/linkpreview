import type { Condition } from './types';

export const CONDITIONS: { value: Condition; label: string; dot: string; text: string }[] = [
  { value: 'good',    label: 'Good',    dot: 'bg-good',    text: 'text-good' },
  { value: 'fair',    label: 'Fair',    dot: 'bg-fair',    text: 'text-fair' },
  { value: 'poor',    label: 'Poor',    dot: 'bg-poor',    text: 'text-poor' },
  { value: 'damaged', label: 'Damaged', dot: 'bg-damaged', text: 'text-damaged' },
];

export const conditionMeta = (c: Condition) =>
  CONDITIONS.find((x) => x.value === c) ?? CONDITIONS[0];
