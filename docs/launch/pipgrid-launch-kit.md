# Pipgrid: launch kit

Готовые тексты для GitHub, Product Hunt и каталогов. Тексты на английском, потому что каталоги англоязычные. Длина каждого поля проверена скриптом.

Ссылка везде: **https://pipgrid.github.io**. Если будет свой домен, замените её поиском и заменой.

---

## 1. GitHub: организация

| Поле | Значение |
|---|---|
| Organization name | `pipgrid` |
| Display name | Pipgrid |
| Description (110 / 160) | Free browser tools for dot matrix, pixel art and halftone graphics. Clean SVG for designers, nothing uploaded. |
| URL | https://pipgrid.github.io |
| Avatar | `public/icon-512.png` |

**Profile README** (файл `.github/profile/README.md` в репозитории `pipgrid/.github`):

```markdown
### Pipgrid

Turn text, photos and doodles into dot matrix, pixel and halftone graphics, right in your browser.

**[Open Pipgrid](https://pipgrid.github.io)** · [LED text](https://pipgrid.github.io/dot-matrix-text-generator/) · [Halftone](https://pipgrid.github.io/halftone-generator/) · [Pixel art](https://pipgrid.github.io/pixel-art-generator/)

Free, no sign-up, clean SVG out.
```

## 2. GitHub: репозиторий

| Поле | Значение |
|---|---|
| Name | `pipgrid.github.io` (тогда сайт откроется в корне домена) |
| Description (185 / 350) | Free dot matrix, pixel art and halftone generator. Draw, type or drop an image, style cells as dots, squares or pills, and export clean SVG for Figma or PNG. Runs fully in your browser. |
| Website | https://pipgrid.github.io |
| Social preview | `public/og-image.png` (Settings, General, Social preview) |

**Topics (20, максимум у GitHub):**
`pixel-art` `pixel-art-generator` `dot-matrix` `led-text` `halftone` `halftone-generator` `dithering` `svg` `svg-generator` `figma` `design-tools` `graphic-design` `generative-design` `creative-coding` `typography` `browser-app` `astro` `typescript` `tailwindcss` `github-pages`

---

## 3. Product Hunt

| Поле | Значение |
|---|---|
| Name (7 / 40) | Pipgrid |
| Tagline (54 / 60) | **Turn text and photos into dot matrix and halftone SVGs** |
| Запасной tagline (46) | LED text, halftones and pixel art as clean SVG |
| Запасной tagline (58) | Dot matrix, pixel art and halftone generator for designers |
| Description (239 / 260) | Pipgrid turns text, photos and doodles into dot matrix, pixel and halftone graphics. Pick dots, squares or connected pills, set colors and a format, then copy clean SVG into Figma. Free, no sign-up, and your images never leave the browser. |
| Launch tags (3) | Design Tools · Graphic Design · Free |
| Pricing | Free |
| Thumbnail | `docs/launch/thumbnail-240.png` |

**Галерея** (первая картинка становится превью в ленте и соцсетях):

1. `public/og-image.png`: обложка
2. `docs/screenshots/02-led-text.png`: Type a word, get LED lettering
3. `docs/screenshots/03-photo-to-halftone.png`: Drop a photo, get vector halftone
4. `docs/screenshots/04-connected-pills.png`: Cells melt into smooth capsules
5. `docs/screenshots/05-export-svg-png.png`: Copy SVG to Figma or export exact-size PNG
6. `docs/screenshots/01-halftone-dots.png`: Size by tone for halftone dots

Совет: короткая GIF или видео на YouTube (15–30 секунд: набрали текст, сменили форму, скопировали SVG в Figma) обычно сильнее статики. Поставьте её второй.

**Первый комментарий мейкера:**

> Hi Product Hunt! 👋 I'm the maker of Pipgrid.
>
> I kept making the same kind of graphics by hand: LED-style lettering, halftone portraits, little dot icons. In Figma that means placing hundreds of circles one by one, and every color or spacing change means doing it again.
>
> Pipgrid does the grid for you:
> • Type text with a crisp 5x7 LED font, draw by hand, or drop any image
> • Render cells as squares, dots, diamonds, crosses or connected pills
> • Halftone controls: size by tone, threshold, dithering
> • Wide, Story, Post and Square formats with exact-size PNG
> • Copy SVG and paste into Figma, every dot stays an editable vector
>
> It runs fully in your browser, so your images are never uploaded, and there is no account or watermark.
>
> I'd love to hear what you would make with it, and which shape or export option is missing. Happy to answer anything!

(Эмодзи в комментарии допустимы: это ваш голос на PH, а не интерфейс. Уберите, если не нравятся.)

---

## 4. Hacker News (Show HN)

**Title (72 / 80):** Show HN: Pipgrid, turn text and images into dot matrix and halftone SVGs

**Text:**

