/*
 * TAVIQ – zentrale Sprachverwaltung
 *
 * Locale catalogs are keyed independently of their displayed text.
 *
 * Dynamic text must use window.TaviqI18n.t("domain.section.element").
 */
(function () {
    "use strict";

    const LANGUAGE_KEY = "taviq_language";
    const LANGUAGE_LOCK_KEY = "taviq_language_lock";

    // Neue Sprachen zentral hier registrieren. Die Anzeige im Dropdown
    // und die Sprachvalidierung greifen automatisch auf diese Liste zu.
    const AVAILABLE_LANGUAGES = [
        { code: "de", label: "Deutsch (DE)", locale: "de-DE" },
        { code: "en", label: "English (EN)", locale: "en-GB" }
    ];

    const i18nData = window.TaviqI18nData;
    if (!i18nData) throw new Error("Translation catalogs failed to load.");
    const TRANSLATIONS = i18nData.locales;

    function safeStorageGet(key) {
        try {
            const value = window.localStorage.getItem(key);
            if (value !== null) return value;
        } catch (_) { /* local storage may be disabled */ }
        try { return window.sessionStorage.getItem(key); }
        catch (_) { return null; }
    }

    function safeStorageSet(key, value) {
        try { window.localStorage.setItem(key, value); return true; }
        catch (_) {
            try { window.sessionStorage.setItem(key, value); return true; }
            catch (_) { return false; }
        }
    }

    function safeStorageRemove(key) {
        try { window.localStorage.removeItem(key); }
        catch (_) { /* local storage may be disabled */ }
        try { window.sessionStorage.removeItem(key); }
        catch (_) { /* session storage may be disabled */ }
    }

    function getLanguage() {
        const storedLanguage = safeStorageGet(LANGUAGE_KEY);
        return AVAILABLE_LANGUAGES.some(language => language.code === storedLanguage)
            ? storedLanguage
            : "de";
    }

    function getLock() {
        const raw = safeStorageGet(LANGUAGE_LOCK_KEY);
        if (!raw) return null;
        try {
            const parsed = JSON.parse(raw);
            return parsed && parsed.sessionId ? parsed : null;
        } catch (_) {
            return null;
        }
    }

    function translateKey(key, params = {}, language = getLanguage()) {
        const dictionary = TRANSLATIONS[language] || TRANSLATIONS.de;
        const message = dictionary?.[key] ?? TRANSLATIONS.en?.[key];
        if (typeof message !== "string") {
            console.error(`Missing translation key "${key}" for "${language}".`);
            return key;
        }

        return message.replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g, (placeholder, name) => {
            if (!Object.prototype.hasOwnProperty.call(params, name)) {
                console.error(`Missing "${name}" interpolation for translation key "${key}".`);
                return placeholder;
            }
            return String(params[name]);
        });
    }

    function shouldSkip(element) {
        if (!element) return false;
        return Boolean(element.closest(
            "script, style, noscript, [data-no-translate], .pager-field-value, .session-title, .session-description, .event-user-note"
        ));
    }

    const TRANSLATABLE_ATTRIBUTES = ["title", "aria-label", "placeholder", "alt"];

    function translateElementAttributes(element) {
        if (!element || shouldSkip(element)) return;
        if (!element.__taviqAttributes) element.__taviqAttributes = {};

        const textKey = element.getAttribute("data-i18n-key");
        if (textKey && element.children.length === 0) {
            const rawParams = element.getAttribute("data-i18n-params");
            const params = rawParams ? JSON.parse(rawParams) : {};
            const translatedText = translateKey(textKey, params);
            if (element.textContent !== translatedText) element.textContent = translatedText;
        }

        TRANSLATABLE_ATTRIBUTES.forEach(name => {
            const key = element.getAttribute(`data-i18n-${name}`);
            if (key) element.setAttribute(name, translateKey(key));
        });
    }

    function setText(element, key, params = {}) {
        if (!element) return;
        element.setAttribute("data-i18n-key", key);
        if (Object.keys(params).length) {
            element.setAttribute("data-i18n-params", JSON.stringify(params));
        } else {
            element.removeAttribute("data-i18n-params");
        }
        translateElementAttributes(element);
    }

    function translateSubtree(root) {
        if (!root) return;
        if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
        if (root.nodeType === Node.ELEMENT_NODE) translateElementAttributes(root);

        if (root.querySelectorAll) {
            root.querySelectorAll(
                "[data-i18n-key], [data-i18n-params], "
                + TRANSLATABLE_ATTRIBUTES.map(name => `[data-i18n-${name}]`).join(", ")
            )
                .forEach(translateElementAttributes);
        }
    }

    function translatePage() {
        document.documentElement.lang = getLanguage();
        const titleElement = document.querySelector("title");
        if (titleElement?.getAttribute("data-i18n-key")) translateElementAttributes(titleElement);
        translateSubtree(document.body);
    }

    function getAvailableLanguages() {
        return AVAILABLE_LANGUAGES.map(language => ({ ...language }));
    }

    function setLanguage(language) {
        if (!AVAILABLE_LANGUAGES.some(item => item.code === language)) return false;
        if (getLock()) return false;
        safeStorageSet(LANGUAGE_KEY, language);
        translatePage();
        window.dispatchEvent(new CustomEvent("taviq-language-change", { detail: { language } }));
        return true;
    }

    function lockForSession(sessionId) {
        if (!sessionId) return;
        safeStorageSet(LANGUAGE_LOCK_KEY, JSON.stringify({
            sessionId: String(sessionId),
            lockedAt: Date.now()
        }));
    }

    function unlockLanguage() {
        safeStorageRemove(LANGUAGE_LOCK_KEY);
    }

    const api = {
        getLanguage,
        getAvailableLanguages,
        setLanguage,
        translatePage,
        t: translateKey,
        setText,
        locale: () => AVAILABLE_LANGUAGES.find(language => language.code === getLanguage())?.locale || "de-DE",
        isLocked: () => Boolean(getLock()),
        getLock,
        lockForSession,
        unlockLanguage
    };

    window.TaviqI18n = api;

    if (document.body) {
        // Die Datei wird am Ende des Seiteninhalts eingebunden; die vorhandene
        // Oberfläche kann deshalb sofort übersetzt werden, bevor Seitenskripte
        // weitere dynamische Elemente erzeugen.
        translatePage();
    } else {
        document.addEventListener("DOMContentLoaded", translatePage, { once: true });
    }

    const observer = new MutationObserver(records => {
        for (const record of records) {
            if (record.type === "attributes") {
                translateElementAttributes(record.target);
                continue;
            }
            record.addedNodes.forEach(node => {
                if (node.nodeType === Node.ELEMENT_NODE) translateSubtree(node);
            });
        }
    });

    if (document.documentElement) {
        observer.observe(document.documentElement, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: [
                "data-i18n-key",
                "data-i18n-params",
                ...TRANSLATABLE_ATTRIBUTES.map(name => `data-i18n-${name}`)
            ]
        });
    }

    // Andere Tabs desselben Browsers übernehmen Sprach- und Sperränderungen.
    window.addEventListener("storage", event => {
        if (event.key === LANGUAGE_KEY) {
            translatePage();
            window.dispatchEvent(new CustomEvent("taviq-language-change", {
                detail: { language: getLanguage() }
            }));
        }
        if (event.key === LANGUAGE_LOCK_KEY) {
            window.dispatchEvent(new CustomEvent("taviq-language-lock-change"));
        }
    });
})();
