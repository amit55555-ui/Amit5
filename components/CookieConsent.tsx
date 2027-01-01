'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie } from 'lucide-react';
import { getConsent, setConsent } from '@/lib/consent';

// Cookie-consent banner, styled in the מציאון palette. Shows once until the
// visitor chooses; their choice gates all analytics/pixel tracking.
export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!getConsent()) setShow(true);
  }, []);

  const choose = (v: 'accepted' | 'declined') => {
    setConsent(v);
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed z-[95] inset-x-0 mx-auto bottom-3 w-[min(94vw,560px)]"
          role="dialog"
          aria-label="הסכמה לעוגיות"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-border p-4 flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-start gap-3 flex-1">
              <div className="w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center text-white"
                style={{ background: 'linear-gradient(135deg,#ff6b35,#f9a825)' }}>
                <Cookie className="w-5 h-5" />
              </div>
              <p className="text-xs text-soft leading-relaxed">
                אנחנו משתמשים בעוגיות כדי לשפר את החוויה ולמדוד תנועה (Google Analytics ו-Meta).
                אפשר לאשר או לסרב — הבחירה נשמרת.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto">
              <button
                onClick={() => choose('declined')}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-sm font-bold text-soft bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                לא תודה
              </button>
              <button
                onClick={() => choose('accepted')}
                className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-sm font-black text-white bg-orange hover:bg-deep-orange transition-colors shadow-lg shadow-orange/25"
              >
                מאשר/ת
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
