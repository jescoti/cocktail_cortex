// Shared palette module for cocktail-cartography.
// - BUCKETS: canonical bucket definitions (group/key/label/default/curated).
// - ING: ingredient snake_case id → { label, bucket }.
// - COLOR: live bucket-key → hex map; seeded from BUCKETS defaults, overridden by localStorage['cocktail-palette-v1'].
// - loadStoredPalette / persistPalette: sync COLOR to/from localStorage.
// - externalIcon / garnishIcon: DOM element factories. They require CSS classes
//   (icon-bitters, icon-absinthe, icon-egg, icon-sparkling, icon-dot, icon-cherry,
//    icon-twist, icon-olive, icon-mint, icon-salt) to be defined by the consuming page —
//   see viz/ingredient-pie/recipe-page.html <style> block for reference rules
//   (will be migrated into public/assets/palette.css or embedded per-page in Phase 2/3).

// ====================================================================
//   PALETTE — synced via localStorage key 'cocktail-palette-v1'
// ====================================================================
export const BUCKETS = [
  { group:'Base Spirits', key:'gin',     label:'Gin',     default:'#ccf4ff', curated:['#ccf4ff','#8CA8C4','#6FA8DC','#9EBACF','#B8CEE0'] },
  { group:'Base Spirits', key:'vodka',   label:'Vodka',   default:'#ededed', curated:['#ededed','#B8B8B8','#CFCFCF','#D5D5D5','#929297'] },
  { group:'Base Spirits', key:'rum',     label:'Rum',     default:'#eec991', curated:['#eec991','#C89862','#D4A670','#B0834F','#A87C48'] },
  { group:'Base Spirits', key:'tequila', label:'Tequila', default:'#ffcd75', curated:['#ffcd75','#F0E5A8','#E8D57B','#D4BF66','#B8A456'] },
  { group:'Base Spirits', key:'mezcal',  label:'Mezcal',  default:'#b08562', curated:['#b08562','#9c7556','#8a6749','#c49575','#7a5a40'] },
  { group:'Base Spirits', key:'whiskey', label:'Whiskey', default:'#d29760', curated:['#d29760','#86684A','#9B7B58','#A88A6A','#5E4730'] },
  { group:'Base Spirits', key:'brandy',  label:'Brandy',  default:'#d79679', curated:['#d79679','#8E5558','#A04040','#9D6265','#683F41'] },

  { group:'Citrus & Chartreuse', key:'lemon',        label:'Lemon',              default:'#FFE347', curated:['#FFE347','#E8D35A','#F2D857','#DBC14A','#D8C26A'] },
  { group:'Citrus & Chartreuse', key:'lime',         label:'Lime',               default:'#6fb752', curated:['#6fb752','#5E9648','#6FA850','#4E7E3B','#3F6B2F'] },
  { group:'Citrus & Chartreuse', key:'chartreuse',   label:'Chartreuse',         default:'#C4E458', curated:['#C4E458','#B5DC3E','#A8D033','#9BC832','#BFE455'] },
  { group:'Citrus & Chartreuse', key:'other_citrus', label:'Other citrus',       default:'#ffbc6b', curated:['#ffbc6b','#BE986A','#D89A4A','#C9A278','#B58758'] },

  { group:'Vermouth / fortified', key:'fortified',      label:'Sweet vermouth / red',  default:'#7a383c', curated:['#7a383c','#8A5058','#9D5D64','#6E4155','#A55D6A'] },
  { group:'Vermouth / fortified', key:'vermouth_dry',   label:'Dry vermouth / pale',   default:'#d4c789', curated:['#d4c789','#c2b67a','#e0d5a0','#b8a866','#ebdfa8'] },

  { group:'Liqueurs', key:'orange_liqueur',  label:'Orange liqueur',       default:'#ff913d', curated:['#ff913d','#C87A3E','#D98742','#E09854','#A45A2A'] },
  { group:'Liqueurs', key:'fruit_liqueur',   label:'Cherry/berry/stone',   default:'#b5738f', curated:['#b5738f','#5F4F6C','#6A5A7A','#7B688F','#453A55'] },
  { group:'Liqueurs', key:'floral_liqueur',  label:'Floral liqueur',       default:'#B892B4', curated:['#B892B4','#C8A0C4','#A082A0','#D4B2D0','#8C7290'] },
  { group:'Liqueurs', key:'herbal_liqueur',  label:'Herbal liqueur',       default:'#c29800', curated:['#c29800','#6A6550','#756E55','#807A62','#55503F'] },

  { group:'Modifiers', key:'amaro',      label:'Amaro / bitter',  default:'#E25B5B', curated:['#E25B5B','#C84545','#D94848','#B03838','#A33333'] },
  { group:'Modifiers', key:'sweetener',  label:'Sweetener',       default:'#f7c58d', curated:['#f7c58d','#8A7358','#9B7B4F','#A08960','#6E5A48'] },
  { group:'Modifiers', key:'dairy',      label:'Egg / dairy',     default:'#e7e3d9', curated:['#e7e3d9','#BFB295','#D6C7A4','#CCC0A0','#968C75'] },

  { group:'Bitters & extras', key:'angostura_bitters', label:"Angostura bitters",  default:'#a74706', curated:['#a74706','#8E3905','#C85A1A','#4A382C','#6B4028'] },
  { group:'Bitters & extras', key:'peychauds_bitters', label:"Peychaud's bitters", default:'#d45a4a', curated:['#d45a4a','#c84638','#e06e5d','#b03f30','#9a332a'] },
  { group:'Bitters & extras', key:'orange_bitters',    label:'Orange bitters',     default:'#e89a4e', curated:['#e89a4e','#d9853c','#f0a85c','#c07534','#b56a2c'] },
  { group:'Bitters & extras', key:'absinthe',          label:'Absinthe',           default:'#C8FF50', curated:['#C8FF50','#B8E442','#A8D438','#d6ff70','#8fb83c'] },
  { group:'Bitters & extras', key:'misc',               label:'Misc',              default:'#55555C', curated:['#55555C','#6C6C73','#48484F','#7C7C83','#3E3E45'] },
];

