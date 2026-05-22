import React, { useState, useEffect } from 'react';
import { Sparkles, AlertCircle, CheckCircle, X } from 'lucide-react';
import gsap from 'gsap';

export const Toast = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    // Expose global showToast helper
    window.showToast = (message, type = 'success') => {
      const id = Date.now() + Math.random().toString(36).substr(2, 5);
      setToasts((prev) => [...prev, { id, message, type }]);
    };

    return () => {
      delete window.showToast;
    };
  }, []);

  const removeToast = (id) => {
    // Fade out animation before removing from state
    const el = document.getElementById(`toast-${id}`);
    if (el) {
      gsap.to(el, {
        opacity: 0,
        y: -20,
        duration: 0.3,
        onComplete: () => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }
      });
    } else {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';

        return (
          <div
            key={toast.id}
            id={`toast-${toast.id}`}
            className={`pointer-events-auto flex items-center justify-between p-4 rounded-2xl shadow-2xl border-2 bg-white ${
              isSuccess ? 'border-brand-mint text-brand-dark' :
              isError ? 'border-red-400 text-brand-dark' : 'border-brand-lavender text-brand-dark'
            } transition-all duration-300 animate-slideIn`}
          >
            <div className="flex items-center gap-3">
              {isSuccess && <CheckCircle className="text-brand-mint flex-shrink-0" size={20} />}
              {isError && <AlertCircle className="text-red-500 flex-shrink-0" size={20} />}
              {isInfo && <Sparkles className="text-brand-lavender flex-shrink-0" size={20} />}
              
              <span className="text-xs font-bold leading-relaxed">{toast.message}</span>
            </div>
            
            <button
              onClick={() => removeToast(toast.id)}
              className="text-neutral-400 hover:text-neutral-600 transition-colors pl-4 flex-shrink-0"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Toast;
