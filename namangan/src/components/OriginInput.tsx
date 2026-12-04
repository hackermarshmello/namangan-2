import React, { useId } from 'react';
import { MapPin } from 'lucide-react';
import { Lang, Origin } from '../types';
import { ORIGINS, findOriginMatches } from '../data/origins';

interface OriginInputProps {
  value: string;
  onChange: (val: string) => void;
  onSelectOrigin?: (origin: Origin) => void;
  lang: Lang;
  placeholder: string;
  id?: string;
}

export const OriginInput: React.FC<OriginInputProps> = ({
  value,
  onChange,
  onSelectOrigin,
  lang,
  placeholder,
  id,
}) => {
  const listId = useId();
  const suggestions = findOriginMatches(value).slice(0, 10);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    onChange(next);
    if (onSelectOrigin) {
      const exact = ORIGINS.find(
        (o) =>
          o.names.uz.toLowerCase() === next.toLowerCase() ||
          o.names.en.toLowerCase() === next.toLowerCase() ||
          o.names.ru.toLowerCase() === next.toLowerCase()
      );
      if (exact) onSelectOrigin(exact);
    }
  };

  return (
    <div className="relative">
      <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        id={id}
        type="text"
        list={listId}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full h-11 pl-9 pr-3 text-sm glass-input rounded-lg text-neutral-900 placeholder:text-neutral-400"
      />
      <datalist id={listId}>
        {suggestions.map((o) => (
          <option key={o.id} value={o.names[lang]} />
        ))}
        {ORIGINS.map((o) => (
          <option key={`all-${o.id}`} value={o.names[lang]} />
        ))}
      </datalist>
    </div>
  );
};