export const STORAGE_KEY = 'cocktail-palette-v1';

export const COLOR = {};
for (const b of BUCKETS) COLOR[b.key] = b.default;

export function loadStoredPalette() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    // Accept both shapes: {key: '#hex'} or {palette: {key: {color: '#hex'}}}
    const flat = data.palette ? Object.fromEntries(Object.entries(data.palette).map(([k,v]) => [k, v.color || v])) : data;
    for (const b of BUCKETS) {
      if (flat[b.key] && /^#[0-9a-f]{6}$/i.test(flat[b.key])) COLOR[b.key] = flat[b.key];
    }
  } catch (_) {}
}

export function persistPalette() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(COLOR)); } catch (_) {}
}

if (typeof localStorage !== 'undefined') loadStoredPalette();

// ====================================================================
//   INGREDIENTS
// ====================================================================
export const ING = {
  gin:{label:'Gin',bucket:'gin'}, old_tom_gin:{label:'Old Tom Gin',bucket:'gin'},
  vodka:{label:'Vodka',bucket:'vodka'},
  white_rum:{label:'White Rum',bucket:'rum'}, aged_rum:{label:'Aged Rum',bucket:'rum'}, dark_rum:{label:'Dark Rum',bucket:'rum'},
  tequila_blanco:{label:'Tequila Blanco',bucket:'tequila'}, mezcal:{label:'Mezcal',bucket:'mezcal'},
  bourbon:{label:'Bourbon',bucket:'whiskey'}, rye_whiskey:{label:'Rye Whiskey',bucket:'whiskey'}, scotch:{label:'Scotch',bucket:'whiskey'},
  cognac:{label:'Cognac',bucket:'brandy'}, applejack:{label:'Applejack',bucket:'brandy'},
  irish_whiskey:{label:'Irish whiskey',bucket:'whiskey'}, tequila_reposado:{label:'Tequila reposado',bucket:'tequila'},
  lemon_juice:{label:'Lemon juice',bucket:'lemon'}, lime_juice:{label:'Lime juice',bucket:'lime'},
  orange_juice:{label:'Orange juice',bucket:'other_citrus'}, grapefruit_juice:{label:'Grapefruit juice',bucket:'other_citrus'},
  green_chartreuse:{label:'Green Chartreuse',bucket:'chartreuse'}, yellow_chartreuse:{label:'Yellow Chartreuse',bucket:'chartreuse'},
  sweet_vermouth:{label:'Sweet vermouth',bucket:'fortified'}, punt_e_mes:{label:'Punt e Mes',bucket:'fortified'},
  dry_vermouth:{label:'Dry vermouth',bucket:'vermouth_dry'},
  lillet_blanc:{label:'Lillet Blanc',bucket:'vermouth_dry'}, cocchi_americano:{label:'Cocchi Americano',bucket:'vermouth_dry'},
  campari:{label:'Campari',bucket:'amaro'}, aperol:{label:'Aperol',bucket:'amaro'}, averna:{label:'Averna',bucket:'amaro'},
  amaro_nonino:{label:'Amaro Nonino',bucket:'fortified'},
  cointreau:{label:'Cointreau',bucket:'orange_liqueur'}, grand_marnier:{label:'Grand Marnier',bucket:'orange_liqueur'},
  curacao:{label:'Curaçao',bucket:'orange_liqueur'},
  maraschino:{label:'Maraschino',bucket:'fruit_liqueur'}, cherry_heering:{label:'Cherry Heering',bucket:'fruit_liqueur'},
  apricot_liqueur:{label:'Apricot liqueur',bucket:'fruit_liqueur'},
  creme_de_violette:{label:'Crème de Violette',bucket:'floral_liqueur'}, st_germain:{label:'St-Germain',bucket:'floral_liqueur'},
  benedictine:{label:'Bénédictine',bucket:'herbal_liqueur'},
  simple_syrup:{label:'Simple syrup',bucket:'sweetener'}, honey_syrup:{label:'Honey syrup',bucket:'sweetener'},
  demerara_syrup:{label:'Demerara syrup',bucket:'sweetener'}, orgeat:{label:'Orgeat',bucket:'sweetener'},
  agave_syrup:{label:'Agave syrup',bucket:'sweetener'}, grenadine:{label:'Grenadine',bucket:'sweetener'},
  angostura_bitters:{label:'Angostura',bucket:'angostura_bitters'}, peychauds_bitters:{label:"Peychaud's",bucket:'peychauds_bitters'},
  orange_bitters:{label:'Orange bitters',bucket:'orange_bitters'},
  egg_white:{label:'Egg white',bucket:'dairy'},
  absinthe:{label:'Absinthe',bucket:'absinthe'}, prosecco:{label:'Prosecco',bucket:'misc'}, sparkling_water:{label:'Sparkling water',bucket:'misc'},
};

