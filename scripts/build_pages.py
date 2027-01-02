#!/usr/bin/env python3
"""Generate a static copy of index.html for every route, e.g. pilots/ada/index.html.

Facebook/Discord link previews don't run JavaScript and ignore the "#..."
part of a URL, so every item needs its own real file whose <head> carries
that item's og:/twitter: tags. Each generated file is otherwise identical to
index.html — it boots the same app, and js/app.js routes from the path.

For search engines and AI crawlers, each page also gets a canonical URL, a
description, schema.org data and its text as static HTML (scripts/page_content.py),
and every page is listed in sitemap.xml.

Run by .github/workflows/deploy.yml before upload; the output folders are
gitignored. Usage:

    python3 scripts/build_pages.py [SITE_URL] [--root]

--root also fills in index.html itself (the deploy workflow only; don't commit that).

SITE_URL is the absolute site root used for og:url/og:image (default: the
site's custom domain). Run `python3 scripts/build_pages.py --clean` to delete the output.
"""

import html, json, os, re, shutil, subprocess, sys, unicodedata
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_SITE_URL = 'https://mecharashi-wiki.cc/'
SITE_NAME = 'Mecharashi Wiki'
CDN = 'https://media.zlongame.com/media/pictures/cn/community/img/gl/gameInfo/'
# Images live in the mecharashi-wiki-assets repo; must match ASSET_BASE in index.html.
ASSET_URL = 'https://assets.mecharashi-wiki.cc/'
# A checkout of that repo, used only to see which images exist. CI makes a
# blobless one (file listing only); locally it's expected next to this repo.
ASSETS_DIR = os.environ.get('ASSETS_DIR', os.path.join(ROOT, '..', 'mecharashi-wiki-assets'))
DESCRIPTION_LIMIT = 300

RANK_LABEL = {'SSSR': 'Special', 'UR': 'Composite', 'SSR': 'S-rank', 'SR': 'A-rank', 'R': 'B-rank'}
MODULE_CATEGORY_LABEL = {
    'PropertyS':   'Standalone Module',
    'GeneralSuit': 'Innate ST Module',
    'SuitS':       'Producible Module',
}
# Mirrors WEAPON_ICON_FOLDER in js/pages/weapons.js.
WEAPON_ICON_FOLDER = {
    'Blade': 'AB', 'Buckler': 'SS', 'Flamethrower': 'FT', 'Funnel': 'CT',
    'HeavyMachineGun': 'HMG', 'HeavySniper': 'SR', 'LightSniper': 'LR',
    'MachineGun': 'MG', 'Missile': 'ML', 'PileBunker': 'PB', 'RailGun': 'RG',
    'Rocket': 'RL',
}


def slugify(s):
    """Must match slugify() in js/app.js."""
    s = ''.join(c for c in unicodedata.normalize('NFKD', s) if not unicodedata.category(c).startswith('M')).lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


_terrain_names = None


def terrain_name(tid):
    """Mirrors the <terrian> lookup in js/glossary.js (incl. its TERRAIN_NAMES)."""
    global _terrain_names
    if _terrain_names is None:
        _terrain_names = {'4003081': 'Burning Terrain', '3014501': 'Sentry Zone', '4011081': 'Funnel Field'}
        _terrain_names.update({k: v['name'] for k, v in load('data/glossary.json').get('terrain', {}).items() if v.get('name')})
    return _terrain_names.get(tid, 'Terrain')


def plain(text):
    """Game rich text (<color>, <buf>, <skill>, ...) → one line of plain text."""
    # Terrain tags are self-closing — the name comes from the glossary.
    text = re.sub(r'<terr(?:ian|ain) ID=(\d+)\s*/>', lambda m: f'[{terrain_name(m.group(1))}]', text or '')
    text = re.sub(r'<[^>]+>', '', text)
    return re.sub(r'\s+', ' ', text).strip()


def truncate(text, limit=DESCRIPTION_LIMIT):
    if len(text) <= limit:
        return text
    return text[:limit - 1].rsplit(' ', 1)[0].rstrip(',.;:') + '…'


