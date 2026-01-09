
import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface FormSectionProps {
  icon: React.ReactNode;
  title: string;
  onAdd: () => void;
  children: React.ReactNode;
}

export const FormSection: React.FC<FormSectionProps> = ({ icon, title, onAdd, children }) => (
  <section className="space-y-4">
    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="font-bold text-slate-800">{title}</h2>
      </div>
      <button onClick={onAdd} className="p-1 hover:bg-blue-50 text-blue-600 rounded transition-colors">
        <Plus className="w-5 h-5" />
      </button>
    </div>
    {children}
  </section>
);

interface EntryWrapperProps {
  onRemove: () => void;
  children: React.ReactNode;
}

export const EntryWrapper: React.FC<EntryWrapperProps> = ({ onRemove, children }) => (
  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3 relative group">
    <button onClick={onRemove} className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
      <Trash2 className="w-4 h-4" />
    </button>
    {children}
  </div>
);
