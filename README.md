# Temple College Warhawks Uniform Studio

GitHub Pages export of published Sites version 13, source commit `4f38e1887df88fb74151a3f9c46ee2d4b86e0701`.

## Publish

1. Create a new public GitHub repository (for example, `temple-uniform-studio`). GitHub Pages free hosting for this repository uses public source and artwork. Do not put private backups in the repository.
2. Extract this ZIP. Upload the extracted files and the entire artwork folder to the repository root (not the ZIP itself or a containing folder). Keep the included .nojekyll file; if the iPhone Files app hides it, create it as an empty file in GitHub.
3. In the repository settings, select Pages, Deploy from a branch, main, / (root), then Save.
4. Open the Pages HTTPS address after deployment. No build command, server, dependencies, or API keys are needed.
5. On iPhone, open the GitHub Pages URL in Safari, tap Share, then Add to Home Screen. Enable Open as Web App if prompted.

## Migrate your data

The original site saves data in your browser's IndexedDB. Data does not automatically cross website addresses.
- On the original site, use Settings & backup > Export backup. Save the JSON in Files.
- On the new GitHub Pages site (or its installed web app), use Settings & backup > Restore backup and select that JSON.
- Restore replaces the new site's current local data. Check your saved combos, artwork, logged games, and current Dynasty season before deleting anything from the old site.
- Keep the backup private. Your GitHub repository only needs these website files, not your personal backup.

## Contents and changes

All published HTML, CSS, JavaScript, five categories of original supplied artwork (25 originals), 20 additional transparent preview files, logo, icons, manifest and service worker are included. Socks are already transparent originals. Accessories retain the original placeholders until you upload artwork. The source app and backup schema are unchanged. The manifest ID is now relative for GitHub Pages project subdirectories; .nojekyll and this README are added. Sites-only hosting metadata and Git credentials/history are excluded. Offline caching uses the original service worker after an initial successful online visit.