def load(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return json.load(f)


_asset_files = None


def asset_files():
    """Paths of every file in the assets repo. Read from git (not the working
    tree) so a blobless, no-checkout clone is enough."""
    global _asset_files
    if _asset_files is None:
        if not os.path.isdir(os.path.join(ASSETS_DIR, '.git')):
            sys.exit(f'Assets repo not found at {ASSETS_DIR} — clone mecharashi-wiki-assets there or set ASSETS_DIR')
        out = subprocess.run(['git', '-C', ASSETS_DIR, 'ls-tree', '-r', '--name-only', 'HEAD'],
                             check=True, capture_output=True, text=True).stdout
        _asset_files = set(out.splitlines())
    return _asset_files


def local_or_cdn(local_path, cdn_url):
    """Our own copy (on the assets site) if present, else the game CDN URL —
    same order the pages use."""
    if local_path in asset_files():
        return ASSET_URL + quote(local_path)
    return cdn_url


def skill_line(skill):
    if not skill or not skill.get('name'):
        return ''
    effect = plain(skill.get('SpecificEffects', ''))
    return skill['name'] + (': ' + effect if effect else '')


def join(*parts):
    return ' '.join(p for p in parts if p)


# ── Items ─────────────────────────────────────────────────────────────────────
# Each yields (route, param, title, description, image). `param` is what the
# page's render() expects — must match DETAIL_PARAMS in js/app.js.

def pilots():
    for p in load('data/pilots/compiled.json')['pilots']:
        icon = p['PortraitHeroIcon']
        # e.g. "v3.6 S-rank Tactician (Medium License) ", then the basic talent
        # on its own line. The trailing space keeps it readable where the line
        # break gets collapsed (Facebook).
        license = p.get('AllowedMechaDriveList_DriveAllowedList')
        meta = join(
            p.get('version') and 'v' + p['version'],
            RANK_LABEL.get(p.get('quality'), ''), p.get('Occupation'),
            license and f'({license} License)',
        )
        yield ('pilots', p['PilotName'], p['PilotName'] + ' — Pilot',
               meta + ' \n' + skill_line(p.get('Talent0_2Ability')),
               local_or_cdn(f'data/unlisted/pilot_images_half/{icon}.png', CDN + f'characterHalf/{quote(icon)}.png'))


def mechs():
    for m in load('data/mechs/compiled.json')['mechs']:
        # Same layout as pilots: "v1.2 S-rank ST (Medium License) ", then
        # "FP: 1098 / Hit: 1794 / Weight: 1810" — the numbers the ST page shows
        # (Firepower, R-Arm Hit, Remaining weight).
        meta = join(
            m.get('version') and 'v' + m['version'],
            RANK_LABEL.get(m.get('quality'), ''), 'ST',
            m.get('type') and f'({m["type"]} License)',
        )
        parts = m.get('parts') or []
        r_arm = next((p for p in parts if p.get('position') in ('右臂', 'R-Arm')), {})
        remaining = int(m.get('output') or 0) - sum(int(p.get('aircraftWeight') or 0) for p in parts)
        stats = ' / '.join(x for x in [
            f'FP: {m.get("manjiFirepower") or m.get("fire")}',
            r_arm.get('Hit') and f'Hit: {r_arm["Hit"]}',
            f'Weight: {remaining}',
        ] if x)
        yield ('sts', m['name'], m['name'] + ' — ST',
               meta + ' \n' + stats,
               local_or_cdn(f'data/unlisted/mechs/Icon/{m["type"]}/{m["icon"]}.png', CDN + f'mecha/{quote(m["icon"])}.png'))


def weapons():
    for w in load('data/weapons/compiled.json')['weapons']:
        if w.get('quality') != 'SSSR' or not w.get('version'):
            continue
        # "v1.6 Erisa's signature ", then the first passive on its own line
        # (trailing space: see pilots()).
        meta = join('v' + w['version'], w.get('pilot') and w['pilot'] + "'s signature")
        passive = (w.get('PassiveSkill') or [None])[0]
        # Mirrors weaponIconSrc() (incl. WEAPON_ICON_OVERRIDE) in js/pages/weapons.js.
        icon = {'10215123': 'Icon_weapon_10200501'}.get(w['ID'], w['icon'])
        yield ('weapons', w['name'], w['name'] + ' — Weapon',
               meta + ' \n' + skill_line(passive),
               local_or_cdn(f'data/weapons/icons/{WEAPON_ICON_FOLDER.get(w["type"], "")}/{icon}.png', CDN + f'weapons/{quote(icon)}.png'))


def backpacks():
    for b in load('data/backpacks/compiled.json')['backpacks']:
        # Weapon layout: "v3.6 Strider (Light ST, Weight 150) ", then the skill
        # on its own line. Only Special backpacks have a version. No rarity here;
        # it's in the title, since names repeat across tiers.
        fit = ', '.join(x for x in [
            b.get('AssemblableAirmenType') and b['AssemblableAirmenType'] + ' ST',
            b.get('weight') and f'Weight {b["weight"]}',
        ] if x)
        meta = join(b.get('version') and 'v' + b['version'], b['name'], fit and f'({fit})')
        yield ('backpacks', b['name'] + '/' + b['quality'], f'{b["name"]} ({RANK_LABEL.get(b["quality"], b["quality"])}) — Backpack',
               meta + ' \n' + skill_line(b.get('skill')),
               ASSET_URL + quote(f'data/backpacks/icons/{b["icon"]}.png'))


def module_icon_folder(icon):
    """Modules reusing a pilot passive's icon (Icon_skill_*) take it from the
    pilot skill icons, as the pages do."""
    return 'pilot_skills' if icon.startswith('Icon_skill_') else 'mech_modules'


def modules():
    for mod in load('data/modules/compiled.json')['modules'].values():
        levels = mod.get('levels') or {}
        top = str(mod.get('maxLevel', ''))
        effect = plain(levels.get(top, ''))
        # Weapon layout: "Cutter Mod (Standalone Module) ", then the max-level
        # effect on its own line. Modules have no version.
        meta = f'{mod["name"]} ({MODULE_CATEGORY_LABEL.get(mod.get("category"), "Module")})'
        yield ('modules', mod['name'].lower(), mod['name'] + ' — Module',
               meta + ' \n' + (effect and f'Lv.{top}: {effect}'),
               local_or_cdn(f'data/unlisted/{module_icon_folder(mod["icon"])}/{mod["icon"]}.png',
                            CDN + f'skill/{quote(mod["icon"])}.png'))


def ac_seasons():
    data = load('data/bosses/bosses.json')
    for season in data['armed_conquest']:
        # "Armed Conquest season 13 (v2.5) ", then the bosses by stage on
        # their own line (trailing space: see pilots()). Image: the last boss.
        meta = join(f'Armed Conquest season {season["number"]}', season.get('version') and f'(v{season["version"]})')
        names = [st['boss'] for st in season['stages']]
        yield ('armedconquest', season['name'], season['name'] + ' — Armed Conquest',
               meta + ' \nBosses and skills: ' + ', '.join(names),
               ASSET_URL + quote(data['bosses'][names[-1]]['portrait']))


def co_chapters():
    data = load('data/bosses/bosses.json')
    for chapter in data['clearance_ops']:
        # "Clearance Ops chapter 17 ", then the bosses by stage on their own
        # line, as for Armed Conquest. Image: the last boss.
        names = [st['boss'] for st in chapter['stages']]
        yield ('clearanceops', chapter['name'], chapter['name'] + ' — Clearance Ops',
               f'Clearance Ops chapter {chapter["chapter"]} \nBosses and skills: ' + ', '.join(names),
               ASSET_URL + quote(data['bosses'][names[-1]]['portrait']))


def events():
    data = load('data/events/events.json')
    for e in data['events']:
        # "Downfall event (2025-10-16 to 2025-10-30) ", then what its page lists on its own line
        # (trailing space: see pilots()). Image: its picture.
        when = ', '.join(x for x in [
            e.get('rerun') and ('rerun' if e['rerun'] == 1 else f'rerun {e["rerun"]}'),
            e.get('start') and (f'permanent in Chronicles since {e["start"]}' if e.get('permanent') else f'{e["start"]} to {e["end"]}') or 'not yet run on global',
        ] if x)
        stages = sum(len(g['stages']) for g in e['stages'])
        missions = sum(len(g['missions']) for g in e['milestones'])
        items = sum(len(s['items']) for s in e['shops'])
        lists = ', '.join(x for x in [
            f'{stages} stages with their rewards and achievements',
            missions and f'{missions} missions',
            items and f'a shop of {items} items',
        ] if x)
        # A rerun has its own page: say so, or both get the same title.
        name = e['name'] + (f' (Rerun{" " + str(e["rerun"]) if e["rerun"] > 1 else ""})' if e.get('rerun') else '')
        yield ('events', e['slug'], name + ' — Event', f'{e["name"]} event ({when}) \n{lists[0].upper() + lists[1:]}',
               ASSET_URL + quote(f'data/events/{e["image"]}.jpg'))


def stories():
    data = load('data/story/story.json')
    for c in data['chapters']:
        # "Main story Chapter III: Silent Foren River (XC 116, Apr. 01) ", then its stages on their own line. Image: its picture.
        main = sum(1 for st in c['stages'] if st['kind'] == 'main')
        side = sum(1 for st in c['stages'] if st['kind'] == 'side')
        when = f' ({c["date"]})' if c.get('date') else ''
        yield ('story', c['slug'], f'{c["name"]}: {c["title"]} — Story',
               f'Main story {c["name"]}: {c["title"]}{when} \n{main} stages' + (f' and {side} side missions' if side else '') +
               ' with their briefings, cutscenes and rewards',
               ASSET_URL + quote(f'data/story/{c["image"]}.jpg'))
    for s in data['sideStories']:
        yield ('story', s['slug'], f'{s["name"]}: {s["title"]} — Side Story',
               f'{s["name"]}\'s side story: {s["title"]} \n{len(s["stages"])} chapters with their briefings, cutscenes and rewards',
               ASSET_URL + quote(f'data/story/{s["image"]}.jpg'))
    bosses = load('data/bosses/bosses.json')
    seasons = {x['name']: x for x in bosses['armed_conquest']}
    for a in data.get('armedConquest', []):
        # "Armed Conquest season 1 story ", then its stages on their own line. Image: its last boss.
        season = seasons.get(a['name'])
        last = season and bosses['bosses'].get(season['stages'][-1]['boss'])
        n = sum(1 for st in a['stages'] if st.get('slot'))
        yield ('story', a['slug'], f'{a["name"]} — Armed Conquest Story',
               f'Armed Conquest season {a["number"]} story \n{n} stages with their briefings and cutscenes',
               ASSET_URL + quote(last['portrait'] if last else f'data/story/{data["chapters"][0]["image"]}.jpg'))
    # The Story page's sections (js/pages/story.js _sections, scripts/build_story.py SECTIONS).
    image = ASSET_URL + quote(f'data/story/{data["chapters"][0]["image"]}.jpg')
    sections = [('main-story', 'Main Story', 'Every main story chapter with its stages, cutscenes and rewards'),
                ('side-stories', 'Side Stories', 'Each pilot\'s side story (Memory Pieces), chapter by chapter'),
                ('armed-conquest', 'Armed Conquest', 'Every Armed Conquest season\'s prelude and stage cutscenes'),
                ('border-conflict', 'Border Conflict', 'Border Conflict\'s bosses, encounters and discoveries')]
    sections += [(slugify(c['name']), c['name'], f'The Skynet encyclopedia\'s {c["name"]} entries') for c in data['world']]
    for slug, name, desc in sections:
        yield ('story', slug, f'{name} — Story', desc, image)


def elite_chapters():
    data = load('data/elite/elite.json')
    for c in data['chapters']:
        # "Elite Battle chapter 3: Silent Foren River ", then its stages on their own line. Image: its picture.
        stages = c['stages']
        yield ('elitebattle', c['slug'], f'{c["name"]} — Elite Battle',
               f'Elite Battle chapter {c["id"]}: {c["name"]} \n{len(stages)} stages ({stages[0]["code"]} to {stages[-1]["code"]}) '
               'with their conditions, stars, achievements and rewards',
               ASSET_URL + quote(f'data/elite/{c["image"]}.jpg'))


def effect_pages():
    # The Effects page's sub pages (effects/buffs/ ...), each with its count. Image: the site's.
    data = load('data/effects/effects.json')
    with open(os.path.join(ROOT, 'index.html'), encoding='utf-8') as f:
        image = re.search(r'<meta property="og:image" content="([^"]+)"', f.read()).group(1)
    for slug, kind, label in (('buffs', 'buff', 'Buffs'), ('debuffs', 'debuff', 'Debuffs'), ('other', 'other', 'Other effects')):
        n = sum(1 for e in data['effects'] if e['kind'] == kind)
        yield ('effects', slug, label + ' — Effects',
               f'{n} {label.lower()}, with each pilot, ST, weapon, backpack and boss that carries it and through which skill.', image)


def crisis_themes():
    data = load('data/crisis/crisis.json')
    for t in data['themes']:
        # "Refactor-in-Crisis theme 01: Beyond the Scenery ", then its protagonists on their own line. Image: its picture.
        names = ' and '.join(p['name'] for p in t['protagonists'])
        yield ('refactorincrisis', t['slug'], t['name'] + ' — Refactor-in-Crisis',
               f'Refactor-in-Crisis theme {t["id"]:02d}: {t["name"]} \nProtagonists {names}: their Resolution Degree perks, '
               f'{len(t["stages"])} stages with their enemies, missions and endings',
               ASSET_URL + quote(f'data/crisis/{t["image"]}.jpg'))


# ── Output ────────────────────────────────────────────────────────────────────

def route_titles(index_html):
    """Every top-level route → its nav label, taken from the links in index.html."""
    titles = {}
    for route, label in re.findall(r'data-page="(\w+)">(?:<i [^>]*></i>|<svg .*?</svg>)?([^<]+)<', index_html):
        label = html.unescape(label).strip()
        titles.setdefault(route, 'Home' if label == SITE_NAME else label)
    # Generated folders sit next to the site's own files — never clobber those.
    clash = [r for r in titles if os.path.exists(os.path.join(ROOT, r)) and not os.path.isfile(os.path.join(ROOT, r, 'index.html'))]
    if clash:
        sys.exit(f'Route folders would overwrite existing paths: {clash}')
    return titles


# Preview text for the pages under the "Misc." nav group. They reuse the
# home page's og:image, shown small (twitter:card=summary).
MISC_DESCRIPTIONS = {
    'aihelp':     'Download the whole wiki as one text file and ask ChatGPT, Claude or Gemini about it.',
    'dispatch':   'Patch-by-patch schedule of which STs were released in each dispatch group, and a calculator for the day your next dispatch ST completes.',
    'exskills':   'Reference of the universal EX skills for each weapon type.',
    'shops':      'What the Arena Shop and Border FTZ sell, and what each item does.',
    'banners':    'Every pilot and ST gacha banner by patch, with its dates and featured units.',
    'ststats':    'Sortable comparison table of firepower, HP and weight for every S-rank ST.',
    'pilotstats': 'Sortable comparison table of combat stats for every pilot.',
    'builder':    'Theorycraft an ST loadout (pilot, skills, weapons, backpack and modules) and share it as a link.',
    'rdbonus':    'Maximum R&D bonuses for pilots, STs and weapons from a fully researched tree.',
    'features':   'Every R&D feature for pilots, STs and weapons, by class and R&D tree.',
    'critdodge':  "How much crit resist, crit DMG resist and dodge actually do against each weapon type, from the game client's damage formulas.",
    'bosses':     'Armed Conquest, Clearance Ops and every boss: seasons, chapters, HP and skills.',
    'allbosses':  'Every Armed Conquest and Clearance Ops boss, with the seasons and chapters it appears in.',
    'effects':    'Every buff, debuff and other effect, with each pilot, ST, weapon, backpack and boss that carries it and through which skill.',
    'armedconquest': 'Bosses and HP per difficulty of every Armed Conquest season, each with a page of its bosses\' skills.',
    'clearanceops':  'Bosses and HP of every Clearance Ops chapter, each with a page of its bosses\' skills.',
    'calculator':    'Theorycraft and share an ST loadout, compare damage against a boss, and plan when your next dispatch ST completes.',
    'glossary':      'Every buff, debuff and other effect, and the universal EX skills for each weapon type.',
    'upgrades':      'ST and pilot stats tables, maximum R&D bonuses, every R&D feature, and how crit and dodge work.',
    'expansionops':  'Elite Battle, Simulated Battle, Memory Storm and Frontier Trial: every stage, its conditions and rewards.',
    'frontiertrial': 'Every Frontier Trial stage with its grade conditions and first-clear and repeat rewards per formation type.',
    'elitebattle':   'Every Elite Battle stage with its win and star conditions, achievements and rewards.',
    'simulatedbattle': 'Every Simulated Battle stage with its modifiers, win conditions, chip algorithm unlocks and rewards.',
    'covertphantom': "Border Conflict's roguelike mode: every area's bosses and battles by difficulty, Alert Levels, tech tree and pilot masteries.",
    'memorystorm':   "Memory Storm clear drops by score tier, and every season's ST part pool with its SSR STs.",
    'refactorincrisis': "Every Refactor-in-Crisis theme: its protagonists' Resolution Degree perks, endings, stages with their enemies, and missions.",
}


# Pages reached through a hub page (Expansion Ops, Upgrades, Bosses, Glossary, Calculator) instead of the nav,
# so route_titles() doesn't see them.
HUB_ROUTES = {
    'elitebattle':     'Elite Battle',
    'simulatedbattle': 'Simulated Battle',
    'memorystorm':     'Memory Storm',
    'frontiertrial':   'Frontier Trial',
    'ststats':         'ST Stats Table',
    'pilotstats':      'Pilot Stats Table',
    'rdbonus':         'R&D Bonus',
    'features':        'Features',
    'critdodge':       'Crit & Dodge',
    'armedconquest':   'Armed Conquest',
    'clearanceops':    'Clearance Ops',
    'allbosses':       'All Bosses',
    'effects':         'Effects',
    'exskills':        'EX Skills',
    'builder':         'Builder',
}


# Search descriptions of the list pages that keep index.html's large preview picture.
LIST_DESCRIPTIONS = {
    'home':        'An unofficial English wiki for Mecharashi: pilots, STs (mechs), weapons, backpacks, accessories, modules, bosses, banners and events.',
    'pilots':      'Every pilot with their talents, skills, Neural Drive, stats and voice lines.',
    'sts':         'Every ST (mech) with its firepower, part stats, weight and modules.',
    'weapons':     'Every signature weapon with its passive skills and the pilot it belongs to.',
    'backpacks':   'Every backpack by rarity, with its skill, weight and crafting materials.',
    'accessories': 'Every Trigger (TA) and Reaction (RA) accessory, what it does and where it drops.',
    'modules':     'Every ST module with its effect at each level and the STs that carry it.',
    'events':      'Every limited-time event with its dates, story, stage rewards, missions and shop.',
    'story':       'The main story, side stories and Armed Conquest story: stages, briefings, cutscenes and rewards.',
}


def json_ld(data):
    # "</" must not appear inside a <script> block.
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace('</', '<\\/') + '</script>'


def structured_data(site_url, url, name, description, image, crumbs):
    """schema.org data: the page, what it's about, and its breadcrumbs [(name, url)]."""
    page = {
        '@type': 'WebPage', '@id': url, 'url': url, 'name': name, 'description': description, 'inLanguage': 'en',
        'primaryImageOfPage': {'@type': 'ImageObject', 'url': image},
        'isPartOf': {'@type': 'WebSite', '@id': site_url + '#website', 'url': site_url, 'name': SITE_NAME, 'inLanguage': 'en'},
        'about': {'@type': 'VideoGame', 'name': 'Mecharashi'},
    }
    graph = [page]
    if crumbs:
        graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i, 'name': n, 'item': u} for i, (n, u) in enumerate(crumbs, 1)]})
    return json_ld({'@context': 'https://schema.org', '@graph': graph})


