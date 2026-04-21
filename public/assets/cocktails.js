// Shared drink data for cocktail-cartography. Tree + 46 recipes. See .planning/phases/01-shared-asset-modules/ for provenance.

const LEMON = '#FFE347';
const LIME  = '#6fb752';

// Sour cladogram — copied verbatim from public/index.html (pre-Paloma-removal), with Paloma leaf removed.
const sourTree = {
  id:'_root', isRoot:true,
  children: [
    { id:'_gin', label:'GIN', isBranch:true, children: [
      { id:'_gin_lime', label:'LIME', isBranch:true, citrusLabel:true, lineColor:LIME, children: [
        { id:'gimlet', swap:'the basic', children: [
          { id:'southside', swap:'+ mint' },
          { id:'last_word', swap:'simple → maraschino, + green Chartreuse' },
        ]},
      ]},
      { id:'_gin_lemon', label:'LEMON', isBranch:true, citrusLabel:true, lineColor:LEMON, children: [
        { id:'gin_sour', swap:'the basic', children: [
          { id:'bees_knees', swap:'simple → honey syrup' },
          { id:'fitzgerald', swap:'+ Angostura bitters' },
          { id:'white_lady', swap:'simple → Cointreau', children: [
            { id:'aviation', swap:'Cointreau → maraschino, + crème de violette' },
            { id:'corpse_reviver_2', swap:'+ Cocchi Americano, + absinthe rinse' },
          ]},
          { id:'army_navy', swap:'simple → orgeat' },
        ]},
      ]},
    ]},
    { id:'_bourbon', label:'BOURBON', isBranch:true, children: [
      { id:'_bourbon_pass', isBranch:true, tiedToParent:true, label:'LEMON', citrusLabel:true, lineColor:LEMON, children: [
        { id:'whiskey_sour', swap:'the basic', children: [
          { id:'gold_rush', swap:'simple → honey syrup' },
          { id:'final_ward', swap:'gin → rye, lime → lemon' },
          { id:'paper_plane', swap:'simple → Aperol, + Amaro Nonino' },
        ]},
      ]},
    ]},
    { id:'_cognac', label:'COGNAC', isBranch:true, children: [
      { id:'_cognac_pass', isBranch:true, tiedToParent:true, label:'LEMON', citrusLabel:true, lineColor:LEMON, children: [
        { id:'sidecar', swap:'simple → Cointreau', children: [
          { id:'champs_elysees', swap:'Cointreau → yellow Chartreuse, + simple' },
        ]},
      ]},
    ]},
    { id:'_rum', label:'RUM', isBranch:true, children: [
      { id:'_rum_pass', isBranch:true, tiedToParent:true, label:'LIME', citrusLabel:true, lineColor:LIME, children: [
        { id:'daiquiri', swap:'the basic' },
      ]},
    ]},
    { id:'_tequila', label:'TEQUILA', isBranch:true, children: [
      { id:'_tequila_pass', isBranch:true, tiedToParent:true, label:'LIME', citrusLabel:true, lineColor:LIME, children: [
        { id:'tommys_margarita', swap:'the basic (agave syrup)', children: [
          { id:'margarita', swap:'agave → Cointreau' },
        ]},
      ]},
    ]},
    { id:'_mezcal', label:'MEZCAL', isBranch:true, children: [
      { id:'_mezcal_pass', isBranch:true, tiedToParent:true, label:'LIME', citrusLabel:true, lineColor:LIME, children: [
        { id:'mezcal_sour', swap:'the basic', children: [
          { id:'naked_and_famous', swap:'simple → Aperol, + yellow Chartreuse' },
          { id:'division_bell', swap:'simple → Aperol, + maraschino' },
        ]},
      ]},
    ]},
  ]
};

