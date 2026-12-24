
import React, { useEffect, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { X, Palette, Type, Check, KeyRound, Trash2, LoaderCircle, CircleAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import {
  clearDeepSeekApiKey,
  DEEPSEEK_MODELS,
  getSavedDeepSeekApiKey,
  getSavedDeepSeekModel,
  saveDeepSeekApiKey,
  saveDeepSeekModel,
  testDeepSeekApiKey,
  type DeepSeekModelId,
} from '../services/deepseekService';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onKeySaved: () => void;
  onKeyCleared: () => void;
}

const THEMES = [
  { id: 'dark', name: 'Dark', color: '#0f172a' },
  { id: 'light', name: 'Light', color: '#f8fafc' },
  { id: 'emerald', name: 'Emerald', color: '#064e3b' },
  { id: 'sunset', name: 'Sunset', color: '#450a0a' },
] as const;

const FONT_SIZES = [
  { id: 'small', name: 'เล็ก' },
  { id: 'medium', name: 'กลาง' },
  { id: 'large', name: 'ใหญ่' },
] as const;

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose, onKeySaved, onKeyCleared }) => {
  const { theme, setTheme, fontSize, setFontSize } = useTheme();
  const [apiKey, setApiKey] = useState('');
  const [modelId, setModelId] = useState<DeepSeekModelId>(() => getSavedDeepSeekModel());
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState('');
  const [keyStatusIsError, setKeyStatusIsError] = useState(false);
  const [hasSavedKey, setHasSavedKey] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const savedKey = getSavedDeepSeekApiKey();
    setApiKey(savedKey);
    setHasSavedKey(Boolean(savedKey));
    setModelId(getSavedDeepSeekModel());
    setKeyStatus('');
  }, [isOpen]);

  const handleTestAndSaveKey = async () => {
    setIsTestingKey(true);
    setKeyStatus('กำลังทดสอบคีย์กับ DeepSeek API…');
    setKeyStatusIsError(false);
    try {
      await testDeepSeekApiKey(apiKey, modelId);
      saveDeepSeekApiKey(apiKey);
      saveDeepSeekModel(modelId);
      setHasSavedKey(true);
      setKeyStatus('เชื่อมต่อ DeepSeek สำเร็จ และบันทึกคีย์ไว้ในแท็บนี้แล้ว');
      onKeySaved();
    } catch (error) {
      setHasSavedKey(false);
      setKeyStatus(error instanceof Error ? error.message : 'ทดสอบคีย์ไม่สำเร็จ');
      setKeyStatusIsError(true);
    } finally {
      setIsTestingKey(false);
    }
  };

  const handleClearKey = () => {
    clearDeepSeekApiKey();
    setApiKey('');
    setHasSavedKey(false);
    setKeyStatus('ลบคีย์ออกจากแท็บนี้แล้ว');
    setKeyStatusIsError(false);
    onKeyCleared();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Palette size={20} className="text-indigo-400" />
                การตั้งค่า UI
              </h2>
              <button onClick={onClose} className="text-slate-400 hover:text-white transition">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-8 overflow-y-auto">
              <section className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <KeyRound size={16} className="text-amber-300" />
                  DeepSeek API · สมองแต่งเพลง Suno v6.1
                </h3>
                <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-950/60 p-4">
                  <label className="block space-y-1.5">
                    <span className="text-sm text-slate-300">โมเดล DeepSeek สำหรับแต่งเพลง</span>
                    <select
                      value={modelId}
                      onChange={(event) => {
                        const next = event.target.value as DeepSeekModelId;
                        setModelId(next);
                        saveDeepSeekModel(next);
                        setKeyStatus('');
                      }}
                      className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-300"
                    >
                      {DEEPSEEK_MODELS.map((model) => (
                        <option key={model.id} value={model.id}>{model.label}</option>
                      ))}
                    </select>
                    <span className="block text-xs leading-relaxed text-slate-400">
                      {DEEPSEEK_MODELS.find((model) => model.id === modelId)?.note}
                    </span>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-sm text-slate-300">DeepSeek API key</span>
                    <input
                      type="password"
                      autoComplete="new-password"
                      spellCheck={false}
                      value={apiKey}
                      onChange={(event) => { setApiKey(event.target.value); setKeyStatus(''); setHasSavedKey(false); }}
                      placeholder="วาง DeepSeek API key ที่ขึ้นต้นด้วย sk-…"
                      className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-300"
                    />
                  </label>
                  <p className="text-xs leading-relaxed text-slate-400">
                    คีย์ถูกเก็บใน session ของแท็บนี้และเรียก DeepSeek API จากเบราว์เซอร์โดยตรง ไม่บันทึกคีย์ลงในโค้ดหรือ GitLab
                    {' '}<a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer" className="text-amber-300 underline">จัดการ DeepSeek API keys</a>
                  </p>
                  <p className="text-xs leading-relaxed text-slate-500">
                    รองรับทั้งโหมดแต่งเร็ว (deepseek-chat) และโหมดคิดลึกวิเคราะห์วรรณยุกต์ + Intent Card (deepseek-reasoner)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isTestingKey || !apiKey.trim()}
                      onClick={() => void handleTestAndSaveKey()}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-300 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isTestingKey ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />}
                      {isTestingKey ? 'กำลังทดสอบ…' : 'ทดสอบและบันทึกคีย์'}
                    </button>
                    <button
                      type="button"
                      disabled={!hasSavedKey && !apiKey}
                      onClick={handleClearKey}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 transition hover:border-red-400 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={15} /> ลบคีย์
                    </button>
                  </div>
                  {keyStatus && (
                    <p role={keyStatusIsError ? 'alert' : 'status'} className={clsx('flex items-start gap-2 text-sm', keyStatusIsError ? 'text-red-300' : 'text-emerald-300')}>
                      {keyStatusIsError ? <CircleAlert size={16} className="mt-0.5 shrink-0" /> : <Check size={16} className="mt-0.5 shrink-0" />}
                      <span>{keyStatus}</span>
                    </p>
                  )}
                </div>
              </section>
              <section className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Palette size={16} />
                  โทนสี
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTheme(t.id)}
                      className={clsx(
                        "relative flex items-center gap-3 p-3 rounded-xl border transition-all",
                        theme === t.id 
                          ? "bg-indigo-500/10 border-indigo-500 text-white" 
                          : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-500"
                      )}
                    >
                      <div 
                        className="w-4 h-4 rounded-full border border-white/20" 
                        style={{ backgroundColor: t.color }} 
                      />
                      <span className="text-sm font-medium">{t.name}</span>
                      {theme === t.id && (
                        <Check size={14} className="ml-auto text-indigo-400" />
                      )}
                    </button>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Type size={16} />
                  ขนาดตัวอักษร
                </h3>
                <div className="flex gap-2">
                  {FONT_SIZES.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setFontSize(s.id)}
                      className={clsx(
                        "flex-1 py-2 rounded-xl border text-sm font-medium transition-all",
                        fontSize === s.id 
                          ? "bg-indigo-500/10 border-indigo-500 text-white" 
                          : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-500"
                      )}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="p-6 bg-slate-950/50 border-t border-slate-800">
              <button
                onClick={onClose}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 rounded-xl transition"
              >
                เสร็จสิ้น
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