def page_html(index_html, depth, title, description, image, url, search_description=None, canonical=None,
              content='', schema='', card='summary', full_title=None):
    """index.html with this page's own head tags, and `content` (scripts/page_content.py)
    where the app will render."""
    out = index_html.replace('<base href="./" />', f'<base href="{"../" * depth or "./"}" />', 1)

    # &#10; keeps line breaks (pilot descriptions) out of the tag indentation below.
    e = lambda s: html.escape(s).replace('\n', '&#10;')
    tags = '\n'.join(x for x in [
        f'<link rel="canonical" href="{e(canonical or url)}" />',
        f'<meta name="description" content="{html.escape(search_description or description)}" />',
        '<meta property="og:type" content="website" />',
        f'<meta property="og:site_name" content="{SITE_NAME}" />',
        f'<meta property="og:url" content="{e(url)}" />',
        f'<meta property="og:title" content="{e(title)}" />',
        f'<meta property="og:description" content="{e(description)}" />',
        f'<meta property="og:image" content="{e(image)}" />',
        f'<meta name="twitter:card" content="{card}" />',
        f'<meta name="twitter:title" content="{e(title)}" />',
        f'<meta name="twitter:description" content="{e(description)}" />',
        f'<meta name="twitter:image" content="{e(image)}" />',
        schema,
    ] if x)
    out = re.sub(r'[ \t]*<(?:meta (?:property="og:|name="(?:twitter:|description"))|link rel="canonical")[^>]*>\n', '', out)
    head = tags.replace('\n', '\n  ') + f'\n  <title>{html.escape(full_title or f"{title} | {SITE_NAME}")}</title>'
    out = re.sub(r'<title>.*?</title>', lambda m: head, out, count=1)
    return out.replace(CONTENT_MARKER, f'<div id="app-content">{content}</div>', 1)


