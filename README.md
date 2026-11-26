# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Collegamento API

Quando saranno disponibili gli endpoint, copia `.env.example` in `.env.local` e imposta i due URL POST:

- `VITE_CHAT_API_URL` riceve `{ "idMessage": "...", "message": "..." }`. `idMessage` viene generato con `crypto.randomUUID()`.
- `VITE_CALENDAR_API_URL` riceve `{ "data": "YYYY-MM-DD" }` quando si seleziona un giorno. La risposta deve essere un array di `{ "priorita": "V" | "G" | "R", "data": "...", "titolo": "...", "briefing": "..." }`. Il titolo viene colorato in base alla priorità.

Le richieste usano `Content-Type: application/json`. Se `VITE_CALENDAR_API_URL` non è impostato, il calendario mostra una risposta demo con una priorità V, G e R per il giorno selezionato. Il badge “Risposta simulata” la distingue dai dati reali. Con un endpoint configurato, gli errori HTTP e le risposte con formato non valido vengono mostrati senza sostituirli con dati demo.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