// Stirred cladogram — copied verbatim from public/index.html.
const stirredTree = {
  id:'_root', isRoot:true,
  children: [
    { id:'_rye', label:'RYE', isBranch:true, children: [
      { id:'manhattan', swap:'the archetype', children: [
        { id:'perfect_manhattan', swap:'split sweet/dry vermouth' },
        { id:'brooklyn', swap:'sweet → dry vermouth, + maraschino' },
        { id:'black_manhattan', swap:'vermouth → Averna' },
        { id:'greenpoint', swap:'+ yellow Chartreuse' },
        { id:'monte_carlo', swap:'vermouth → Bénédictine' },
        { id:'vieux_carre', swap:'split rye/cognac, + Bénédictine' },
      ]},
    ]},
    { id:'_gin_sweet', label:'GIN + SWEET', isBranch:true, children: [
      { id:'martinez', swap:'gin needs + maraschino to compensate', children: [
        { id:'vancouver', swap:'maraschino → Bénédictine' },
        { id:'bijou', swap:'maraschino → green Chartreuse (equal parts)' },
        { id:'negroni', swap:'maraschino → Campari', children: [
          { id:'boulevardier', swap:'gin → bourbon' },
          { id:'mezcal_negroni', swap:'gin → mezcal' },
        ]},
      ]},
    ]},
    { id:'_gin_dry', label:'GIN + DRY', isBranch:true, children: [
      { id:'martini', swap:'dry vermouth, orange bitters', children: [
        { id:'fifty_fifty_martini', swap:'equal parts gin/vermouth' },
        { id:'tuxedo', swap:'+ maraschino + absinthe' },
        { id:'alaska', swap:'dry vermouth → yellow Chartreuse' },
      ]},
    ]},
    { id:'_rum_s', label:'RUM', isBranch:true, children: [
      { id:'palmetto', swap:'aged rum + sweet vermouth' },
    ]},
    { id:'_scotch', label:'SCOTCH', isBranch:true, children: [
      { id:'rob_roy', swap:'scotch + sweet vermouth', children: [
        { id:'bobby_burns', swap:'+ Bénédictine' },
      ]},
    ]},
    { id:'_irish', label:'IRISH', isBranch:true, children: [
      { id:'tipperary', swap:'Irish whiskey + sweet vermouth + green Chartreuse' },
    ]},
    { id:'_of', isBranch:true, degenerate:true, noLabel:true, children: [
      { id:'old_fashioned', swap:'vermouth → sugar (degenerate case)', children: [
        { id:'oaxaca_old_fashioned', swap:'bourbon → reposado/mezcal, sugar → agave' },
        { id:'sazerac', swap:"bourbon → rye, + Peychaud's, + absinthe rinse" },
      ]},
    ]},
  ]
};

export const TREE = { sour: sourTree, stirred: stirredTree };

const DEFAULT_UNIT_ML = 30;
export { DEFAULT_UNIT_ML };

