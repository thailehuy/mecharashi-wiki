#!/usr/bin/env python3
"""Which attack-type check each DMG module uses, from the CN client's buff
tables → data/db/module_checks.json. Internal reference: compile.py doesn't
read it and no page shows it. Run again after a CN update or a new module.

The game has no "in combat" state. A module's text ("in combat", "when
actively attacking", ...) is a SkillGroup condition on its buff: a bitmask of
the attack types it accepts, met when the attack has any of its bits. The
text doesn't always match the mask, so the mask is what counts.

A module's passive is <family ID><level> unless modules.json gives the level
an `id`. Its buffs are followed through the ones that attach other buffs, and
every damage effect found gets a row:

- `when`: the check in player terms, see below. Start here; `mask`,
  `attacks` and `stage` are the raw check behind it
- `effect`: the game property or function; `side`: dealt / taken (whose
  damage formula it is in, the holder's own hits or the hits on it: taken on
  a target is more damage for the attacker) / extra (a hit of its own)
- `on`: who holds the buff (self, target, allies ...)
- `mask`: the SkillGroup check on the attack it affects (null = no check);
  `attacks`: the same in words
- `stage`: the AttackStage check, a second way to pick attack types
- `gain`: present when the buff is earned first (by an earlier attack, at
  the start of battle, on gaining a shield ...) or stays up after the attack
  that gave it: the checks on earning it, and the `trigger` bits
  (BufTriggerType, hex) it's earned at
- `also`: the other condition types on the way (not decoded)
- `levels`: the module levels with this row

The terms in `when`:
- In combat: a single-target fight, on either side of it. Initiating with a
  normal attack or an Attack skill, retaliating, link attacks, extra strikes
- Initiating combat: the initiating half of that, no retaliation or link
- Actively attacking: initiating combat, plus Code + Attack skills (the
  game's SpecialAssault: AoE, dashes, missiles)
A skill's tag decides, not its target count: a Code + Attack skill on one
target (Leap Strike) is actively attacking but not in combat.
"""

import collections, json, os, re, sqlite3, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB = os.path.join(ROOT, 'data', 'db')
CN_STATS = os.path.join(ROOT, 'data', 'screenshots', 'mined', 'cn', 'out', 'stats.db')
OUT = os.path.join(DB, 'module_checks.json')

GROUPS = {1: 'normal', 2: 'Attack skill', 4: 'Code + Attack skill', 8: 'Code skill', 16: 'repair', 32: 'AoE Code + Attack skill',
          64: 'retaliation', 128: 'link', 256: 'extra', 512: 'ranged repair', 1024: 'extra repair',
          2048: 'leg skill', 4096: 'protect', 8192: 'single hand', 16384: 'double shoulder',
          32768: 'wifi repair', 65536: 'double hand', 131072: 'reload', 262144: 'multi-target',
          524288: 'double weapons', 1048576: 'paloma ultra', 2097152: 'extra AoE',
          4194304: 'pilot original', 8388608: 'normal ranged skill'}
STAGES = {1: 'first', 2: 'attack again', 4: 'retaliation', 8: 'pursuit', 16: 'pre-retaliation', 32: 'link',
          64: 'extra', 128: 'vigilant shot', 256: 'combo', 512: 'reaction', 1024: 'long-range raid',
          2048: 'retaliation pursuit', 4096: 'link retaliation', 8192: 'break retaliation',
          16384: 'execution', 32768: 'protect retaliation'}

# mask → (the holder's attack, an attack on the holder)
WHEN = {451: ('In combat', 'In combat'),
        259: ('Initiating combat', 'When an enemy initiates combat on it'),
        295: ('Actively attacking', 'When actively attacked'),
        39: ('Actively attacking, except extra strikes', 'When actively attacked, except by extra strikes'),
        3: ('Initiating combat, except extra strikes', 'When an enemy initiates combat on it, except by extra strikes'),
        2359783: ('Any attack', 'Any attack on it'),
        2097639: ('Any attack', 'Any attack on it'),
        2097600: ('Attacking, but not actively (retaliation, link, extra strikes)',
                  'Attacked, but not actively (retaliation, link, extra strikes)'),
        36: ('Using a Code + Attack skill', 'When hit by a Code + Attack skill'),
        32: ('Using an AoE Code + Attack skill', 'When hit by an AoE Code + Attack skill'),
        64: ('Retaliating', 'When hit by retaliation'),
        128: ('Link attack', 'When hit by a link attack'),
        528: ('Repairing', 'When repaired'),
        572: ('Using a Code, Code + Attack or repair skill', 'When targeted by a Code, Code + Attack or repair skill'),
        65536: ('Attacking with both arm weapons', 'When hit by both arm weapons'),
        606208: ('Attacking with two weapons at once', 'When hit by two weapons at once')}