// ====================================================================
//   ICONS (seasoning + extra + garnish)
// ====================================================================
export function externalIcon(ing) {
  const meta = ING[ing] || { bucket:'misc', label:ing };
  const el = document.createElement('div');
  const BITTERS = new Set(['angostura_bitters','peychauds_bitters','orange_bitters']);
  if (BITTERS.has(ing)) {
    el.className = 'icon-bitters';
    if (ing === 'peychauds_bitters') {
      el.classList.add('peychauds');
      el.style.borderTopColor = COLOR[meta.bucket] || '#888';
    } else {
      el.style.borderBottomColor = COLOR[meta.bucket] || '#888';
    }
  } else if (ing === 'absinthe') {
    el.className = 'icon-absinthe';
    el.style.borderTopColor = COLOR.absinthe || '#C8FF50';
  } else if (ing === 'egg_white') {
    el.className = 'icon-egg';
  } else if (ing === 'sparkling_water' || ing === 'prosecco') {
    el.className = 'icon-dot icon-sparkling';
  } else {
    el.className = 'icon-dot';
    el.style.background = COLOR[meta.bucket] || '#888';
  }
  el.dataset.ing = ing;
  el.dataset.bucket = meta.bucket;
  return el;
}

export function garnishIcon(g) {
  const el = document.createElement('div');
  switch (g.type) {
    case 'cherry':
      el.className = 'icon-cherry';
      el.style.background = COLOR.fruit_liqueur;
      el.dataset.bucket = 'fruit_liqueur';
      break;
    case 'twist_lemon':     el.className = 'icon-twist'; el.style.background = COLOR.lemon; el.dataset.bucket='lemon'; break;
    case 'twist_orange':    el.className = 'icon-twist orange'; el.style.background = COLOR.orange_liqueur; el.dataset.bucket='orange_liqueur'; break;
    case 'twist_lime':      el.className = 'icon-twist lime'; el.style.background = COLOR.lime; el.dataset.bucket='lime'; break;
    case 'twist_grapefruit':el.className = 'icon-twist grapefruit'; el.style.background = COLOR.other_citrus; el.dataset.bucket='other_citrus'; break;
    case 'olive':           el.className = 'icon-olive'; break;
    case 'mint':            el.className = 'icon-mint'; break;
    case 'rim_salt':        el.className = 'icon-salt'; break;
    default:                el.className = 'icon-dot'; el.style.background = '#888';
  }
  return el;
}
