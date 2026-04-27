import { useState, useRef, useEffect } from 'react';
import { classNames } from '@/utils';
import type { SelectOption } from '@/types';

interface MultiSelectProps {
  label?: string;
  options: SelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}

export function MultiSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select options...',
  error,
  disabled
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (optValue: string) => {
    if (value.includes(optValue)) {
      onChange(value.filter(v => v !== optValue));
    } else {
      onChange([...value, optValue]);
    }
  };

  const selectedLabels = options
    .filter(opt => value.includes(opt.value))
    .map(opt => opt.label);

  return (
    <div className="flex flex-col gap-1.5 w-full relative" ref={containerRef}>
      {label && (
        <label className="text-xs font-semibold uppercase tracking-widest text-slate-400 font-display">
          {label}
        </label>
      )}
      
      <div 
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={classNames(
          'min-h-[40px] w-full rounded-lg border bg-slate-800/80 px-3 py-2 text-sm text-slate-100 flex flex-wrap gap-1.5 cursor-pointer transition-all duration-150',
          'border-slate-700/60 hover:border-slate-600',
          isOpen && 'ring-2 ring-forge-500/60 border-forge-500/60',
          disabled && 'opacity-50 cursor-not-allowed',
          error && 'border-rose-500/60'
        )}
      >
        {selectedLabels.length > 0 ? (
          selectedLabels.map(lbl => (
            <span key={lbl} className="bg-forge-500/20 text-forge-400 px-2 py-0.5 rounded text-xs font-medium border border-forge-500/30">
              {lbl}
            </span>
          ))
        ) : (
          <span className="text-slate-500">{placeholder}</span>
        )}
      </div>

      {isOpen && !disabled && (
        <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto animate-in fade-in zoom-in duration-100">
          <div className="p-1">
            {options.map(opt => (
              <div
                key={opt.value}
                onClick={() => toggleOption(opt.value)}
                className={classNames(
                  'flex items-center gap-3 px-3 py-2 rounded-md text-sm cursor-pointer transition-colors',
                  value.includes(opt.value) ? 'bg-forge-500/10 text-forge-400' : 'text-slate-300 hover:bg-slate-700/50 hover:text-slate-100'
                )}
              >
                <div className={classNames(
                  'w-4 h-4 rounded border flex items-center justify-center transition-colors',
                  value.includes(opt.value) ? 'bg-forge-500 border-forge-500' : 'border-slate-600'
                )}>
                  {value.includes(opt.value) && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5L4 7L8 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                {opt.label}
              </div>
            ))}
            {options.length === 0 && (
              <div className="px-3 py-4 text-center text-xs text-slate-500 italic">
                No options available
              </div>
            )}
          </div>
        </div>
      )}

      {error && <p className="text-xs text-rose-400 font-body">{error}</p>}
    </div>
  );
}