WHEN_STAGE = {1: 'main attack only', 128: 'Vigilant Shot only', 32: 'link attacks only', 16384: 'execution only',
              32768: 'retaliation while protecting only', 1 | 2 | 8 | 256: 'main attack, Re-ATK, pursuit and combo only',
              1 | 2 | 8 | 64 | 256: 'main attack, Re-ATK, pursuit, extra strikes and combo only'}
# triggers on the side being attacked
AS_TARGET = 0x100 | 0x400 | 0x1000 | 0x4000

DEALT = re.compile(r'^(AttackerActorDamageMulti|AttackerDamageIndependentAttackMulti|SkillAttackMulti|'
                   r'ActorCriticalDamageAdd|AttackerFixDamageRatioMulti|ActorAttackMulti|'
                   r'(Missile|Rocket|RailGun|Funnel|PhotonPack)AttackMulti|ActorWeaponCriticalAppendMulti\w*)$')
TAKEN = re.compile(r'^(Def|Denf)ender\w*(Damage|Damge|SkillAttack)\w*$')
EXTRA = {'Bomb', 'AttackerPursuit', 'OverPower2ActorAttack', 'Damage2Opponents'}

# FuncParams positions holding buff IDs, where not all of them do
POS = {'AttachBuf2TypeTarget': [1], 'AttachBuf2Around': [0], 'Aura': [3, 4], 'MultiLevelBuf': [0],
       'AttachBuf2TargetByValidHitCount': [0], 'AttachExtraBuf2SelfByBufCategory': [1],
       'AttachExtraBuf2TargetByBufCategory': [1], 'AttachBuf2RandomSomeTargetOfAroundMe': [4],
       'AddInitBuf2SummonActor': [0], 'AttachBuf2TargetByMissCount': [0], 'AttachBuf2SelfByAmmoConsumption': [0],
       'AttachBuf2RandomNTarget': [1], 'AttachBuf2SelfByCostAP': [0], 'AttachBufWhenAttakRangeTargetDead': [1]}
FOLLOW = re.compile(r'^(Attach|Pack$|Batch$|Aura$|MultiLevelBuf$|AddInitBuf2SummonActor$|AfterSwitchPilotEquipmentType$)')
# gives its buff when something happens to the holder, without a trigger
EARNED = {'AttachExtraBuf2SelfByBufCategory', 'AttachExtraBuf2TargetByBufCategory'}
# fires as an attack starts, on either side: the buff it gives counts for that attack
AT_START = 0x80 | 0x100 | 0x800 | 0x1000 | 0x200000 | 0x400000 | 0x40000000
ONE_ATTACK = re.compile(r'After(CastSkillPipeline|SingleSkill|FirstAttackStage|LinkAttackStage)|RealAfterCast')


def words(mask, names):
    return [n for b, n in names.items() if mask & b]


