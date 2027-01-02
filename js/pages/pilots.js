var Pages = window.Pages || {};

var QUALITY_LABEL = { R: 'B-rank', SR: 'A-rank', SSR: 'S-rank' };
var QUALITY_CLASS  = { R: 'rank-b',  SR: 'rank-a',  SSR: 'rank-s'  };
var RANK_ORDER     = { R: 1,         SR: 2,         SSR: 3         };
var QUALITY_BG = {
  SSR: ASSET_BASE + 'data/background/quality-ssr.png',
  SR:  ASSET_BASE + 'data/background/quality-sr.png',
  R:   ASSET_BASE + 'data/background/quality-r.png',
};
var AVATAR_BASE    = 'https://media.zlongame.com/media/pictures/cn/community/img/gl/gameInfo/characterHalf/';
var PORTRAIT_BASE  = 'https://media.zlongame.com/media/pictures/cn/community/img/gl/gameInfo/character/';
// Manually-added pilots (post-CN-source) have no CDN asset; their art lives
// locally under data/unlisted/ instead, named by the same icon key.
var LOCAL_AVATAR_BASE   = ASSET_BASE + 'data/unlisted/pilot_images_half/';
var LOCAL_PORTRAIT_BASE = ASSET_BASE + 'data/unlisted/pilot_images_raw/';
var SKILL_BASE      = 'https://media.zlongame.com/media/pictures/cn/community/img/gl/gameInfo/skill/';
// Talent/skill/neural icons are checked locally first (data/unlisted/pilot_skills/)
// since that's where manually-added pilots' icons live; falls back to the CDN on 404.
var LOCAL_SKILL_BASE = ASSET_BASE + 'data/unlisted/pilot_skills/';
var OCCUPATION_BASE  = ASSET_BASE + 'data/unlisted/pilot_classes/';
var WEAPON_IMG_BASE  = 'https://media.zlongame.com/media/pictures/cn/community/img/gl/gameInfo/weapons/';
// Starting AP isn't in the mined data (its ap_init doesn't match the game):
// every pilot starts with 3 (Tacticians 4), and the potential upgrades add 2.
var PILOT_BASE_INIT_AP = { _default: 3, Tactician: 4 };
var PILOT_POTENTIAL_INIT_AP = 2;
// Shirt icon shown on listing cards (pilots and STs) that have alternate skins.
var SKIN_BADGE_HTML =
  '<span class="skin-badge" title="Alternate skin available" aria-label="Alternate skin available">' +
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">' +
      '<path d="M16 3l5 3-2 5-2-1v11H7V10l-2 1-2-5 5-3c.5 1.7 2.1 3 4 3s3.5-1.3 4-3z"/>' +
    '</svg>' +
  '</span>';

// Brain icon on listing cards of pilots whose Link has a combat passive (CN v4.0).
var LINK_BADGE_HTML =
  '<span class="skin-badge link-badge" title="Link passive" aria-label="Link passive">' +
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 5a3 3 0 0 0-5.6-1.5A3 3 0 0 0 3.5 7.6a3.5 3.5 0 0 0 .6 6.2A3.5 3.5 0 0 0 8 19.5a2.5 2.5 0 0 0 4-1V5z"/>' +
      '<path d="M12 5a3 3 0 0 1 5.6-1.5 3 3 0 0 1 2.9 4.1 3.5 3.5 0 0 1-.6 6.2 3.5 3.5 0 0 1-3.9 5.7 2.5 2.5 0 0 1-4-1"/>' +
      '<path d="M8 9.5a2 2 0 0 1 2 2M16 9.5a2 2 0 0 0-2 2M7.5 15a2 2 0 0 1 2-1.5M16.5 15a2 2 0 0 0-2-1.5"/>' +
    '</svg>' +
  '</span>';

// Availability tags (shared with sts.js): collab / limited / collab-limited units.
var AVAILABILITY_INFO = {
  C:  { cls: 'avail-c',  label: 'Collab',         desc: 'Collab unit' },
  L:  { cls: 'avail-l',  label: 'Limited',        desc: 'Limited unit (will be rerun, added to the normal pool after 1 year)' },
  CL: { cls: 'avail-cl', label: 'Collab Limited', desc: 'Collab limited unit (will not be added to the normal pool nor rerun again)' },
};
var PILOT_AVAILABILITY = {
  'Asuka': 'CL', 'Shinji': 'CL', 'Rei': 'CL', 'Wataru Ikusabe': 'CL', 'Toraoh': 'CL',
  'Rosa: Judgment': 'L', 'Hailis': 'L', 'Lustre': 'L',
  'Fregata': 'C', 'Cosette': 'C', 'Sylar': 'C', 'Zheng Lexuan': 'C',
};
var MECH_AVAILABILITY = {
  'REV-00': 'CL', 'REV-01': 'CL', 'REV-02': 'CL', 'Radiant Dragon': 'CL', 'Shadow Tiger': 'CL',
  'Erinys': 'L', 'Demiurge': 'L', 'Asteria': 'L',
  'Shadowrabbit': 'C', 'Blue Anonymous Bird': 'C', 'Medusa MKII': 'C',
  'Eye of Faith': 'C', 'Pascal': 'C', 'BAWANG': 'C',
};
// Collab source title per unit (pilot or mech name), shown in the availability tooltip.
var COLLAB_SOURCE = {
  'Asuka': 'Neon Genesis Evangelion', 'Shinji': 'Neon Genesis Evangelion', 'Rei': 'Neon Genesis Evangelion',
  'REV-00': 'Neon Genesis Evangelion', 'REV-01': 'Neon Genesis Evangelion', 'REV-02': 'Neon Genesis Evangelion',
  'Fregata': 'Bird Binary', 'Cosette': 'Bird Binary', 'Sylar': 'Bird Binary',
  'Shadowrabbit': 'Bird Binary', 'Blue Anonymous Bird': 'Bird Binary', 'Medusa MKII': 'Bird Binary',
  'Wataru Ikusabe': 'Mashin Hero Wataru', 'Toraoh': 'Mashin Hero Wataru',
  'Radiant Dragon': 'Mashin Hero Wataru', 'Shadow Tiger': 'Mashin Hero Wataru',
  'Zheng Lexuan': 'Progenitor Effect', 'BAWANG': 'Progenitor Effect',
  'Eye of Faith': 'ROG', 'Pascal': 'Nvidia',
};

