import React from 'react';
import { Plus, Trash2, CalendarDays } from 'lucide-react';

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  type?: string;
}

export const InputField: React.FC<InputFieldProps> = ({ 
  label, value, onChange, placeholder, required, error, type = "text" 
}) => (
  <div className="space-y-1 w-full relative">
    <div className="flex justify-between items-center">
      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {error && <span className="text-[9px] font-bold text-red-500 uppercase tracking-tighter">{error}</span>}
    </div>
    <div className="relative group/input">
      <input 
        type={type} 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        placeholder={placeholder} 
        className={`w-full px-3 py-2 bg-white dark:bg-slate-800 border rounded-md text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 ${
          error 
            ? 'border-red-300 dark:border-red-900 focus:ring-red-500/20 focus:border-red-500' 
            : 'border-slate-200 dark:border-slate-700 focus:ring-blue-500/20 focus:border-blue-500'
        } ${type === 'date' ? 'pr-8' : ''}`} 
      />
      {type === 'date' && (
        <CalendarDays className="w-4 h-4 text-slate-300 dark:text-slate-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover/input:text-blue-400 transition-colors" />
      )}
    </div>
  </div>
);

interface BulletPointsProps {
  bullets: string[];
  onAdd: () => void;
  onChange: (idx: number, val: string) => void;
  onRemove: (idx: number) => void;
}

export const BulletPoints: React.FC<BulletPointsProps> = ({ bullets, onAdd, onChange, onRemove }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bullet Points</label>
      <button onClick={onAdd} className="text-[10px] font-bold text-blue-600 hover:text-blue-700 uppercase tracking-tighter flex items-center gap-1">
        <Plus className="w-3 h-3" /> Add Bullet
      </button>
    </div>
    {bullets.map((bullet, idx) => (
      <div key={idx} className="flex gap-2 group">
        <textarea 
          rows={1} 
          value={bullet} 
          onChange={e => { 
            onChange(idx, e.target.value); 
            e.target.style.height = 'inherit'; 
            e.target.style.height = `${e.target.scrollHeight}px`; 
          }} 
          onFocus={e => { 
            e.target.style.height = 'inherit'; 
            e.target.style.height = `${e.target.scrollHeight}px`; 
          }} 
          className="flex-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-slate-100 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-400 dark:placeholder:text-slate-500" 
        />
        <button onClick={() => onRemove(idx)} className="p-2 text-slate-300 dark:text-slate-600 hover:text-red-500 transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    ))}
  </div>
);