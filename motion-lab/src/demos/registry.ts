/* ============================================================
   Motion Lab — реестр демонстраций.
   Каждая запись урока (data/lessons/*) ссылается на demoId;
   реестр связывает его с компонентом демо и человекочитаемым
   названием.
   ============================================================ */

import type { ComponentType } from 'react';
import { DemoT1Motion, DemoT1Keyframes, DemoT1Duration, DemoT1Distance, DemoT1Combine } from './theme1';
import { DemoT2Linear, DemoT2EaseIn, DemoT2EaseOut, DemoT2EaseInOut, DemoT2Spring } from './theme2';
import { DemoT3HoverPress, DemoT3Feedback, DemoT3Loading, DemoT3SuccessError, DemoT3Micro } from './theme3';
import { DemoT4Morph, DemoT4Stroke, DemoT4Heart, DemoT4OutlineFilled, DemoT4System } from './theme4';
import { DemoT5CardAppear, DemoT5Stagger, DemoT5Hierarchy, DemoT5Accordion, DemoT5Reorder } from './theme5';
import { DemoT6Screens, DemoT6SharedElement, DemoT6Modal, DemoT6Nav, DemoT6ReducedMotion } from './theme6';

export const DEMO_REGISTRY: Record<string, ComponentType> = {
  // Тема 1
  't1-motion': DemoT1Motion,
  't1-keyframes': DemoT1Keyframes,
  't1-duration': DemoT1Duration,
  't1-distance': DemoT1Distance,
  't1-combine': DemoT1Combine,
  // Тема 2
  't2-linear': DemoT2Linear,
  't2-ease-in': DemoT2EaseIn,
  't2-ease-out': DemoT2EaseOut,
  't2-ease-in-out': DemoT2EaseInOut,
  't2-spring': DemoT2Spring,
  // Тема 3
  't3-hover': DemoT3HoverPress,
  't3-feedback': DemoT3Feedback,
  't3-loading': DemoT3Loading,
  't3-success': DemoT3SuccessError,
  't3-micro': DemoT3Micro,
  // Тема 4
  't4-morph': DemoT4Morph,
  't4-stroke': DemoT4Stroke,
  't4-heart': DemoT4Heart,
  't4-fill': DemoT4OutlineFilled,
  't4-system': DemoT4System,
  // Тема 5
  't5-appear': DemoT5CardAppear,
  't5-stagger': DemoT5Stagger,
  't5-hierarchy': DemoT5Hierarchy,
  't5-accordion': DemoT5Accordion,
  't5-reorder': DemoT5Reorder,
  // Тема 6
  't6-screens': DemoT6Screens,
  't6-shared': DemoT6SharedElement,
  't6-modal': DemoT6Modal,
  't6-nav': DemoT6Nav,
  't6-reduced': DemoT6ReducedMotion,
};

const TITLES: Record<string, string> = {
  't1-motion': '«Один объект — четыре свойства»: интерактивный объект с переключателями свойств',
  't1-keyframes': '«A → B → C»: движение по трём ключевым кадрам с маркерами и траекторией',
  't1-duration': '«Одно движение — три длительности»: 150/400/900 мс с настраиваемым delay',
  't1-distance': '«12 px против чрезмерного»: сравнение короткого входа и перелёта',
  't1-combine': '«Доминанта + поддержка»: панель из position + opacity + scale и режим «перебор»',
  't2-linear': 'Лаборатория кривых: график, маркер, движущийся объект и cubic-bezier выбранной кривой',
  't2-ease-in': 'Лаборатория кривых с пресетом Ease In: разгон движения',
  't2-ease-out': 'Лаборатория кривых с пресетом Ease Out: естественная остановка',
  't2-ease-in-out': 'Лаборатория кривых с пресетом Ease In Out: плавные старт и финиш',
  't2-spring': 'Пружина и overshoot: упругий feedback и сравнение с чрезмерным bounce',
  't3-hover': 'Живая кнопка с инспектором состояний idle / hover / active',
  't3-feedback': 'Кнопка с мгновенной обратной связью: ripple, вспышка, тактильный сдвиг',
  't3-loading': 'Кнопка в состоянии loading: блокировка, спиннер и возврат в обычное состояние',
  't3-success': 'Кнопка с результатом операции: success и error без опоры только на цвет',
  't3-micro': 'Микроинтеракция «лайк»: триггер, последовательность свойств и результат',
  't4-morph': 'SVG-морфинг menu → close: линии превращаются в крестик',
  't4-stroke': 'Прорисовка контура SVG-иконки через stroke-dashoffset',
  't4-heart': 'Иконка как feedback: сердце с всплеском и переключение состояния',
  't4-fill': 'Переход контур → заполненная версия без резкого скачка',
  't4-system': 'Три иконки с единым motion-языком против хаотичного набора',
  't5-appear': 'Появление карточки: opacity + translate с настройкой дистанции',
  't5-stagger': 'Последовательное появление списка с настройкой ритма stagger',
  't5-hierarchy': 'Staging: движение направляет взгляд на главное действие',
  't5-accordion': 'Раскрывающийся блок с корректной высотой, aria и анимацией',
  't5-reorder': 'Перестройка композиции: плавная перегруппировка плиток (FLIP)',
  't6-screens': 'Переход список → детали в мини-экране с сохранением контекста',
  't6-shared': 'Shared element: карточка продолжает движение в шапку деталей',
  't6-modal': 'Рабочая модалка: открытие, закрытие по ESC и overlay, корректная обратная анимация',
  't6-nav': 'Навигация вперёд/назад с согласованными направлениями движения',
  't6-reduced': 'Один переход в трёх режимах: полное движение, сокращённое, без движения',
};

export function demoTitle(demoId: string): string {
  return TITLES[demoId] ?? 'Интерактивная демонстрация';
}