// Full-name tag for detail pages; the description pops up on hover/focus (tap on touch).
function availabilityTagHtml(tag, unitName) {
  var info = AVAILABILITY_INFO[tag];
  if (!info) return '';
  var source = COLLAB_SOURCE[unitName];
  var lines = [];
  if (source) lines.push('<strong>Collab with ' + source + '</strong>');
  // Plain collab units have nothing to add beyond the source line.
  if (!(source && tag === 'C')) lines.push(info.desc);
  return '<span class="tag avail-tag ' + info.cls + '" tabindex="0">' + info.label +
    '<span class="avail-tooltip" role="tooltip">' + lines.join('<br>') + '</span>' +
  '</span>';
}

function skillIconSrc(iconName) {
  return LOCAL_SKILL_BASE + encodeURIComponent(iconName) + '.png';
}

function skillIconErrorAttr(iconName) {
  var fallback = SKILL_BASE + encodeURIComponent(iconName) + '.png';
  return ' onerror="this.onerror=null;this.src=\'' + fallback + '\';"';
}

// Release order for pilots introduced after the initial 1.0 roster, oldest to newest.
// Pilots not listed here were part of the default 1.0 launch roster.
var PILOT_RELEASE_ORDER = [
  'Rosa', 'Hong', 'Sylvie', 'Eileen', 'Camilla', 'Erisa', 'Lorna', 'Kelly', 'Tiphys', 'Fia',
  'Dean', 'Asuka', 'Shinji', 'Rei', 'Cassha', 'Arthur', 'Ophelia', 'Anderson', 'Fregata',
  'Rosa: Judgment', 'Paloma', 'Matilda', 'Rosemary', 'Adele', 'Wyatt', 'Ada', 'Sapientia',
  'Veronica', 'Vincenza', 'Colin', 'Zoey', 'Wataru Ikusabe', 'Toraoh', 'Martini', 'Zheng Lexuan', 'Audrey',
  'Hailis', 'Maat', 'Hardaway', 'Tang', 'Gisele', 'Bertha', 'Kaidan the Invincible', 'Ann', 'Blackout', 'Niall', 'Lustre', 'Alena', 'Sylar', 'Cosette', 'Sonya', 'Morgana', 'Blightblade Ophelia', 'Echo', 'Kassandra',
];

function pilotReleaseOrder(pilotName) {
  var idx = PILOT_RELEASE_ORDER.indexOf(pilotName);
  return idx === -1 ? -1 : idx;
}

