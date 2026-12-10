# Maths with Electronics

A free educational website helping second graders discover electronics through playful maths activities.

The first release contains two activities:

- **Binary Challenge** — switch four weighted lights on and off to build numbers from 0 to 15.
- **Circuit Builder** — explore switches, series and parallel circuits, resistance, current and lamp brightness.

The mathematical and electrical logic is written in Python and runs locally in the browser with [Pyodide](https://pyodide.org/). HTML, CSS and JavaScript provide the interface.

## Privacy by design

This project has no accounts, database, analytics, advertising, cookies, local storage or saved progress. Activity state exists only in the open browser tab and disappears when the page is refreshed or closed. The browser downloads Pyodide from jsDelivr; normal hosting/CDN access logs and browser caching may still apply.

## Run locally

Browsers do not allow Pyodide to load the Python files directly from `file://` URLs, so serve the directory locally:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Run the Python tests

The tests use only Python's standard library:

```bash
python -m unittest discover -s tests -v
```

## Publish with GitHub Pages

In the repository settings, open **Pages**, select **Deploy from a branch**, choose the main branch and the root folder, then save.

## Project structure

```text
.
├── index.html
├── styles.css
├── app.js
├── python/
│   ├── binary_engine.py
│   └── circuit_engine.py
└── tests/
    ├── test_binary_engine.py
    └── test_circuit_engine.py
```

## Licence

Released under the MIT Licence so it can be freely used, shared and adapted.
