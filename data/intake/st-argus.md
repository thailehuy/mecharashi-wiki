# Argus (阿尔戈斯): placeholders to replace

Added from a screenshot (2026-12) before the game ID was known. When the CN client has Argus:

- ST and part IDs `10990103`/`10990203`/`10990303`/`10990403`: replace in `mechs.json` and `mech_parts.json`
- `wap1099` in `icon`, `mecha_icon`, `portrait_icon`: replace with the real wap ID, and add the art
- Module families `9901` (Hundred-Eye Spectral System, 百眼光谱系统) and `9902` (Rout Module, 溃敌模组): replace with the real ones, and their `Icon_argus_*` icons
- In `data/builder/index-maps.json`, rename the `10990103` (mech) and `9901` (module) keys to the real IDs and keep their numbers, BEFORE running compile.py, so shared Builder links keep working
- Stats: medians of Benxiao, Asteria and Nivequus. Put in the real values and remove `stats_estimated`
- Check version (4.1 is a guess), and the levels cut off in the screenshot: Spectral System Lv.1's 3%, Rout Module Lv.1-2's 4% and 6%
- Add introduction, lore, paint and any Nova Frame modules
- Kassandra (10103186): her Light license is inferred from Argus