Pages.pilots = {
  title: 'Pilots',

  _activeRanks:       {},
  _activeOccupations: {},
  _activeVersions:    {},
  _activeLicenses:    {},
  _lastViewed:        null,
  _searchQuery:       '',
  _skinIndex:         null,

  // ── Routing entry point ────────────────────────────────────────────────────
  render: function (param) {
    var pilots = (window.PilotsData || {}).pilots || [];
    if (param) {
      var pilot = pilots.find(function (p) {
        return p.PilotName.toLowerCase() === decodeURIComponent(param).toLowerCase();
      });
      return pilot ? this._renderDetail(pilot) : '<p class="text-danger mt-3">Pilot not found.</p>';
    }
    return this._renderList(pilots);
  },

  // ── Listing page ───────────────────────────────────────────────────────────
  _renderList: function (pilots) {
    var occupations = [...new Set(pilots.map(function (p) { return p.Occupation; }))].sort();
    var versions    = [...new Set(pilots.map(function (p) { return p.version;    }))].sort();

    var rankButtons = ['SSR', 'SR', 'R'].map(function (q) {
      var suffix = QUALITY_CLASS[q].replace('rank-', '');
      return '<button class="filter-btn filter-rank-' + suffix + '" data-filter-rank="' + q + '">' + QUALITY_LABEL[q] + '</button>';
    }).join('');

    var occButtons = occupations.map(function (o) {
      return '<button class="filter-btn filter-occ" data-filter-occ="' + o + '">' + o + '</button>';
    }).join('');

    var verButtons = versions.map(function (v) {
      return '<button class="filter-btn filter-ver" data-filter-ver="' + v + '">v' + v + '</button>';
    }).join('');

    var licButtons = ['Light', 'Medium', 'Heavy'].map(function (l) {
      return '<button class="filter-btn filter-lic" data-filter-lic="' + l + '">' + l + '</button>';
    }).join('');

    var html = (
      '<div class="listing-header d-flex align-items-center">' +
        '<h1>Pilots</h1>' +
        '<span class="badge bg-secondary ms-3" id="pilot-count">' + pilots.length + '</span>' +
      '</div>' +
      '<div class="search-box-wrap">' +
        '<input type="text" class="search-box" id="pilot-search" placeholder="Search pilots by name..." />' +
      '</div>' +
      '<div class="filter-bar">' +
        '<div class="filter-group"><span class="filter-label">Rank</span><div class="filter-values">' + rankButtons + '</div></div>' +
        '<div class="filter-group"><span class="filter-label">License</span><div class="filter-values">' + licButtons + '</div></div>' +
        '<div class="filter-group"><span class="filter-label">Occupation</span><div class="filter-values">' + occButtons + '</div></div>' +
        '<div class="filter-group"><span class="filter-label">Version</span><div class="filter-values">' + verButtons + '</div></div>' +
      '</div>' +
      '<div class="row g-3" id="pilot-grid"></div>'
    );

    var self = this;
    setTimeout(function () {
      $('#pilot-search').val(self._searchQuery);
      self._renderGrid(pilots);

      $(document).on('click.pilots', '[data-filter-rank]', function () {
        var q = $(this).data('filter-rank');
        self._activeRanks[q] = !self._activeRanks[q];
        $(this).toggleClass('active', !!self._activeRanks[q]);
        self._renderGrid(pilots);
      });
      $(document).on('click.pilots', '[data-filter-occ]', function () {
        var o = $(this).data('filter-occ');
        self._activeOccupations[o] = !self._activeOccupations[o];
        $(this).toggleClass('active', !!self._activeOccupations[o]);
        self._renderGrid(pilots);
      });
      $(document).on('click.pilots', '[data-filter-ver]', function () {
        var v = $(this).data('filter-ver');
        self._activeVersions[v] = !self._activeVersions[v];
        $(this).toggleClass('active', !!self._activeVersions[v]);
        self._renderGrid(pilots);
      });
      $(document).on('click.pilots', '[data-filter-lic]', function () {
        var l = $(this).data('filter-lic');
        self._activeLicenses[l] = !self._activeLicenses[l];
        $(this).toggleClass('active', !!self._activeLicenses[l]);
        self._renderGrid(pilots);
      });
      $(document).on('input.pilots', '#pilot-search', function () {
        self._searchQuery = $(this).val();
        self._renderGrid(pilots);
      });
    }, 0);

    return html;
  },

  _renderGrid: function (pilots) {
    var activeRanks = Object.keys(this._activeRanks).filter(k => this._activeRanks[k]);
    var activeOccs  = Object.keys(this._activeOccupations).filter(k => this._activeOccupations[k]);
    var activeVers  = Object.keys(this._activeVersions).filter(k => this._activeVersions[k]);
    var activeLics  = Object.keys(this._activeLicenses).filter(k => this._activeLicenses[k]);

    var query  = (this._searchQuery || '').trim().toLowerCase();
    var filtered = pilots.filter(function (p) {
      var rankOk   = activeRanks.length === 0 || activeRanks.indexOf(p.quality)   !== -1;
      var occOk    = activeOccs.length  === 0 || activeOccs.indexOf(p.Occupation) !== -1;
      var verOk    = activeVers.length  === 0 || activeVers.indexOf(p.version)    !== -1;
      var licOk    = activeLics.length  === 0 || activeLics.indexOf(p.AllowedMechaDriveList_DriveAllowedList) !== -1;
      var searchOk = !query || (p.PilotName || '').toLowerCase().indexOf(query) !== -1;
      return rankOk && occOk && verOk && licOk && searchOk;
    }).slice().sort(function (a, b) {
      return (RANK_ORDER[b.quality] || 0) - (RANK_ORDER[a.quality] || 0)
        || pilotReleaseOrder(b.PilotName) - pilotReleaseOrder(a.PilotName)
        || parseFloat(b.version) - parseFloat(a.version)
        || parseFloat(b.ID) - parseFloat(a.ID);
    });

    var cards = filtered.map(function (p) {
      var rankLabel = QUALITY_LABEL[p.quality] || p.quality;
      var rankClass = QUALITY_CLASS[p.quality] || '';
      var bgSrc     = QUALITY_BG[p.quality] || '';
      var imgSrc      = LOCAL_AVATAR_BASE + encodeURIComponent(p.PortraitHeroIcon) + '.png';
      var imgFallback = AVATAR_BASE + encodeURIComponent(p.PortraitHeroIcon) + '.png';

      var weapon = pilotSignatureWeapon(p.PilotName);
      var weaponIconHtml = '';
      if (weapon) {
        var wImgSrc = weaponIconSrc(weapon);
        weaponIconHtml = '<img class="pilot-weapon-icon" src="' + wImgSrc + '" alt="' + $('<span>').text(weapon.name).html() + '" loading="lazy" />';
      }

      return (
        '<div class="col-6 col-sm-4 col-md-3 col-xl-2">' +
          '<a class="pilot-card" href="' + App.href('pilots', p.PilotName) + '" data-pilot="' + encodeURIComponent(p.PilotName) + '">' +
            '<div class="pilot-avatar" style="background-image:url(\'' + bgSrc + '\')">' +
              '<img src="' + imgSrc + '" onerror="this.onerror=null;this.src=\'' + imgFallback + '\';" alt="' + $('<span>').text(p.PilotName).html() + '" loading="lazy" />' +
              '<span class="version-badge">v' + $('<span>').text(p.version).html() + '</span>' +
              '<span class="rank-badge ' + rankClass + '">' + rankLabel + '</span>' +
              ((p.AlternateSkins || []).length ? SKIN_BADGE_HTML : '') +
              (p.HasLinkUpgrade ? LINK_BADGE_HTML : '') +
            '</div>' +
            '<div class="pilot-info">' +
              '<div class="pilot-info-text">' +
                '<div class="pilot-name">' + $('<span>').text(p.PilotName).html() + '</div>' +
                '<div class="pilot-realname">' + $('<span>').text(p.RealName).html() + '</div>' +
                '<div class="pilot-tags">' +
                  '<span class="tag">' + $('<span>').text(p.Occupation).html() + '</span>' +
                  (p.AllowedMechaDriveList_DriveAllowedList ? '<span class="tag tag-license">' + $('<span>').text(p.AllowedMechaDriveList_DriveAllowedList).html() + '</span>' : '') +
                '</div>' +
              '</div>' +
              weaponIconHtml +
            '</div>' +
          '</a>' +
        '</div>'
      );
    }).join('');

    $('#pilot-grid').html(cards || '<p class="text-secondary ms-2 mt-2">No pilots match the selected filters.</p>');
    $('#pilot-count').text(filtered.length);

    if (this._lastViewed) {
      var $card = $('[data-pilot="' + encodeURIComponent(this._lastViewed) + '"]');
      if ($card.length) $card[0].scrollIntoView({ block: 'center' });
      this._lastViewed = null;
    }

    var self = this;
    $(document).on('click.pilots', '.pilot-card', function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      self._lastViewed = decodeURIComponent($(this).data('pilot'));
    });
  },

  // ── Detail page ────────────────────────────────────────────────────────────
  _renderDetail: function (p) {
    // The "Animated Banner Image" button: shown when the pilot has an animated
    // banner, opens it in the gacha FX popup (js/gacha-fx.js).
    GachaFx.initButton('pilot', p.ID, p.PilotName, 'pilots-fx');
    return this._buildDetail(p);
  },

  _buildDetail: function (p) {
    var self = this;
    var rankLabel   = QUALITY_LABEL[p.quality] || p.quality;
    var rankClass   = QUALITY_CLASS[p.quality] || '';
    var bgSrc       = QUALITY_BG[p.quality] || '';

    var skinLetters = ['A'].concat(p.AlternateSkins || []);
    if (this._skinIndex == null || this._skinIndex >= skinLetters.length) this._skinIndex = 0;
    var skinIdx = this._skinIndex;

    function avatarKeyFor(letter) {
      return p.AvatarHeroIcon.replace(/^(.*)A_Raw$/, '$1' + letter + '_Raw');
    }
    function thumbKeyFor(letter) {
      return p.PortraitHeroIcon.replace(/^(.*)A_half$/, '$1' + letter + '_half');
    }
    function avatarSrcFor(letter) {
      return LOCAL_PORTRAIT_BASE + encodeURIComponent(avatarKeyFor(letter)) + '.png';
    }
    function thumbSrcFor(letter) {
      return LOCAL_AVATAR_BASE + encodeURIComponent(thumbKeyFor(letter)) + '.png';
    }
    function avatarFallbackFor(letter) {
      return PORTRAIT_BASE + encodeURIComponent(avatarKeyFor(letter)) + '.png';
    }
    function thumbFallbackFor(letter) {
      return AVATAR_BASE + encodeURIComponent(thumbKeyFor(letter)) + '.png';
    }
    var portraitSrc     = avatarSrcFor(skinLetters[skinIdx]);
    var portraitFallback = avatarFallbackFor(skinLetters[skinIdx]);
    var thumbSrc         = thumbSrcFor(skinLetters[skinIdx]);
    var thumbFallback    = thumbFallbackFor(skinLetters[skinIdx]);

    function skinVersionFor(i) {
      return i > 0 ? (p.SkinVersions || {})[skinLetters[i]] || '' : '';
    }
    function skinNameFor(i) {
      return i > 0 ? (p.SkinNames || {})[skinLetters[i]] || '' : '';
    }
    var skinNavHtml = '';
    if (skinLetters.length > 1) {
      skinNavHtml =
        '<button class="skin-nav skin-nav-prev" data-skin-nav="prev" aria-label="Previous skin">&#10094;</button>' +
        '<button class="skin-nav skin-nav-next" data-skin-nav="next" aria-label="Next skin">&#10095;</button>' +
        '<div class="portrait-loading"></div>' +
        // Global version the shown alternate skin came out in (data/db/skin_versions.json).
        '<span class="skin-name-badge"' + (skinNameFor(skinIdx) ? '' : ' hidden') + '>' +
          $('<span>').text(skinNameFor(skinIdx)).html() +
        '</span>' +
        '<span class="skin-version-badge"' + (skinVersionFor(skinIdx) ? '' : ' hidden') + '>' +
          (skinVersionFor(skinIdx) ? 'v' + $('<span>').text(skinVersionFor(skinIdx)).html() : '') +
        '</span>' +
        '<div class="skin-dots">' +
          skinLetters.map(function (l, i) {
            return '<span class="skin-dot' + (i === skinIdx ? ' active' : '') + '"></span>';
          }).join('') +
        '</div>';

      $(document).off('click.pilots-skin').on('click.pilots-skin', '[data-skin-nav]', function () {
        if (self._skinTransitioning) return;
        var dir = $(this).data('skin-nav') === 'next' ? 1 : -1;
        var nextIdx = (self._skinIndex + dir + skinLetters.length) % skinLetters.length;
        var newSrc      = avatarSrcFor(skinLetters[nextIdx]);
        var newSrcFallback = avatarFallbackFor(skinLetters[nextIdx]);
        var newThumb    = thumbSrcFor(skinLetters[nextIdx]);
        var newThumbFallback = thumbFallbackFor(skinLetters[nextIdx]);

        self._skinIndex = nextIdx;
        self._skinTransitioning = true;

        var $img     = $('.detail-portrait-img');
        var $thumb   = $('.detail-name-avatar');
        var $loading = $('.portrait-loading');
        var outCls   = dir === 1 ? 'skin-slide-out-left'  : 'skin-slide-out-right';
        var inCls    = dir === 1 ? 'skin-slide-in-right'  : 'skin-slide-in-left';

        $loading.addClass('active');
        $img.addClass(outCls);
        $thumb.css('opacity', 0);

        var settle = function (finalSrc) {
          $loading.removeClass('active');
          $img.attr('src', finalSrc).removeClass(outCls).addClass(inCls);
          $thumb.attr('onerror', "this.onerror=null;this.src='" + newThumbFallback + "';").attr('src', newThumb);
          // force reflow so the browser registers the "in" starting position
          // before we remove it, otherwise the transition wouldn't play
          void $img[0].offsetWidth;
          requestAnimationFrame(function () {
            $img.removeClass(inCls);
            $thumb.css('opacity', 1);
          });
          setTimeout(function () { self._skinTransitioning = false; }, 260);
        };
        var preload = new Image();
        preload.onload = function () { settle(newSrc); };
        preload.onerror = function () {
          var fallbackPreload = new Image();
          fallbackPreload.onload = fallbackPreload.onerror = function () { settle(newSrcFallback); };
          fallbackPreload.src = newSrcFallback;
        };
        preload.src = newSrc;

        $('.skin-dot').removeClass('active').eq(nextIdx).addClass('active');
        var nextVer = skinVersionFor(nextIdx);
        var nextName = skinNameFor(nextIdx);
        $('.skin-name-badge').text(nextName).prop('hidden', !nextName);
        $('.skin-version-badge').text(nextVer ? 'v' + nextVer : '').prop('hidden', !nextVer);
      });
    }

    // Profession Neuron (UnitType 6); see _renderSkills for why not skill IDs.
    var innateEntry = (p.biomimetic_computer_data || []).find(function (e) {
      return e.UnitType === '6';
    });
    var occIconHtml = innateEntry && innateEntry.icon
      ? '<img class="occupation-icon" src="' + OCCUPATION_BASE + encodeURIComponent(innateEntry.icon) + '.png" alt="" />'
      : '';

    var cnWarning = parseFloat(p.version) > GLOBAL_VERSION
      ? '<div class="cn-warning">This Pilot data is translated from CN text, there might be inaccuracy and mismatch. The actual translation will be updated when this unit is released in Global.</div>'
      : '';

    return (
      cnWarning +
      '<a href="' + App.href('pilots') + '" class="btn-back">&#8592; Back to Pilots</a>' +
      '<div class="detail-name-row">' +
        '<div class="detail-avatar-col">' +
          '<img class="detail-name-avatar" src="' + thumbSrc + '" onerror="this.onerror=null;this.src=\'' + thumbFallback + '\';" alt="' + $('<span>').text(p.PilotName).html() + '" style="background-image:url(\'' + bgSrc + '\')" />' +
          availabilityTagHtml(PILOT_AVAILABILITY[p.PilotName], p.PilotName) +
        '</div>' +
        '<div>' +
          '<h1 class="detail-name">' + occIconHtml + $('<span>').text(p.PilotName).html() + '</h1>' +
          '<p class="detail-realname">' + $('<span>').text(p.RealName).html() + '</p>' +
          '<div class="detail-tags">' +
            '<span class="tag">' + $('<span>').text(p.Gender).html() + '</span>' +
            '<span class="tag">' + $('<span>').text(p.Occupation).html() + '</span>' +
            (p.AllowedMechaDriveList_DriveAllowedList ? '<span class="tag tag-license">' + $('<span>').text(p.AllowedMechaDriveList_DriveAllowedList + ' License').html() + '</span>' : '') +
            '<span class="version-badge-inline">v' + $('<span>').text(p.version).html() + '</span>' +
            '<span class="rank-badge ' + rankClass + '">' + rankLabel + '</span>' +
          '</div>' +
        '</div>' +
        this._renderStats(p.stats, p.statRanks) +
      '</div>' +
      '<div class="detail-layout">' +
        '<div class="detail-portrait-col fx-portrait-col">' +
          '<div class="detail-portrait" style="background-image:url(\'' + bgSrc + '\')">' +
            // Faction logo (ConfigDataPilotCampInfo) as a faded watermark behind the portrait.
            (p.FactionIcon ? '<div class="detail-portrait-faction" style="background-image:url(\'' + ASSET_BASE + 'data/unlisted/factions/' + p.FactionIcon + '.png\')"></div>' : '') +
            '<img class="detail-portrait-img" src="' + portraitSrc + '" onerror="this.onerror=null;this.src=\'' + portraitFallback + '\';" alt="' + $('<span>').text(p.PilotName).html() + '" />' +
            skinNavHtml +
          '</div>' +
          // Shown once the assets repo's manifest says this pilot has one
          GachaFx.buttonHtml(p.ID) +
        '</div>' +
        '<div class="detail-info-col">' +
          '<div class="detail-talents">' +
            this._renderTalent(p.Talent0_2Ability, 'Basic Talent') +
            this._renderTalent(p.Talent3_5Ability, 'Ascended Talent') +
            this._renderWeaponTalent(p.PilotName) +
          '</div>' +
        '</div>' +
      '</div>' +
      this._renderTabs(p)
    );
  },

  // Skills / Neural Drive / Link / Lore / Voice Lines tabs under the portrait (js/lore.js, js/voice.js).
  _renderTabs: function (p) {
    return Lore.tabsHtml([
      ['skills', 'Skills', this._renderSkills(p.biomimetic_computer_data) + this._renderSummonSkills(p) + this._renderFormSkillGroups(p)],
      ['neural', 'Neural Drive', this._renderNeuralDrive(p.NeuralDriveTemplate, p.stats, p.Occupation)],
      ['links', 'Neural Link', p.HasLinks ? Lore.loadingHtml : ''],
      ['lore', 'Lore', Lore.loadingHtml],
      ['voice', 'Voice Lines', Lore.loadingHtml]
    ], { kind: 'pilots', id: p.ID });
  },

  _renderStats: function (stats, ranks) {
    if (!stats) return '';
    // Icon_RnD_N_100x follows the R&D attribute order (see bench.js ATTRS).
    var ATTRS = [
      { key: 'Combat',      label: 'Melee',    icon: 'Icon_RnD_N_1001' },
      { key: 'Assault',     label: 'Assault',  icon: 'Icon_RnD_N_1002' },
      { key: 'Shooting',    label: 'Ranged',   icon: 'Icon_RnD_N_1003' },
      { key: 'Tactics',     label: 'Tactical', icon: 'Icon_RnD_N_1004' },
      { key: 'Engineering', label: 'Mechanic', icon: 'Icon_RnD_N_1005' },
      { key: 'Defense',     label: 'Defense',  icon: 'Icon_RnD_N_1006' }
    ];
    var present = ATTRS.filter(function (a) { return stats[a.key] !== undefined && stats[a.key] !== ''; });
    if (!present.length) return '';

    // Bars share one scale: the highest attribute value of any pilot.
    if (!this._attrMax) {
      var max = 0;
      ((window.PilotsData && PilotsData.pilots) || []).forEach(function (pl) {
        ATTRS.forEach(function (a) { max = Math.max(max, parseFloat((pl.stats || {})[a.key]) || 0); });
      });
      this._attrMax = max;
    }
    var scale = Math.max(this._attrMax, 1);

    ranks = ranks || {};
    var rankValues = present.map(function (a) { return ranks[a.key]; }).filter(function (r) { return r != null; });
    var bestRank = rankValues.length ? Math.min.apply(Math, rankValues) : null;

    var cells = present.map(function (a) {
      var value  = parseFloat(stats[a.key]) || 0;
      var rank   = ranks[a.key];
      var isBest = rank != null && rank === bestRank;
      var pct    = Math.min(100, value / scale * 100).toFixed(1);
      var rankHtml = rank
        ? '<span class="stat-rank' + (isBest ? ' stat-rank-top' : '') + '">#' + rank + '</span>'
        : '';
      return (
        '<div class="pilot-attr' + (isBest ? ' pilot-attr-top' : '') + '" tabindex="0">' +
          '<span class="avail-tooltip" role="tooltip">' + a.label + '</span>' +
          '<img class="pilot-attr-icon" src="' + ASSET_BASE + 'data/unlisted/rnd/' + a.icon + '.png" alt="' + a.label + '" />' +
          '<div class="pilot-attr-track"><div class="pilot-attr-bar" style="width:' + pct + '%"></div></div>' +
          '<span class="pilot-attr-value">' + $('<span>').text(String(stats[a.key])).html() + '</span>' +
          '<span class="pilot-attr-rank">' + rankHtml + '</span>' +
        '</div>'
      );
    }).join('');

    return '<div class="pilot-attr-chart skill-card">' + cells + '</div>';
  },

  // AP line at the top of the Neural Drive tab.
  //   Initial: base + Neural (+ potential in brackets), base set by hand above.
  //   Cap / Recovery: mined base (+ Neural in brackets).
  // Only unconditional Neural nodes count ("Initial AP +N.", "AP Cap +N.", "AP Regen +N.").
  _renderApLine: function (stats, nd, occupation) {
    if (!stats) return '';
    var ND_KEY = { 'Initial AP': 'init', 'AP Cap': 'max', 'AP Regen': 'rec' };
    var neural = { init: 0, max: 0, rec: 0 };
    ((nd && nd.ListChipPartition) || []).forEach(function (part) {
      (part.ListActivationEffects || []).forEach(function (eff) {
        var text = ((eff.PassiveSkill || {}).SpecificEffects || '').replace(/<[^>]+>/g, '').trim();
        var m = /^(Initial AP|AP Cap|AP Regen) \+(\d+)\.?$/.exec(text);
        if (m) neural[ND_KEY[m[1]]] += parseInt(m[2], 10);
      });
    });
    function fmt(label, base, add) {
      if (base === undefined || base === '') return null;
      var n = parseFloat(base);
      return label + ' ' + base + (add && !isNaN(n) ? ' (' + (n + add) + ')' : '');
    }
    var initBase = (PILOT_BASE_INIT_AP[occupation] || PILOT_BASE_INIT_AP._default) + neural.init;
    var parts = [
      fmt('Initial', initBase, PILOT_POTENTIAL_INIT_AP),
      fmt('Cap', stats.MaximumPilotAPValue_PilotAPMaxBase, neural.max),
      fmt('Recovery', stats.PilotAPRecoveryperTurn_PilotAPRecoverBase, neural.rec)
    ].filter(Boolean);
    return '<span class="nd-ap">AP: ' + $('<span>').text(parts.join(' - ')).html() + '</span>';
  },





  _renderTalent: function (talent, label) {
    if (!talent || !talent.name) return '';
    var iconSrc = skillIconSrc(talent.SkillIcon);
    var desc    = this._parseEffects(talent.SpecificEffects || '');

    return (
      '<div class="talent-card">' +
        '<div class="talent-header">' +
          '<img class="talent-icon" src="' + iconSrc + '"' + skillIconErrorAttr(talent.SkillIcon) + ' alt="' + $('<span>').text(talent.name).html() + '" />' +
          '<div>' +
            '<div class="talent-label">' + label + '</div>' +
            '<div class="talent-name">' + $('<span>').text(talent.name).html() + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="talent-desc">' + desc + '</div>' +
      '</div>'
    );
  },

  _renderWeaponTalent: function (pilotName) {
    var weapon  = pilotSignatureWeapon(pilotName);
    if (!weapon) return '';

    var ps = (weapon.PassiveSkill || []).find(function (p) {
      return (p.SpecificEffects || '').indexOf('Enhanced') === 0;
    });
    if (!ps) return '';

    var weaponImgSrc = weaponIconSrc(weapon);
    var desc = this._parseEffects(ps.SpecificEffects || '');

    return (
      '<div class="talent-card">' +
        '<div class="talent-header">' +
          '<a href="' + App.href('weapons', weapon.name) + '" class="talent-weapon-icon-link">' +
            '<img class="talent-icon talent-weapon-icon" src="' + weaponImgSrc + '" alt="' + $('<span>').text(weapon.name).html() + '" />' +
          '</a>' +
          '<div>' +
            '<div class="talent-label">Signature Weapon</div>' +
            '<div class="talent-name">' + $('<span>').text(ps.name || weapon.name).html() + '</div>' +
            '<div class="talent-weapon-name">' +
              $('<span>').text(weapon.name).html() +
              (weapon.version ? ' <span class="version-badge-inline">v' + weapon.version + '</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="talent-desc">' + desc + '</div>' +
      '</div>'
    );
  },

  _renderSkills: function (bcd) {
    var self = this;
    var TYPE_LABEL = { EquipmentSkill: 'Attack', Order: 'Code', SpecialAssault: 'Code + Attack' };
    var TYPE_CLASS = { EquipmentSkill: 'skill-type-attack', Order: 'skill-type-code', SpecialAssault: 'skill-type-special' };

    // The innate skill lives on the Profession Neuron (UnitType 6). Skill IDs
    // aren't reliable for this: Shifters (Hailis, Lustre) and manually-added
    // pilots don't follow the CN "<profession>00001" numbering.
    var isInnate  = function (e) { return e.UnitType === '6'; };
    var withSkill = (bcd || []).filter(function (e) { return e.skill && e.skill.SkillIcon; });
    var innate    = withSkill.filter(isInnate);
    var regular   = withSkill.filter(function (e) { return !isInnate(e); });

    function buildCard(entry, overrideLabel, overrideCls) {
      var sk        = entry.skill;
      var type      = sk.type || null;
      var typeLabel = overrideLabel || (type ? (TYPE_LABEL[type] || type) : 'Passive');
      var typeCls   = overrideCls  || (type ? (TYPE_CLASS[type] || '') : 'skill-type-passive');
      var desc      = self._parseEffects(sk.describe || sk.SpecificEffects || '');
      var iconSrc   = skillIconSrc(sk.SkillIcon);

      var statBadges = type && !overrideLabel ? (
        '<span class="skill-stat"><span class="skill-stat-label">AP</span>' + (sk.Ap || '—') + '</span>' +
        '<span class="skill-stat"><span class="skill-stat-label">CD</span>' + (sk.CD || '0') + '</span>'
      ) : '';

      var typeBadges = overrideLabel
        ? '<span class="skill-type-badge ' + typeCls + '">' + typeLabel + '</span>'
        : type === 'SpecialAssault'
          ? '<span class="skill-type-badge skill-type-code">Code</span><span class="skill-type-badge skill-type-attack">Attack</span>'
          : '<span class="skill-type-badge ' + typeCls + '">' + typeLabel + '</span>';

      if (sk.resource === 'PP') {
        typeBadges += '<span class="skill-type-badge skill-type-pp">PP</span>';
      }

      return (
        '<div class="skill-card">' +
          '<div class="skill-header">' +
            '<img class="skill-icon" src="' + iconSrc + '"' + skillIconErrorAttr(sk.SkillIcon) + ' alt="' + $('<span>').text(sk.name).html() + '" />' +
            '<div class="skill-header-info">' +
              '<div class="skill-name-row">' +
                '<span class="skill-name">' + $('<span>').text(sk.name).html() + '</span>' +
                typeBadges +
              '</div>' +
              '<div class="skill-stats">' + statBadges + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="talent-desc">' + desc + '</div>' +
        '</div>'
      );
    }

    var innateHtml  = innate.map(function (e)  { return buildCard(e, 'Passive · Innate', 'skill-type-innate'); }).join('');
    var regularHtml = regular.map(function (e) { return buildCard(e); }).join('');

    if (!innateHtml && !regularHtml) return '';

    return (
      '<div class="nd-section">' +
        (innateHtml  ? '<div class="skill-list skill-list-innate mb-3">' + innateHtml  + '</div>' : '') +
        (regularHtml ? '<div class="skill-list">' + regularHtml + '</div>' : '') +
      '</div>'
    );
  },

  _renderSummonSkills: function (p) {
    var skills = p.summonSkills;
    if (!skills || !skills.length) return '';
    var self = this;

    var talentIcon = ((p.Talent0_2Ability || {}).SkillIcon || (p.Talent0_2Ability || {}).icon) || '';
    var talentIconHtml = talentIcon
      ? '<img class="skill-icon summon-section-icon" src="' + skillIconSrc(talentIcon) + '"' + skillIconErrorAttr(talentIcon) + ' alt="" />'
      : '';
    var talentName = (p.Talent0_2Ability || {}).name || 'Summon';

    var TYPE_LABEL = { EquipmentSkill: 'Attack', Order: 'Code', SpecialAssault: 'Code + Attack' };
    var TYPE_CLASS = { EquipmentSkill: 'skill-type-attack', Order: 'skill-type-code', SpecialAssault: 'skill-type-special' };

    var cardsHtml = skills.map(function (sk) {
      var type      = sk.type || null;
      var typeLabel = type ? (TYPE_LABEL[type] || type) : 'Passive';
      var typeCls   = type ? (TYPE_CLASS[type] || '') : 'skill-type-passive';
      var desc      = self._parseEffects(sk.describe || sk.SpecificEffects || '');
      var iconSrc   = skillIconSrc(sk.icon.replace(/\.png$/, ''));

      var statBadges = type
        ? '<span class="skill-stat"><span class="skill-stat-label">AP</span>' + (sk.Ap || '—') + '</span>' +
          '<span class="skill-stat"><span class="skill-stat-label">CD</span>' + (sk.CD || '0') + '</span>'
        : (sk.Ap != null
          ? '<span class="skill-stat"><span class="skill-stat-label">AP</span>' + sk.Ap + '</span>' +
            '<span class="skill-stat"><span class="skill-stat-label">CD</span>' + (sk.CD || '0') + '</span>'
          : '');

      var typeBadge = '<span class="skill-type-badge ' + typeCls + '">' + typeLabel + '</span>';

      return (
        '<div class="skill-card">' +
          '<div class="skill-header">' +
            '<img class="skill-icon" src="' + iconSrc + '" alt="' + $('<span>').text(sk.name).html() + '" />' +
            '<div class="skill-header-info">' +
              '<div class="skill-name-row">' +
                '<span class="skill-name">' + $('<span>').text(sk.name).html() + '</span>' +
                typeBadge +
              '</div>' +
              '<div class="skill-stats">' + statBadges + '</div>' +
            '</div>' +
          '</div>' +
          (desc ? '<div class="talent-desc">' + desc + '</div>' : '') +
        '</div>'
      );
    }).join('');

    return (
      '<div class="nd-section">' +
        '<div class="section-heading summon-section-heading">' +
          talentIconHtml +
          $('<span>').text(talentName).html() + ' — Skills' +
        '</div>' +
        '<div class="skill-list">' + cardsHtml + '</div>' +
      '</div>'
    );
  },

  // Some skills (e.g. a weapon-type-dependent "use the strongest attack for
  // your current form" skill) reference a whole roster of underlying attacks
  // inline as bracketed keywords — with a dozen-plus per form, that single
  // card's hover/description became unreadably long. Those skills' own
  // describe text is kept short instead (see _renderSkills), and their full
  // roster gets its own dedicated section here, one real card per skill, so
  // nothing needs to be discovered via hover.
  _formSkillSlug: function (title) {
    return 'form-skills-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  },

  _renderFormSkillGroups: function (p) {
    var groups = p.formSkillGroups;
    if (!groups || !groups.length) return '';
    var self = this;
    var TYPE_LABEL = { EquipmentSkill: 'Attack', Order: 'Code', SpecialAssault: 'Code + Attack' };
    var TYPE_CLASS = { EquipmentSkill: 'skill-type-attack', Order: 'skill-type-code', SpecialAssault: 'skill-type-special' };

    return groups.map(function (group) {
      var iconHtml = group.icon
        ? '<img class="skill-icon summon-section-icon" src="' + skillIconSrc(group.icon) + '"' + skillIconErrorAttr(group.icon) + ' alt="" />'
        : '';

      var formsHtml = (group.groups || []).map(function (form) {
        var cardsHtml = (form.skills || []).map(function (sk) {
          var type      = sk.type || null;
          var typeLabel = type ? (TYPE_LABEL[type] || type) : 'Passive';
          var typeCls   = type ? (TYPE_CLASS[type] || '') : 'skill-type-passive';
          var desc      = self._parseEffects(sk.describe || sk.SpecificEffects || '');
          var iconSrc   = skillIconSrc(sk.icon);
          var statBadges =
            '<span class="skill-stat"><span class="skill-stat-label">AP</span>' + (sk.Ap || '—') + '</span>' +
            '<span class="skill-stat"><span class="skill-stat-label">CD</span>' + (sk.CD || '0') + '</span>';

          return (
            '<div class="skill-card">' +
              '<div class="skill-header">' +
                '<img class="skill-icon" src="' + iconSrc + '"' + skillIconErrorAttr(sk.icon) + ' alt="' + $('<span>').text(sk.name).html() + '" />' +
                '<div class="skill-header-info">' +
                  '<div class="skill-name-row">' +
                    '<span class="skill-name">' + $('<span>').text(sk.name).html() + '</span>' +
                    '<span class="skill-type-badge ' + typeCls + '">' + typeLabel + '</span>' +
                  '</div>' +
                  '<div class="skill-stats">' + statBadges + '</div>' +
                '</div>' +
              '</div>' +
              (desc ? '<div class="talent-desc">' + desc + '</div>' : '') +
            '</div>'
          );
        }).join('');

        return (
          '<div class="form-skill-group">' +
            (form.label ? '<div class="form-skill-group-label">' + $('<span>').text(form.label).html() + '</div>' : '') +
            '<div class="skill-list">' + cardsHtml + '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="nd-section" id="' + self._formSkillSlug(group.title) + '">' +
          '<div class="section-heading summon-section-heading">' +
            iconHtml +
            $('<span>').text(group.title).html() + ' — Form Skills' +
          '</div>' +
          formsHtml +
        '</div>'
      );
    }).join('');
  },

  _renderNeuralDrive: function (nd, stats, occupation) {
    var apLine = this._renderApLine(stats, nd, occupation);
    var hasParts = nd && nd.ListChipPartition && nd.ListChipPartition.length;
    if (!hasParts && !apLine) return '';

    var self         = this;
    var COMMON_BASE  = 'https://media.zlongame.com/media/pictures/cn/community/img/gl/gameInfo/common/';
    var SLOT_COLOR   = { Attack: 'slot-attack', Dodge: 'slot-dodge', Critical: 'slot-critical' };
    var gammaCount   = 0;

    var parts = (hasParts ? nd.ListChipPartition : []).map(function (part) {
      var type = part.TypeComputing; // Alpha | Beta | Gamma
      var iconKey;
      if (type === 'Alpha')      { iconKey = 'alpha'; }
      else if (type === 'Beta')  { iconKey = 'beta';  }
      else { gammaCount++; iconKey = 'gamma' + gammaCount; }

      var slots = (part.ListAssembled || '').split('/').filter(Boolean).map(function (s) {
        var cls = SLOT_COLOR[s.trim()] || '';
        return '<span class="nd-slot ' + cls + '" title="' + s.trim() + '"></span>';
      }).join('');

      var effects = (part.ListActivationEffects || []).map(function (eff) {
        var ps = eff.PassiveSkill;
        if (!ps) return '';
        var iconSrc = skillIconSrc(ps.SkillIcon);
        var desc    = self._parseEffects(ps.SpecificEffects || '');
        return (
          '<div class="nd-effect">' +
            '<div class="nd-effect-header">' +
              '<img class="talent-icon" src="' + iconSrc + '"' + skillIconErrorAttr(ps.SkillIcon) + ' alt="' + $('<span>').text(ps.name).html() + '" />' +
              '<div>' +
                '<div class="nd-effect-name">' + $('<span>').text(ps.name).html() + '</div>' +
                '<div class="nd-effect-req">' + eff.MinimumSum + ' pts to unlock</div>' +
              '</div>' +
            '</div>' +
            '<div class="talent-desc">' + desc + '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="nd-part">' +
          '<div class="nd-part-header">' +
            '<img class="nd-part-icon" src="' + COMMON_BASE + iconKey + '.png" alt="' + iconKey + '" />' +
            '<div class="nd-part-name">' + $('<span>').text(part.name).html() + '</div>' +
            '<div class="nd-slots-wrap">' +
              '<span class="nd-slots-label">Available chip slots</span>' +
              '<div class="nd-slots">' + slots + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="nd-effects">' + effects + '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="nd-section">' +
        (apLine ? '<div class="nd-ap-row">' + apLine + '</div>' : '') +
        (parts ? '<div class="nd-parts">' + parts + '</div>' : '') +
      '</div>'
    );
  },

  _parseEffects: function (text) {
    return Glossary.parseEffects(text);
  },

  destroy: function () {
    $(document).off('click.pilots');
    $(document).off('input.pilots');
    $(document).off('click.pilots-skin');
    $(document).off('click.pilots-fx');
    GachaFx.hide();
    this._activeRanks       = {};
    this._activeOccupations = {};
    this._activeVersions    = {};
    this._searchQuery       = '';
    this._skinIndex         = null;
    this._skinTransitioning = false;
  }
};

window.Pages = Pages;
