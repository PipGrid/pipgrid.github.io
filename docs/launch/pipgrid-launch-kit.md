# Pipgrid: launch kit

Готовые тексты для GitHub, Product Hunt и каталогов. Тексты на английском, потому что каталоги англоязычные. Длина каждого поля проверена скриптом.

Ссылка везде: **https://pipgrid.github.io**. Если будет свой домен, замените её поиском и заменой.

---

## 0. Название для заголовков

Одно слово «Pipgrid» почти ничего не говорит, и многие каталоги не примут такой заголовок. Везде, где поле называется Title, Name или Headline, берите вариант с описанием, подходящий по лимиту:

| Длина | Вариант | Куда |
|---|---|---|
| 29 | Pipgrid: Dot Matrix Generator | Поля до 30 символов |
| 40 | **Pipgrid: Dot Matrix & Halftone Generator** | Основной. Влезает в лимит 40: AlternativeTo, SaaSHub и другие каталоги |
| 51 | Pipgrid: Dot Matrix, Pixel Art & Halftone Generator | Совпадает с title сайта: Uneed, Microlaunch, Peerlist, Indie Hackers |
| 57 | Pipgrid: Dot Matrix, Pixel Art & Halftone Generator (SVG) | Каталоги дизайн-инструментов, где важно слово SVG |
| 70 | Pipgrid: Free Dot Matrix, Pixel Art & Halftone Generator for Designers | Длинные заголовки: Reddit, блоги, пресс-релизы |

Короткое «Pipgrid» оставьте только там, где поле явно просит имя бренда без описания: имя организации, логотип, подпись автора.

---

## 1. GitHub: организация

| Поле | Значение |
|---|---|
| Organization name | `pipgrid` |
| Display name | Pipgrid |
| Display name, если нужно длиннее | Pipgrid: Dot Matrix & Halftone Generator |
| Description (110 / 160) | Free browser tools for dot matrix, pixel art and halftone graphics. Clean SVG for designers, nothing uploaded. |
| URL | https://pipgrid.github.io |
| Avatar | `public/icon-512.png` |

**Profile README** (файл `.github/profile/README.md` в репозитории `pipgrid/.github`):

