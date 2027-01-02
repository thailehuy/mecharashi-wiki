# mecharashi-wiki

A static fan wiki for **Mecharashi**, built with Bootstrap 5 and jQuery. Hosted on GitHub Pages.

Images and icons live in a separate repo, [mecharashi-wiki-assets](https://github.com/thailehuy/mecharashi-wiki-assets), served from `https://assets.mecharashi-wiki.cc/` (`ASSET_BASE` in `index.html`), so the frequent text deploys here stay small. Its paths mirror the old layout here; the page code prepends `ASSET_BASE` to them. Where we have no copy of an image, the pages and `build_pages.py` fall back to the game's CDN (`media.zlongame.com`).

| Assets path | Contents |
|---|---|
| `data/unlisted/pilot_images_half/` | Pilot half-body portraits (`<icon>.png`) |
| `data/unlisted/pilot_images_raw/` | Full pilot artwork |
| `data/unlisted/pilot_images_other/{Half,Head,Raw}/` | Extra portraits, e.g. `Half/Pilot_13038A_half.png` (the home page's link-preview image) |
| `data/unlisted/pilot_skills/` | Pilot skill/talent icons |
| `data/unlisted/mechs/{Icon,Raw,Skins}/{Light,Medium,Heavy}/` | ST icons, full artwork and skins, by weight class |
| `data/unlisted/mech_modules/` | Module icons (color subfolders by module category); modules using a pilot passive's icon (`Icon_skill_*`) take it from `pilot_skills/` |
| `data/unlisted/rnd/` | R&D icons: `Icon_RnD_N_*` pilot attribute % features, `Icon_RnD_E_*` other features (Hybrid Training is `E_3031`), `Icon_RnD_F_*` matrix/port frames |
| `data/weapons/icons/<type>/` | Signature weapon icons, by weapon type (`AB`, `MG`, `SR`, …) |
| `data/backpacks/icons/`, `data/backpacks/materials/` | Backpack and crafting-material icons |
| `data/accessories/icons/` | Accessory icons |
| `data/items/` | Item icons (`Icon_item_*`, `Icon_currency_*`, …) for boss drops, extracted from the game's bundles by `scripts/extract_item_icons.py` |
| `data/events/` | Event pictures (`<prefab>.jpg`): each event's main screen, rendered by `scripts/extract_event_images.py` |
| `data/story/` | Story stage pictures (`<image>.jpg`): main-story stages' and side story chapters' (and Refactor-in-Crisis stages') map screenshots and cutscene pictures, extracted by `scripts/extract_story_images.py` |
| `data/elite/` | Elite Battle chapter pictures (`<image>.jpg`, the in-game art without its frame), extracted by `scripts/extract_story_images.py` |
| `data/crisis/` | Refactor-in-Crisis theme pictures (`Img_Protagonist_bar_pic<n>_Raw.jpg`), extracted by `scripts/extract_story_images.py` (themes only in the CN client: run it with `MECHA_REGION=CN`) |
| `data/banners/` | Gacha banner art (`<prefab>.jpg`), each composited from its 2+ split textures by `scripts/extract_banner_images.py` |
| `data/background/` | Rarity frame backgrounds (`quality-{r,sr,ssr,sssr}.png`) |

Add new images to the matching folder in that repo; pushing its `main` deploys them.

Pilot voice lines are in another repo, [mecharashi-wiki-voices](https://github.com/thailehuy/mecharashi-wiki-voices), served from `https://voices.mecharashi-wiki.cc/` (`VOICE_BASE` in `index.html`): `<lang>/<pilot ID>/<Wwise event>.mp3`, `lang` = `en`, `ja` or `zh`. `scripts/extract_voices.py` fills it from the game's sound banks (clone it next to this repo, or set `VOICES_DIR`); pushing its `main` deploys them.

> Fan project — not affiliated with Tentree Games / BlackJack Studio, non-commercial.

## Features

- Single-page app with path routing (`pilots/ada/`); legacy `#page/param` links still work and are rewritten to the path form
- Per-item link previews (Facebook/Discord) — `build_pages.py` generates a copy of `index.html` with its own og:/twitter: tags for every pilot/ST/weapon/backpack/module/AC season/CO chapter, run by the deploy workflow
- **AI Help** — instructions for giving ChatGPT, Claude or Gemini the whole wiki, plus `llms-full.txt` (every pilot, ST, weapon, backpack, module, accessory, effect, glossary keyword, AC/CO boss, banner and the dispatch table as plain text with wiki links) and the short `llms.txt` index at the site root; built by `scripts/build_llm_context.py` after `compile.py` in the deploy workflow
- **Story** — tabs: Main Story (each chapter as its picture, opening its own page `story/<chapter>/` with every stage's picture, briefing, location, cutscenes and rewards: encounters, Critical Operation, side missions), Side Stories (each pilot's Memory Pieces as the pilot over its picture, opening `story/<pilot>/` with every chapter's picture, briefing, cutscenes and rewards, and what opens it: a main stage, a banner or a pilot level), Border Conflict (its bosses by tier with what you find on them, its encounters with every choice and outcome, and the map's discoveries), then Geography, Faction, Incidents and Items from the in-game Skynet encyclopedia; the event stories are on the Events page; built from the global client's tables by `scripts/build_story.py`, fetched when the page first opens
- **Events** — every limited-time story event as its picture (a rerun listed again), newest first; each opens its own page (`events/<slug>/`) with tabs: Story (its stages' briefings and cutscenes, from the Story page's data), Rewards (every stage's clear rewards per difficulty, and a "View map" button on each battle stage: its board, enemy positions, deploy slots and reinforcements per difficulty, from `build_maps.py`), Achievements (each stage's battle achievements and what each gives), Milestones (its missions, by group, and their rewards), Currency and Shop (each item's price and purchase limit; H.I.V.E.'s Intel Shop B-Boxes by pool) and Commanders (the commanders its battles allow and their skills, each skill's five levels merged as "+5/7/10/12/15%"); built from the global client's tables by `scripts/build_events.py`, fetched when the page first opens
- **Pilots** listing + detail — avatar, rank/version badges, filters, talents, skills, Neural Drive, lore, voice lines (transcripts, voice actors and audio in English, Japanese and Chinese)
- **STs (mechs)** listing + detail — avatar, rank/version badges, filters, firepower/HP/weight stats, modules
- **Weapons** listing + detail — signature (SSSR) weapons grouped by release batch, paired-pilot linking, passive skills
- **Backpacks** listing + detail — grouped by quality tier, recursive crafting-material breakdown
- **Accessories** listing — Triggers/Reactions, Clearance Ops filters
- **Modules** listing + detail — grouped by category, live level-preview slider, "carried by" ST list
- **Dispatch** — tabs: Dispatch Table (patch-version × dispatch-group grid linking to ST detail pages) and Dispatch Calculator: from each dispatch group's progress and the 3 daily picks (75/100/150 points, each a mech from `data/dispatch.json` whose group it counts toward, one per group, and only once its patch has started), the day and patch the first group completes all 4 cycles (3,900 points each). Each patch's last week counts double; the ~25% daily double chance counts as every 4th other day so points stay whole (off in Pessimistic view). A result can be saved as a round, with each pick's cycles at its end, that seeds the next calculation (sessionStorage only); the inputs can be saved as a starting point (localStorage) that Reset returns to. The patch schedule is `DCALC_PATCHES` in `dispatchcalc.js`, started at the version global is on by `scripts/set_global_version.py`
- **EX Skills** reference — universal weapon-type basic attacks/codes
- **ST Stats** table — sortable/filterable comparison of all SSR-quality STs
- **Builder** — mech loadout theorycrafting tool, incl. 4 accessory slots per weapon (at least 1 trigger TA + 1 reaction RA) with each TA + RA chain's trigger chance; state is encoded into a shareable Build UID (URL hash), not localStorage
- **R&D Bonus** — max bonuses from a fully researched R&D tree, by pilot class, ST weight class and weapon type
- **Features** — every R&D feature (pilot / ST / weapon), split by pilot class, ST weight class and weapon R&D tree, with port, effect and unlock cost
- **Banner List** — every pilot and ST gacha banner up to v3.7, by patch, with dates, featured/selectable units and New/Rerun tags; banners not yet in the game data (v2.6+) are listed as upcoming debuts without dates; built from the mined game tables by `scripts/build_banners.py`; clicking a banner's art plays its animated version when the pool has one (`js/gacha-fx.js`), else shows the still image
- **Bosses** — every Armed Conquest and Clearance Ops boss once, A–Z, listing each season/chapter stage it's in (linked) and the ST it fields there
- **Effects** — in three sub pages, Buffs (`effects/buffs/`, also `effects/`), Debuffs (`effects/debuffs/`) and Other effects (`effects/other/`), by the game's own type (EffectType in ActorBufInfo, else its Enhance/Weak category; neither, or not in the global client, is Other): every effect keyword of the glossary plus the effects only boss skills explain (tagged Boss), one per name (same-name ones merged, with any differing wording kept as a variant), A–Z with numbered versions joined by a bar, searchable and filterable by carrier type; clicking a row opens a popup of every pilot, ST, weapon, backpack and boss that carries it and through which skill (Talent, Neural Link, Neural Drive partition, summon/form skill, module, weapon passive, backpack skill, or boss skill with its AC/CO stages linked); built by `scripts/build_effects.py`, fetched when the page first opens
- **Armed Conquest** — boss line-ups of every Armed Conquest season with HP per difficulty; each season has its own page (`armedconquest/<season>/`) listing every boss's skills from the mined DB, plus what the Armed Conquest guide adds for AC1–10 (skill cards with effects, buffs, minions, bounties, Extreme modifiers, clues)
- **Clearance Ops** — boss line-ups, HP and turn limit of every Clearance Ops chapter (1–17); each chapter has its own page (`clearanceops/<chapter>/`) listing every boss's skills from the mined DB, plus the chapter's companions (Black Widow in CO1)
- **Expansion Ops** — the game's menu of side modes: a card for each of Elite Battle, Simulated Battle, Memory Storm and Frontier Trial below. Those four aren't in the sidebar; their pages set `nav: 'expansionops'` so its entry stays highlighted, and `scripts/build_pages.py` lists them in `HUB_ROUTES` so their folders are still generated.
  - **Elite Battle** — every Elite Battle chapter as its picture, opening its own page (`elitebattle/<chapter>/`) with its stages' and their their victory/defeat and star conditions, achievements (with each one's reward) and clear rewards, and each chapter's 6/12/18-star rewards; built from the global client's tables by `scripts/build_elite.py`, fetched when the page first opens
  - **Simulated Battle** — every Simulated Battle chapter's stages with their modifiers (and which side each affects), victory/defeat conditions (each battle's, for a Chain Sim), the chip algorithm a first clear unlocks, and clear rewards; built from the global client's tables by `scripts/build_sim.py`, fetched when the page first opens
  - **Memory Storm** — the ST-parts mode: what each score tier gives on a first clear, a bonus run and a normal run, the A-/B-grade part pool with its rates, and every season's S-grade (SSR) STs, with its patch and when it opened (seasons not yet on global from the CN client, names fan-translated), then Endless Mode: its victory/defeat conditions and scoring, and each stage's dates and modifiers (for your team or the enemies); built from the global and CN clients' tables by `scripts/build_storm.py`, fetched when the page first opens
  - **Frontier Trial** — every stage (ST part materials, then R&D materials) with what unlocks it, its turn limit, both phases' victory and defeat conditions and each grade's (Pass to SSS) condition, first-clear rewards and repeat-run rewards; a floating toggle picks the formation type (Light, Medium, Heavy or Mixed) the repeat rewards are shown for. Event-time bonus drops are left out
- **Covert Phantom** — Border Conflict's roguelike mode, in tabs. Areas, with a difficulty toggle on the right (30–70, Max) as on an Armed Conquest season: every area's bosses (each tier with its foe, battle, enemies and rewards) and the battles its nodes can roll, with each battle's enemies (their pilot, ST and level, which can be captured, which join mid-battle) and victory/defeat conditions, and Max's Alert Levels with their fixed and optional modifiers. Tech Tree: the units top to bottom, each row under the row it unlocks after, with cost and currency per level. Pilot Masteries: the skills sold during a run, with each pilot's avatar. Achievements: the mode's achievements with their rewards; built from the global client's tables by `scripts/build_covert.py`, fetched when the page first opens
- **Refactor-in-Crisis** — the Chronicles mode played through two protagonist pilots: how Data is earned and the Data each Resolution Degree (RD) takes, then every theme as its picture (CN-only ones too, their text fan-translated) with its protagonists and when it opened (global, CN and the CN patch), each opening its own page (`refactorincrisis/<slug>/`) with tabs: each protagonist's RD perks (with the buffs they name that the glossary lacks) and the ST they fight in, the three endings by which protagonists reach RD 20, the ten stages (Chaotic Blocks with Resolution Tiers, Regular Blocks, the Final Battle with its Chaos Index: each tier's enemy bonus, Data and unlock; victory/defeat conditions; every unit the map places by side, with rank, Data and reinforcements) and the missions with their rewards; the store is on the Shops page. Built from the global and CN clients' tables by `scripts/build_crisis.py`, fetched when the page first opens
- **DMG Calc (Beta)** — standalone page at `dmgcalc/` (linked from the Calculator page): the mined Damage Bench, comparing two setups' damage per attack and attacks to kill against a boss; saved loadouts stay in the browser (localStorage)
- **Glossary** — shared keyword/tooltip engine (buffs, skills, terrain, jump-links) used across all pages
- Table-based data — all text and stats live in `data/db/` (one JSON table per entity); the deploy workflow compiles them, so an edited table goes live on push

## Project structure

```
index.html                        # Entry point
dmgcalc/                          # DMG Calc (Beta), a standalone page: index.html (markup, kept by hand), bench.js/css (generated)
css/style.css                     # All styles
js/
  app.js                          # Path/hash router, nav (incl. "Misc." dropdown), version badge
  glossary.js                     # Keyword/tooltip engine shared by all pages
  pages/
    home.js                       # Landing page
    pilots.js                     # Pilots listing + detail page
    sts.js                        # STs listing + detail page
    weapons.js                    # Weapons listing + detail page
    backpacks.js                  # Backpacks listing + detail page
    accessories.js                # Accessories listing
    modules.js                    # Modules listing + detail page
    dispatch.js                   # Dispatch page (Dispatch Table tab + tabs shell)
    dispatchcalc.js               # Dispatch Calculator tab of the Dispatch page
    exskills.js                   # EX Skills reference
    ststats.js                    # ST stats comparison table
    builder.js                    # Mech loadout builder
    rdbonus.js                    # R&D Bonus (max R&D bonuses) tables
    features.js                   # Features (R&D features) listing
    story.js                      # Story (world settings + chapters + event stories + Border Conflict)
    bosses.js                     # Armed Conquest, Clearance Ops and Bosses
    effects.js                    # Effects (Buffs, Debuffs, Other effects)
    expansionops.js               # Expansion Ops (hub for Elite Battle, Simulated Battle, Memory Storm and Frontier Trial)
    elitebattle.js                # Elite Battle
    simulatedbattle.js            # Simulated Battle
    covertphantom.js              # Covert Phantom
    refactorincrisis.js           # Refactor-in-Crisis
    memorystorm.js                # Memory Storm
    frontiertrial.js              # Frontier Trial
scripts/                          # Every build script; run them from the repo root (python3 scripts/<name>.py)
  compile.py                      # Builds the page bundles from data/db/ (see below), then runs generate-index-maps.py
  stamp_versions.py               # Adds ?v=<file hash> to index.html's local CSS/JS URLs so browsers don't keep stale copies after a deploy (run in CI before build_pages.py; don't commit its output)
  build_pages.py                  # Generates per-route/per-item pages and sitemap.xml (gitignored; run in CI)
  page_content.py                 # The static text build_pages.py puts in those pages for search engines and AI crawlers
  check_skins.py                  # Fills each pilot's skin letters in data/db/pilots.json from the assets repo's half-body portraits
  extract-chain-traits.py         # → data/accessories/chain-traits.js/json (ChainTraitsData, SSR TAs/RAs + blocked pairs from the mined DB)
  generate-index-maps.py          # → data/builder/index-maps.js/json (BuilderIndexMaps)
  extract-bench.py                # → data/dmgcalc/bench-data.js (BenchData) + dmgcalc/bench.js/css, from the global master DB's bench catalog and the bench template
  build-icons.py                  # → data/dmgcalc/bench-icons.js (BenchIcons, the DMG calc's dropdown icons)
  build_features.py               # → data/features/features.json/js (FeaturesData, every R&D feature from the mined DB, for the Features page)
  build_rd_totals.py              # → data/rd/rd-totals.json/js (RDTotalsData, max R&D bonuses from the mined DB, for the R&D Bonus page and DMG calculator)
  build_maps.py                   # → data/maps/maps.json/js (MapsData, the "View map" popup on Armed Conquest season, Clearance Ops chapter and event pages; loaded on first open): every AC stage's battle map per difficulty, every CO chapter's map per route and every event battle stage's map per difficulty (`ev-<level ID>`; story-only stages with no units are left out) (the start-of-battle choice: its deploy slots, units and reinforcements; chapters from bosses.json), from the global client's bundles (gameboard_abs: grid and terrain; battlescene_abs: placed units, deploy slots and limit, scene objects, camera) and stats.db (names, footprints, BattleSceneAction for reinforcements: tile, and when, from a turn/blackboard simulation or the triggering event); exports missing unit icons into the assets repo (commit and push them there); run before build_bosses.py and build_events.py, which add each AC stage's, CO chapter's and event stage's map IDs
  build_bosses.py                 # → data/bosses/bosses.json/js (BossesData: line-ups and HP from bench-data.js, AC and CO boss skills from the mined DB, CO chapter blurbs and turn limits, and each CO boss's and AC stage's drops (build_drops.py) from the game tables, AC merged with ac-guide.json; every [Term] a skill uses gets an explanation under it, from the stage, the DB, the glossary or another stage of the season, and any it can't explain are printed)
  build_effects.py                # → data/effects/effects.json/js (EffectsData, the Effects page): glossary effect keywords + boss-only effects (bosses.json), one per name (merged by comparing the mined EN DB's buffs.description; differing texts kept as variants; EXCLUDE drops some by name), kind from the global client's ActorBufInfo (RebuildGameUpdate/out/stats.db), carriers from the <buf ID> tags in the compiled pilot/ST/weapon/backpack bundles and from boss skills by [Name]; run after compile.py and build_bosses.py, and before build_pages.py (its sub pages' preview text counts them)
  build_drops.py                  # boss drops from stats.db (no odds, those are server-side): CO boss → weapons/items it can drop (DungeonLevelInfo → ItemDropInfo) and the SSR accessories its weapons come with, with how many weapons carry each (WeaponEntryDropInfo.DropEntry4ClientShow → the weapon's "Accessory Collection" item, as the game shows it); AC stage → per difficulty, every clear's and first clear's drops and each bounty's reward (RaidDungeonLevelInfo; only AC1 drops weapons, later seasons give medals/handbooks/vouchers); run alone to print them. Drop weapon icons are in the assets repo's data/weapons/icons/<type>/ (Knuckles: KN/)
  build_voice.py                  # pilot voice lines from stats.db → data/pilots/voice.js (PilotVoiceData, the pilot page's Voice Lines tab): each pilot's lines (voice scheme → ConfigDataPilotVoiceInfo; the in-game voice gallery's first, in its order), grouped by skin (ConfigDataPilotSkinInfo), with their transcript, the pilots/ST a line needs (PilotBond: team/target/enemy identities → the wiki pilots carrying them, or an ST) and which languages have audio (voice-audio.json); English and Chinese voice actors (ConfigDataCharacterVoice). CN-only pilots: lines and Chinese voice actor from the CN tables, no transcripts. Audio no table row plays is listed as Unused. Run extract_voices.py first
  extract_voices.py               # every wiki pilot's voice lines from the game's Wwise banks (Resave/Wwise/<English|Japanese|Chinese>/Pilot_<ID>[skin letter].bnk, or a newer copy the game downloaded into its cache) → voices repo <lang>/<pilot ID>/<event>.mp3, and data/pilots/voice-audio.json (pilot → event → language → Wwise source ID). Events are named by their FNV-1 hash from the global/CN tables' WwiseVoiceEventName. Placeholder banks (CN-only pilots in English, some in Japanese) are skipped. Needs vgmstream-cli and ffmpeg (PATH, or VGMSTREAM / FFMPEG); skips lines already extracted from the same source unless --force
  build_links.py                  # each pilot's Link tab from the CN client's stats.db → data/db/pilot_links.json: Storm Particle Tide aptitude (ConfigDataPilotInfo), whether the pilot has the Resonance Interface board (PilotAdvancedLinkList*), and its Link (ConfigDataLinkPilotInfo, parsed from the raw row: effect per level, activation cost, the three conversations answered in order). Link text stays Chinese; effect names translated in the script. Run compile.py after
  build_lore.py                   # pilot and ST lore from stats.db → data/db/pilot_lore.json, mech_lore.json. Pilots: the Profile screen (affiliation, blood type, height, pilot-specific fields like Ada's Hobbies; ConfigDataPilotResumeInfo), the long introduction (ConfigDataPilotArchivesInfo) and the four Skynet anecdotes with their closing remark (ConfigDataSkynetPilotAnecdoteInfo). STs: manufacturer and the four Skynet anecdotes (ConfigDataSkynetWapSuit*; suit ID = first 4 digits of the Body part ID). Global, plus v2.6+ pilots and STs from the CN client in Chinese (`cn`; pilot profile fields in global's English where another pilot has the same text, ST manufacturers where global has them; an ST's introduction is then the CN flavor text). Run compile.py after
  build_paint.py                  # each ST's default paint from stats.db → data/db/mech_paint.json (Color Scheme tab): plan 1 + suit ID + 01 (ConfigDataWapPaintingPlanInfo) → its template's dye colors per part and zone, the weapons and backpack taking the shared "Original Plan" (2000001/2000002); color names from ConfigDataWapPaintingColorInfo. STs Global lacks come from the CN client (`cn`; colors in global's English where global's Chinese matches). Run compile.py after
  build_story.py                  # → data/story/story.json/js (StoryData, the Story page): chapters with their date (WorldMapTimePointInfo, XC = New Era) and stages (WorldMapChapterInfo → WorldMapWayPointInfo: main stages, encounters, Critical Operation, side missions) with each stage's rewards (RewardDropId, resolved like build_drops.py; pilots and STs linked by ID), event stories (PlotActivityInfo → level groups → PlotActivityLevelInfo, rewards per difficulty from PlotActivityLevelBattleInfo; reruns merged; run dates from OperationalActivityInfo), each main/event stage's cutscenes (Start/EndDialogID → ConfigDataDialogueInfo lines, with the game's skip summary; the lines in data/story/dialogue/<ch-ID|ev-ID>.js, one per chapter/event, fetched when a cutscene is opened), Border Conflict's story (ConfigDataRoguelike*: bosses, encounters, discoveries; deduplicated across difficulties), and the Skynet encyclopedia's Geography, Factions, Events (shown as Incidents) and Items (ConfigDataSkynetWikipedia*; Characters left out). Global only. Its item icons are extracted by extract_item_icons.py
  build_elite.py                  # → data/elite/elite.json/js (EliteData, the Elite Battle page): chapters (EliteBattleChapterInfo) with their star rewards, and stages (EliteBattleLevelInfo) with energy cost, daily runs, clear rewards (RewardDropId, resolved like build_story.py) and, from the stage's battle map (BattleMapInfo), its victory/defeat text, three star conditions and achievements (BattleAchievementInfo, each with its reward). Global only
  build_sim.py                    # → data/sim/sim.json/js (SimData, the Simulated Battle page): chapters (SimulationBattleLevelGroupInfo) with their chip algorithm (SimulationBattleRankInfo), and stages (SimulationBattleLevelInfo) with their modifiers (SimulationBattleBuffInfo, matched to the side and battle they apply to through the battle maps' global buffs), each battle's victory/defeat text and energy, the chip algorithm pool a first clear unlocks and clear rewards (LevelDropReward, resolved like build_story.py). Global only
  build_covert.py                 # → data/covert/covert.json/js (CovertData, the Covert Phantom page): difficulties (RoguelikeDifficultyInfo), areas (RoguelikeRegionInfo; sibling areas that differ only in layout merged) with the battles of their nodes (RoguelikeActionGridInfo → RoguelikeLevelInfo) and their boss groups (RoguelikeBossInfo → BossLevelPoolInfo, each tier's supply box listed as its currencies per difficulty), each battle's enemies from the map (BattleSceneActor; per-difficulty versions from RoguelikeActorInfo.DifficultyOfActorIdList), Max's Alert Levels (RoguelikeDifficultyGradientInfo, RoguelikeTag*), the tech tree (RoguelikeTechnologyUnit) pilot masteries (RoguelikePilotExclusiveSkillInfo) and achievements (QuestInfo, QuestType_RoguelikeHighestDifficulty, with rewards). Global only
  build_storm.py                  # → data/storm/storm.json/js (StormData, the Memory Storm page): seasons (ChipsDungeonLevelInfo, the game's ChipsDungeon) with open date (CommonFuncOpenTimeInfo; far-future = not on global), energy costs, score tiers (ChipsDungeonGradeScoreInfo: first-clear, bonus and normal drops, resolved like build_story.py) and the bonus run's part pool (ChipsDungeonBonusRewardContentInfo: parts per run, A/B rates, S/A/B ST lists); daily bonus cap from ConfigableConst ChipsDungeonMaxBonusRewardTimes. A season only in CN (mined/cn) is added with its name and description from FAN in the script (fan translations, checked against the CN name); each season's version is the CN patch it opened with (the last CN patch whose first debut banner started on or before it, read as build_banners.py does). Endless Mode (ChipsDungeonEndlessLevelInfo, global only): dates, victory/defeat text, scoring (PointsSettlementInfo) and modifiers (the battle map's BattleMapGlobalBufInfo → ActorBufInfo)
  build_crisis.py                 # → data/crisis/crisis.json/js (CrisisData, the Refactor-in-Crisis page): themes (ProtagonistPilotChallengeThemeInfo, the game's ProtagonistPilotChallenge) with open dates and CN patch, protagonists' RD perks and Data curve (ProtagonistPilotLevelInfo, perk buffs from ActorBufInfo), support units, endings (ProtagonistEndAVGInfo), stages (ProtagonistPilotChallengeLevelInfo: map conditions, DifficultyInfo tiers, units from BattleSceneActor with TargetExpInfo ranks) and missions (QuestList, worded from their conditions; Reconstruction Logs and medals). Themes on global from the global client; the rest from the CN client (needs its BattleSceneActor: `MECHA_REGION=CN extract_maps.py`), their text from the global row with the same ID, else a translation memory of CN/global row pairs (numbers templated), else data/crisis/fan.json (CN text → English); anything else stays Chinese and is printed
  build_frontier.py               # → data/frontier/frontier.json/js (FrontierData, the Frontier Trial page): stages (ScoringLevelInfo, the game's "Scoring" levels) with unlock (Permit, story stage), turn limit, both phases' conditions and each grade's (BattleGradeInfo), first-clear rewards per grade and repeat rewards per grade and formation type
  build_crafting.py               # Workshop recipes from stats.db → `crafting` in data/db/weapons.json and backpacks.json, and the crafted materials (blueprints, Arsenal Handbooks, Bounty Medals) in materials.json: Backpack Crafting (BackpackMakingFormulaInfo, also Adjudicator/Sugar-Coated Destroyer) and Arms Production (ItemExchangeBlueprintInfo: UR weapon ← Bounty Medals, SSSR ← UR + Arsenal Handbooks, Special backpack blueprints ← Handbooks + Medals). Global only; v2.6+ rows keep theirs. Run compile.py after
  build_intake.py                 # after a CN update: a translation intake form (data/intake/) for each CN pilot/ST the wiki doesn't have, from the mined CN client (mined/cn/mecharashi.db + out/stats.db), with IDs, icons, stats and modules filled in and an EN line under each new Chinese text (see data/README.md "Intake forms")
  build_item_intake.py            # after a CN update: the same intake forms for each new signature weapon (with its UR version and Arms Production recipe) and crafted backpack (with its Backpack Crafting recipe and any new materials)
  take_translations.py            # after a global update: the official English text of a version's pilots/STs/weapons/backpacks (+ their skills, modules, glossary terms) in place of the CN-era translations; renames carry over to weapon `pilot` links and the pages' release order
  update_cn.py                    # pipeline after a CN client update: mine the CN master DB → banner list + CN banner art + new mechs' animated banners → intake forms (build_intake.py, build_item_intake.py)
  set_global_version.py           # after build_banners.py: the version global is on (the newest whose banners have opened, or --version) → prints its banner timeline, sets GLOBAL_VERSION in js/app.js (its units lose the CN-text warning), starts the Dispatch Calculator's DCALC_PATCHES at it on its first banner's day, and checks data/dispatch.json against the client's dispatch pool
  update_global.py                # pipeline after a global (EN) client update: mine the master DB → take_translations.py → crafting → bench data, chain traits, features, R&D, AC bosses + drops (`build_bosses.py --keep-co`), banners → set_global_version.py → lore, story, events, Simulated Battle, Covert Phantom, Memory Storm → item icons + banner art + event pictures + new mechs' animated banners → compile.py
                                  # Clearance Ops, Elite Battle and Frontier Trial get no new content (none in the CN client either), so it leaves them out; rebuild them by hand with build_bosses.py (no --keep-co), build_elite.py, build_frontier.py
  build_gacha_fx.py               # animated recruitment banners (gacha FX) for every mech pool and S-rank pilot pool → assets repo data/gachafx/ (<wap>.json effect data, cards/<wap>.webp, fx/ textures, manifest.json, gacha-fx-engine.js player; pilots the same under pilots/, keyed by pilot ID, with their own fx/), by running the git-ignored pipeline in data/screenshots/animation-sample/6_pipeline/ (read its README.md): Global client's build, CN's for pools Global lacks; refuses to copy if a mech pool has ⚠, leaves out (and lists) pilot pools with ⚠; --skip-build copies the last build; --new-only (run by update_global.py and update_cn.py) builds and adds only the pools the assets repo doesn't have yet, plus CN-built ones Global now has, leaving the rest untouched
  extract_item_icons.py           # the drop items' icons (bosses.json), crafting materials' (materials.json `item_icon`) and story rewards' (story.json chapters and events; pilot chips' and medals' from their own icon bundles) from the game's itemtype bundles (newest copy, installed or downloaded) → assets repo data/items/, and the Story page's Border Conflict foes' busts (uipiloticons bundles) → data/unlisted/pilot_images_half/; game folder and bundle key from MRT_FieldWiki's settings.py; skips icons already there unless --force. Annihilation Vouchers show their boss's portrait instead
data/
  db/                             # Source tables: pilots, pilot_lore, pilot_neurons, neural_partitions, skills, mechs, mech_lore, mech_parts, modules, weapons, backpacks, materials (see data/README.md)
  intake/                         # translation intake forms for new CN pilots/STs, from build_intake.py
  pilots/                         # compiled.js/json (PilotsData); lore.js (PilotLoreData, fetched by the pilot page's Lore tab); voice.js (PilotVoiceData, fetched by the Voice Lines tab); voice-audio.json (extract_voices.py's list of the audio)
  mechs/                          # compiled.js/json (MechsData); lore.js (MechLoreData, fetched by the ST page's Lore tab)
  weapons/                        # compiled.js/json (WeaponsData)
  backpacks/                      # compiled.js/json (BackpacksData)
  modules/                        # compiled.js/json (ModulesData)
  accessories/                    # compiled.js/json; chain-traits.js/json
  builder/                        # index-maps.js/json
  dmgcalc/                        # bench-data.js, bench-icons.js
  features/                       # features.json/js
  bosses/                         # bosses.json/js
  elite/                          # elite.json/js (EliteData, fetched by the Elite Battle page)
  sim/                            # sim.json/js (SimData, fetched by the Simulated Battle page)
  covert/                         # covert.json/js (CovertData, fetched by the Covert Phantom page)
  storm/                          # storm.json/js (StormData, fetched by the Memory Storm page)
  crisis/                         # crisis.json/js (CrisisData, fetched by the Refactor-in-Crisis page); fan.json: fan translations of the CN-only themes' text, read by build_crisis.py
  frontier/                       # frontier.json/js (FrontierData, fetched by the Frontier Trial page)
  story/                          # story.json/js (StoryData, fetched by the Story page); dialogue/ch-*.js, ev-*.js (cutscene lines, fetched when one is opened)
    ac-guide.json                 # transcribed from the Armed Conquest guide PDF (data/screenshots/mined/), plus Extreme modifiers added by hand for AC9–11 and buffs for AC13's (build_bosses.py otherwise takes each stage's Extreme modifiers from the DB's Hell-stage map rules); build_bosses.py prints where it disagrees with the DB; skill `icon`s were matched by image from the guide's screenshots to the assets repo's pilot_skills icons (DB-only skills take a same-named card's icon)
  rd/                             # rd-totals.json/js
  glossary.json                   # → GlossaryData
  dispatch.json                   # → dispatch table data
  exskills.json                   # → ExSkillsData
.github/workflows/deploy.yml      # GitHub Pages deployment on push to main
```

## Pilot detail page

- Full portrait, rank and version badges
- Animated Banner Image button under the portrait, for S-rank pilots whose recruitment banner has an animated version in the assets repo (`data/gachafx/pilots/manifest.json`): a popup plays it with the gacha FX engine over the banner card (`js/gacha-fx.js`, shared with the ST page and the Banner List)
- Occupation icon (from Profession Neuron entry)
- Basic and Upgraded talents with parsed descriptions
- Skills / Neural Drive / Lore / Voice Lines tabs below the portrait (each pilot opens on Skills)
  - Skills — Attack (`EquipmentSkill`), Code (`Order`), Code+Attack (`SpecialAssault`), Passive — with AP and CD stats
  - Neural Drive — Alpha, Beta, Gamma1, Gamma2 partitions with chip slot indicators and activation passives
  - Lore — profile (affiliation, blood type, height, …), introduction and the four stories, from `data/pilots/lore.js`, loaded the first time the tab opens; pilots not on Global yet (v2.6+) show the CN client's text untranslated, with a note
  - Voice Lines — voice actors, then every line with its title, transcript and a play button, with the audio language (English / Japanese / Chinese, remembered in localStorage) chosen at the top; a line only played with certain pilots or in a certain ST says so. Lines are grouped by skin. From `data/pilots/voice.js`, loaded the first time the tab opens (`js/voice.js`); audio from `VOICE_BASE`. Pilots not on Global yet have the Chinese audio only, without transcripts

## ST detail page

- Live portrait (`mechaLive` image)
- Animated Banner Image button under the portrait, as on the pilot page (`data/gachafx/manifest.json`)
- Firepower (from CN data), per-part HP, weight capacity and remaining
- Modules / Lore tabs below the portrait, as on the pilot page (shared code in `js/lore.js`)
  - Modules — level display (`Lv.X/X`) and parsed descriptions (inline `ModuleSlider` preview)
  - Lore — manufacturer, the ST's description (`introduce`) and its four stories, from `data/mechs/lore.js`; STs not on Global yet (v2.6+) show the CN client's text untranslated, with a note

## Weapon detail page

- Stats (ATK, Shield HP, Weight, Range, Grip, Models)
- Paired pilot card linking to `#pilots/<name>`
- Passive skill list with talent-keyword auto-linking back to the owning pilot's talent
- Warning banner for CN-only versions not yet released on Global

## Backpack detail page

- Portrait, quality/weight/version meta, skill card
- "Crafting Material" section listing component items/materials (quantity + composite badge), linking recursively to other backpack detail pages

## Module detail page

- All levels stacked with parsed effect text
- "Carried By" list of STs that innately carry the module, linking to `#sts/<name>`

## Builder (`builder/`)

Mech loadout theorycrafting tool:

- Pick pilot → matching mech → 3 skills + EX skill → weapons (hand/shoulder/back) → backpack → up to 4 modules
- Computes weight budget (mech output − part weight + Power bonuses) and flags overweight builds
- Custom searchable icon dropdowns, hover tooltips, expandable detail panels
- Two-handed weapon auto-mirroring, Raider backpack extra slots, "Ascended Talent" checkbox
- State is encoded into a compact base-11 **Build UID** (via `data/builder/index-maps.json`) embedded in the URL hash — "Copy Build URL" to share, paste a UID to load; supports the legacy UID format

## Data pipeline

### Data tables

Pilot, ST, module, weapon and backpack data lives in `data/db/`: one JSON table per entity, keyed by game ID, holding the final English text. [data/README.md](data/README.md) documents every table and field, and how to add a pilot or ST. The old CN API dumps, `-translation.json` files and scrapers were removed; they are in git history under the tag `pre-db`.

### Compiling

Run the full build from the repo root:

```bash
python3 scripts/compile.py
```

It loads every `data/db/` table, checks that every referenced ID exists (it exits with a list of broken references otherwise), and joins the tables into `data/<kind>/compiled.js`/`compiled.json` for pilots, mechs, modules, weapons and backpacks. Then it compiles `glossary.json`/`dispatch.json`/`exskills.json` and finally runs `scripts/generate-index-maps.py`, which reads the bundles and so must run last.

The deploy workflow runs `compile.py` before `build_pages.py`, so a pushed table edit is deployed even if it wasn't compiled locally. Commit the regenerated bundles anyway, since the local server reads them.

### Editing text

Edit the row in the relevant `data/db/` table (e.g. a skill's text in `skills.json`, a pilot's bio in `pilots.json` → `introduction`) and push. Shared IDs have one row, so a fix to a class-wide skill applies to every pilot that has it.

### Using the mined game database

`data/screenshots/MRT_FieldWiki/source/mecharashi.db` is a SQLite database mined from the **global (EN) client**. Its `about` table records the game build and extraction date; the copy used so far is build `191_ZiLongENA`, extracted 2026-10-11. It holds English names and descriptions, stats, skills, buffs and more. `data/screenshots/*` is gitignored (the file is ~17 MB), so each contributor needs their own copy of the `MRT_FieldWiki` folder at `data/screenshots/MRT_FieldWiki/`. Its `README.md` explains the layout: `source/` holds the database, `RebuildGameUpdate/` the scripts that remake it after a game update, and `working/drafts/` the offline HTML viewers (`Mecharashi_Wiki.html`, `Damage_Bench.html`) built from the same data. The released `Mecharashi_Wiki.html` is at the folder's top level.

Open it with the `sqlite3` CLI, Python's built-in `sqlite3`, or a viewer such as DB Browser for SQLite. Start with the `about` table: it describes every table and the conventions (percentages are fractions, `0.15` = 15%).

**Tables that map onto wiki data**

| Wiki data | DB table | Join on |
|---|---|---|
| Pilot (`data/db/pilots.json`) | `pilots` (name, `full_name`, `bio`), `pilot_stats`, `pilot_skills` | `pilot_id` = wiki pilot ID |
| ST (`data/db/mechs.json`, ID = body part; parts in `mech_parts.json`) | `st_parts` → `sts` (name, `description`), `st_max` | `st_parts.part_id` = wiki ID, then `st_id` |
| Glossary `buf` entries (`data/glossary.json`) | `buffs` (`name`, `description`) | `buff_id` = glossary key |
| Weapons, modules, backpacks, chips, accessories | `weapons`, `modules`, `backpacks`, `chips`, `wep_components` | their own IDs |

```bash
# ST name + description for a wiki mech ID
sqlite3 data/screenshots/MRT_FieldWiki/source/mecharashi.db \
  "select s.name, s.description from st_parts p join sts s using (st_id) where p.part_id = 30030102"
```

**Stat conventions (verified against the wiki)**

- Pilot stats on the wiki = potential 5 + Bionic Computer neurons: `(pilot_stats.<attr> at potential 0 + neural_<attr>) × 1.10`. DB column names differ: Combat = `melee`, Shooting = `ranged`, Tactics = `tactical`, Engineering = `mechanics`.
  - Exception: Kaidan, Dana and Grant are ~7.2% above this formula, which doesn't model their quality ascension (A → S). Keep the wiki values for them.
- ST stats on the wiki = the top-grade row of `st_max` (highest `grade_step`). `st_max.arm_hit` is the **left** arm only. For STs whose arms differ (e.g. Dreadtalon, Wolverine), scale the right arm by its `st_parts.base_hit` ratio.

**Rules for updating wiki data from the DB**

- **Global is behind CN.** The DB covers Global only up to **v2.5**: every pilot and ST up to v2.5 is in it, and none from v2.6 on. v2.6–3.2 are CN-only (not on Global yet) and v3.3+ will come with a future extraction, so these keep the wiki's own data, and v3.3+ still need manual entry ([data/README.md](data/README.md)). When joining wiki data to the DB, expect v2.6+ entries to have no match. Don't add new pilots/STs from the DB without deciding to.
- **Never overwrite English text.** To tell Chinese from English, look for CJK characters (`[　-鿿＀-￯]`), not "any non-ASCII": English text often contains em-dashes, curly quotes or accents (Fenrisúlfr).
- **Write changes to the `data/db/` tables.** Pilot bios go in `pilots.json` → `introduction`; ST descriptions go in `mechs.json` → `introduce`; skill text in `skills.json`. Keep the tables' formatting: 2-space indent, `ensure_ascii=False`, trailing newline.
- **Glossary: match by exact buff ID *and* name, via `buffs`.** Don't use the name-keyed `glossary` table: one name there covers many buff IDs, so it hands out the wrong text (e.g. Short Circuit getting Stealth's description, Guts becoming "Guts (Test Use)"). The DB's text is sometimes vaguer than ours (e.g. Guard, Poised, Heroism); keep ours when it's more specific.
- **DB text is plain.** It has no `<color=#F74848>` highlights or `<buf ID=…>` links; re-add them where the existing text had them.
- **Renaming is a separate decision.** The DB uses official global names, which sometimes differ from ours (e.g. Improved Attack → Attack Enhancement). Pages resolve bare `[Name]` references through the glossary name index, so a rename must be applied everywhere the name is used (`js/pages/*.js`, `data/dispatch.json`, `data/shops.js`, weapon `pilot` fields, effect text). Some DB names are internal labels (`Bionic Computer 7`, `EVA-01 Pilot`); don't use those.
- **The DB has no image or icon keys.** Icons still come from the existing files and the assets repo.
- Run `python3 scripts/compile.py` after any change.

**R&D features**

`data/features/features.json` lists every R&D feature from the DB's `rd_features` table, grouped as `pilot` (by class), `st` (Light/Medium/Heavy) and `weapon` (by the R&D tree that unlocks it: Melee, Assault, Ranged, Tactical, Shield; the feature ID's second digit). Regenerate it with `python3 scripts/build_features.py`, which also writes `features.js` for the Features page (Upgrades → Features). For filtering in a loadout picker (e.g. the Builder), each feature has `slots` (the feature ports it fits), `for` (pilot class, or ST weight class / `any`), `weapon_types` (weapon features: the `WeaponType2` codes it affects, `null` = every weapon) and, on Basic features, a `basic` key (a feature and its II version can't be equipped together); `pilot_classes` maps the wiki's pilot `Profession` (Striker, …) to the R&D class (Fighter, …). The script reads the DMG calc's `bench-data.js` for the weapon types and `data/pilots/compiled.json` for the classes. The mined data has no icon field, so the script assigns them: pilot attribute % features by attribute (`ATTR_ICONS`, `Icon_RnD_N_*`; Hybrid Training `E_3031`), ST refits by type and weight class (`ST_ICONS`), and the rest by feature ID (`FEATURE_ICONS`). Some are confirmed, the rest worked out from the icon art (comments in the script say which); a few reuse a pilot passive or module icon (full asset path in `FEATURE_ICONS`). Features only the CN client has (the Shifter tree, Floating Blade Modification) come from the CN DB (`data/screenshots/mined/cn/`) with English text kept in the script (`CN_FEATURES`), and take their icon from the CN client's `ConfigDataRnDExpertiseNodeInfo.Icon`; the page tags them CN.

**R&D totals (for the DMG calculator)**

`data/rd/rd-totals.json` holds the maximum R&D bonuses, i.e. what a fully researched tree gives, exported from the DB's `rd_totals` table. Regenerate it with `python3 scripts/build_rd_totals.py`, which also writes `rd-totals.js` for the R&D Bonus page (Upgrades → R&D Bonus). It is split into:

- `pilot`: by class (Fighter, Guardian, Machinist, Raider, Sniper, Tactician). Flat and % bonuses to the six attributes (`PilotBaseProperty<Attr>Add` / `Multi`).
- `mech`: Light/Medium/Heavy ST, plus a "SS Quality (Prismatic)" version of each. Per-part HP and Armor, Fire value, Dodge and Hit, crit defense.
- `weapon`: by weapon type (`HMG weapons`, `SR weapons`, …). That type's Attack and Hit value (`<Type>AttackAdd` / `HitValueAdd`), plus crit (`ActorWeaponCriticalAppendAdd`).

Each stat is `{ "total": …, "nodes": … }` (`nodes` = how many R&D nodes add up to it). `*Add` stats are flat; `*Multi` stats are fractions (`0.2` = +20%). R&D flat values go in *before* the % bonuses:

```
Pilot attribute = (Lv70 base + neurons + chips + R&D flat) × (1 + potential bonus + R&D %)
```

The individual nodes and features are in the `rd_nodes` and `rd_features` tables if the calculator needs them.

**DMG Calc (`dmgcalc/`)**

The DMG Calc page is the mined Damage Bench, split into files the site serves. The calculation is final, so updates should only bring new data (e.g. new pilots, bosses and Armed Conquest seasons). `update_global.py` refreshes the data in its `data` step; to do it by hand after a new extraction:

1. Rebuild the global master DB (`data/screenshots/MRT_FieldWiki/source/mecharashi.db`) with `rebuild_all.py`; its `benchdata` step writes the bench catalog (table `bench_data`).
2. Run `python3 scripts/extract-bench.py --data-only`. It assembles the catalog as the mined wiki build does (`build_wiki.assemble`: `alias_src` becomes `alias`, `impr_tbl` / `fixed_ids` are dropped, empty `units` / `meta` are added), prunes it, and writes `data/dmgcalc/bench-data.js`: `window.BenchData = {...}` (~1.8 MB, loaded only by this page). Without `--data-only` it also regenerates, from `source/templates/bench_template.html`:
   - `dmgcalc/bench.css`: the template's `<style>` block.
   - `dmgcalc/bench.js`: the template's script, with its `const D = /*__DATA__*/null;` replaced by `const D = window.BenchData;`.

   Both files carry hand edits (Calculate button, rarity filters, icon dropdowns), so normally use `--data-only`. It prints the DB and how many STs, pilots, weapons and targets it took, and warns if `dmgcalc/index.html` is missing an element id the script looks up.

   Then run `python3 scripts/build-icons.py`. It writes `data/dmgcalc/bench-icons.js` (`window.BenchIcons`): an icon for each ST, pilot, weapon, skill, module, feature, backpack, accessory and boss in the bench data, matched by ID or name to the wiki's compiled data. `bench.js` draws dropdowns whose options have icons as a button and list in place of the native `<select>` (`iconSelects`). Items it can't match just show no icon.
3. If it warned, copy the changed markup from the bench template into `dmgcalc/index.html`. That file is kept by hand: it's the bench's markup plus the page title, the "DMG Calc · Beta" heading, the "← Mecharashi Wiki" link and the two `<script>` tags. Don't overwrite it wholesale.
4. Open `dmgcalc/` locally (see Running locally) and check the console for errors, then commit the three generated files.

The bench data covers Global only up to v2.5, so newer pilots, STs and weapons aren't in the calculator yet.

### Running locally

Clone [mecharashi-wiki-assets](https://github.com/thailehuy/mecharashi-wiki-assets) next to this repo (`../mecharashi-wiki-assets`): `build_pages.py` reads its file listing to pick link-preview images (or set `ASSETS_DIR` to point elsewhere). Images themselves load from the live `assets.mecharashi-wiki.cc` even when running locally.

From the repo root:

```bash
python3 scripts/build_pages.py        # generate the per-route/per-item pages
python3 -m http.server 8080
```

Then open `http://localhost:8080/`, or an item page directly, e.g. `http://localhost:8080/pilots/ada/` or `http://localhost:8080/sts/fenrisulfr/`.

- `build_pages.py` is only needed for loading or reloading path URLs like `/pilots/ada/` — without it those 404, since the files only exist after the build. Opening `http://localhost:8080/` and clicking around (or using `#pilots/Ada`-style links) works without it.
- Re-run `build_pages.py` after `compile.py` or after editing `index.html`, since each generated page is a copy of `index.html` filled in from the compiled data.
- `python3 scripts/build_pages.py --clean` removes the generated folders. They're gitignored, so leaving them is harmless — the deploy workflow regenerates them on every push.

### Search engines and AI crawlers

Most AI crawlers don't run JavaScript, and search engines only do so later, so the generated pages don't rely on it:

- **Static text** — `scripts/page_content.py` writes each page's text (entries, tables, links to every item) into its `#app-content`; `js/app.js` replaces it when the app renders. It must only say what the rendered page says. Pilots, STs, weapons, backpacks, modules and bosses reuse the entries of `build_llm_context.py`. Shops, R&D Bonus, Crit & Dodge and Builder only have their summary.
- **Head tags** — own `<title>`, description, canonical URL and schema.org data (page, breadcrumbs) per page, from `build_pages.py`. The Pilots page is the site root, so `pilots/` names the root as its canonical. `updateHead()` in `js/app.js` keeps the title and canonical right as visitors click around.
- **`sitemap.xml`** lists every page with its picture (gitignored, written by `build_pages.py`); `robots.txt` points to it and lets every crawler in; `404.html` is the not-found page.
- **`llms.txt`** links `llms-full.txt` and the same text split by section in `llms/`.

The site root is `index.html` itself, which every other page is copied from. Only the deploy workflow fills it in, with `build_pages.py --root`; don't run that locally, or undo it with `git checkout index.html`.

A new page needs a description in `MISC_DESCRIPTIONS` or `LIST_DESCRIPTIONS` (`build_pages.py` stops without one) and, if it has text of its own, a `list_<route>` / `item_<route>` method in `page_content.py`.

### Link previews

Facebook/Discord don't run JavaScript and ignore the `#...` part of a URL, so the preview card comes from the `og:`/`twitter:` meta tags in each generated page's static HTML. `build_pages.py` writes those per page:

| Page | Preview |
|---|---|
| Pilot / ST / Weapon / Backpack / Module | Item icon (`twitter:card=summary`) + two-line description, e.g. `v3.6 S-rank Tactician (Medium License)` then the basic talent |
| Armed Conquest season (`armedconquest/<season>/`) | Last boss's portrait + `Armed Conquest season 13 (v2.5)` then the bosses by stage |
| Refactor-in-Crisis theme (`refactorincrisis/<slug>/`) | Theme picture + `Refactor-in-Crisis theme 01: Beyond the Scenery` then its protagonists |
| Pages with a summary (Dispatch, EX Skills, Shops, Upgrades, ST/Pilot Stats, Builder, Calculator, Glossary, R&D Bonus, Features, Bosses, All Bosses, Armed Conquest, Clearance Ops, Expansion Ops, Elite Battle, Simulated Battle, Covert Phantom, Refactor-in-Crisis, Memory Storm, Frontier Trial) | Home page image (`Pilot_13038A_half.png`, read from `index.html`'s `og:image`) as a small icon + summary from `MISC_DESCRIPTIONS` |
| Other list pages and the home page | Home page image, large + summary from `LIST_DESCRIPTIONS` |

Previews can't be seen by opening the page in a browser. To check them:

- **Locally:** inspect the generated HTML, e.g. `head -40 pilots/ada/index.html`, and look at the `og:` and `twitter:` lines.
- **After deploy:** paste the link into [Facebook's Sharing Debugger](https://developers.facebook.com/tools/debug/) (use "Scrape Again" to refresh its cache), or into a Discord message. Discord also caches previews for a while.

The `og:url` URLs point at `https://mecharashi-wiki.cc/` (`DEFAULT_SITE_URL` in `build_pages.py`); pass a different root as the first argument to override it. `og:image` URLs are absolute already: our copy on `https://assets.mecharashi-wiki.cc/` (`ASSET_URL` in `build_pages.py`, which must match `ASSET_BASE` in `index.html`) when the assets repo has it, otherwise the game CDN.
