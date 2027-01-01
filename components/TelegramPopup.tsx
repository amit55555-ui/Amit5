'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send } from 'lucide-react';
import { TELEGRAM } from '@/lib/integrations';

const LS_KEY = 'mz_tg_popup_dismissed';

// A branded popup inviting visitors to the Telegram deals channel.
// Renders only when TELEGRAM.url is set. Appears ~6s after load, once, and
// remembers dismissal/join for 7 days so it isn't naggy.
export default function TelegramPopup() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!TELEGRAM.url) return;
    try {
      const until = Number(localStorage.getItem(LS_KEY) || 0);
      if (until && Date.now() < until) return;
    } catch { /**/ }
    const t = setTimeout(() => setShow(true), 6000);
    return () => clearTimeout(t);
  }, []);

  const dismiss = () => {
    setShow(false);
    try { localStorage.setItem(LS_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000)); } catch { /**/ }
  };

  if (!TELEGRAM.url) return null;

  return (
    <AnimatePresence>
      {show && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/40"
            onClick={dismiss}
          />
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed z-[91] inset-x-0 mx-auto bottom-5 w-[min(92vw,380px)]"
          >
            <div className="relative rounded-3xl bg-white shadow-2xl overflow-hidden border border-border">
              {/* header band in brand colors */}
              <div className="p-5 text-center" style={{ background: 'linear-gradient(135deg,#ff6b35,#f9a825)' }}>
                <button
                  onClick={dismiss}
                  aria-label="סגור"
                  className="absolute top-3 end-3 w-8 h-8 rounded-full bg-white/25 hover:bg-white/40 flex items-center justify-center text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="w-16 h-16 mx-auto rounded-2xl bg-white/20 flex items-center justify-center mb-2">
                  <Send className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-white font-black text-xl leading-tight">{TELEGRAM.name}</h2>
              </div>

              <div className="p-5 text-center">
                <p className="text-sm text-soft leading-relaxed mb-4">{TELEGRAM.desc}</p>
                <a
                  href={TELEGRAM.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={dismiss}
                  className="flex items-center justify-center gap-2 w-full bg-[#229ED9] hover:bg-[#1b87ba] text-white font-black py-3.5 rounded-2xl transition-colors shadow-lg"
                >
                  <Send className="w-5 h-5" />
                  הצטרפו לערוץ הטלגרם
                </a>
                <button onClick={dismiss} className="mt-3 text-xs text-soft hover:text-dark transition-colors">
                  אולי מאוחר יותר
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
