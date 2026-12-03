# EHT Workshop — iPhone + Windows offline edition

## Install once using GitHub Pages

1. Extract the public ZIP. Create a **new public repository** named `eht-workshop` in the correct GitHub account (free GitHub Pages supports public repositories). A public repository is appropriate only for these application files: never upload your private roster backup.
2. Use **Add file → Upload files** and upload the extracted files, not the ZIP or its containing folder. Confirm `index.html`, `app.js`, `engine.js`, `worker.js`, `seed.js`, `sw.js`, `manifest.webmanifest`, and all three PNG icons are in the repository root. Commit to `main`.
3. Go to **Settings → Pages → Build and deployment**. Choose **Deploy from a branch**, `main`, `/(root)`, and **Save**. When the deployment finishes, open the actual site link shown on the Pages settings screen. It normally follows `https://YOUR-USERNAME.github.io/eht-workshop/`. Use HTTPS.
4. On your iPhone open that site in **Safari**. Wait for the status to say **Offline ready** (if it says reopen, reload once while online). Open the Share menu → **Add to Home Screen** → enable **Open as Web App** if available → **Add**.
5. Launch EHT Workshop from the new Home Screen icon while still online. Wait for **Offline ready** in this installed app. Use **Import backup** to import your separate private JSON roster file, or a newer backup exported from your Windows Workshop. The installed app may have separate storage from Safari: import in the Home Screen app, not just Safari. Once the app reports that your data is saved on device, use **Export backup** and save the JSON to Files or iCloud Drive.
6. Turn on Airplane Mode, close and reopen the Home Screen app, then verify you can see your roster and equipment and use Craft. If not, reconnect and reopen until offline readiness is established. After installation, no laptop or calculation server is required. Use the same Pages URL in Windows Edge/Chrome for desktop use; import/export backups manually to move data between devices.

## Everyday workflow

- **Craft**: select equipment type (weapon class if relevant), search or check off the stat combinations, and tap **Use** to fill the evaluator. Enter actual rolls and effects, then **Evaluate item**. Save useful pieces straight to storage. Dismantle recommendations are conservative review candidates, not automatic in-game actions.
- **Gear**: one inventory for all real equipment and storage, with live best-recipient and alternate-recipient recommendations, editing, locks and assignment dropdowns. Assigning a replacement returns the old same-slot item to storage. Demo items are excluded by default; remove them from Settings if desired.
- **Hunters**: edit names, build profiles, grades, effect preferences and extra bonuses. Mark genuinely empty equipment slots; unrecorded slots are unknown. Record the currently equipped items before relying on confirmed replacement judgments or whole-roster optimization.
- **Optimize**: Quick, Advanced or Deep search. Optimization runs in a local Web Worker, can be stopped, and proposes changes rather than applying them immediately. Stop retains the last completed search pass. Review assignments before clicking Apply. Lock gear you don't want moved.
- **Settings**: adjust targets, stat weights, reference rolls, special effects and slot eligibility. Abyss and Paragon profiles are editable and intentionally unconfigured. Do not enable demo gear for real decisions.

## Data and privacy

The public files contain a generic starter roster, not personal hunter names or private equipment data. Import your private JSON **inside the installed app**, never into the public repository. No external API, cloud database, analytics, game integration or account authorization is required by the app. GitHub serves static application files; calculations run on the device. Data is written to IndexedDB when available, with a localStorage fallback if the database is unavailable. iOS can remove local site storage; deleting the app or clearing site data can also erase it. Export backups regularly. A backup contains the entire roster, settings, items and filter checkmarks. Import replaces the current data only after confirmation. It is not automatically synchronized between devices. If moving to a different Pages URL, export first and import on the new URL. Avoid editing the same app in two windows at once.

## Model limitations

This is the previous Chaos Workshop calculation model, with a shared calculation engine and additional validation. The 0.25-second interval, equipment caps, guide-based preferences and editable goals are used as in the previous planner. Unverified roll eligibility is marked **Check pool**. Special effect preferences use the highest eligible recorded roll rather than assuming stacking. Base strength, unique abilities, enhancement and virtue set combat effects are not fully simulated. New weapon tiers require an actual base interval. Optimization uses a heuristic that checks single swaps, paired replacements and hunter exchanges, and is not a guarantee of global optimality or exact damage. Fully recorded configured hunters are eligible for optimization. The private backup includes 20 named hunters and the previous 18 illustrative gear records, not any later edits made on another device.

## Verification

The release assets were checked for JavaScript syntax, missing files, manifest references and absence of personal hunter names in the public seed. A Chromium mobile-sized UI fixture exercised importing the private backup, filter selection, item evaluation, saving to inventory, restoring a saved-state snapshot, special-effect restrictions, optimization proposal and application, and locked-gear protection. A real Blob Web Worker was used in the browser fixture; a separate isolated worker-code test used 20 active hunters and 3,000 stored items. The service-worker lifecycle and offline resource requests were exercised with a mocked Cache API at a GitHub Pages-style subpath. The browser test environment blocked network navigation, so live GitHub Pages hosting, native IndexedDB persistence across physical app restarts, and installation in actual iPhone Safari were not verified. The final Airplane Mode check on your phone is important. No zero-bug guarantee is possible.

Official setup instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

Apple Home Screen instructions: https://support.apple.com/guide/iphone/iphea86e5236/ios