> Pipgrid is a small browser tool for making dot matrix lettering, halftone images and pixel icons as clean SVG.
>
> You draw on a grid, type text, or drop an image. Each cell can render as a square, dot, diamond, cross or a "pill" that merges with its neighbors. Export is plain SVG grouped by color, so it pastes into Figma as editable vectors, or PNG at exact social sizes.
>
> Some details that were fun to build:
> - Everything is client-side. Images are sampled on a canvas with area averaging, then thresholded, or dithered with Floyd-Steinberg or a 4x4 Bayer matrix.
> - Text uses a built-in 5x7 bitmap font scaled by whole cells, so it stays legible on tiny grids. Vector fonts are rendered large, cropped to the ink bounds, then sampled.
> - Pill mode finds runs of same-colored cells. "Auto" takes the longest runs first in either direction, so a two-cell-wide stem becomes two tall capsules instead of a stack of short ones.
> - Share links carry the whole design in the URL hash, deflated with CompressionStream. No server involved.
>
> Built with Astro and TypeScript, hosted on GitHub Pages. Feedback welcome, especially on export quality in different design tools.

---

## 5. Reddit

Подходящие сабреддиты: r/SideProject, r/InternetIsBeautiful, r/web_design (только в Showoff Saturday), r/FigmaDesign, r/PixelArt (только с примером работы). Перед публикацией прочтите правила каждого: про самопиар они везде разные.

**Title:** I made a free browser tool that turns text and photos into dot matrix and halftone SVGs

**Body:**

> Pipgrid lets you type text, draw, or drop an image onto a grid and render every cell as dots, squares, diamonds, crosses or connected pills. You can export clean SVG (it pastes into Figma as editable vectors) or PNG in Wide, Story, Post or Square sizes.
>
> No account, no watermark, and images are processed locally in your browser.
>
> https://pipgrid.github.io
>
> Would love feedback on what shapes or export options you'd want next.

---

## 6. X / Twitter и LinkedIn

**X (поместится в один твит):**

> Made a free tool for dot matrix, halftone and pixel graphics ✨
>
> Type text, draw, or drop a photo → pick dots, squares or pills → copy clean SVG into Figma.
>
> No sign-up, nothing uploaded.
>
> https://pipgrid.github.io

Прикрепите `02-led-text.png` или GIF.

**LinkedIn:**

> I just launched Pipgrid, a free browser tool for designers who make dot matrix lettering, halftone images and pixel icons.
>
> Instead of placing hundreds of circles by hand, you type a word or drop a photo, choose a cell shape and colors, and copy a clean SVG straight into Figma. It also exports exact-size PNG for slides and social posts.
>
> Everything runs locally in the browser: no account, no uploads, no watermark.
>
> Try it: https://pipgrid.github.io

---

## 7. Каталоги

Универсальный набор описаний:

- **Ultra short (80):** Turn text and photos into dot matrix, pixel and halftone SVGs. Free, in-browser.
- **Short (Uneed, Microlaunch, Peerlist, SaaSHub):** Pipgrid turns text, photos and doodles into dot matrix, pixel and halftone graphics. Choose dots, squares or connected pills, pick a palette and format, and export clean SVG for Figma or exact-size PNG. Free, no sign-up, nothing uploaded.
- **Long (AlternativeTo, Indie Hackers, каталоги дизайн-инструментов):**

> Pipgrid is a free, browser-based designer for modular grid graphics. Type text with a crisp 5x7 LED font, draw with mirror symmetry and flood fill, or drop, paste or upload any PNG, JPG, WebP or SVG and convert it to halftone or dithered dots.
>
> Every cell can render as a square, rounded square, dot, diamond, cross or a connected pill that merges with its neighbors. Pick from 10 curated palettes or map tones to your own colors, choose Wide, Story, Post or Square formats, and export clean SVG grouped by color or PNG at 1x, 2x or 4x.
>
> Everything runs locally in the browser: no account, no uploads, no watermark. Designs autosave on your device and can be shared with a single link.

**Категории и теги:** Design Tools, Graphic Design, Image Editor, SVG, Pixel Art, Typography, Free

**Для AlternativeTo:** укажите Pipgrid как альтернативу Piskel, Pixilart и Lospec Pixel Editor (пиксель-арт), а также halftone-генераторам. Лицензия: Free; платформа: Web; функции: No registration required, SVG export, Privacy focused.

| Каталог | Какой текст брать | Примечание |
|---|---|---|
| Product Hunt | раздел 3 | Запуск в 00:01 по тихоокеанскому времени, весь день отвечайте на комментарии |
| Hacker News | раздел 4 | Утро в будни по времени США |
| Uneed, Microlaunch, Peerlist Launchpad | Short + галерея | Очередь на запуск, лучше записаться заранее |
| AlternativeTo | Long + альтернативы | Бесплатно, индексируется Google |
| SaaSHub | Short | Добавьте альтернативы |
| Indie Hackers | Long + история создания | Формат поста «как я сделал» |
| Designer News, Sidebar.io | Ultra short + ссылка | Аудитория дизайнеров |

---

## 8. Чеклист перед запуском

- [ ] Сайт задеплоен, ссылки во всех текстах открываются
- [ ] Организация и репозиторий на GitHub оформлены (разделы 1–2), Social preview загружен
- [ ] Записан короткий GIF или видео для PH и X
- [ ] Аккаунт на PH создан на ваше имя минимум за неделю до запуска
- [ ] Запланированы ответы на комментарии в день запуска
- [ ] Решено с лицензией. Сейчас в репозитории её нет: без `LICENSE` код формально «все права защищены». Для open source подойдёт MIT
