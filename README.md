# Palabras v2 — Spanish vocabulary PWA

## Important vocabulary-count note
The included source groups Spanish words by frequency rank, but the English-translated CSV bands contain 264 + 465 + 589 = **1,318 entries** across the top 5,000 frequency ranks. It does NOT provide translations for all 5,000 ranks. The app loads those 1,318 translated entries automatically on the first online launch and stores them locally. It does not fabricate the missing translations.

The source says the meanings are automated dictionary glosses, some may be loose or context-dependent. Source: VocabularyBuilding.org, using Open Multilingual Wordnet and the FrequencyWords list. Data license: CC BY-SA 4.0. See https://vocabularybuilding.org/spanish/ and https://vocabularybuilding.org/about/.

## Files
- `index.html`, `app.js`: app interface and behaviour
- `manifest.webmanifest`: install metadata
- `sw.js`: offline app shell
- `icons/`: app icons

## Free GitHub Pages hosting
1. Download and unzip this package.
2. Open https://github.com/nikolayhnikolov-svg/Palabras
3. Choose **Add file → Upload files**.
4. Upload the contents of the `palabras-v2` folder (including `icons/`) to the repository root, replacing the older `index.html`, `app.js`, `sw.js`, `manifest.webmanifest`, and icons.
5. Commit the changes to the `main` branch.
6. If Pages is already enabled, wait for deployment. If not, open **Settings → Pages**, choose **Deploy from a branch**, `main`, `/(root)`, then Save.
7. Visit https://nikolayhnikolov-svg.github.io/Palabras/ while online. The first launch fetches the three source CSV files, then stores the vocabulary in localStorage. Keep the page open until the count appears.
8. Reload once, then test offline.

## Android install
In Chrome, open the URL above → tap ⋮ → **Install app** (or **Add to Home screen**, then Install) → confirm. Open the installed Palabras app once online before using offline.

## Data
- Vocabulary and personal entries are stored in this browser on this device.
- Export JSON periodically; JSON import replaces the current list after confirmation.
- The CSV export is suitable for spreadsheets.
- localStorage is not encrypted. Do not store sensitive data.
- The dataset is downloaded on first use; if the source is unavailable or blocks browser access, the app will show an error instead of pretending the words loaded.
