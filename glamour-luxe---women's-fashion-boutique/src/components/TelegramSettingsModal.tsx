import React, { useState, useEffect } from 'react';
import { 
  X, 
  Send, 
  Bot, 
  Key, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink,
  Smartphone,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { 
  getTelegramConfig, 
  saveTelegramConfig, 
  sendTestTelegramMessage, 
  TelegramConfig 
} from '../services/telegramService';

interface TelegramSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TelegramSettingsModal: React.FC<TelegramSettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [config, setConfig] = useState<TelegramConfig>({
    botToken: '',
    chatId: '',
    autoSendEnabled: true,
  });
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const current = getTelegramConfig();
      setConfig(current);
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!config.botToken.trim()) {
      setStatusMessage({ type: 'error', text: 'Telegram Bot Token is required!' });
      return;
    }
    if (!config.chatId.trim()) {
      setStatusMessage({ type: 'error', text: 'Telegram Chat ID is required!' });
      return;
    }

    saveTelegramConfig(config);
    setStatusMessage({
      type: 'success',
      text: '✅ Telegram Bot configuration saved successfully!',
    });
  };

  const handleTest = async () => {
    if (!config.botToken.trim() || !config.chatId.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter Bot Token and Chat ID before testing.' });
      return;
    }

    setIsTesting(true);
    setStatusMessage({ type: 'info', text: 'Sending test SMS to Telegram...' });

    const result = await sendTestTelegramMessage(config.botToken.trim(), config.chatId.trim());
    setIsTesting(false);

    if (result.success) {
      saveTelegramConfig(config);
      setStatusMessage({
        type: 'success',
        text: '🎉 Success! Test message sent to your Telegram. Orders will now arrive instantly on Telegram.',
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: `❌ Error: ${result.error || 'Could not connect to Telegram Bot. Check Bot Token and Chat ID.'}`,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white shadow-2xl rounded-3xl overflow-hidden flex flex-col border border-slate-200 my-auto z-10">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-sky-700 via-blue-800 to-indigo-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center text-sky-300 border border-white/20">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg flex items-center gap-2">
                Telegram Order Alert Setup
                <span className="text-[10px] font-extrabold bg-sky-400 text-slate-950 px-2 py-0.5 rounded-full uppercase">
                  Instant SMS
                </span>
              </h2>
              <p className="text-xs text-sky-200">
                অর্ডার কনফার্ম হলেই আপনার টেলিগ্রামে মেসেজ পৌঁছে যাবে
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto text-slate-800 text-sm">
          
          {/* Bengali Guide Card */}
          <div className="p-3.5 bg-sky-50 rounded-2xl border border-sky-200 space-y-2">
            <h4 className="font-bold text-sky-900 text-xs flex items-center gap-1.5 uppercase tracking-wide">
              <Bot className="w-4 h-4 text-sky-600" />
              টেলিগ্রাম বট সেটআপ করার ৩টি সহজ ধাপ:
            </h4>
            <ol className="text-xs text-slate-700 space-y-1.5 list-decimal list-inside pl-1">
              <li>
                টেলিগ্রাম অ্যাপে <strong className="text-sky-900">@BotFather</strong> সার্চ করে <code className="bg-white px-1 py-0.5 rounded border text-rose-700">/newbot</code> লিখে Bot Token নিন।
              </li>
              <li>
                আপনার তৈরি বোটে একটি মেসেজ দিন এবং <strong className="text-sky-900">@userinfobot</strong> থেকে আপনার <code className="bg-white px-1 py-0.5 rounded border text-rose-700">Chat ID</code> কপি করুন।
              </li>
              <li>
                নিচে Bot Token & Chat ID বসিয়ে <strong>"Send Test SMS"</strong> বাটনে ক্লিক করে পরীক্ষা করুন।
              </li>
            </ol>
          </div>

          {/* Alert Status Box */}
          {statusMessage && (
            <div
              className={`p-3 rounded-xl border flex items-start gap-2 text-xs font-semibold ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : statusMessage.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : statusMessage.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <RefreshCw className="w-4 h-4 text-blue-600 shrink-0 mt-0.5 animate-spin" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Input Fields */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-sky-600" />
                  Telegram Bot Token:
                </span>
                <span className="text-[10px] text-slate-400 font-normal">e.g. 123456789:ABCdefGhI...</span>
              </label>
              <input
                type="text"
                placeholder="123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ..."
                value={config.botToken}
                onChange={(e) => setConfig({ ...config, botToken: e.target.value })}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 font-mono text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-sky-600" />
                  Telegram Chat ID:
                </span>
                <span className="text-[10px] text-slate-400 font-normal">e.g. 987654321</span>
              </label>
              <input
                type="text"
                placeholder="987654321 or -100xxxxxxxxxx"
                value={config.chatId}
                onChange={(e) => setConfig({ ...config, chatId: e.target.value })}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500 font-mono text-slate-900"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.autoSendEnabled}
                  onChange={(e) => setConfig({ ...config, autoSendEnabled: e.target.checked })}
                  className="w-4 h-4 text-sky-600 rounded border-slate-300 focus:ring-sky-500"
                />
                Enable Auto Telegram SMS on New Order
              </label>
            </div>
          </div>

          {/* Quick Help Links */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
            <a
              href="https://t.me/BotFather"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-sky-600 font-bold hover:underline"
            >
              <ExternalLink className="w-3 h-3" />
              Open @BotFather on Telegram
            </a>
            <span className="flex items-center gap-1 text-emerald-700 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Free & Secure
            </span>
          </div>
        </div>

        {/* Modal Footer Buttons */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
          <button
            onClick={handleTest}
            disabled={isTesting}
            className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 text-white hover:bg-slate-900 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
          >
            {isTesting ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5 text-sky-400" />
            )}
            Send Test SMS
          </button>

          <button
            onClick={handleSave}
            className="flex-1 py-2.5 px-3 rounded-xl bg-sky-600 text-white hover:bg-sky-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-sky-600/20"
          >
            <CheckCircle2 className="w-4 h-4" />
            Save Settings
          </button>
        </div>

      </div>
    </div>
  );
};
