// English/Spanish switching for the site's pages.
//
// English is written in the HTML itself, so a page still reads correctly without JavaScript and search
// engines index the English. This script only swaps Spanish in: each element marked data-i18n="key"
// keeps its English, and the page hands over its Spanish text by the same keys. The shared page parts
// in /assets/js/site-components.js hand over theirs through addSpanish().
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

    // isoDate: '2026-08' for an entry dated by month, '2027-01-12' for one dated by day.
    // Returns e.g. 'August 2026' / 'agosto de 2026', so a new entry never needs a Spanish date string.
    function formatEntryDate(isoDate, language) {
        const [year, month, day] = isoDate.split('-').map(Number);
        // Built from its parts in local time: parsing '2026-03-01' directly reads it as UTC midnight,
        // which is still February in the Americas.
        const date = new Date(year, month - 1, day || 1);
        const parts = day ? { year: 'numeric', month: 'long', day: 'numeric' } : { year: 'numeric', month: 'long' };
        return new Intl.DateTimeFormat(language, parts).format(date);
    }

    // Spanish for the shared page parts in /assets/js/site-components.js, which register it before any page calls setup().
    const sharedSpanishByKey = {};

    function addSpanish(spanishByKey) {
        Object.assign(sharedSpanishByKey, spanishByKey);
    }

    // pageSpanishByKey: { key: 'Spanish HTML' } for every data-i18n and data-i18n-alt key the page itself
    // carries, plus 'page.title'. Dates marked <time datetime="…" data-i18n-date> need no key.
    function setup(pageSpanishByKey) {
        const spanishByKey = { ...sharedSpanishByKey, ...pageSpanishByKey };
        const translatableElements = Array.from(document.querySelectorAll('[data-i18n]'));
        const englishByElement = new Map(translatableElements.map(element => [element, element.innerHTML]));
        const describedImages = Array.from(document.querySelectorAll('[data-i18n-alt]'));
        const englishAltByImage = new Map(describedImages.map(image => [image, image.getAttribute('alt')]));
        const englishTitle = document.title;
        const entryDates = Array.from(document.querySelectorAll('time[data-i18n-date]'));
        const switchButtons = Array.from(document.querySelectorAll('[data-language]'));

        function apply(language) {
            const inSpanish = language === 'es';
            const textFor = (key, english) => (inSpanish && spanishByKey[key] !== undefined ? spanishByKey[key] : english);

            // innerHTML because some strings carry markup like <b>. Both languages come from the page's own
            // source, never from a visitor, so nothing untrusted reaches it.
            for (const element of translatableElements) {
                element.innerHTML = textFor(element.dataset.i18n, englishByElement.get(element));
            }

            for (const image of describedImages) {
                image.setAttribute('alt', textFor(image.dataset.i18nAlt, englishAltByImage.get(image)));
            }

            for (const time of entryDates) {
                time.textContent = formatEntryDate(time.getAttribute('datetime'), language);
            }

            document.title = textFor('page.title', englishTitle);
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

    window.siteLanguage = { setup, addSpanish, chooseLanguage, formatEntryDate };
})();