def main():
    con = sqlite3.connect('file:%s?mode=ro' % CN_STATS.replace(os.sep, '/'), uri=True)
    con.row_factory = sqlite3.Row
    table = lambda n: {int(r['ID']): dict(r) for r in con.execute('select * from ' + n) if r['ID']}
    bufs, conds, passives = (table('ConfigData%sInfo' % n) for n in ('ActorBuf', 'ActorBufActiveCond', 'PassiveSkill'))
    with open(os.path.join(DB, 'modules.json'), encoding='utf-8') as f:
        modules = json.load(f)
    jl = lambda s: json.loads(s) if s else []

    def checks(buf):
        """(SkillGroup masks, AttackStage masks, other condition types)"""
        groups, stages, other = [], [], []
        for i in jl(buf['ActiveCondIds']):
            c = conds[int(i)]
            kind = c['ActiveCondType'].replace('ActorBufActiveCondType_', '')
            if kind in ('SkillGroup', 'AttackStage') and c['CondParam1']:
                (groups if kind == 'SkillGroup' else stages).append(int(c['CondParam1']))
            else:
                other.append(kind)
        if buf['ExtraActiveCondIds']:                          # any one of these is enough
            other += sorted({'any:' + conds[int(i)]['ActiveCondType'].replace('ActorBufActiveCondType_', '')
                             for i in jl(buf['ExtraActiveCondIds'])})
        return groups, stages, other

    def walk(bid, on, held, gain, path, out):
        if bid in path or bid not in bufs:
            return
        buf = bufs[bid]
        func = (buf['FuncType'] or '').replace('BufFuncType_', '')
        here = checks(buf)
        now = tuple(a + b for a, b in zip(held, here))
        props = [p['Id'] for p in jl(buf['PropertiesList'])]
        if buf['FuncParams4PropertiesId']:
            x = buf['FuncParams4PropertiesId']
            props += [str(y.get('Id', y) if isinstance(y, dict) else y) for y in (jl(x) if str(x)[:1] == '[' else [x])]
        for p in dict.fromkeys(q.replace('PropertiesId_', '') for q in props):
            side = 'dealt' if DEALT.match(p) else 'taken' if TAKEN.match(p) else None
            if side:
                out.append((p, side, on, now, gain, bid))
        if func in EXTRA:
            out.append((func, 'extra', on, now, gain, bid))
        kids = []
        params = jl(buf['FuncParams'])
        if FOLLOW.match(func):
            kids = [int(params[i]) for i in POS.get(func, range(len(params)))
                    if i < len(params) and isinstance(params[i], (int, float)) and params[i] >= 1000]
        # these two give the buff to the holder itself when the 4th number is 1
        to_self = func in ('AttachBuf2TargetByMissCount', 'AttachBuf2TargetByValidHitCount') and params[3:4] == [1]
        # and these when the 3rd is 0, or the target type is 6 (the buff's source)
        to_self |= func == 'AttachExtraBuf2TargetByBufCategory' and params[2:3] == [0]
        source = func == 'AttachBuf2TypeTarget' and params[:1] == [6]
        starter = func == 'AttachBuf2TypeTarget' and params[:1] == [18]
        who = (on if to_self else 'self' if source else 'attacking ally' if starter else 'target' if 'Target' in func and 'AroundMe' not in func and func != 'AttachBufWhenAttakRangeTargetDead' else
               'aura' if func == 'Aura' else 'summon' if 'Summon' in func else 'nearby' if 'Around' in func else on)
        after = [int(buf[k]) for k in ('AttachBufAfterTrigger', 'AttachBuf2SrcAfterTrigger') if buf[k]]
        for kid, late in [(k, False) for k in kids] + [(k, True) for k in after]:
            k = bufs.get(kid)
            if not k:
                continue
            trigger = int(buf['TriggerType'] or 0)
            same = not late and ((not trigger and func not in EARNED) or (trigger & AT_START and ONE_ATTACK.search(k['DetachPeriod'] or '')))
            if same:
                walk(kid, who, now, gain, path | {bid}, out)
            else:                                              # earned by one attack, used by others
                earned = tuple(a + b for a, b in zip(gain or ([], [], [], []), now + ([trigger] if trigger else [],)))
                walk(kid, on if late else who, ([], [], []), earned, path | {bid}, out)

    def meet(masks):
        m = None
        for x in masks:
            m = x if m is None else m & x
        return m

    def describe(c, attacked):
        d = {}
        d['mask'], stage = meet(c[0]), meet(c[1])
        # a new mask or stage stops here, so it gets a proper name
        d['when'] = ('Any attack on it' if attacked else 'Any attack') if d['mask'] is None else WHEN[d['mask']][attacked]
        if stage is not None:
            name = WHEN_STAGE[stage]
            d['when'] = name[0].upper() + name[1:] if d['mask'] is None else d['when'] + ': ' + name
        d['attacks'] = 'any' if d['mask'] is None else words(d['mask'], GROUPS)
        if c[1]:
            d['stage'] = words(meet(c[1]), STAGES)
        if c[2]:
            d['also'] = sorted(set(c[2]))
        return d

    result, empty = {}, []
    for fam, mod in modules.items():
        rows = collections.OrderedDict()
        for level, lv in mod['levels'].items():
            passive = passives.get(int(lv.get('id') or fam + level))
            if not passive:
                sys.exit('%s level %s: no passive in the CN tables' % (mod['name'], level))
            out = []
            for b in jl(passive['BufIds']):
                walk(int(b), 'self', ([], [], []), None, frozenset(), out)
            for effect, side, on, now, gain, bid in out:
                row = {'effect': effect, 'side': side, 'on': on, **describe(now, side == 'taken' and on != 'target')}
                row = {'when': row.pop('when'), **row}
                if gain:
                    d = describe(gain, any(x & AS_TARGET for x in gain[3]))
                    if d['mask'] is None and 'stage' not in d:      # not tied to an attack type, maybe not to an attack
                        d['when'] = 'No attack-type check'
                    row['gain'] = {'when': d.pop('when'), **d}
                    if gain[3]:
                        row['gain']['trigger'] = [hex(x) for x in gain[3]]
                r = rows.setdefault(json.dumps(row), {**row, 'levels': [], 'buffs': []})
                if level not in r['levels']:
                    r['levels'].append(level)
                r['buffs'].append(bid)
        if rows:
            result[fam] = {'name': mod['name'], 'checks': list(rows.values())}
        elif re.search(r'DMG', ' '.join(l['effect'] for l in mod['levels'].values())):
            empty.append(mod['name'])
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('{\n' + ',\n'.join(' %s: {"name": %s, "checks": [\n  %s]}' % (
            json.dumps(k), json.dumps(v['name']), ',\n  '.join(json.dumps(r) for r in v['checks']))
            for k, v in result.items()) + '\n}\n')
    print('%d modules -> %s' % (len(result), os.path.relpath(OUT, ROOT)))
    if empty:
        print('DMG in the text, no damage effect found: ' + ', '.join(empty))


if __name__ == '__main__':
    main()
