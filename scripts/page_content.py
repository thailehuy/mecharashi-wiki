#!/usr/bin/env python3
"""Static page text for search engines and AI crawlers.

Most AI crawlers (and search engines, until they get round to rendering a page)
don't run JavaScript, so without this every page would be an empty shell to
them. build_pages.py puts the HTML built here inside each page's #app-content;
js/app.js replaces it as soon as the app renders the same page for a visitor.

It must only say what the rendered page says too. Pilots, STs, weapons,
backpacks, modules and bosses reuse build_llm_context.py's entries; the other
pages are built from their own data files. Imported by build_pages.py; not a
script of its own.
"""
import html
import re

import build_llm_context as llm
from build_pages import load, slugify, LIST_DESCRIPTIONS, MISC_DESCRIPTIONS

INTRO = ('An unofficial English wiki for Mecharashi, the turn-based tactics game of pilots and STs (mechs): '
         'pilots, STs, weapons, backpacks, modules, accessories, effects, bosses, banners, events, story and game modes.')

# Hub page -> the pages it leads to (they aren't in the sidebar).
HUB_LINKS = {
    'expansionops': ['elitebattle', 'simulatedbattle', 'memorystorm', 'frontiertrial'],
    'upgrades':     ['ststats', 'pilotstats', 'rdbonus', 'features', 'critdodge'],
    'bosses':       ['armedconquest', 'clearanceops', 'allbosses'],
    'glossary':     ['effects', 'exskills'],
    'calculator':   ['builder', 'dmgcalc', 'dispatch'],
}


def esc(s):
    return html.escape(str(s), quote=False)


def t(s):
    """Game rich text -> escaped one-line text."""
    return esc(llm.text(s))


def p(s):
    return f'<p>{s}</p>' if s else ''


def ul(items):
    items = [i for i in items if i]
    return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>' if items else ''


def rewards(items):
    return ', '.join(esc(i['name']) + (f' ×{i["count"]}' if i.get('count', 1) != 1 and '×' not in i['name'] else '') for i in items or [])


