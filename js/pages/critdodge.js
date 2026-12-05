var Pages = window.Pages || {};

// Crit & Dodge: how much crit resist, crit DMG resist and dodge do, from the
// EN client's Formula class (GameAssembly.dll, build 191_ZiLongENA):
// CalcRealCriticalRate / CalcRealCriticalAppendRate, CalcDefenderCriticalDamageRatio,
// CalcRealHitRateImpl. Attacker numbers are a maxed model build (SSSR weapon at
// level 70, full R&D, +10% suitability, no chips), not a real roster.

// Weapon groups for crit: weapon crit points (SSSR, SSR for Knuckles) + R&D 2,598,
// x1.06 for Ranged / Tactical (Crit Upgrade).
var CD_CRIT_GROUPS = [
  { name: 'Ranged &amp; Tactical', types: 'Light Rifle, Sniper Rifle, Missile Launcher, Rocket Launcher, Rail Gun, Cutter', wep: 4603, mult: 1.06 },
  { name: 'Assault &amp; Melee', types: 'Machine Gun, Heavy Machine Gun, Shotgun, Flamethrower, Pile Bunker, Polearm, Chainsaw, Alter-Blade', wep: 4603, mult: 1 },
  { name: 'Knuckles', types: 'Knuckles (no SSSR; SSR 3,758)', wep: 3758, mult: 1 },
];
var CD_RD_CRIT = 2598;

// Weapon types for hit: [name, SSSR weapon hit, R&D weapon hit, weapon hit rate,
// two-handed, Hit_k threshold].
var CD_HIT_TYPES = [
  ['Alter-Blade', 3369, 1900, 0.80, 0, 5150], ['Knuckles', 2939, 1832, 0.78, 0, 4840],
  ['Pile Bunker', 3245, 1832, 0.78, 0, 5000], ['Polearm', 1466, 894, 0.80, 1, 4970],
  ['Chainsaw', 1809, 1038, 0.76, 1, 5240], ['Machine Gun', 3182, 1790, 0.68, 0, 4790],
  ['Shotgun', 3182, 1790, 0.65, 0, 4900], ['Flamethrower', 3869, 2146, 0.67, 0, 5000],
  ['Heavy Machine Gun', 1560, 880, 0.66, 1, 4450], ['Light Rifle', 3057, 1718, 0.88, 0, 4980],
  ['Sniper Rifle', 1560, 880, 0.83, 1, 5400], ['Missile Launcher', 3619, 2038, 0.82, 0, 5410],
  ['Rocket Launcher', 2808, 1578, 0.85, 0, 4690], ['Rail Gun', 4992, 2806, 0.80, 0, 4750],
  ['Cutter', 5241, 2930, 0.78, 0, 5410],
];
var CD_ARM_HIT = (1800 + 1700) * 1.19;   // one arm: base + R&D/rolls, x(1 + 9% + 10% suitability)