CONTENT_MARKER = '<div id="app-content"></div>'


def sitemap(pages):
    """sitemap.xml of [(url, image or None)]. No <lastmod>: nothing here knows when
    a single page last changed, and search engines ignore dates that are always new."""
    rows = ''.join(
        f'  <url><loc>{html.escape(u)}</loc>' +
        (f'<image:image><image:loc>{html.escape(img)}</image:loc></image:image>' if img else '') + '</url>\n'
        for u, img in pages)
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
            'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + rows + '</urlset>\n')


def write(rel_dir, content):
    path = os.path.join(ROOT, rel_dir, 'index.html')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)


def absolute(site_url, path):
    return path if re.match(r'https?://', path) else site_url + path


def main():
    with open(os.path.join(ROOT, 'index.html'), encoding='utf-8') as f:
        index_html = f.read()
    routes = {**route_titles(index_html), **HUB_ROUTES}

    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--clean' in sys.argv:
        for r in routes:
            shutil.rmtree(os.path.join(ROOT, r), ignore_errors=True)
        if os.path.exists(os.path.join(ROOT, 'sitemap.xml')):
            os.remove(os.path.join(ROOT, 'sitemap.xml'))
        print('Removed generated pages.')
        return

    site_url = (args[0] if args else DEFAULT_SITE_URL).rstrip('/') + '/'
    for marker in ('<base href="./" />', CONTENT_MARKER):
        if marker not in index_html:
            sys.exit(f'index.html is missing {marker} (or already holds a --root build: git checkout index.html)')

    # Imported here because page_content itself imports this file.
    from page_content import Content, INTRO
    content = Content(site_url, routes)

    items = {}   # route -> [(slug, title, description, image)]
    for source in (pilots, mechs, weapons, backpacks, modules, ac_seasons, co_chapters, events, stories, elite_chapters,
                   crisis_themes, effect_pages):
        seen = {}
        for route, param, title, description, image in source():
            slug = slugify(param)
            if not slug or slug in seen:
                sys.exit(f'{route}: slug "{slug}" for {param!r} is empty or collides with {seen.get(slug)!r}')
            seen[slug] = param
            items.setdefault(route, []).append((slug, title, truncate(description), absolute(site_url, image)))
    content.items = {r: [x[:3] for x in rows] for r, rows in items.items()}

    home_image = absolute(site_url, re.search(r'<meta property="og:image" content="([^"]+)"', index_html).group(1))
    root_title = html.unescape(re.search(r'<title>(.*?)</title>', index_html).group(1))
    home_crumb = (SITE_NAME, site_url + 'home/')
    # The Pilots page is the site root (js/app.js DEFAULT_PAGE); pilots/ is a copy of it.
    page_url = lambda r: site_url if r == 'pilots' else site_url + r + '/'
    urls = [(site_url, None)]

    for r, label in routes.items():
        shutil.rmtree(os.path.join(ROOT, r), ignore_errors=True)
        misc = r in MISC_DESCRIPTIONS
        desc = MISC_DESCRIPTIONS[r] if misc else LIST_DESCRIPTIONS[r]
        url = page_url(r)
        search = desc if 'Mecharashi' in desc else f'Mecharashi {label}: {desc}'
        write(r, page_html(
            index_html, 1, label, desc, home_image, site_url + r + '/', search, canonical=url,
            content=content.root() if r == 'pilots' else content.page(r, name=SITE_NAME if r == 'home' else label, description=desc),
            schema=structured_data(site_url, url, label, search, home_image, r != 'home' and [home_crumb, (label, url)]),
            card='summary' if misc else 'summary_large_image',
            full_title=root_title if r == 'pilots' else None if r == 'home' else f'{label} | {SITE_NAME}'))
        if url != site_url:
            urls.append((url, None))

    count = 0
    for route, rows in items.items():
        for slug, title, description, image in rows:
            url = f'{site_url}{route}/{slug}/'
            name, _, kind = title.rpartition(' — ')
            search = truncate(f'{name} ({kind}) in Mecharashi. ' + re.sub(r'\s+', ' ', description))
            write(f'{route}/{slug}', page_html(
                index_html, 2, title, description, image, url, search,
                content=content.page(route, slug, name, re.sub(r'\s+', ' ', description)),
                schema=structured_data(site_url, url, name, search, image,
                                       [home_crumb, (routes[route], page_url(route)), (name, url)])))
            urls.append((url, image))
            count += 1

    urls.append((site_url + 'dmgcalc/', None))
    with open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(sitemap(urls))

    # The site root is index.html itself, the template of every other page, so
    # only the deploy workflow fills it in (don't commit the result).
    if '--root' in sys.argv:
        site = {'@context': 'https://schema.org', '@type': 'WebSite', '@id': site_url + '#website', 'url': site_url,
                'name': SITE_NAME, 'description': INTRO, 'inLanguage': 'en', 'about': {'@type': 'VideoGame', 'name': 'Mecharashi'}}
        write('', page_html(index_html, 0, SITE_NAME, INTRO, home_image, site_url, content=content.root(),
                            schema=json_ld(site), card='summary_large_image', full_title=root_title))

    print(f'Generated {len(routes)} route pages, {count} item pages and a sitemap of {len(urls)} URLs.')


if __name__ == '__main__':
    main()
