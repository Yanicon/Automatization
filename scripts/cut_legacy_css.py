#!/usr/bin/env python3
"""Вырезает из components.css легаси-секции удалённых страниц (Motion Lab v1).
Оставляет только то, что реально используется студией и демо."""

import re

PATH = '/home/z/my-project/motion-lab/src/styles/components.css'

# Маркеры-заголовки секций, которые нужно удалить ЦЕЛИКОМ
# (от заголовка до следующего заголовка-маркера остановки)
CUTS = [
    ('/* ---------- Навигация', '/* ---------- Hero ---------- */'),
    ('/* ---------- Hero ---------- */', '/* ---------- Демо-сцена'),
    ('/* ---------- Спецификация ---------- */', '/* ---------- Задание'),
    ('/* ---------- Tabs', '/* ---------- Переключатель'),
    ('/* ---------- Пустое состояние', '/* ---------- Превью темы'),
    ('/* ---------- Dashboard', '/* ---------- Страница урока'),
    ('/* ---------- Страница урока ---------- */', '.explain-block h3 {'),
    ('/* ---------- Библиотека ---------- */', '/* ---------- Профиль ---------- */'),
]

with open(PATH, encoding='utf-8') as f:
    text = f.read()

for start_marker, stop_marker in CUTS:
    while True:
        start = text.find(start_marker)
        if start == -1:
            break
        stop = text.find(stop_marker, start + len(start_marker))
        if stop == -1:
            raise SystemExit(f'Не найден стоп-маркер {stop_marker!r} для {start_marker!r}')
        text = text[:start] + text[stop:]
        print(f'вырезано: {start_marker} … {stop_marker}')

# Хвост: Профиль + danger-zone до конца файла
start = text.find('/* ---------- Профиль')
if start != -1:
    text = text[:start]
    print('вырезан хвост (Профиль…конец)')

# Убрать возможные двойные пустые строки
text = re.sub(r'\n{3,}', '\n\n', text)

with open(PATH, 'w', encoding='utf-8') as f:
    f.write(text)

print('Готово. Осталось строк:', text.count('\n'))
