# milandroid.dev

The portfolio and blog of Antony Brenes (MilanDroid), senior full-stack and AI product engineer.
Live at [milandroid.dev](https://milandroid.dev).

## What it is

- **Home page** (`index.html`): who I am, what I work with, grouped by domain, and a card for each
  recent project.
- **Project pages** (`projects/`): one in-depth write-up per project. Each covers what it does, how it
  is built and the decisions behind it, with screenshots, diagrams and terminal mock-ups.
- **Blog** (`blog/`): everything published, newest first. The projects are its first entries, tagged
  *Project*, and posts join the same list.

Every page reads in English and in Spanish.

## Why it is built this way

- **Plain HTML, CSS and JavaScript, no build step.** GitHub Pages serves the files exactly as they sit
  in this repository, so what you read here is what runs. There is nothing to install, upgrade or
  rebuild.
- **Hand-made pages.** Each project page is designed around its project (the diagram that explains it,
  the screenshots that show it) instead of being poured into a template.
- **English and Spanish.** I work remotely with teams and clients in the US, Canada and the UK.
  Spanish is my native language, and some projects, like the count of Honduras's 2025 election,
  matter most to Spanish speakers.
  A first visit follows the browser's language, and the EN | ES switch in every header changes it.
- **English lives in the HTML.** The pages read correctly without JavaScript and search engines index
  them as written. JavaScript only swaps the Spanish in.
- **Shared parts as web components, not a site generator.** The header and the language switch are
  written once and reused, without a tool to install just to preview a page. The trade-off: without
  JavaScript the shared header does not appear.
- **Projects double as blog entries.** One list, by date, is the history of everything published.

## How it works

### Hosting

GitHub Pages serves the `main` branch at milandroid.dev (set by the `CNAME` file). A push to `main`
is live within a couple of minutes.

### Languages: `assets/js/i18n.js`

- Text that changes with the language carries `data-i18n="key"`, and an image's description carries
  `data-i18n-alt="key"`.
- Each page's Spanish lives in `assets/js/es/`, at the same path as the page (`projects/hmon.html` →
  `assets/js/es/projects/hmon.js`), and calls `siteLanguage.setup({ key: 'Spanish' })`.
  The key `page.title` translates the browser tab's title.
- Dates are written as `<time datetime="2026-08" data-i18n-date>` (or `2027-01-12` for a day) and are
  spelled out in each language by the browser, so they need no translation.
- The first visit uses the browser's preferred languages. After that, the visitor's own pick is
  remembered in the browser (`localStorage`, key `milandroid.language`).

### Shared parts: `assets/js/site-components.js`

- `<site-topbar back="projects" action="source" action-href="https://github.com/...">` is the header
  of the project pages and the blog: the back link, the language switch and an optional button.
  `back` is `projects` or `home`; `action` is `source`, `live` or `npm`.
- `<site-language-switch>` is the EN | ES switch on its own, used in the home page's menu.
- Both bring their own Spanish. They load in `<head>`, after `i18n.js`, so they appear as the page
  is read rather than popping in afterwards.

### Styles and scripts

Pages hold only HTML: no `<style>` blocks, no `style="..."` attributes and no inline scripts. Everything
else is a file in `assets/`, grouped by type.

- `assets/css/home.css` styles the home page; `assets/js/home-background.js` draws its animated
  three.js background (three.js is loaded from cdnjs).
- `assets/css/page.css` styles the project pages and the blog, and `assets/css/blog.css` adds the
  blog's list on top of it.
- `assets/css/language-switch.css` styles the switch everywhere.
- `home.css` and `page.css` each define the site's colour tokens; change a shared one in both.

### Analytics

Cloudflare Web Analytics on every page. It sets no cookies.

## What is where

```
index.html                  home page
blog/index.html             the blog list
projects/                   one page per project
assets/
  css/                      home.css, page.css, blog.css, language-switch.css
  js/                       i18n.js (switching), site-components.js (shared header and switch),
                            home-background.js
  js/es/                    each page's Spanish, at the page's own path
  images/projects/          screenshots
  images/logos/             technology and contact logos
  images/profile/           profile photos and the site icon
CNAME                       the custom domain for GitHub Pages
```

The pages stay at the top so their addresses (`/projects/hmon.html`, `/blog/`) never change.

## Working on it

### Preview locally

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765. Open pages through the server, not as files: pages load shared files
by absolute paths like `/assets/js/i18n.js`, which do not resolve from `file://`.

### Add a project

1. Copy a page in `projects/` and replace its content. Keep the `<head>`, `<site-topbar>` and footer,
   and point the script at the end to the new page's Spanish file. Put its images in
   `assets/images/projects/`.
2. Mark translatable text with `data-i18n` and write the Spanish in `assets/js/es/projects/<name>.js`.
3. Add a card to `index.html` (Spanish in `assets/js/es/index.js`; the card's image is a
   `.project-image-<name>` rule in `home.css`) and an entry to `blog/index.html` (Spanish in
   `assets/js/es/blog.js`). The card and the entry share the same summary, so keep the two in step.

### Add a post

There is no post template yet; the first post sets one up. Its entry in `blog/index.html` carries the
full date (`datetime="2027-01-12"`) and a *Post* tag (*Artículo* in Spanish).

### Before publishing

There are no automated tests in this repository. Check each changed page in both languages, at phone
width (375px) and on desktop: nothing scrolls sideways, the header stays on one row, and diagram labels
stay inside their boxes. Spanish runs longer than English.

### Content rules

- Manyue and Burnedfile are closed source. Their pages describe the products, not the code: no
  internal routes, file paths or infrastructure details, and screenshots come from demo accounts with
  invented data.
- Claims stay checkable: figures on a page should match the project's own data.
