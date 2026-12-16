import { useState } from 'react';
import { Command } from 'lucide-react';
import { AppScreen } from '../types/compliance';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenSettings,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  if (!open) return null;

  const actions = [
    {
      id: 'home',
      label: 'Go to Start Page',
      shortcut: 'G H',
      run: () => onNavigate('landing'),
    },
    {
      id: 'st',
      label: 'Go to 3-Step Compliance Studio',
      shortcut: 'G S',
      run: () => onNavigate('studio'),
    },
    {
      id: 'ws',
      label: 'Go to Agent Workspace',
      shortcut: 'G W',
      run: () => onNavigate('workspace'),
    },
    {
      id: 'db',
      label: 'Go to Compliance Dashboard',
      shortcut: 'G D',
      run: () => onNavigate('dashboard'),
    },
    {
      id: 'np',
      label: 'New Proposal or Upload Proposal',
      shortcut: 'G N',
      run: () => onNavigate('new'),
    },
    {
      id: 'kb',
      label: 'Open Rule Library (Knowledge Base)',
      shortcut: 'G K',
      run: () => onNavigate('knowledge'),
    },
    {
      id: 'al',
      label: 'View Audit History',
      shortcut: 'G A',
      run: () => onNavigate('audit'),
    },
    {
      id: 'settings',
      label: 'Open Settings (Account, Usage & Backend)',
      shortcut: '⌘ ,',
      run: onOpenSettings,
    },
    {
      id: 'theme',
      label: 'Toggle Dark / Light Theme',
      shortcut: 'T',
      run: onToggleTheme,
    },
  ].filter((a) => a.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-slate-950/65 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
          <Command className="h-4 w-4 text-indigo-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or jump to screen..."
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            ESC
          </button>
        </div>
        <div className="p-2 max-h-72 overflow-y-auto space-y-1">
          {actions.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => {
                act.run();
                onClose();
              }}
              className="w-full px-3 py-2.5 rounded-xl text-left text-sm flex items-center justify-between hover:bg-indigo-600 hover:text-white transition cursor-pointer"
            >
              <span>{act.label}</span>
              <kbd className="text-[11px] font-mono opacity-70 px-1.5 py-0.5 rounded bg-slate-200/50 dark:bg-slate-800">
                {act.shortcut}
              </kbd>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
