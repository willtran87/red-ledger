# Red Ledger

A complete retro first-person action campaign set inside a surreal insurance operation. The browser game contains three episodes, 27 maps, eight weapons, twelve standard enemies, four bosses, canonical enemy budgets, authored encounter roles and mechanisms, varied secret rewards, deterministic demos, compatibility-aware save slots, touch controls, and five difficulty levels.

![Red Ledger title screen](assets/public_runtime/ui/title-screen.png)

**Play:** https://willtran87.github.io/red-ledger/

## Screenshots

| | |
|---|---|
| ![A plasma shot hitting the Regional Director](screenshots/regional-director.jpg) | ![A red walkway crossing a sunken channel in Waterline](screenshots/waterline.jpg) |
| E1M8 Regional Authority | E2M2 Waterline |
| ![A Subrogator facing the twin bore riveter](screenshots/claims-express.jpg) | ![A Reserve Eater blocking a stone passage](screenshots/mortality-table.jpg) |
| E2M4 Claims Express | E3M2 Mortality Table |

## The Opening

An 84-second opening plays on the first visit, before the main menu, once a key press or tap allows sound. It is drawn live by the game with its own synthesized score, and **Opening** on the main menu plays it again.

Press Escape or select **Skip** to leave it at any point; any other key, a tap, or a controller button asks first and skips on the second press. It follows the reduced-motion, flash, screen-shake, sound-caption, and volume settings. A device that cannot draw it fast enough goes straight to the menu.

| | |
|---|---|
| ![An office block in the rain with one window lit](screenshots/opening-campus.jpg) | ![A First Notice of Loss on a terminal, with a figure reflected in the screen](screenshots/opening-notice.jpg) |
| ![Figures standing in a corridor as the lights turn red](screenshots/opening-corridor.jpg) | ![The Red Ledger title beside the adjuster](screenshots/opening-title.jpg) |

## Run Locally

```powershell
cd game
npm ci
npm run dev
```

Open the local URL printed by Vite. Keyboard, mouse, controller, and touch input are supported. Controls can be remapped from Options.

Options also provide independent mouse, controller, and touch look sensitivity, Y-axis inversion, controller deadzone, default-on vertical-only auto-aim, touch size/opacity/handedness, three interface text scales, reduced-motion/effects controls, and persisted speakers/headphones/night/mono audio profiles.

Normal placement realizes each map's declared early (`35-65`), mid/secret (`60-110`), or late (`90-160`) standard-enemy budget. Eighty-one authored phase profiles distribute those totals across two or three combat roles, preserve documented episode relief valleys, and place route ammunition and recovery in proportion to each phase's pressure.

Current deterministic demos use schema 4 and sign the recorded vertical-auto-aim setting as required playback state. The active browser replay library uses its own v3 storage key; incompatible v2/v1 libraries remain untouched. Current saves persist explicit encounter unlocks and stable authored actor identities so content reordering cannot silently attach mutable state to the wrong placement.

## Authored Audio

The schema-2 runtime library contains 33 original streamed tracks and 347 distinct effects across 189 semantic groups. Its five mono SFX sprite shards load by family on demand; bounded retry and deterministic synthesized fallback keep play responsive when authored media is unavailable. See the [audio production bible](AUDIO_PRODUCTION_BIBLE.md) for the mix, lifecycle, reproduction, and validation contracts.

## Verify

```powershell
cd game
npm run test:release
```

The release gate is self-contained: it builds the standalone package, starts an isolated local server, runs unit, campaign, gameplay, progression, responsive/mobile, combat/save, deterministic demo, controls, mechanisms, authored audio, generated particle feedback, active-combat lifecycle/performance, production portability, and required Chromium/Firefox/WebKit tests, then stops the server.

## Documentation

- [Game design document](GAME_DESIGN_DOCUMENT.md)
- [Art production bible](ART_PRODUCTION_BIBLE.md)
- [Audio production bible](AUDIO_PRODUCTION_BIBLE.md)
- [Asset manifest](ASSET_MANIFEST.md)
- [Image-generation pipeline](IMAGEGEN_PIPELINE.md)
- [Completion audit](implementation/GAME_COMPLETION_AUDIT.md)
- [Release playtest protocol](implementation/RELEASE_PLAYTEST_PROTOCOL.md)

The public repository includes the complete runtime art and authored audio libraries plus reproducible game source. Raw generation intermediates and third-party reference boards are intentionally excluded.
GitHub Pages uses the repository's `main:/docs` source so publishing works with ordinary repository credentials and does not require workflow scope. Run `npm run pages:publish` from `game/` to build, replace `docs/` with that exact output, and verify every published file by SHA-256 before committing. `npm run pages:verify` is the explicit staleness gate.