Pages.critdodge = {
  title: 'Crit & Dodge',
  nav: 'upgrades',

  _fmt: function (n) { return Math.round(n).toLocaleString('en-US'); },
  _pct: function (n, d) { return (n >= 0 ? '' : '−') + Math.abs(n).toFixed(d === undefined ? 1 : d) + '%'; },

  // crit chance from crit points vs resist, in % points (-30 ... +30)
  _critTerm: function (P, R) {
    if (!R) return 30;
    if (!P) return -30;
    return 0.3 * Math.atan((P / R - R / P) / 0.5) / (Math.PI / 2) * 100;
  },

  _critNeed: function (P, base, k) {
    var b = this._critTerm(P, base);
    for (var R = base; R < 40000; R += 5) if (b - this._critTerm(P, R) >= k) return R;
    return null;
  },

  _hit: function (t, H, D) {
    var k = (H <= D && H > t[5]) ? 4 : 0.5;
    var term = D ? 0.5 * Math.atan((H / D - D / H) / k) / (Math.PI / 2) : 0.5;
    return Math.max(0, Math.min(1, t[3] * (0.9 + term))) * 100;
  },

  _hitPts: function (t) { return (t[1] + t[2]) * 1.10 + CD_ARM_HIT * (t[4] ? 2 : 1); },

  _table: function (head, rows) {
    return (
      '<div class="dispatch-table-wrap">' +
        '<table class="dispatch-table rd-table">' +
          '<thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead>' +
          '<tbody>' + rows.join('') + '</tbody>' +
        '</table>' +
      '</div>'
    );
  },

  _section: function (id, title, body) {
    return '<div class="ac-section" id="' + id + '"><h2 class="ac-section-title">' + title + '</h2>' + body + '</div>';
  },

  _note: function (html) { return '<p class="ac-section-footnote rd-section-note">' + html + '</p>'; },

  _input: function (id, label, value) {
    return '<p><label for="' + id + '"><b>' + label + '</b></label> ' +
      '<input type="number" class="form-control form-control-sm" id="' + id + '" value="' + value + '" min="0" step="1" style="max-width:9rem;display:inline-block" /></p>';
  },

  _critRows: function (R) {
    var self = this;
    return CD_CRIT_GROUPS.map(function (g) {
      var P = Math.round((g.wep + CD_RD_CRIT) * g.mult);
      var n10 = self._critNeed(P, R, 10), n15 = self._critNeed(P, R, 15);
      var need = function (n) { return n ? self._fmt(n) + ' (+' + self._fmt(n - R) + ')' : '–'; };
      return '<tr><td class="rd-row-label" title="' + g.types + '">' + g.name + '</td>' +
        '<td>' + self._fmt(g.wep) + '</td><td>+' + self._fmt(CD_RD_CRIT) + '</td><td>' + (g.mult > 1 ? '×' + g.mult : '–') + '</td>' +
        '<td>' + self._fmt(P) + '</td>' +
        '<td>' + self._pct(self._critTerm(P, R)) + '</td>' +
        '<td>' + self._pct(self._critTerm(P, R + 50) - self._critTerm(P, R - 50), 2) + '</td>' +
        '<td>' + need(n10) + '</td><td>' + need(n15) + '</td></tr>';
    }).concat(['<tr><td class="rd-row-label">Shields, Stationary Arms</td><td>0</td><td>–</td><td>–</td><td>0</td><td>−30%</td><td>–</td><td>–</td><td>–</td></tr>']);
  },

  _hitRows: function (D) {
    var self = this;
    return CD_HIT_TYPES.map(function (t) {
      var H = self._hitPts(t), b = self._hit(t, H, D), cap = 0;
      for (var x = 1000; x < 20000; x += 25) if (self._hit(t, H, x) >= 100) cap = x;
      var need = function (k) {
        for (var y = D; y < 60000; y += 25) if (b - self._hit(t, H, y) >= k) return self._fmt(y) + ' (+' + self._fmt(y - D) + ')';
        return '–';
      };
      return '<tr><td class="rd-row-label">' + t[0] + (t[4] ? ' <span class="rd-th-sub">2H</span>' : '') + '</td>' +
        '<td>' + t[3].toFixed(2) + '</td><td>' + self._fmt(t[1]) + '</td><td>+' + self._fmt(t[2]) + '</td>' +
        '<td>' + self._fmt(CD_ARM_HIT * (t[4] ? 2 : 1)) + '</td><td>' + self._fmt(H) + '</td>' +
        '<td>' + b.toFixed(1) + '%</td>' +
        '<td>' + self._pct(self._hit(t, H, D + 100) - b, 2) + '</td>' +
        '<td>' + (cap ? self._fmt(cap) : 'never 100%') + '</td>' +
        '<td>' + need(10) + '</td><td>' + need(15) + '</td></tr>';
    });
  },

  _critDmgRows: function () {
    var self = this;
    return [300, 600, 1000, 1500, 2000, 3000, 4000].map(function (v) {
      var red = Math.min(v, 600) / 6000 + Math.max(0, v - 600) / 15000;
      var cd = Math.max(0, 0.3 - red);
      var avg = function (c) { return ((1 + c * cd) / (1 + c * 0.3) - 1) * 100; };
      return '<tr><td class="rd-row-label">' + self._fmt(v) + '</td>' +
        '<td>' + self._pct(-red * 100) + '</td>' +
        '<td>×' + (1 + cd).toFixed(3) + '</td>' +
        '<td>' + self._pct(((1 + cd) / 1.3 - 1) * 100) + '</td>' +
        '<td>' + self._pct(avg(0.2)) + '</td><td>' + self._pct(avg(0.5)) + '</td></tr>';
    });
  },

  _critHead: ['Weapon group', 'Weapon crit', 'R&amp;D crit', 'Crit Upgrade', 'Attacker crit points', 'Crit chance from points', 'Each +100 resist', 'Resist for −10%', 'Resist for −15%'],
  _hitHead: ['Weapon', 'Hit rate', 'Weapon hit', 'R&amp;D weapon hit', 'Arm hit', 'Hit points', 'Hit chance', 'Each +100 dodge', 'Shots stop being 100% at', 'Dodge for −10 points', 'Dodge for −15 points'],

  render: function () {
    setTimeout(this._bind.bind(this), 0);
    var pre = function (s) { return '<pre class="ac-section-footnote" style="white-space:pre-wrap">' + s + '</pre>'; };
    return (
      '<div class="listing-header"><h1>Crit &amp; Dodge</h1></div>' +
      this._note('How much <b>crit resist</b>, <b>crit DMG resist</b> and <b>dodge</b> actually do, from the damage formulas in the EN client ' +
        '(the game\'s <code>Formula</code> class). The attacker is a maxed model build: SSSR weapon at level 70, fully researched R&amp;D, ' +
        '+10% suitability, Crit Upgrade where it applies, no chips. Weaker attackers make every defensive stat worth more.') +

      this._section('cd-crit', 'Crit chance and crit resist',
        pre('CritPtsTerm = 0.3 × atan((CritPts/CritRes − CritRes/CritPts) ÷ 0.5) ÷ (π/2)     −30% … +30%\n' +
            'Crit chance = max(0, CritRate × (1 + R&amp;D crit multiplier) + CritPtsTerm − flat Crit RES%)') +
        this._note('Attacker crit points = weapon crit points (4,558 SSR / 4,603 SSSR; 0 for shields and Stationary Arms) + R&amp;D 2,598 (the same for every weapon type) ' +
          '+ chips, ×1.06 on weapon + R&amp;D for Ranged / Tactical (Crit Upgrade). Most player weapons have 0 base crit rate, so the points term is most of their crit chance. ' +
          'Each point of resist is worth the most when your resist is about equal to the attacker\'s crit points (about −1% per 100 there); far below or above it, the curve is flat.') +
        this._input('cd-crit-res', 'Your crit resist (points):', 7233) +
        '<div id="cd-crit-table">' + this._table(this._critHead, this._critRows(7233)) + '</div>' +
        this._note('The default 7,233 is the best ST body (4,472) with a fully researched ST tree (+2,164 crit resist, ×1.09). ' +
          'Flat <b>Crit RES +X%</b> is subtracted from the final chance, so +10% is −10% against every weapon: it is the efficient way to cut crits. ' +
          'Rail Gun has no category in the game\'s table; it is grouped with Tactical from its description.')) +

      this._section('cd-critdmg', 'Crit DMG resist',
        pre('reduction = min(v, 600) ÷ 6000 + max(0, v − 600) ÷ 15000\n' +
            'Crit DMG% = max(0, 0.3 + attacker\'s Crit DMG bonuses + Crit DMG Taken − reduction)\n' +
            'crit hit  = damage × (1 + Crit DMG%)') +
        this._note('The first 600 points take off 1% crit DMG per 60 points (−10% at 600); above 600 it is 2.5× weaker, 1% per 150 points. ' +
          'It only shrinks the extra damage on crits that happen, so its effect on average damage is small. The table assumes the base 30% crit DMG.') +
        this._table(['Crit DMG resist', 'Crit DMG', 'Crit multiplier', 'Damage per crit', 'Average damage at 20% crit', 'Average damage at 50% crit'], this._critDmgRows())) +

      this._section('cd-dodge', 'Hit chance and dodge',
        pre('HitPts  = weapon hit + arm hit (two-handed weapons add both arms)\n' +
            'term    = 0.5 × atan((HitPts/Dodge − Dodge/HitPts) ÷ k) ÷ (π/2)     −0.5 … +0.5\n' +
            'Hit     = max(0, WeaponHitRate × (0.9 + term) + Hit Rate bonuses − hit-rate resist)     at most 100%') +
        this._note('<code>k</code> is 0.5, or 4 (a much flatter curve) when the hit points are at or below the dodge but above the weapon type\'s threshold (4,450–5,410). ' +
          'The term <b>multiplies</b> the weapon\'s own hit rate (0.65–0.88), and the chance is capped at 100%: as long as an attacker sits above 100%, extra dodge removes nothing. ' +
          'Hit points = (weapon hit + R&amp;D weapon hit) × 1.10 suitability + arm hit. Arm hit is about 4,165 per arm: 1,800 base + 1,700 from the ST R&amp;D tree (1,616–1,730 by class), ×1.19 (R&amp;D +9% and suitability +10%); two-handed weapons count both arms.') +
        this._input('cd-dodge-val', 'Your dodge (points):', 8477) +
        '<div id="cd-dodge-table">' + this._table(this._hitHead, this._hitRows(8477)) + '</div>' +
        this._note('The default 8,477 is the best Light ST legs (5,233) with a fully researched ST tree (+2,544 dodge, ×1.09). Leg dodge at top grade: Light 3,734–5,234, ' +
          'Medium 2,778–3,886, Heavy 2,347–3,288; the tree adds +2,544 (Light), +1,882 (Medium) or +1,600 (Heavy) and ×1.09. Assault weapons (Machine Gun, Shotgun, Flamethrower, Heavy Machine Gun) ' +
          'never reach 100%, so dodge always counts against them, but their miss bonus (+0.10 hit rate after each miss) takes some of it back. ' +
          'Flat hit-rate resist is subtracted after the cap, so like Crit RES it works against every weapon.')) +

      this._section('cd-summary', 'In short',
        '<ul class="ac-section-footnote">' +
          '<li><b>Crit resist points</b>: cutting a maxed attacker\'s crit chance by 10–15% takes about 6,400–6,950 resist from a 4,472 body; a fully researched ST (about 7,200) already has it, and pushing a further −10% from there takes about 8,300–8,400.</li>' +
          '<li><b>Crit DMG resist</b>: 600 points turn a ×1.30 crit into ×1.20 (−7.7% per crit, about −2% average at 20% crit); past 600 it has diminishing returns.</li>' +
          '<li><b>Dodge points</b>: most maxed attackers stay at 100% until about 5,000–8,000 dodge, so it is only with a fully researched tree (a Light ST at about 8,500) that dodge starts to cut every weapon type; Assault weapons are always affected.</li>' +
          '<li><b>Flat Crit RES% and hit-rate resist</b> are subtracted from the final chance, so they work in full against every weapon.</li>' +
        '</ul>')
    );
  },

  _bind: function () {
    var self = this;
    var bind = function (id, target, head, rows) {
      $('#' + id).on('input', function () {
        var v = Math.max(0, parseInt(this.value, 10) || 0);
        $('#' + target).html(self._table(head, rows.call(self, v)));
      });
    };
    bind('cd-crit-res', 'cd-crit-table', this._critHead, this._critRows);
    bind('cd-dodge-val', 'cd-dodge-table', this._hitHead, this._hitRows);
  },

  destroy: function () {}
};

window.Pages = Pages;
