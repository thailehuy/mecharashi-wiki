window.ShopsData = {
  // CN datamine data — patch numbers are approximate and rotation order/timing
  // may not exactly match Global.
  note: 'Compiled from CN datamine records. CN version numbers are approximate — Global timing and order may differ.',

  // Nostalgic Challenge Store (Refactor-in-Crisis's own store): two pilot
  // pledges per version, only one of which can be bought.
  crisis: [
    { version: '2.4', pilots: ['Kelly', 'Naomi'] },
    { version: '2.5', pilots: ['Hong', 'Eileen'] },
    { version: '2.6', pilots: ['Frida', 'Camilla'] },
    { version: '2.8', pilots: ['Arthur', 'Melissa'] },
    { version: '3.1', pilots: ['Lorna', 'Diracca'] },
    { version: '3.3', pilots: ['Fregata', 'Erisa'] },
    { version: '3.6', pilots: ['Paloma', 'Anderson'] },
    // Link Pilot Requisition Voucher I (item 12001391): pick 1 of 5, used as
    // Link material for the Pilot Resonance Interface. Version assumed (v4.0 Link).
    { version: '4.0', pilots: [], link: ['Dean', 'Sapientia', 'Marcus', 'Matilda', 'Shawnee'] }
  ],

  // The store's other items (ConfigDataFixedShopItemInfo, shop 115), paid
  // in Reconstruction Logs. Limits are lifetime caps that grow by the same
  // amount each season: global has 2 seasons' worth, CN 7.
  crisisItems: [
    { name: 'Transit Voucher',  icon: 'Icon_item_11100000',      count: 1,     price: 80,  global: 10, cn: 35 },
    { name: 'Recruit Voucher',  icon: 'Icon_item_11000000',      count: 1,     price: 80,  global: 10, cn: 35 },
    { name: 'Bulk Voucher',     icon: 'Icon_item_11100001',      count: 1,     price: 160, global: 10, cn: 35 },
    { name: 'Memory Fragment',  icon: 'Icon_item_10210001',      count: 50,    price: 50,  global: 16, cn: 56 },
    { name: 'Bay Bits',         icon: 'Icon_currency_DrawToken', count: 50,    price: 200, global: 8,  cn: 28 },
    { name: 'Expansive Flash',  icon: 'Icon_item_11800000',      count: 1,     price: 50,  global: 20, cn: 70 },
    { name: 'EN Container',     icon: 'Icon_item_10100010',      count: 1,     price: 20,  global: 20, cn: 70 },
    { name: 'Milkhama Dollar',  icon: 'Icon_currency_001',       count: 10000, price: 50,  global: 20, cn: 70 }
  ],

  // Arena Shop (ConfigDataFixedShopItemInfo, shop 111), checked against both
  // clients. Each rotation: the ST, 4 SSR +1 lv8 mods (x4, 3,000 each),
  // 4 SSR +2 lv4 mods (x2, 3,000) and 4 SR +1 lv4 mods (x4, 950).
  // Global sells Eye of Faith where CN sold Arcus. Versions up to Glasya come
  // from the EN client's dates; later ones assume an 18-week rotation (Border: 12) and
  // Global's ~5-week patch pace, numbered like CN (no x.9, 3.7 -> 4.0).
  arenaInfo: {
    prices: 'Per rotation: the ST, each lv8 mod as SSR +1 (limit 4, 3,000 coins), each lv4 mod as SSR +2 (limit 2, 3,000) and SR +1 (limit 4, 950).',
    extras: [
      { name: 'Core Upgrade Kit Selection Box', limit: 2, price: 18000, note: 'every rotation from Dias on' },
      { name: 'Paint Bucket 01–06', limit: 1, price: 3200, note: 'each, permanent' }
    ]
  },

  // Border FTZ (shop 112): new ST every 12 weeks; ST parts 9,600 Border
  // points, SSR mods 4,800 (+1 lv8 limit 4, +2 lv4 limit 2), SR +1 lv4 1,500
  // (limit 4). Global swaps two of CN's STs: Pascal for Blazer, Arcus for
  // Eye of Faith. Same version method as the Arena Shop (dates up to Aurora
  // from the EN client, later ones projected).
  borderInfo: {
    prices: 'Per rotation: the ST (9,600 points per part), each lv8 mod as SSR +1 (limit 4, 4,800), each lv4 mod as SSR +2 (limit 2, 4,800) and SR +1 (limit 4, 1,500). Paint colors and markings are sold for Honor points.'
  },

  rotations: [
    { shop: 'arena',  version: '1.0', st: 'Twilight Fang', lv8: ['Kinetic Mod', 'Combo Mod', 'Suppression Mod', 'Surmount Mod'], lv4: ['Power Mod', 'Dodge Mod', 'Crit Rate Mod', 'Accuracy Mod'] },
    { shop: 'border', version: '1.0', st: 'Gillesrais',    lv8: ['Urgent Repair Mod', 'Retaliation Mod', 'Adaptive Mod', 'Breaker Mod'], lv4: ['Tending Mod', 'DMG Taken Mod', 'Armor Mod', 'HP Mod'] },
    { shop: 'border', version: '1.2', st: 'Pascal',        lv8: ['Link Mod', 'Aim Afar Mod', 'Flawless Mod', 'Fortitude Mod'], lv4: ['MG Mod', 'Maintenance Mod', 'Crit DMG Mod', 'Anti-Assault Mod'] },
    { shop: 'arena',  version: '1.4', st: 'Blazer',        lv8: ['Poke Mod', 'Mitigation Mod', 'Vigilant Mod', 'Safeguard Mod'], lv4: ['ML Mod', 'Crit RES Mod', 'PB Mod', 'Anti-Tactical Mod'] },
    { shop: 'border', version: '1.4', st: 'Dopplesoldner', lv8: ['Urgent Repair Mod', 'Retaliation Mod', 'Adaptive Mod', 'Breaker Mod'], lv4: ['Tending Mod', 'DMG Taken Mod', 'Armor Mod', 'HP Mod'] },
    { shop: 'arena',  version: '1.7', st: 'Dias',          lv8: ['Kinetic Mod', 'Combo Mod', 'Suppression Mod', 'Surmount Mod'], lv4: ['Power Mod', 'Dodge Mod', 'Crit Rate Mod', 'Accuracy Mod'] },
    { shop: 'border', version: '1.7', st: 'Blue Bird',     lv8: ['Link Mod', 'Aim Afar Mod', 'Flawless Mod', 'Fortitude Mod'], lv4: ['MG Mod', 'Maintenance Mod', 'Crit DMG Mod', 'Anti-Assault Mod'] },
    { shop: 'border', version: '2.0', st: 'SEFAS',         lv8: ['Repair Mod', 'Matching Mod', 'Fortification Mod', 'Execution Mod'], lv4: ['Polearm Mod', 'Blade Mod', 'HMG Mod', 'Anti-Melee Mod'] },
    { shop: 'arena',  version: '2.1', st: 'Eye of Faith',  lv8: ['Poke Mod', 'Mitigation Mod', 'Vigilant Mod', 'Safeguard Mod'], lv4: ['ML Mod', 'Crit RES Mod', 'PB Mod', 'Anti-Tactical Mod'] },
    { shop: 'border', version: '2.3', st: 'Arcus',         lv8: ['Urgent Repair Mod', 'Retaliation Mod', 'Adaptive Mod', 'Breaker Mod'], lv4: ['Tending Mod', 'DMG Taken Mod', 'Armor Mod', 'HP Mod'] },
    { shop: 'arena',  version: '2.5', st: 'Glasya',        lv8: ['Kinetic Mod', 'Combo Mod', 'Suppression Mod', 'Surmount Mod'], lv4: ['Power Mod', 'Dodge Mod', 'Crit Rate Mod', 'Accuracy Mod'] },
    { shop: 'border', version: '2.5', st: 'Aurora',        lv8: ['Mass Repair Mod', 'Defender Mod', 'Crusher Mod', 'Accumulator Mod'], lv4: ['Chainsaw Mod', 'Flamethrower Mod', 'Rocket Mod', 'Anti-Sniper Mod'] },
    { shop: 'border', version: '2.8', st: 'Dreadtalon',    lv8: ['Opportunist Mod', 'Bombardment Mod', 'Ulfhednar Mod', 'Focus Mod'], lv4: ['MG Mod', 'Maintenance Mod', 'Crit DMG Mod', 'Anti-Assault Mod'] },
    { shop: 'arena',  version: '3.0', st: 'Kong',          lv8: ['Poke Mod', 'Mitigation Mod', 'Vigilant Mod', 'Safeguard Mod'], lv4: ['ML Mod', 'Crit RES Mod', 'PB Mod', 'Anti-Tactical Mod'] },
    { shop: 'border', version: '3.1', st: 'Malthus',       lv8: ['Link Mod', 'Aim Afar Mod', 'Flawless Mod', 'Fortitude Mod'], lv4: ['MG Mod', 'Maintenance Mod', 'Crit DMG Mod', 'Anti-Assault Mod'] },
    { shop: 'arena',  version: '3.3', st: 'Mithril',       lv8: ['Repair Mod', 'Matching Mod', 'Fortification Mod', 'Execution Mod'], lv4: ['Polearm Mod', 'Blade Mod', 'HMG Mod', 'Anti-Melee Mod'] },
    { shop: 'border', version: '3.3', st: 'Rex',           lv8: ['Mass Repair Mod', 'Defender Mod', 'Crusher Mod', 'Accumulator Mod'], lv4: ['Chainsaw Mod', 'Flamethrower Mod', 'Rocket Mod', 'Anti-Sniper Mod'] },
    { shop: 'border', version: '3.6', st: 'Heracles',      lv8: ['Opportunist Mod', 'Bombardment Mod', 'Ulfhednar Mod', 'Focus Mod'], lv4: ['MG Mod', 'Maintenance Mod', 'Crit DMG Mod', 'Anti-Assault Mod'] },
    { shop: 'arena',  version: '3.7', st: 'Thanatos',      lv8: ['Kinetic Mod', 'Combo Mod', 'Suppression Mod', 'Surmount Mod'], lv4: ['Power Mod', 'Dodge Mod', 'Crit Rate Mod', 'Accuracy Mod'] },
    { shop: 'border', version: '4.0', st: 'Igniter',       lv8: ['Link Mod', 'Aim Afar Mod', 'Flawless Mod', 'Fortitude Mod'], lv4: ['MG Mod', 'Maintenance Mod', 'Crit DMG Mod', 'Anti-Assault Mod'] },
    { shop: 'arena',  version: '4.2', st: 'Arbiter',       lv8: ['Poke Mod', 'Mitigation Mod', 'Vigilant Mod', 'Safeguard Mod'], lv4: ['ML Mod', 'Crit RES Mod', 'PB Mod', 'Anti-Tactical Mod'] },
    { shop: 'border', version: '4.2', st: 'Tengshe',       lv8: ['Mass Repair Mod', 'Defender Mod', 'Crusher Mod', 'Accumulator Mod'], lv4: ['Chainsaw Mod', 'Flamethrower Mod', 'Rocket Mod', 'Anti-Sniper Mod'] },
    { shop: 'border', version: '4.5', st: 'Kagemusha',     lv8: ['Opportunist Mod', 'Bombardment Mod', 'Ulfhednar Mod', 'Focus Mod'], lv4: ['MG Mod', 'Maintenance Mod', 'Crit DMG Mod', 'Anti-Assault Mod'] }
  ]
};