class Content:
    def __init__(self, site, labels):
        self.site, self.labels = site, labels
        self.items = {}      # route -> [(slug, title, description)], filled by build_pages.main()
        self.entries = {}    # (route, slug) -> lines of its build_llm_context entry
        self.names = {}      # route -> names of the entries without a page of their own
        for section in (llm.pilots, llm.mechs, llm.weapons, llm.backpacks, llm.modules, llm.bosses):
            self._split(section)

    # ── Entries from build_llm_context ────────────────────────────────────────

    def _split(self, section):
        out = []
        section(out)
        for block in re.split(r'^(?=#{1,2} )', '\n'.join(out), flags=re.M):
            if not block.startswith('## '):
                continue
            lines = block.strip().split('\n')
            # An entry's own URL ends its heading or the line after it.
            for i in (0, 1):
                m = i < len(lines) and re.search(r' \| ' + re.escape(llm.SITE) + r'(\w+)/([\w-]+)/$', lines[i])
                if m:
                    lines[i] = lines[i][:m.start()]
                    self.entries[m.group(1), m.group(2)] = lines[1:]
                    break

    def _inline(self, s):
        s = esc(s)
        s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
        # "Name (wiki URL)" -> the name as a link
        return re.sub(r'([^:,|()<>]+?) \(' + re.escape(llm.SITE) + r'([\w/-]+/)\)',
                      lambda m: re.match(r'\s*', m.group(1)).group(0) + self.link(m.group(2), m.group(1).strip(), True), s)

    def _markdown(self, lines, name):
        out, items = [], []

        def flush():
            out.append(ul(items))
            items.clear()

        for line in lines:
            m = re.match(r'\s*- (.*)', line)
            if m:
                items.append(self._inline(m.group(1)))
                continue
            flush()
            if line.startswith('### '):
                out.append(f'<h2>{self._inline(line[4:])}</h2>')
            elif line.startswith('Picture: '):
                out.append(f'<img src="{esc(line[9:])}" alt="{html.escape(name)}" loading="lazy" />')
            elif line.endswith(':') and len(line) < 60:
                out.append(f'<h2>{self._inline(line[:-1])}</h2>')
            elif line.strip():
                out.append(p(self._inline(line)))
        flush()
        return ''.join(out)

    # ── Shared pieces ─────────────────────────────────────────────────────────

    def link(self, path, label, escaped=False):
        return f'<a href="{self.site}{path}">{label if escaped else esc(label)}</a>'

    def item_list(self, route, keep=lambda slug: True):
        return ul(self.link(f'{route}/{slug}/', title.rsplit(' — ', 1)[0]) + ': ' + esc(re.sub(r'\s+', ' ', desc))
                  for slug, title, desc in self.items.get(route, []) if keep(slug))

    def hub_list(self, routes):
        labels = {**self.labels, 'dmgcalc': 'DMG Calc (Beta)'}
        descs = {**LIST_DESCRIPTIONS, **MISC_DESCRIPTIONS, 'dmgcalc': "Compare two setups' damage per attack and attacks to kill against a boss."}
        return ul(self.link('' if r == 'pilots' else r + '/', labels[r]) + ': ' + esc(descs.get(r, '')) for r in routes)

    def page(self, route, slug=None, name=None, description=''):
        """Inner HTML of #app-content for a page."""
        fn = getattr(self, ('item_' if slug else 'list_') + route, None)
        if slug:
            if (route, slug) in self.entries:
                body = self._markdown(self.entries[route, slug], name)
            else:
                body = fn(slug) if fn else ''
            crumbs = self.link('home/', 'Mecharashi Wiki') + ' › ' + self.link('' if route == 'pilots' else route + '/', self.labels[route])
            return (f'<article class="static-page"><p>{crumbs}</p><h1>{esc(name)}</h1>'
                    f'{p(esc(description))}{body}</article>')
        body = self.hub_list(HUB_LINKS[route]) if route in HUB_LINKS else ''
        body += fn() if fn else self.item_list(route)
        return f'<article class="static-page"><h1>{esc(name)}</h1>{p(esc(description))}{body}</article>'

    def root(self):
        return (f'<article class="static-page"><h1>Mecharashi Wiki</h1>{p(esc(INTRO))}'
                f'<h2>Pilots</h2>{self.item_list("pilots")}<h2>All sections</h2>{self._sections()}</article>')

    def _sections(self):
        return self.hub_list([r for r in self.labels if r not in ('home', 'pilots')])

    # ── List pages (default: a link and summary for each item) ────────────────

    def list_home(self):
        return p(esc(INTRO)) + self._sections()

    def list_weapons(self):
        others = [w for w in load('data/weapons/compiled.json')['weapons']
                  if slugify(w['name']) not in {s for s, _, _ in self.items['weapons']}]
        return (self.item_list('weapons') + '<h2>Other weapons</h2>' +
                ul(f'{esc(w["name"])} ({esc(w["type"])})' for w in sorted(others, key=lambda w: w['name'])))

    def list_accessories(self):
        rows = []
        for a in load('data/accessories/compiled.json')['accessories']:
            rows.append(f'<strong>{esc(a.get("en_name") or a["name"])}</strong> ({esc(a.get("grade"))} '
                        f'{esc(a.get("en_type") or a.get("type"))}): {t(a.get("en_describe") or a.get("describe"))}')
        return ul(rows)

    def list_aihelp(self):
        return ul([self.link('llms-full.txt', 'llms-full.txt') + ': the whole wiki as one text file',
                   self.link('llms.txt', 'llms.txt') + ': a short index of the wiki'])

    def list_dispatch(self):
        return ul(f'Patch {esc(r.get("cnPatch"))}: ' + ', '.join(f'{esc(k)} {esc(v)}' for k, v in r.items() if k != 'cnPatch')
                  for r in load('data/dispatch.json')['dispatch'])

    def list_banners(self):
        out = []
        llm.banners(out)
        return ul(esc(x[2:]) for x in out if x.startswith('- '))

    def list_exskills(self):
        return ul(f'<strong>{esc(x["name"])}</strong> ({esc(x.get("Wpn"))}): '
                  + t(x.get('SpecificEffects') or x.get('describe') or x.get('description') or x.get('effect'))
                  for x in load('data/exskills.json')['exskills'])

    def list_ststats(self):
        # Same columns as js/pages/ststats.js.
        rows = []
        for m in sorted(load('data/mechs/compiled.json')['mechs'], key=lambda m: m['name']):
            if m.get('quality') != 'SSR':
                continue
            parts = {{'躯干': 'Body', '左臂': 'L-Arm', '右臂': 'R-Arm', '腿部': 'Legs'}.get(x['position'], x['position']): x
                     for x in m.get('parts', [])}
            stat = lambda pos, key: esc(parts.get(pos, {}).get(key) or 0)
            remaining = int(m.get('output') or 0) - sum(int(x.get('aircraftWeight') or 0) for x in m.get('parts', []))
            rows.append([self.link(f'sts/{slugify(m["name"])}/', m['name']), esc(m.get('manjiFirepower') or m.get('fire')),
                         stat('L-Arm', 'Hit'), stat('R-Arm', 'Hit'), stat('Legs', 'Dodge'), stat('Body', 'Antiriot'),
                         stat('Body', 'maxHp'), stat('Body', 'Armor'), str(remaining)])
        return self.table(['ST', 'Firepower', 'L-Arm Hit', 'R-Arm Hit', 'Dodge', 'Crit RES', 'Body HP', 'DEF', 'Remaining Weight'], rows)

    def list_pilotstats(self):
        keys = ['Combat', 'Assault', 'Shooting', 'Tactics', 'Defense', 'Engineering']
        return self.table(['Pilot', 'Class'] + keys, [
            [self.link(f'pilots/{slugify(x["PilotName"])}/', x['PilotName']), esc(x['Profession'])] +
            [esc((x.get('stats') or {}).get(k, '')) for k in keys]
            for x in sorted(load('data/pilots/compiled.json')['pilots'], key=lambda x: x['PilotName'])])

    @staticmethod
    def table(head, rows):
        return ('<table><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' +
                ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table>')

    def list_allbosses(self):
        data, seen = load('data/bosses/bosses.json'), {}
        for route, groups in (('armedconquest', data['armed_conquest']), ('clearanceops', data['clearance_ops'])):
            for g in groups:
                for st in g['stages']:
                    where = self.link(f'{route}/{slugify(g["name"])}/', g['name']) + (f' ({esc(st["mech"])})' if st.get('mech') else '')
                    places = seen.setdefault(st['boss'], [])
                    if where not in places:
                        places.append(where)
        return ul(f'<strong>{esc(b)}</strong>: ' + ', '.join(w) for b, w in sorted(seen.items()))

    def list_features(self):
        data, out = load('data/features/features.json'), []
        for kind, title in (('pilot', 'Pilot'), ('st', 'ST'), ('weapon', 'Weapon')):
            for group, feats in (data.get(kind) or {}).items():
                out.append(f'<h2>{title} features: {esc(group)}</h2>' +
                           ul(f'<strong>{esc(f["name"])}</strong>: {t(f.get("effect"))}' for f in feats))
        return ''.join(out)

    def list_simulatedbattle(self):
        out = []
        for c in load('data/sim/sim.json')['chapters']:
            out.append(f'<h2>Chapter {c["id"]}</h2>')
            out.append(ul(f'<strong>{esc(s["code"])} {esc(s["name"])}</strong>: ' + ' '.join(
                f'{esc(m["name"])}: {t(m["text"])}' for m in s.get('modifiers', [])) for s in c['stages']))
        return ''.join(out)

    def list_frontiertrial(self):
        return ul(f'<strong>{esc(s["name"])}</strong> ({s["turns"]} turns): {t(s["win"])} ' +
                  ' '.join(f'{esc(g["grade"])}: {t(g["cond"])}.' for g in s.get('grades', []))
                  for s in load('data/frontier/frontier.json')['stages'])

    def list_memorystorm(self):
        d = load('data/storm/storm.json')
        return (ul(f'<strong>{esc(s["name"])}</strong>' + (f' (v{esc(s["version"])})' if s.get('version') else '') +
                   ': S-grade STs ' + ', '.join(self.link(f'sts/{slugify(x["name"])}/', x['name']) if ('sts', slugify(x['name'])) in self.entries
                                                else esc(x['name']) for x in s['pool']['s']) for s in d['seasons']) +
                '<h2>Endless Mode</h2>' +
                ul(f'<strong>{esc(s["name"])}: {esc(s["sub"])}</strong>: ' + ' '.join(t(x) for x in s.get('scoring', [])) for s in d['endless']))

    def list_covertphantom(self):
        d, out = load('data/covert/covert.json'), []
        for a in d['areas']:
            out.append(f'<h2>{esc(a["name"])} bosses</h2>' + ul(
                f'<strong>{esc(b["name"])}</strong>: ' + ', '.join(f'{esc(x["foe"])} ({esc(x["tier"])})' for x in b['tiers']) for b in a.get('bosses', [])))
        out.append('<h2>Tech tree</h2>' + ul(f'<strong>{esc(u["name"])}</strong>: ' + t(u['levels'][-1]['text'])
                                            for x in d['tech'] for u in x['units'] if u.get('levels')))
        out.append('<h2>Pilot masteries</h2>' + ul(f'<strong>{esc(m["pilot"])}</strong>: {t(m.get("text") or (m.get("skill") or {}).get("text"))}'
                                                  for m in d['masteries'] if m.get('text') or (m.get('skill') or {}).get('text')))
        return ''.join(out)

    # ── Item pages without a build_llm_context entry ──────────────────────────

    def item_effects(self, slug):
        kind = {'buffs': 'buff', 'debuffs': 'debuff', 'other': 'other'}[slug]
        out = []
        for e in sorted(load('data/effects/effects.json')['effects'], key=lambda e: e['name']):
            if e['kind'] == kind:
                who = ', '.join(dict.fromkeys(esc(c['u']) for c in e.get('carriers', [])))
                out.append(f'<strong>{esc(e["name"])}</strong>: {t(e.get("effect"))}' + (f' Carried by: {who}.' if who else ''))
        return ul(out)

    def _stages(self, stages):
        out = []
        for s in stages:
            code = f'{esc(s["code"])} ' if s.get('code') else ''
            out.append(f'<h3>{code}{esc(s.get("name") or "")}</h3>' + p(t(s.get('text'))) +
                       (p('Location: ' + esc(s['location'])) if s.get('location') else '') +
                       ''.join(p(t(x['summary'])) for x in s.get('scenes', []) if x.get('summary')) +
                       (p('Rewards: ' + rewards(s['rewards'])) if s.get('rewards') else ''))
        return ''.join(out)

    def list_story(self):
        d = load('data/story/story.json')
        sides = {s['slug'] for s in d['sideStories']}
        acs = {a['slug'] for a in d.get('armedConquest', [])}
        chapters = {c['slug'] for c in d['chapters']}
        rest = chapters | sides | acs
        return ('<h2>Sections</h2>' + self.item_list('story', lambda s: s not in rest) +
                '<h2>Main Story</h2>' + self.item_list('story', chapters.__contains__) +
                '<h2>Side Stories</h2>' + self.item_list('story', sides.__contains__) +
                '<h2>Armed Conquest</h2>' + self.item_list('story', acs.__contains__))

    def item_story(self, slug):
        d = load('data/story/story.json')
        for x in d['chapters'] + d['sideStories'] + d.get('armedConquest', []):
            if x['slug'] == slug:
                return p(t(x.get('intro'))) + self._stages(x['stages'])
        for key, group in (('main-story', 'chapters'), ('side-stories', 'sideStories'), ('armed-conquest', 'armedConquest')):
            if slug == key:
                slugs = {x['slug'] for x in d.get(group, [])}
                return self.item_list('story', slugs.__contains__)
        if slug == 'border-conflict':
            bc = d['borderConflict']
            return ''.join(f'<h2>{title}</h2>' + ul(f'<strong>{esc(x["name"])}</strong>: {t(x.get("text") or (x.get("steps") or [{}])[0].get("text"))}' for x in bc[k])
                           for k, title in (('bosses', 'Bosses'), ('encounters', 'Encounters'), ('discoveries', 'Discoveries')))
        for c in d['world']:
            if slugify(c['name']) == slug:
                return ''.join(f'<h2>{esc(e["name"])}</h2>' + p(t(e.get('brief'))) + ''.join(p(t(x['text'])) for x in e['parts'])
                               for e in c['entries'])
        return ''

    def item_events(self, slug):
        e = next(e for e in load('data/events/events.json')['events'] if e['slug'] == slug)
        story = next((x for x in load('data/story/story.json')['events'] if x['name'] == e['name']), None)
        out = []
        if story:
            for part in story['parts']:
                out.append(f'<h2>Story: {esc(part["name"])}</h2>' + self._stages([{**s, 'rewards': None} for s in part['stages']]))
        for g in e['stages']:
            out.append(f'<h2>Rewards: {esc(g["name"])}</h2>')
            out.append(ul(f'<strong>{esc(s.get("code") or "")} {esc(s["name"])}</strong>: ' + '; '.join(
                x for x in [rewards(tier.get('rewards')) for tier in s.get('tiers', [])] +
                [f'{esc(a["name"])} ({t(a["text"])})' for tier in s.get('tiers', []) for a in tier.get('achievements', [])] if x)
                for s in g['stages']))
        for g in e['milestones']:
            out.append(f'<h2>{esc(g["name"])}</h2>' + ul(
                f'{esc(m.get("title") or "")} {t(m.get("text"))} ({rewards(m.get("rewards"))})'.strip() for m in g['missions']))
        for s in e['shops']:
            out.append(f'<h2>{esc(s.get("name") or "Shop")}</h2>' + ul(f'{rewards([i["item"]])}: {i["price"]}' for i in s['items']))
        return ''.join(out)

    def item_elitebattle(self, slug):
        c = next(c for c in load('data/elite/elite.json')['chapters'] if c['slug'] == slug)
        return ''.join(
            f'<h2>{esc(s["code"])} {esc(s["name"])}</h2>' + p('Victory: ' + t(s.get('win'))) + p('Defeat: ' + t(s.get('lose'))) +
            ul(['Star: ' + t(x) for x in s.get('stars', [])] +
               [f'Achievement {esc(a["name"])}: {t(a["text"])} ({rewards(a.get("rewards"))})' for a in s.get('achievements', [])]) +
            p('Rewards: ' + rewards(s.get('rewards'))) for s in c['stages'])

    def item_refactorincrisis(self, slug):
        d = next(x for x in load('data/crisis/crisis.json')['themes'] if x['slug'] == slug)
        out = []
        for x in d['protagonists']:
            out.append(f'<h2>{esc(x["name"])}: Resolution Degree perks</h2>' + p(t(x.get('bonus'))) +
                       ul(f'RD {k["rd"]}: {t(k["text"])}' for k in x['perks']))
        out.append('<h2>Stages</h2>' + ul(f'<strong>{esc(s["name"])}</strong>: {t(s.get("text"))} Victory: {t(s.get("win"))} Defeat: {t(s.get("lose"))}'
                                          for s in d['stages']))
        out.append('<h2>Endings</h2>' + ul(esc(x['name']) for x in d['endings']))
        out.append('<h2>Missions</h2>' + ul(f'{t(m["text"])} ({rewards(m.get("rewards"))})' for m in d['missions']))
        return ''.join(out)
