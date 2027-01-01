var Pages = window.Pages || {};

var MODULE_ICON_BASE = 'https://media.zlongame.com/media/pictures/cn/community/img/gl/gameInfo/skill/';

// Short labels for the listing page's Type filter row.
var MODULE_CATEGORY_SHORT = {
  PropertyS:   'Standalone',
  SuitS:       'Producible',
  GeneralSuit: 'Innate',
};

var MODULE_CATEGORY_LABEL = {
  PropertyS:   'Standalone Module',
  GeneralSuit: 'Innate ST Module',
  SuitS:       'Producible Module',
};

// When a module's main effect applies, one label per module (`label` in
// data/db/modules.json), in glossary order.
var MODULE_LABELS = [
  ['combat',     'In Combat',         'Single-target fights, whether you start them or not: normal attacks, Attack skills, retaliation, Link Attacks and extra strikes.'],
  ['initiating', 'Initiating Combat', 'Only when you start a single-target fight. No retaliation or Link Attacks.'],
  ['active',     'Actively Attacking', 'Any attack you start: Initiating Combat plus Code + Attack skills, such as AoE.'],
  ['code',       'Code Attack',       'Only Code + Attack skills. Some modules need an AoE one.'],
  ['special',    'Special Attack',    'Tied to one kind of attack: retaliation, Link Attack or Vigilant Shot.'],
  ['any',        'Any Attack',        'No limit on the attack type. Other conditions in the text still apply.'],
  ['defense',    'Defense',           'Protects the ST: DMG Taken, Armor, HP, Dodge Rate, shields.'],
  ['utility',    'Utility',           'Repairs, support and other effects.'],
];

var ModuleLabel = {
  // `labels` / `title`: another page's own wording (the Accessories page)
  html: function (key, labels) {
    var label = (labels || MODULE_LABELS).find(function (l) { return l[0] === key; });
    if (!label) return '';
    return '<span class="module-label module-label-' + key + '" title="' + label[2] + '">' + label[1] + '</span>';
  },

  glossaryHtml: function (labels, title) {
    labels = labels || MODULE_LABELS;
    return (
      '<div class="module-label-glossary">' +
        '<div class="module-label-glossary-title">' + (title || 'Labels: when the module\'s main effect applies') + '</div>' +
        '<dl>' +
          labels.map(function (l) {
            return '<div><dt>' + ModuleLabel.html(l[0], labels) + '</dt><dd>' + l[2] + '</dd></div>';
          }).join('') +
        '</dl>' +
      '</div>'
    );
  }
};

// Shared level-slider widget: used both on this listing page and inline on
// each mech's detail page (js/pages/sts.js), so equipped modules with level
// data can preview every level's effect without a separate lookup.
var ModuleSlider = {
  html: function (family, currentLevel) {
    var mod = ((window.ModulesData || {}).modules || {})[family];
    if (!mod) return null;
    var max = mod.maxLevel;
    var cur = Math.min(Math.max(parseInt(currentLevel, 10) || mod.currentLevel || 1, 1), max);
    // Every module's slider spans the same track width regardless of its
    // level count, so a tick per level is the only way to tell a 4-level
    // slider from an 8-level one at a glance.
    var ticksHtml = '';
    for (var t = 0; t < max; t++) {
      ticksHtml += '<span class="module-slider-tick"></span>';
    }
    return (
      '<div class="module-slider" data-family="' + family + '">' +
        '<div class="module-slider-row">' +
          '<input type="range" class="module-slider-input" min="1" max="' + max + '" step="1" value="' + cur + '" />' +
          '<span class="module-slider-level">Lv.' + cur + '/' + max + '</span>' +
        '</div>' +
        '<div class="module-slider-ticks-row">' +
          '<div class="module-slider-ticks">' + ticksHtml + '</div>' +
          '<span class="module-slider-ticks-spacer"></span>' +
        '</div>' +
        '<div class="module-slider-effect">' + Glossary.parseEffects(mod.levels[String(cur)] || '') + '</div>' +
      '</div>'
    );
  }
};

$(document).on('input', '.module-slider-input', function () {
  var $wrap  = $(this).closest('.module-slider');
  var family = $wrap.data('family');
  var mod    = ((window.ModulesData || {}).modules || {})[family];
  if (!mod) return;
  var level = $(this).val();
  $wrap.find('.module-slider-level').text('Lv.' + level + '/' + mod.maxLevel);
  $wrap.find('.module-slider-effect').html(Glossary.parseEffects(mod.levels[level] || ''));
});

