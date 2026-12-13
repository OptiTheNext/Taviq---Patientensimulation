# Localization

The locale catalogs live in `flask-server/static/locales/`. `en.json` is the primary
catalog; every key must also exist in `de.json`. Use at least three
dot-separated camelCase segments, such as `home.simulation.createButton`.
Keys describe the UI context, not the displayed text.

Add a key to both catalogs before using it. Keep placeholders identical between
locales, and use `{placeholderName}` for values inserted at runtime:

```js
window.TaviqI18n.t("common.content.cancel");
```

For messages with runtime values, add the same `{placeholderName}` to both
locale entries and pass its value as the second argument to `t`.
`flask-server/static/locales/.lock.json` records the source text hashes and the source
revision against which each target locale was approved. After changing English
copy, update `sourceHashes`; update `approvedSourceHashes` only when the target
translation has been reviewed or the change is a non-semantic typo correction.
`tests/test_i18n_catalogs.py` checks the catalog schema, locale alignment, and
lock hashes, and the frontend syntax test checks JavaScript parsing.

For static markup, use `data-i18n-key` on a text-only element. For translatable
attributes, use matching `data-i18n-title`, `data-i18n-aria-label`,
`data-i18n-placeholder`, or `data-i18n-alt` keys. Do not mark user-provided
content for translation. For Dynamically rendered elements, use
`TaviqI18n.setText(element, key, params)` so the text updates when the language
changes. Keep server-provided error details for logs and map stable error codes
to localized messages before showing them to users. The runtime does not
translate arbitrary source strings or browser dialogs; pass localized keyed
messages to `alert` and `confirm`.
