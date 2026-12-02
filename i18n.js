// English/Spanish switching for the site's pages.
//
// English is written in the HTML itself, so a page still reads correctly without JavaScript and search
// engines index the English. This script only swaps Spanish in: each element marked data-i18n="key"
// keeps its English, and the page hands over its Spanish text by the same keys.
//
// The first visit follows the browser's language settings; after that the visitor's own pick wins.
(function () {
    const SUPPORTED_LANGUAGES = ['en', 'es'];
    const DEFAULT_LANGUAGE = 'en';
    // Namespaced because every site under milandroid.dev shares this browser storage.
    const STORAGE_KEY = 'milandroid.language';

    // savedLanguage: what the visitor picked before, or null.
    // browserLanguages: navigator.languages, most preferred first, e.g. ['es-HN', 'en-US'].
    function chooseLanguage(savedLanguage, browserLanguages) {
        if (SUPPORTED_LANGUAGES.includes(savedLanguage)) {
            return savedLanguage;
        }

        const baseCodes = browserLanguages
            .filter(Boolean)
            .map(tag => tag.toLowerCase().split('-')[0]);

        return baseCodes.find(code => SUPPORTED_LANGUAGES.includes(code)) || DEFAULT_LANGUAGE;
    }

    function readSavedLanguage() {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch {
            // Storage can be blocked (private windows, site data off); the browser language still applies.
            return null;
        }
    }

    function saveLanguage(language) {
        try {
            localStorage.setItem(STORAGE_KEY, language);
        } catch {
            // Not remembered for the next visit, but this page still switches.
        }
    }

    function browserLanguages() {
        return navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    }

    // spanishByKey: { key: 'Spanish HTML' } for every data-i18n key on the page, plus 'page.title'.
    function setup(spanishByKey) {
        const translatableElements = Array.from(document.querySelectorAll('[data-i18n]'));
        const englishByElement = new Map(translatableElements.map(element => [element, element.innerHTML]));
        const englishTitle = document.title;
        const switchButtons = Array.from(document.querySelectorAll('[data-language]'));

        function apply(language) {
            const inSpanish = language === 'es';

            // innerHTML because some strings carry markup like <b>. Both languages come from the page's own
            // source, never from a visitor, so nothing untrusted reaches it.
            for (const element of translatableElements) {
                const spanish = spanishByKey[element.dataset.i18n];
                element.innerHTML = inSpanish && spanish !== undefined ? spanish : englishByElement.get(element);
            }

            document.title = inSpanish && spanishByKey['page.title'] ? spanishByKey['page.title'] : englishTitle;
            document.documentElement.lang = language;

            for (const button of switchButtons) {
                button.setAttribute('aria-pressed', String(button.dataset.language === language));
            }
        }

        for (const button of switchButtons) {
            button.addEventListener('click', () => {
                saveLanguage(button.dataset.language);
                apply(button.dataset.language);
            });
        }

        apply(chooseLanguage(readSavedLanguage(), browserLanguages()));
    }

    window.siteLanguage = { setup, chooseLanguage };
})();
