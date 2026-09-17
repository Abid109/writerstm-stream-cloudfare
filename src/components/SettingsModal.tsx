import React from 'react';
import { Check, Globe, Palette, Settings, X } from 'lucide-react';
import { t } from '../constants';
import { LanguageCode, ThemeType } from '../types';

interface SettingsModalProps {
  currentTheme: ThemeType;
  currentLang: LanguageCode;
  onThemeChange: (theme: ThemeType) => void;
  onLangChange: (lang: LanguageCode) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  currentTheme,
  currentLang,
  onThemeChange,
  onLangChange,
  onClose
}) => {
  const themeOptions: { id: ThemeType; labelKey: string; color: string; border: string }[] = [
    { id: 'dark', labelKey: 'themeDark', color: 'bg-zinc-950', border: 'border-zinc-800' },
    { id: 'light', labelKey: 'themeLight', color: 'bg-zinc-100', border: 'border-zinc-300' },
    { id: 'blue', labelKey: 'themeBlue', color: 'bg-slate-950', border: 'border-blue-900' },
    { id: 'purple', labelKey: 'themePurple', color: 'bg-purple-950', border: 'border-purple-900' }
  ];

  const languages: { code: LanguageCode; native: string }[] = [
    { code: 'en', native: 'English' },
    { code: 'bn', native: 'বাংলা' },
    { code: 'ar', native: 'العربية (RTL)' },
    { code: 'es', native: 'Español' },
    { code: 'fr', native: 'Français' },
    { code: 'hi', native: 'हिन्दी' }
  ];

  return (
    <div
      id="settings-modal-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 transition-all"
    >
      <div
        id="settings-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[rgb(var(--theme-panel))] border border-[rgb(var(--theme-border))] rounded-3xl shadow-2xl p-6 transition-all"
      >
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-[rgb(var(--theme-border))]">
          <h3 className="text-base font-bold text-[rgb(var(--theme-text))] flex items-center gap-2">
            <Palette className="w-5 h-5 text-red-500" />
            <span>{t('settings', currentLang)}</span>
          </h3>
          <button
            id="close-settings-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme Picker */}
        <div className="mb-6">
          <label className="text-xs font-bold uppercase tracking-wider text-[rgb(var(--theme-muted))] block mb-3">
            {t('theme', currentLang)}
          </label>
          <div className="grid grid-cols-4 gap-3">
            {themeOptions.map((th) => {
              const isSelected = currentTheme === th.id;
              return (
                <button
                  key={th.id}
                  id={`theme-btn-${th.id}`}
                  onClick={() => onThemeChange(th.id)}
                  className={`flex flex-col items-center gap-2 p-2 rounded-2xl border transition-all ${
                    isSelected
                      ? 'border-red-500 bg-red-500/10 shadow-md'
                      : 'border-[rgb(var(--theme-border))] hover:bg-[rgb(var(--theme-hover))]'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full ${th.color} border-2 ${th.border} flex items-center justify-center shadow-sm`}>
                    {isSelected && <Check className="w-4 h-4 text-red-500" />}
                  </div>
                  <span className={`text-[11px] font-semibold ${isSelected ? 'text-red-500' : 'text-[rgb(var(--theme-muted))]'}`}>
                    {t(th.labelKey, currentLang)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Language Picker */}
        <div className="mb-6">
          <label className="text-xs font-bold uppercase tracking-wider text-[rgb(var(--theme-muted))] block mb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-red-500" />
            <span>{t('language', currentLang)}</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {languages.map((l) => {
              const isSelected = currentLang === l.code;
              return (
                <button
                  key={l.code}
                  id={`lang-btn-${l.code}`}
                  onClick={() => onLangChange(l.code)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-red-600 text-white border-red-500 font-bold shadow-sm'
                      : 'bg-[rgb(var(--theme-bg))] border-[rgb(var(--theme-border))] text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))]'
                  }`}
                >
                  <span>{l.native}</span>
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-[rgb(var(--theme-border))] text-center">
          <p className="text-[11px] text-[rgb(var(--theme-muted))]">
            Writerstm Stream • Multi-Server & 1DM / External Player
          </p>
        </div>
      </div>
    </div>
  );
};