// RECIPES — transformed from DRINKS array in viz/ingredient-pie/recipe-page.html (46 entries).
// Family normalized to lowercase and Old Fashioned drinks mapped to 'stirred' to match the tree they live in.
export const RECIPES = {
  // ---------- SOUR FAMILY ----------
  gin_sour: { name:'Gin Sour', family:'sour',
    slots:{ bl:{ing:'gin',ml:60,role:'Base'},
            tl:{ing:'lemon_juice',ml:23,role:'Sour'},
            tr:[{ing:'simple_syrup',ml:15,role:'Sweetener'}] },
    externals:[{ing:'egg_white',note:'1 white',role:'Extra'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist, expressed'}],
    method:'Dry-shake, then shake with ice. Fine-strain.' },

  bees_knees: { name:"Bee's Knees", family:'sour',
    slots:{ bl:{ing:'gin',ml:60,role:'Base'},
            tl:{ing:'lemon_juice',ml:23,role:'Sour'},
            tr:[{ing:'honey_syrup',ml:23,role:'Sweetener'}] },
    externals:[], garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Shake, fine-strain into a coupe.' },

  fitzgerald: { name:'Fitzgerald', family:'sour',
    slots:{ bl:{ing:'gin',ml:60,role:'Base'},
            tl:{ing:'lemon_juice',ml:23,role:'Sour'},
            tr:[{ing:'simple_syrup',ml:15,role:'Sweetener'}] },
    externals:[{ing:'angostura_bitters',note:'2 dashes',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Shake with ice, strain over one large cube.' },

  white_lady: { name:'White Lady', family:'sour',
    slots:{ bl:{ing:'gin',ml:45,role:'Base'},
            tl:{ing:'lemon_juice',ml:23,role:'Sour'},
            tr:[{ing:'cointreau',ml:23,role:'Sweetener'}] },
    externals:[{ing:'egg_white',note:'optional',role:'Extra'}],
    garnish:[],
    method:'Dry-shake, then shake with ice. Strain into a coupe.' },

  aviation: { name:'Aviation', family:'sour',
    slots:{ bl:{ing:'gin',ml:60,role:'Base'},
            tl:{ing:'lemon_juice',ml:23,role:'Sour'},
            tr:[ {ing:'creme_de_violette',ml:7.5,role:'Sweetener'},
                 {ing:'maraschino',ml:15,role:'Sweetener'} ] },
    externals:[], garnish:[{type:'cherry',label:'Brandied cherry'}],
    method:'Shake, fine-strain into a coupe.',
    note:'Violette + maraschino share the sweetener slot, proportional (7.5 : 15 = 30° : 60°).' },

  corpse_reviver_2: { name:'Corpse Reviver #2', family:'sour', unit_ml:30,
    slots:{ bl:{ing:'gin',ml:30,role:'Base'},
            br:{ing:'cocchi_americano',ml:30,role:'Sub-base'},
            tl:{ing:'lemon_juice',ml:30,role:'Sour'},
            tr:[{ing:'cointreau',ml:30,role:'Sweetener'}] },
    externals:[{ing:'absinthe',note:'rinse',role:'Extra'}],
    garnish:[{type:'twist_orange',label:'Orange twist'}],
    method:'Rinse a coupe with absinthe. Shake the rest, strain in.',
    note:'Death & Co version — 30ml (1 oz) each, Cocchi Americano in place of Lillet Blanc.' },

  army_navy: { name:'Army & Navy', family:'sour',
    slots:{ bl:{ing:'gin',ml:60,role:'Base'},
            tl:{ing:'lemon_juice',ml:23,role:'Sour'},
            tr:[{ing:'orgeat',ml:23,role:'Sweetener'}] },
    externals:[], garnish:[],
    method:'Shake, strain into a coupe.' },

  gimlet: { name:'Gimlet', family:'sour',
    slots:{ bl:{ing:'gin',ml:60,role:'Base'},
            tl:{ing:'lime_juice',ml:23,role:'Sour'},
            tr:[{ing:'simple_syrup',ml:15,role:'Sweetener'}] },
    externals:[], garnish:[{type:'twist_lime',label:'Lime wheel'}],
    method:'Shake, strain into a coupe.' },

  southside: { name:'Southside', family:'sour',
    slots:{ bl:{ing:'gin',ml:60,role:'Base'},
            tl:{ing:'lime_juice',ml:23,role:'Sour'},
            tr:[{ing:'simple_syrup',ml:15,role:'Sweetener'}] },
    externals:[], garnish:[{type:'mint',label:'Mint sprig (slap & drop)'}],
    method:'Lightly shake the mint with the sweetener before adding the rest of the ingredients and ice — aromatic oils without bitter chlorophyll. Fine-strain.' },

  last_word: { name:'Last Word', family:'sour', unit_ml:30,
    slots:{ bl:{ing:'gin',ml:30,role:'Base'},
            br:{ing:'green_chartreuse',ml:30,role:'Sub-base'},
            tl:{ing:'lime_juice',ml:30,role:'Sour'},
            tr:[ {ing:'maraschino',ml:15,role:'Sweetener'},
                 {ing:'simple_syrup',ml:15,role:'Sweetener'} ] },
    externals:[], garnish:[{type:'cherry',label:'Luxardo cherry'}],
    method:'Shake, fine-strain into a coupe.',
    note:"User's preferred version: 30ml (1 oz) across all four slots. Sweetener slot splits half maraschino, half simple for balance." },

  whiskey_sour: { name:'Whiskey Sour', family:'sour',
    slots:{ bl:{ing:'bourbon',ml:60,role:'Base'},
            tl:{ing:'lemon_juice',ml:23,role:'Sour'},
            tr:[{ing:'simple_syrup',ml:23,role:'Sweetener'}] },
    externals:[{ing:'egg_white',note:'optional',role:'Extra'}],
    garnish:[{type:'cherry',label:'Brandied cherry'},{type:'twist_orange',label:'Orange twist'}],
    method:'Shake hard. If using egg white, dry-shake first without ice. Fine-strain. Foaming cream or aquafaba also work as substitutes for the egg.' },

  gold_rush: { name:'Gold Rush', family:'sour',
    slots:{ bl:{ing:'bourbon',ml:60,role:'Base'},
            tl:{ing:'lemon_juice',ml:23,role:'Sour'},
            tr:[{ing:'honey_syrup',ml:23,role:'Sweetener'}] },
    externals:[], garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Shake, strain over a large cube.' },

  final_ward: { name:'Final Ward', family:'sour', unit_ml:30,
    slots:{ bl:{ing:'rye_whiskey',ml:30,role:'Base'},
            br:{ing:'green_chartreuse',ml:30,role:'Sub-base'},
            tl:{ing:'lemon_juice',ml:30,role:'Sour'},
            tr:[{ing:'maraschino',ml:30,role:'Sweetener'}] },
    externals:[], garnish:[{type:'cherry',label:'Brandied cherry'}],
    method:'Shake, fine-strain into a coupe.',
    note:'Last Word with rye + lemon swapped in. Equal parts → 30ml each.' },

  paper_plane: { name:'Paper Plane', family:'sour', unit_ml:30,
    slots:{ bl:{ing:'bourbon',ml:30,role:'Base'},
            br:{ing:'aperol',ml:30,role:'Sub-base'},
            tl:{ing:'lemon_juice',ml:30,role:'Sour'},
            tr:[{ing:'amaro_nonino',ml:30,role:'Sweetener'}] },
    externals:[], garnish:[],
    method:'Shake, strain into a coupe.',
    note:'Equal parts → 30ml each. Aperol lives in amaro bucket; Nonino now reads as fortified (sweet-syrupy).' },

  sidecar: { name:'Sidecar', family:'sour',
    slots:{ bl:{ing:'cognac',ml:60,role:'Base'},
            tl:{ing:'lemon_juice',ml:23,role:'Sour'},
            tr:[{ing:'cointreau',ml:23,role:'Sweetener'}] },
    externals:[],
    garnish:[{type:'rim_salt',label:'Sugar rim (optional)'},{type:'twist_lemon',label:'Lemon twist'}],
    method:'Shake, strain into a coupe.' },

  champs_elysees: { name:'Champs-Élysées', family:'sour',
    slots:{ bl:{ing:'cognac',ml:45,role:'Base'},
            tl:{ing:'lemon_juice',ml:23,role:'Sour'},
            tr:[ {ing:'yellow_chartreuse',ml:23,role:'Sweetener'},
                 {ing:'simple_syrup',ml:7.5,role:'Sweetener'} ] },
    externals:[{ing:'angostura_bitters',note:'dash',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Shake, fine-strain into a coupe.',
    note:'Yellow chartreuse + simple share the sweetener slot.' },

  daiquiri: { name:'Daiquiri', family:'sour',
    slots:{ bl:{ing:'white_rum',ml:60,role:'Base'},
            tl:{ing:'lime_juice',ml:23,role:'Sour'},
            tr:[{ing:'simple_syrup',ml:15,role:'Sweetener'}] },
    externals:[], garnish:[{type:'twist_lime',label:'Lime wheel (optional)'}],
    method:'Shake hard, fine-strain into a coupe.' },

  tommys_margarita: { name:"Tommy's Margarita", family:'sour',
    slots:{ bl:{ing:'tequila_blanco',ml:60,role:'Base'},
            tl:{ing:'lime_juice',ml:30,role:'Sour'},
            tr:[{ing:'agave_syrup',ml:15,role:'Sweetener'}] },
    externals:[], garnish:[{type:'twist_lime',label:'Lime wheel'}],
    method:'Shake, strain over fresh rocks.' },

  margarita: { name:'Margarita', family:'sour',
    slots:{ bl:{ing:'tequila_blanco',ml:60,role:'Base'},
            tl:{ing:'lime_juice',ml:30,role:'Sour'},
            tr:[{ing:'cointreau',ml:23,role:'Sweetener'}] },
    externals:[],
    garnish:[{type:'rim_salt',label:'Salt rim'},{type:'twist_lime',label:'Lime wheel'}],
    method:'Shake, strain over fresh rocks.' },

  mezcal_sour: { name:'Mezcal Sour', family:'sour',
    slots:{ bl:{ing:'mezcal',ml:60,role:'Base'},
            tl:{ing:'lime_juice',ml:23,role:'Sour'},
            tr:[{ing:'simple_syrup',ml:15,role:'Sweetener'}] },
    externals:[{ing:'egg_white',note:'optional',role:'Extra'}],
    garnish:[{type:'rim_salt',label:'Salt rim (optional)'}],
    method:'Dry-shake (if egg), then shake with ice. Fine-strain.' },

  naked_and_famous: { name:'Naked & Famous', family:'sour', unit_ml:30,
    slots:{ bl:{ing:'mezcal',ml:30,role:'Base'},
            br:{ing:'aperol',ml:30,role:'Sub-base'},
            tl:{ing:'lime_juice',ml:30,role:'Sour'},
            tr:[{ing:'yellow_chartreuse',ml:30,role:'Sweetener'}] },
    externals:[], garnish:[],
    method:'Shake, fine-strain into a coupe.',
    note:'Last Word geometry: mezcal / Aperol / yellow chartreuse / lime, equal parts at 30ml each.' },

  division_bell: { name:'Division Bell', family:'sour', unit_ml:30,
    slots:{ bl:{ing:'mezcal',ml:30,role:'Base'},
            br:{ing:'aperol',ml:30,role:'Sub-base'},
            tl:{ing:'lime_juice',ml:30,role:'Sour'},
            tr:[{ing:'maraschino',ml:12,role:'Sweetener'}] },
    externals:[], garnish:[{type:'twist_grapefruit',label:'Grapefruit twist'}],
    method:'Shake, fine-strain into a coupe.',
    note:'Scaled so the three primary ingredients each fill their full quadrant; maraschino sits in the TR corner as the small accent.' },

  // ---------- STIRRED FAMILY ----------
  manhattan: { name:'Manhattan', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'rye_whiskey',ml:60,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:30,role:'Anchor'} },
    externals:[{ing:'angostura_bitters',note:'2 dashes',role:'Seasoning'},
               {ing:'maraschino',note:'bar spoon (5–10 ml)',role:'Accent'}],
    garnish:[{type:'cherry',label:'Brandied cherry'}],
    method:'Stir with ice, strain into a coupe.',
    note:'Maraschino is a bar-spoon accent — enough to round out the vermouth and bridge the cherry garnish into the drink, not enough to taste as "maraschino".' },

  perfect_manhattan: { name:'Perfect Manhattan', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'rye_whiskey',ml:60,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:15,role:'Anchor'},
            tr:[{ing:'dry_vermouth',ml:15,role:'Anchor'}] },
    externals:[{ing:'angostura_bitters',note:'2 dashes',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Stir, strain into a coupe.',
    note:'"Perfect" = split sweet/dry vermouth. Sweet → TL, dry → TR (different colors make the split visible).' },

  brooklyn: { name:'Brooklyn', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'rye_whiskey',ml:60,role:'Base'},
            tl:{ing:'dry_vermouth',ml:30,role:'Anchor'},
            tr:[{ing:'maraschino',ml:7.5,role:'Accent'}] },
    externals:[{ing:'angostura_bitters',note:'dash (Amer Picon if you have it)',role:'Seasoning'}],
    garnish:[{type:'cherry',label:'Brandied cherry'}],
    method:'Stir, strain into a coupe.',
    note:'Sweet vermouth → dry, plus maraschino. Substituting Amer Picon for the bitters is traditional.' },

  black_manhattan: { name:'Black Manhattan', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'rye_whiskey',ml:60,role:'Base'},
            tl:{ing:'averna',ml:30,role:'Anchor'} },
    externals:[{ing:'angostura_bitters',note:'dash',role:'Seasoning'},
               {ing:'orange_bitters',note:'dash',role:'Seasoning'}],
    garnish:[{type:'cherry',label:'Brandied cherry'}],
    method:'Stir, strain into a coupe.',
    note:'Averna replaces sweet vermouth as the anchor.' },

  greenpoint: { name:'Greenpoint', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'rye_whiskey',ml:60,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:15,role:'Anchor'},
            tr:[{ing:'yellow_chartreuse',ml:7.5,role:'Accent'}] },
    externals:[{ing:'angostura_bitters',note:'dash',role:'Seasoning'},
               {ing:'orange_bitters',note:'dash',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Stir, strain into a coupe.' },

  monte_carlo: { name:'Monte Carlo', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'rye_whiskey',ml:60,role:'Base'},
            tr:[{ing:'benedictine',ml:15,role:'Accent'}] },
    externals:[{ing:'angostura_bitters',note:'2 dashes',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Stir, strain into a coupe.',
    note:'Bénédictine is an accent, not an anchor — TR with no TL renders like an Old Fashioned (centered wedge at top).' },

  vieux_carre: { name:'Vieux Carré', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'rye_whiskey',ml:30,role:'Base'},
            br:{ing:'cognac',ml:30,role:'Sub-base'},
            tl:{ing:'sweet_vermouth',ml:30,role:'Anchor'},
            tr:[{ing:'benedictine',ml:7.5,role:'Accent'}] },
    externals:[{ing:'peychauds_bitters',note:'dash',role:'Seasoning'},
               {ing:'angostura_bitters',note:'dash',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Build in a rocks glass with ice, stir briefly.',
    note:'Rye + cognac are co-bases (30ml each). Rye takes BL; cognac takes BR as sub-base.' },

  martinez: { name:'Martinez', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'old_tom_gin',ml:60,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:30,role:'Anchor'},
            tr:[{ing:'maraschino',ml:7.5,role:'Accent'}] },
    externals:[{ing:'angostura_bitters',note:'dash',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Stir, strain into a coupe.' },

  vancouver: { name:'Vancouver', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'gin',ml:60,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:30,role:'Anchor'},
            tr:[{ing:'benedictine',ml:7.5,role:'Accent'}] },
    externals:[{ing:'orange_bitters',note:'dash',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Stir, strain into a coupe.',
    note:'Martinez with Bénédictine swapped in for maraschino.' },

  bijou: { name:'Bijou', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'gin',ml:30,role:'Base'},
            br:{ing:'green_chartreuse',ml:30,role:'Sub-base'},
            tl:{ing:'sweet_vermouth',ml:30,role:'Anchor'} },
    externals:[{ing:'orange_bitters',note:'dash',role:'Seasoning'}],
    garnish:[{type:'cherry',label:'Brandied cherry'}],
    method:'Stir, strain into a coupe.',
    note:'Equal parts gin / sweet vermouth / green chartreuse. Chartreuse takes BR (sub-base) — three quadrants filled, TR empty.' },

  negroni: { name:'Negroni', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'gin',ml:30,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:30,role:'Anchor'},
            tr:[{ing:'campari',ml:30,role:'Accent'}] },
    externals:[], garnish:[{type:'twist_orange',label:'Orange twist'}],
    method:'Stir, strain over fresh rocks.',
    note:'Base is 1 unit, no sub-base → centered base wedge with 45° gaps on each side.' },

  boulevardier: { name:'Boulevardier', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'bourbon',ml:45,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:30,role:'Anchor'},
            tr:[{ing:'campari',ml:30,role:'Accent'}] },
    externals:[], garnish:[{type:'twist_orange',label:'Orange twist'}],
    method:'Stir, strain over fresh rocks.',
    note:'Bourbon 1.5 units, no sub-base → centered base wedge with 22.5° gaps on each side.' },

  mezcal_negroni: { name:'Mezcal Negroni', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'mezcal',ml:30,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:30,role:'Anchor'},
            tr:[{ing:'campari',ml:30,role:'Accent'}] },
    externals:[], garnish:[{type:'twist_orange',label:'Orange twist'}],
    method:'Stir, strain over fresh rocks.' },

  martini: { name:'Martini', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'gin',ml:75,role:'Base'},
            tl:{ing:'dry_vermouth',ml:15,role:'Anchor'} },
    externals:[{ing:'orange_bitters',note:'optional dash',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist or olive'}],
    method:'Stir, strain into a chilled coupe.',
    note:'Gin clamps at 2 units (full bottom half). Dry vermouth 15ml (0.5 unit) half-fills TL, leaving a 45° gap near 12 o\'clock.' },

  fifty_fifty_martini: { name:'50/50 Martini', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'gin',ml:45,role:'Base'},
            tr:[{ing:'dry_vermouth',ml:45,role:'Anchor'}] },
    externals:[{ing:'orange_bitters',note:'dash',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Stir, strain into a chilled coupe.',
    note:'Equal parts. Dry vermouth mirrors the base as a centered 135° wedge at 12 o\'clock.' },

  tuxedo: { name:'Tuxedo', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'gin',ml:60,role:'Base'},
            tl:{ing:'dry_vermouth',ml:30,role:'Anchor'},
            tr:[{ing:'maraschino',ml:5,role:'Accent'}] },
    externals:[{ing:'absinthe',note:'rinse',role:'Extra'},
               {ing:'orange_bitters',note:'dash',role:'Seasoning'}],
    garnish:[{type:'cherry',label:'Brandied cherry'},{type:'twist_lemon',label:'Lemon twist'}],
    method:'Rinse a coupe with absinthe. Stir the rest, strain in.' },

  alaska: { name:'Alaska', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'gin',ml:60,role:'Base'},
            tr:[{ing:'yellow_chartreuse',ml:23,role:'Accent'}] },
    externals:[{ing:'orange_bitters',note:'dash',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Stir, strain into a coupe.',
    note:'Yellow chartreuse is an accent, not an anchor — TR with no TL renders like an Old Fashioned (centered wedge at top).' },

  palmetto: { name:'Palmetto', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'aged_rum',ml:45,role:'Base'},
            tr:[{ing:'sweet_vermouth',ml:45,role:'Anchor'}] },
    externals:[{ing:'angostura_bitters',note:'2 dashes',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Stir, strain into a coupe.',
    note:'Equal parts (1.5 oz each). Mirrors the 50/50 Martini — sweet vermouth centered at 12 as a 135° wedge.' },

  rob_roy: { name:'Rob Roy', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'scotch',ml:60,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:30,role:'Anchor'} },
    externals:[{ing:'angostura_bitters',note:'2 dashes',role:'Seasoning'}],
    garnish:[{type:'cherry',label:'Brandied cherry'}],
    method:'Stir, strain into a coupe.',
    note:'A Manhattan with scotch in place of rye.' },

  bobby_burns: { name:'Bobby Burns', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'scotch',ml:45,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:45,role:'Anchor'},
            tr:[{ing:'benedictine',ml:7.5,role:'Accent'}] },
    externals:[], garnish:[{type:'twist_lemon',label:'Lemon twist'}],
    method:'Stir, strain into a coupe.' },

  tipperary: { name:'Tipperary', family:'stirred', unit_ml:30,
    slots:{ bl:{ing:'irish_whiskey',ml:30,role:'Base'},
            tl:{ing:'sweet_vermouth',ml:30,role:'Anchor'},
            tr:[{ing:'green_chartreuse',ml:30,role:'Accent'}] },
    externals:[], garnish:[{type:'cherry',label:'Brandied cherry'}],
    method:'Stir, strain into a coupe.',
    note:'Equal parts Irish whiskey / sweet vermouth / green chartreuse. Chartreuse is never a base — it rides as the TR accent.' },

  // ---------- OLD FASHIONED (lives in stirred tree; family normalized to 'stirred') ----------
  old_fashioned: { name:'Old Fashioned', family:'stirred',
    slots:{ bl:{ing:'bourbon',ml:60,role:'Base'},
            tr:[{ing:'demerara_syrup',ml:7.5,role:'Sweetener'}] },
    externals:[{ing:'angostura_bitters',note:'3 dashes',role:'Seasoning'}],
    garnish:[{type:'twist_orange',label:'Orange twist'},
             {type:'cherry',label:'Brandied cherry (optional)'}],
    method:'Stir, strain over one large cube.',
    note:'No TL content → demerara wedge (30°) centers at the 12 o\'clock line. "Balanced wedge on top."' },

  oaxaca_old_fashioned: { name:'Oaxaca Old Fashioned', family:'stirred',
    slots:{ bl:{ing:'tequila_reposado',ml:45,role:'Base'},
            br:{ing:'mezcal',ml:15,role:'Sub-base'},
            tr:[{ing:'agave_syrup',ml:7.5,role:'Sweetener'}] },
    externals:[{ing:'angostura_bitters',note:'2 dashes',role:'Seasoning'}],
    garnish:[{type:'twist_orange',label:'Flamed orange twist'}],
    method:'Stir, strain over one large cube.',
    note:'Reposado is the base; mezcal sits in the BR sub-base slot as the smoky modifier.' },

  sazerac: { name:'Sazerac', family:'stirred',
    slots:{ bl:{ing:'rye_whiskey',ml:60,role:'Base'},
            tr:[{ing:'demerara_syrup',ml:7.5,role:'Sweetener'}] },
    externals:[{ing:'absinthe',note:'rinse',role:'Extra'},
               {ing:'peychauds_bitters',note:'3 dashes',role:'Seasoning'}],
    garnish:[{type:'twist_lemon',label:'Lemon twist, expressed, discarded'}],
    method:'Rinse a rocks glass with absinthe — coat it, dump the excess. Build the drink in a second glass, stir, strain into the rinsed glass. No ice in the final glass. Lemon twist expressed and discarded.' },

  // add each `id` key above also under a `.id` field for downstream convenience
};

// Populate `id` on each recipe after construction so consumers can rely on `RECIPES[id].id === id`.
for (const id of Object.keys(RECIPES)) { RECIPES[id].id = id; }

// orderedIds cache
const _orderedCache = { sour: null, stirred: null };

export function orderedIds(family) {
  if (_orderedCache[family]) return _orderedCache[family];
  const root = TREE[family];
  if (!root) return [];
  const out = [];
  function walk(node) {
    if (node.id && RECIPES[node.id]) out.push(node.id);
    if (node.children) for (const c of node.children) walk(c);
  }
  walk(root);
  _orderedCache[family] = out;
  return out;
}

export function meta(id) {
  const recipe = RECIPES[id];
  if (!recipe) return null;
  // Walk tree to find the node so we can surface its `swap` string.
  let swap = null;
  function find(node) {
    if (node.id === id) { swap = node.swap || null; return true; }
    if (node.children) for (const c of node.children) if (find(c)) return true;
    return false;
  }
  find(TREE.sour) || find(TREE.stirred);
  return { id, name: recipe.name, family: recipe.family, swap, recipe };
}

// familyOf returns the lowercased family or null for unknown ids.
export function familyOf(id) {
  if (!RECIPES[id]) return null;
  return RECIPES[id].family;
}
