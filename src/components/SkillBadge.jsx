import React from 'react';
import { CheckCircle2, AlertCircle, PlusCircle } from 'lucide-react';

const VARIANT_ICONS = {
  matched: CheckCircle2,
  missing: AlertCircle,
  additional: PlusCircle,
};

export default function SkillBadge({ name, category, variant = 'matched' }) {
  const Icon = VARIANT_ICONS[variant] || CheckCircle2;

  return (
    <span className={`skill-badge ${variant}`}>
      <Icon size={14} aria-hidden="true" />
      <span>{name}</span>
      {category && <span className="skill-badge-cat">({category})</span>}
    </span>
  );
}
