/* ============================================================
   Motion Lab — корневой компонент.

   Два состояния всего приложения:
   - Gate  — вход по никнейму (когда сессии нет);
   - Studio — единственная страница с уроками (сессия в кеше).

   Переключение анимируется через AnimatePresence; при reduced
   motion остаётся только затухание.
   ============================================================ */

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ProgressProvider } from './progress/ProgressContext';
import { ToastProvider } from './components/ui/Toast';
import { Gate } from './studio/Gate';
import { Studio } from './studio/Studio';

function Root() {
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      {user ? (
        <motion.div
          key="studio"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
          style={{ minHeight: 'inherit', display: 'flex', flexDirection: 'column', flex: 1 }}
        >
          <Studio />
        </motion.div>
      ) : (
        <motion.div
          key="gate"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.3 }}
          style={{ minHeight: 'inherit', display: 'flex', flexDirection: 'column', flex: 1 }}
        >
          <Gate />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ProgressProvider>
        <ToastProvider>
          <Root />
        </ToastProvider>
      </ProgressProvider>
    </AuthProvider>
  );
}
