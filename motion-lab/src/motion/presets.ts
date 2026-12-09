/* ============================================================
   Motion Lab — общие motion-пресеты (по мотивам skill motion-framer).
   Правила:
   - двигаем только transform/opacity (аппаратное ускорение);
   - spring для отклика интерфейса, tween для входов;
   - всегда уважаем prefers-reduced-motion.
   ============================================================ */

import type { Transition, Variants } from 'framer-motion';

/** Экспоненциальный выход — фирменная кривая появления */
export const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];
/** Стандартная кривая интерфейса */
export const easeStandard: [number, number, number, number] = [0.4, 0, 0.2, 1];

/** Мягкая пружина — индикаторы, пилюли, переключения */
export const springSoft: Transition = { type: 'spring', stiffness: 320, damping: 30 };
/** Упругая пружина — галочки, микроподтверждения */
export const springPop: Transition = { type: 'spring', stiffness: 520, damping: 24, mass: 0.9 };

/** Появление снизу вверх */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: easeOutExpo } },
};

/** Появление с лёгким масштабом */
export const fadeScale: Variants = {
  hidden: { opacity: 0, scale: 0.965 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.45, ease: easeOutExpo } },
};

/** Простое затухание — для reduced-motion */
export const fadeOnly: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, ease: easeStandard } },
};

/** Оркестрация детей с каскадом */
export const staggerChildren = (stagger = 0.07, delayChildren = 0.06): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren } },
});

/** Переход между видами (курс ↔ урок) */
export const viewSwitch: Transition = { duration: 0.34, ease: easeStandard };

export const viewVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: viewSwitch },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2, ease: easeStandard } },
};

/** Сокращённый вариант для prefers-reduced-motion: только затухание */
export const viewVariantsReduced: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

/** whileHover / whileTap для карточек и строк */
export const hoverLift = { y: -3 };
export const hoverPress = { scale: 0.98 };
