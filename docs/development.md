# Building Night Express · Сборка «Ночного экспресса»

[Back to the game · Об игре](../README.md)

## English

**To play, just open the root `index.html`.** The steps below are for editing or testing the game.

From the project root, run `python3 src/build.py` with Python 3.9 or newer. The build uses only the standard library. It validates the decks, pairs English and Russian UI strings, embeds the CSS, scripts and cover, and updates the script hash in the Content Security Policy. To keep the current file, use `python3 src/build.py -o preview.html`.

- Edit files under `src/`. A build replaces `index.html`.
- Cards in the English and Russian JSON files share the same positions. Keep their order aligned to preserve saves and live language switching. The two-player overrides in `dilemmas.duo.json` use zero-based card numbers.
- The HTML contains five compressed decks. A recent desktop browser with `DecompressionStream` unpacks them locally as needed. Browser storage is optional.

### Optional checks

| Command | Requirements | What it checks |
| --- | --- | --- |
| `node tests/banks.cjs` | Node.js 18+ | Script integrity, station combinations, quiz cycles, puzzles, word decks and older saves |
| `python3 tests/browser.py` | Python, Playwright and Google Chrome | Offline play, 2 and 3 players, every station type, language switching, side decks, saves and blocked storage |

Both checks use the built file. Browser tests use temporary profiles with networking turned off. To install Playwright in your development environment, run `python3 -m pip install playwright`.

## Русский

**Для игры достаточно открыть `index.html` в корне папки.** Инструкции ниже пригодятся для правок и тестирования.

Запустите `python3 src/build.py` из корня проекта. Понадобится Python 3.9 или новее со стандартной библиотекой. Сборка проверяет колоды, сопоставляет строки интерфейса на двух языках, встраивает стили, скрипты и обложку в HTML и обновляет хеш скрипта в политике безопасности. Для сборки в отдельный файл выполните `python3 src/build.py -o preview.html`.

- Правьте файлы в `src/`. При сборке `index.html` перезаписывается.
- Порядок карточек в русских и английских JSON должен совпадать. От него зависят сохранения и смена языка во время игры. В `dilemmas.duo.json` лежат замены для двоих, номера карточек начинаются с нуля.
- В HTML встроены пять сжатых колод. Современный браузер с поддержкой `DecompressionStream` распаковывает их по мере надобности прямо на устройстве. Игра работает и с отключённым локальным хранилищем.

### Дополнительные проверки

| Команда | Что понадобится | Что проверяет |
| --- | --- | --- |
| `node tests/banks.cjs` | Node.js 18+ | Целостность скрипта, наборы станций, циклы квиза, задачи, слова и старые сохранения |
| `python3 tests/browser.py` | Python, Playwright и Google Chrome | Игру офлайн вдвоём и втроём, все виды станций, смену языка, отдельные колоды и работу с сохранениями и без них |

Обе проверки используют собранный файл. Браузерные тесты запускаются во временных профилях с отключённой сетью. Для установки Playwright в среде разработки выполните `python3 -m pip install playwright`.
