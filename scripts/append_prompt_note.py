#!/usr/bin/env python3
"""Добавляет приписку «примерный промт» в конец каждого agentsPrompt
в файлах данных уроков (30 штук)."""
import re
import glob

NOTE = ' Это примерный промт — доработайте его под ваш интерфейс и задачу.'

total = 0
for path in sorted(glob.glob('/home/z/my-project/motion-lab/src/data/lessons/theme*.ts')):
    with open(path, 'r', encoding='utf-8') as f:
        src = f.read()

    def repl(m):
        global total
        body = m.group(1)
        if 'примерный промт' in body:
            return m.group(0)  # уже есть приписка
        total += 1
        return f"agentsPrompt: '{body.rstrip()}{NOTE}',"

    new = re.sub(r"agentsPrompt: '([^']*)',", repl, src)
    if new != src:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(new)

print(f'Updated agentsPrompt entries: {total}')
