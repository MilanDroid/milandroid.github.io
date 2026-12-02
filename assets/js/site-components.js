// Page parts that repeat across the site, as custom elements, so each one lives in one place:
//
//   <site-language-switch></site-language-switch>
//   <site-topbar back="projects" action="source" action-href="https://github.com/..."></site-topbar>
//
// They render plain markup into the page, with no shadow DOM, so the site's stylesheets and /assets/js/i18n.js
// treat it like any other markup. Each brings its own Spanish, so no page has to repeat it.
//
// Load this in <head>, after /assets/js/i18n.js. An element defined before the parser reaches it renders on the
// spot, so the page never jumps when it appears, and its text is in place by the time the page's
// Spanish file calls siteLanguage.setup(). Without JavaScript these parts do not appear at all.
(function () {
    const BACK_LINKS = {
        projects: { href: '/index.html#projects', key: 'shared.back.projects', english: 'Back to projects', spanish: 'Volver a los proyectos' },
        home: { href: '/index.html', key: 'shared.back.home', english: 'Back to home', spanish: 'Volver al inicio' },
    };

    const ACTIONS = {
        source: { key: 'shared.action.source', english: 'Source on GitHub &nearr;', spanish: 'Código en GitHub &nearr;' },
        live: { key: 'shared.action.live', english: 'Live site &nearr;', spanish: 'Ver el sitio &nearr;' },
        npm: { key: 'shared.action.npm', english: 'npm package &nearr;', spanish: 'Paquete en npm &nearr;' },
    };

    function spanishByKey(table) {
        return Object.fromEntries(Object.values(table).map(entry => [entry.key, entry.spanish]));
    }

    siteLanguage.addSpanish({ ...spanishByKey(BACK_LINKS), ...spanishByKey(ACTIONS) });

    function lookUp(table, name, attribute) {
        if (!(name in table)) {
            throw new Error(`<site-topbar ${attribute}="${name}"> is not one of: ${Object.keys(table).join(', ')}`);
        }
        return table[name];
    }

    class SiteLanguageSwitch extends HTMLElement {
        connectedCallback() {
            // Moving an element fires this again; render once.
            if (this.childElementCount) return;
            this.innerHTML = `
                <div class="language-switch" role="group" aria-label="Language / Idioma">
                    <button type="button" data-language="en" aria-pressed="true">EN</button>
                    <button type="button" data-language="es" aria-pressed="false">ES</button>
                </div>`;
        }
    }

    // back: a key of BACK_LINKS. action (optional): a key of ACTIONS, opened from action-href.
    class SiteTopbar extends HTMLElement {
        connectedCallback() {
            if (this.childElementCount) return;
            const back = lookUp(BACK_LINKS, this.getAttribute('back'), 'back');
            const actionName = this.getAttribute('action');
            const action = actionName ? lookUp(ACTIONS, actionName, 'action') : null;

            this.innerHTML = `
                <header class="topbar">
                    <div class="wrap topbar-inner">
                        <a class="back-link">&larr; <span class="back-link-label" data-i18n="${back.key}">${back.english}</span></a>
                        <div class="topbar-actions">
                            <site-language-switch></site-language-switch>
                            ${action ? `<a class="btn btn-primary" target="_blank" rel="noopener" data-i18n="${action.key}">${action.english}</a>` : ''}
                        </div>
                    </div>
                </header>`;

            // Set as attributes rather than written into the markup above, so a URL is never parsed as HTML.
            this.querySelector('.back-link').setAttribute('href', back.href);
            if (action) this.querySelector('.btn').setAttribute('href', this.getAttribute('action-href'));
        }
    }

    customElements.define('site-language-switch', SiteLanguageSwitch);
    customElements.define('site-topbar', SiteTopbar);
})();