```markdown
### Pipgrid: Dot Matrix, Pixel Art & Halftone Generator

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
| Name | Pipgrid. Правила PH требуют в этом поле только название, без описания, иначе модераторы его поправят. Описание несёт tagline. Если форма не примет короткое имя, берите «Pipgrid: Dot Matrix & Halftone Generator» (40 / 40) |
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

### Описания по длине

Выбирайте по лимиту поля. Если просят от 150 слов, берите Extra long.

**Short** (80 символов, 13 слов). Для полей «one-liner», «short description», «subtitle»:

> Turn text and photos into dot matrix, pixel and halftone SVGs. Free, in-browser.

**Medium** (238 символов, 38 слов). Для полей до 260–300 символов: Product Hunt, Uneed, Microlaunch, Peerlist, SaaSHub:

> Pipgrid turns text, photos and doodles into dot matrix, pixel and halftone graphics. Choose dots, squares or connected pills, pick a palette and format, and export clean SVG for Figma or exact-size PNG. Free, no sign-up, nothing uploaded.

**Long** (685 символов, 123 слова). Для полей до 1000 символов или «description» без нижнего лимита: AlternativeTo, Indie Hackers:

> Pipgrid is a free, browser-based designer for modular grid graphics. Type text with a crisp 5x7 LED font, draw with mirror symmetry and flood fill, or drop, paste or upload any PNG, JPG, WebP or SVG and convert it to halftone or dithered dots.
>
> Every cell can render as a square, rounded square, dot, diamond, cross or a connected pill that merges with its neighbors. Pick from 10 curated palettes or map tones to your own colors, choose Wide, Story, Post or Square formats, and export clean SVG grouped by color or PNG at 1x, 2x or 4x.
>
> Everything runs locally in the browser: no account, no uploads, no watermark. Designs autosave on your device and can be shared with a single link.

**Extra long** (1902 символа, 339 слов). Для полей с лимитом 150–500 слов («detailed description», «about»):

> Pipgrid is a free, browser-based generator for dot matrix, pixel art and halftone graphics. It turns text, photos and hand-drawn shapes into modular grid artwork that you can paste straight into Figma or export as a high resolution PNG.
>
> Making this kind of graphic by hand usually means placing hundreds of circles one by one, and starting over every time you change the spacing or the color. Pipgrid does the grid for you, so you can focus on the idea.
>
> Three ways to start:
> - Draw: paint cells with a brush, eraser and flood fill, with mirror symmetry for logos and icons.
> - Type: write text with a built-in 5x7 LED font that stays sharp on any grid size, or use sans, mono and serif fonts for larger layouts.
> - Drop an image: upload, drag in or paste any PNG, JPG, WebP or SVG and convert it into halftone or dithered dots with threshold, contrast and Floyd-Steinberg or ordered dithering.
>
> Then style it. Every cell can be a square, rounded square, dot, diamond, cross or a connected pill that merges with its neighbors into smooth capsules. Adjust the gap, scale dots by image tone for a true halftone look, and pick a solid color, a 2 to 6 color palette, or the original image colors. Ten curated presets range from Swiss Red to Amber Matrix and Blueprint.
>
> Export is designed for real work. Copy SVG puts clean markup on your clipboard, grouped by color, so every dot arrives in Figma as an editable vector. PNG exports at 1x, 2x or 4x, and the Wide, Story, Post and Square formats give you exact sizes for slides, stories and social posts.
>
> Pipgrid runs entirely in your browser. Images are never uploaded, there is no account and no watermark, and your work autosaves on your device. Share links carry the whole design, so you can send a draft to a teammate in one click.
>
> Use it for LED signage mockups, brand marks, posters, album covers, halftone portraits, app icons and website patterns.

**XXL** (3064 символа, 538 слов). Для полей с требованием «минимум 2000 символов»:

> Pipgrid is a free, browser-based generator for dot matrix, pixel art and halftone graphics. It turns typed text, photos, logos and hand-drawn shapes into modular grid artwork that you can paste straight into Figma as editable vectors or export as a high resolution PNG.
>
> Why it exists
> Dot matrix lettering, halftone portraits and pixel icons look simple, but building them by hand means placing hundreds of circles or squares one by one. Change the spacing, the dot size or the color, and you start over. Pipgrid does the grid for you, so you can explore ideas in seconds instead of hours.
>
> Three ways to start
> Draw: paint cells with a brush, eraser and flood fill. Turn on mirror symmetry left to right, top to bottom or both to build logos and icons fast. Right click erases, Shift click draws a straight line, and arrow keys nudge the whole artwork.
> Type: write any text with the built-in 5x7 LED font, which stays crisp and legible even on a 16x16 grid. For larger layouts, switch to sans, mono or serif fonts with weight, italic, tracking and line spacing.
> Drop an image: upload, drag in or paste any PNG, JPG, WebP, GIF or SVG. Pipgrid samples it onto the grid by luminance or alpha, with controls for threshold, contrast, ink boost and invert. Add Floyd-Steinberg or ordered 4x4 dithering for a print-style texture, and choose contain, cover or stretch to frame the image.
>
> Style every cell
> Each cell can render as a square, rounded square, dot, diamond, cross or connected pill. Pill mode merges neighboring cells of the same color into smooth capsules by rows, by columns, or automatically by the longest runs. Set the gap from 0 to 60 percent, and turn on size by tone so dots grow and shrink with the image for a true halftone look.
>
> Color that fits your brand
> Use a single solid color, map tones to a palette of 2 to 6 colors, paint with individual palette colors by brush, or keep the original colors sampled from your image. Ten curated presets cover Swiss Red, Monochrome Ink, Amber Matrix, Acid Green, Blueprint, Pocket LCD, Process CMYK and more. The background can be any color or fully transparent.
>
> Formats and export
> Pick a grid from 4x4 up to 128x128 cells, or a ready format: Wide 1920x1080, Story 1080x1920, Post 1080x1350 or Square 1080x1080. The grid reshapes to the ratio and the PNG exports at the exact pixel size, at 1x, 2x or 4x. Copy SVG places clean markup on your clipboard, grouped by color with a proper viewBox, so every dot arrives in Figma or HTML as an editable vector, and the SVG file opens in any vector editor.
>
> Private, fast and free
> Pipgrid runs entirely in your browser. Images are never uploaded, there is no account, no watermark and no export limit. Your work autosaves on your device, undo and redo cover every change, and a share link carries the whole design so you can send a draft to a teammate in one click.
>
> Great for LED signage and scoreboard mockups, brand marks and logo explorations, posters and album covers, halftone portraits, social posts and stories, app and game icons, and website hero patterns.

### Features (название -> описание)

```
Draw mode -> Paint cells with a brush, eraser and flood fill. Right click erases, Shift click draws straight lines.
Mirror symmetry -> Mirror drawing left to right, top to bottom, or both, for logos and icons.
Dot matrix text -> Type any text with a built-in 5x7 LED font that stays sharp on any grid size.
Vector fonts -> Switch to sans, mono or serif with weight, italic, tracking and line spacing for larger layouts.
Image to grid -> Upload, drag in or paste any PNG, JPG, WebP, GIF or SVG and sample it onto the grid.
Halftone -> Scale every dot by image tone for a true halftone look, with threshold, contrast and ink controls.
Dithering -> Floyd-Steinberg diffusion or 4x4 ordered dithering for a print-style texture.
Six cell shapes -> Square, rounded square, dot, diamond, cross and connected pill, with adjustable gap.
Connected pills -> Neighboring cells merge into smooth capsules by rows, columns or automatically.
Color palettes -> Solid color, 2 to 6 color palettes mapped by tone or painted by brush, or original image colors.
Curated presets -> Ten color themes, from Swiss Red and Monochrome Ink to Amber Matrix and Blueprint.
Output formats -> Wide, Story, Post and Square frames reshape the grid and export at exact pixel sizes.
Copy SVG for Figma -> Clean markup on your clipboard, grouped by color, so every dot is an editable vector.
PNG export -> High resolution PNG at 1x, 2x or 4x, with transparent background support.
Undo and redo -> Full history for drawing, text, image and style changes.
Autosave -> Your work is saved on your device and restored on the next visit.
Share links -> The whole design is packed into one link, no server involved.
Keyboard shortcuts -> Tools, undo, export, zoom and nudge without leaving the keyboard.
Private by design -> Images are processed in the browser and never uploaded.
```

### Specs (название -> значение)

```
Platform -> Web app, works in any modern desktop or mobile browser
Price -> Free, no watermark, no export limits
Account -> Not required
Privacy -> All processing in the browser, no uploads, no tracking of your images
Input -> Hand drawing, text, PNG, JPG, WebP, GIF, SVG, clipboard paste
Output -> SVG, PNG
PNG scale -> 1x, 2x, 4x, up to 8192 px per side
Grid size -> 4x4 to 128x128 cells; presets 16x16, 24x24, 32x32, 48x48, 64x32
Formats -> Free; Wide 1920x1080; Story 1080x1920; Post 1080x1350; Square 1080x1080
Cell shapes -> Square, rounded square, dot, diamond, cross, connected pill
Cell gap -> 0 to 60% of cell size
Color modes -> Solid, palette (2 to 6 colors), original image colors
Color presets -> 10
Background -> Any color or transparent
Fonts -> Built-in 5x7 dot matrix font; system sans, mono and serif
Image processing -> Luminance or alpha sampling, threshold, contrast, ink boost, invert
Dithering -> None, Floyd-Steinberg, ordered 4x4 Bayer
Fit modes -> Contain, cover, stretch
Storage -> Autosave in the browser (localStorage)
Sharing -> Compressed design in the link
Language -> English
Tech -> Astro, TypeScript, Tailwind CSS, static site on GitHub Pages
```

**Категории и теги:** Design Tools, Graphic Design, Image Editor, SVG, Pixel Art, Typography, Free

**Для AlternativeTo:** укажите Pipgrid как альтернативу Piskel, Pixilart и Lospec Pixel Editor (пиксель-арт), а также halftone-генераторам. Лицензия: Free; платформа: Web; функции: No registration required, SVG export, Privacy focused.

### SaaSHub: ответы на вопросы

**1. What makes Pipgrid Dot Matrix Generator unique?**

> Pipgrid treats dot matrix, pixel art and halftone as one problem: a grid of cells you can style. The same grid can come from hand drawing, typed text or any image, and every cell can render as a square, dot, diamond, cross or a connected pill that merges with its neighbors into smooth capsules. The output is real vector art: Copy SVG pastes into Figma with every dot as an editable shape, grouped by color. It also ships a built-in 5x7 LED font, so dot matrix text stays legible even on tiny grids, and exact-size formats for slides and social posts.

**2. Why should a person choose Pipgrid Dot Matrix Generator over its competitors?**

> Most tools in this space do one thing: pixel editors draw pixels, halftone tools convert photos, and LED text generators make text. Pipgrid covers all three in one editor and exports clean, editable SVG instead of a flat image. It is free with no account, no watermark and no export limits, and it runs entirely in the browser, so your images are never uploaded. If you design in Figma, you can go from an idea to editable vector dots in under a minute.

**3. How would you describe the primary audience of Pipgrid Dot Matrix Generator?**

> Designers who need dot matrix, pixel or halftone graphics without placing hundreds of shapes by hand: brand and graphic designers exploring logo marks and posters, UI and product designers making icons and hero patterns, social media and content creators who need exact-size visuals, and makers who mock up LED signage or retro displays. It is also handy for developers who want a quick, clean SVG pattern for a website.

**4. What's the story behind Pipgrid Dot Matrix Generator?**

> Pipgrid started from a simple frustration: making LED-style lettering, halftone images or little dot icons by hand means placing hundreds of circles one by one, then doing it again whenever the spacing or color changes. Existing grid tools were close, but each covered only one use case or exported only a flat image. So we built a single, fast editor where the grid does the work: draw, type or drop an image, choose a cell shape, and copy a clean vector into your design. We kept it free, private and fully in the browser on purpose.

**5. Which are the primary technologies used for building Pipgrid Dot Matrix Generator?**

> Astro, TypeScript, Tailwind CSS v4, HTML Canvas, SVG, the Compression Streams API, GitHub Pages and GitHub Actions.

**6. Who are some of the biggest customers of Pipgrid Dot Matrix Generator?**

Оставьте пустым до появления реальных пользователей, о которых можно говорить публично. Вписывать сюда сегменты аудитории или выдуманные компании нельзя: это вопрос про конкретных клиентов, и SaaSHub может проверить ответ.

| Каталог | Какой текст брать | Примечание |
|---|---|---|
| Product Hunt | раздел 3 | Запуск в 00:01 по тихоокеанскому времени, весь день отвечайте на комментарии |
| Hacker News | раздел 4 | Утро в будни по времени США |
| Uneed, Microlaunch, Peerlist Launchpad | Medium + Features + галерея | Очередь на запуск, лучше записаться заранее |
| AlternativeTo | Long + Features + альтернативы | Бесплатно, индексируется Google |
| SaaSHub | Medium + Specs | Добавьте альтернативы |
| Indie Hackers | Extra long + история создания | Формат поста «как я сделал» |
| Designer News, Sidebar.io | Short + ссылка | Аудитория дизайнеров |

---

## 8. Чеклист перед запуском

- [ ] Сайт задеплоен, ссылки во всех текстах открываются
- [ ] Организация и репозиторий на GitHub оформлены (разделы 1–2), Social preview загружен
- [ ] Записан короткий GIF или видео для PH и X
- [ ] Аккаунт на PH создан на ваше имя минимум за неделю до запуска
- [ ] Запланированы ответы на комментарии в день запуска
- [ ] Решено с лицензией. Сейчас в репозитории её нет: без `LICENSE` код формально «все права защищены». Для open source подойдёт MIT