Pages.modules = {
  title: 'Modules',

  _searchQuery: '',
  _activeSections: {},

  render: function (param) {
    var modules = ((window.ModulesData || {}).modules || {});
    if (param) {
      var target = decodeURIComponent(param).toLowerCase();
      var family = Object.keys(modules).find(function (fam) {
        return modules[fam].name.toLowerCase() === target;
      });
      return family ? this._renderDetail(family, modules[family]) : '<p class="text-danger mt-3">Module not found.</p>';
    }
    return this._renderList(modules);
  },

  _renderList: function (modules) {
    var self = this;
    var families = Object.keys(modules);

    var groups = {};
    families.forEach(function (fam) {
      var cat = modules[fam].category;
      (groups[cat] = groups[cat] || []).push(fam);
    });

    var order = ['PropertyS', 'SuitS', 'GeneralSuit'].filter(function (cat) { return groups[cat]; });
    var sectionsHtml = order.map(function (cat) {
      return self._renderSection(cat, groups[cat], modules);
    }).join('');

    var typeNav = '<div class="filter-bar"><div class="filter-group"><span class="filter-label">Type</span><div class="filter-values">' +
      order.map(function (cat) {
        return '<button class="filter-btn filter-occ" data-filter-section="mod-' + cat + '">' + MODULE_CATEGORY_SHORT[cat] + '</button>';
      }).join('') +
    '</div></div></div>';

    setTimeout(function () {
      $('#module-page').on('click', '[data-filter-section]', function () {
        var key = $(this).data('filter-section');
        self._activeSections[key] = !self._activeSections[key];
        $(this).toggleClass('active', !!self._activeSections[key]);
        self._applyFilter();
      });

      $('#module-page').on('click', '#module-back-top', function (e) {
        e.preventDefault();
        $('html, body').animate({ scrollTop: 0 }, 200);
      });

      $('#module-page').on('input', '#module-search', function () {
        self._searchQuery = $(this).val();
        self._applyFilter();
      });

      $('#module-search').val(self._searchQuery);
      self._applyFilter();
    }, 0);

    return (
      '<div id="module-page">' +
        '<div class="listing-header">' +
          '<h1>Modules</h1>' +
          '<span class="badge bg-secondary ms-3">' + families.length + '</span>' +
        '</div>' +
        ModuleLabel.glossaryHtml() +
        '<div class="search-box-wrap">' +
          '<input type="text" class="search-box" id="module-search" placeholder="Search modules by name or ST..." />' +
        '</div>' +
        typeNav +
        sectionsHtml +
        '<a class="back-to-top" id="module-back-top" href="#">&#8593; Top</a>' +
      '</div>'
    );
  },

  _sectionOk: function (id) {
    var active = this._activeSections;
    var any = Object.keys(active).some(function (k) { return active[k]; });
    return !any || !!active[id];
  },

  _applyFilter: function () {
    var query = (this._searchQuery || '').trim().toLowerCase();
    var self = this;
    $('#module-page .ac-section').each(function () {
      var $section = $(this);
      if (!self._sectionOk(this.id)) { $section.hide(); return; }
      var sectionHasMatch = false;
      $section.find('.module-card-wrap').each(function () {
        var text = decodeURIComponent($(this).data('search') || '');
        var show = !query || text.indexOf(query) !== -1;
        $(this).toggle(show);
        if (show) sectionHasMatch = true;
      });
      $section.toggle(sectionHasMatch);
    });
  },

  _renderSection: function (category, familyIds, modules) {
    var self = this;
    var sorted = familyIds.slice().sort(function (a, b) {
      return modules[a].name < modules[b].name ? -1 : modules[a].name > modules[b].name ? 1 : 0;
    });

    var cards = sorted.map(function (fam) {
      var mod = modules[fam];
      var iconSrc = moduleIconSrc(mod.icon);
      // mod.currentLevel is just whichever mech instance happened to supply
      // the translation template at compile time — meaningless as a default
      // here (no specific mech to be "current" for), so default to max level.
      var sliderHtml = ModuleSlider.html(fam, mod.maxLevel);
      // Standalone (weapon-type) modules are player-equipped independently —
      // they aren't part of any specific mech's fixed kit.
      var mechs = mod.category === 'PropertyS' ? [] : self._carriers(fam);
      var mechIconsHtml = self._mechIconsHtml(mechs);
      // Search matches the module name or any ST shown on the card.
      var searchText = [mod.name].concat(mechs.map(function (m) { return m.name; })).join('\n').toLowerCase();

      return (
        '<div class="col-12 col-sm-6 col-lg-4 col-xl-3 module-card-wrap" data-name="' + encodeURIComponent(mod.name.toLowerCase()) + '" data-search="' + encodeURIComponent(searchText) + '">' +
          '<div class="module-card">' +
            '<a class="module-card-header" href="' + App.href('modules', mod.name.toLowerCase()) + '">' +
              '<img class="module-card-icon" src="' + iconSrc + '"' + moduleIconErrorAttr(mod.icon) + ' alt="" />' +
              '<span class="module-card-title">' +
                '<span class="module-card-name">' + $('<span>').text(mod.name).html() + '</span>' +
                ModuleLabel.html(mod.label) +
              '</span>' +
            '</a>' +
            mechIconsHtml +
            (sliderHtml || '') +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="ac-section" id="mod-' + category + '">' +
        '<h2 class="ac-section-title">' + (MODULE_CATEGORY_LABEL[category] || category) +
          ' <span class="badge bg-secondary ms-2" style="font-size:0.7rem">' + familyIds.length + '</span></h2>' +
        '<div class="row g-3">' + cards + '</div>' +
      '</div>'
    );
  },

  // Small mech-icon row shown on listing cards: quality background behind
  // the icon, quality-colored border, and the mech name shown via a custom
  // CSS hover tooltip (native title tooltips are slow/unreliable to trigger).
  _carriers: function (family) {
    return ((window.MechsData || {}).mechs || []).filter(function (m) {
      return (m.modules || []).some(function (carried) { return carried.id === family; });
    });
  },

  _mechIconsHtml: function (mechs) {
    if (!mechs.length) return '';
    return (
      '<div class="module-card-mechs">' +
        mechs.map(function (m) {
          var iconSrc  = mechIconSrc(m);
          var bgSrc    = MECH_QUALITY_BG[m.quality] || '';
          var rankClass = MECH_QUALITY_CLASS[m.quality] || '';
          var nameEsc  = $('<span>').text(m.name).html();
          return (
            '<a class="module-card-mech-icon-wrap" href="' + App.href('sts', m.name) + '">' +
              '<span class="module-card-mech-icon ' + rankClass + '" style="background-image:url(\'' + bgSrc + '\')">' +
                '<img src="' + iconSrc + '"' + mechIconErrorAttr(m) + ' alt="' + nameEsc + '" />' +
              '</span>' +
              '<span class="module-card-mech-tooltip">' + nameEsc + '</span>' +
            '</a>'
          );
        }).join('') +
      '</div>'
    );
  },

  // ── Detail ─────────────────────────────────────────────────────────────────

  _renderDetail: function (family, mod) {
    var iconSrc = moduleIconSrc(mod.icon);

    var levelsHtml = '';
    for (var lv = 1; lv <= mod.maxLevel; lv++) {
      levelsHtml +=
        '<div class="talent-card">' +
          '<div class="talent-header"><div class="talent-name">Lv.' + lv + '/' + mod.maxLevel + '</div></div>' +
          '<div class="talent-desc">' + Glossary.parseEffects(mod.levels[String(lv)] || '') + '</div>' +
        '</div>';
    }

    // Standalone (weapon-type) modules are player-crafted and equipped
    // independently — they aren't part of any specific mech's fixed kit.
    var carriedByHtml;
    if (mod.category !== 'PropertyS') {
      var mechs = ((window.MechsData || {}).mechs || []).filter(function (m) {
        return (m.modules || []).some(function (carried) { return carried.id === family; });
      });
      carriedByHtml =
        '<span class="module-carried-by-label">Carried By</span>' +
        '<div class="module-mech-list">' +
          (mechs.length
            ? mechs.map(function (m) {
                var mImgSrc = mechIconSrc(m);
                return (
                  '<a class="module-mech-card" href="' + App.href('sts', m.name) + '">' +
                    '<img class="module-mech-avatar" src="' + mImgSrc + '"' + mechIconErrorAttr(m) + ' alt="' + $('<span>').text(m.name).html() + '" />' +
                    '<div class="module-mech-name">' + $('<span>').text(m.name).html() + '</div>' +
                  '</a>'
                );
              }).join('')
            : '<p class="text-secondary" style="font-size:0.8rem">No STs currently carry this module.</p>') +
        '</div>';
    } else {
      carriedByHtml = '<p class="text-secondary" style="font-size:0.8rem">Standalone module — not tied to any specific ST.</p>';
    }

    return (
      '<a href="' + App.href('modules') + '" class="btn-back">&#8592; Back to Modules</a>' +
      ModuleLabel.glossaryHtml() +

      '<div class="module-detail-header">' +
        '<div class="module-detail-portrait">' +
          '<img src="' + iconSrc + '"' + moduleIconErrorAttr(mod.icon) + ' alt="' + $('<span>').text(mod.name).html() + '" />' +
        '</div>' +
        '<div class="module-header-name-row">' +
          '<h2 class="detail-name">' + $('<span>').text(mod.name).html() + '</h2>' +
          '<div class="detail-tags">' +
            ModuleLabel.html(mod.label) +
            '<span class="tag tag-wtype">' + (MODULE_CATEGORY_LABEL[mod.category] || mod.category) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="module-header-carried-row">' + carriedByHtml + '</div>' +
      '</div>' +

      '<div class="nd-section">' +
        '<div class="section-heading">All Levels</div>' +
        '<div class="detail-talents">' + levelsHtml + '</div>' +
      '</div>'
    );
  },

  destroy: function () {
    this._activeSections = {};
    this._searchQuery = '';
  },
};
