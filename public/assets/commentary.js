// public/assets/commentary.js
// Per-cocktail commentary extracted from public/map/About-*.md (2026-04-20).
// Source files (read-only, do not modify):
//   - About-COCKTAIL_NERD.md
//   - About-CURIOUS.md
//   - About-COCKTAIL_DATA_NERD.md
//   - About-DATA_NERD.md
// Paragraphs are verbatim or lightly edited from those files for standalone
// readability (minor edits drop cross-references like "see figure N" or
// "in the viz above"). No net-new copy was written.
// Cocktails with no usable prose in those files are intentionally omitted —
// recipe.html hides the commentary section when lookup returns undefined.

export const COMMENTARY = {
  /* key: cocktail id (must match drink.id from cocktails.js) */
  /* value: { paragraphs: string[] } */

  daiquiri: {
    paragraphs: [
      "60ml white rum / 22.5ml lime / 15ml simple syrup (~4:1.5:1), shaken and served up — the archetype for the sour template. Some prefer 2:1:1 for a sharper drink.",
      "In flavor-profile clustering, Daiquiri sits with Mojito (basically a Daiquiri with mint), Caipirinha (cachaça instead of rum), Hemingway Daiquiri, and Pisco Sour — the refreshing, lime-forward cluster."
    ]
  },

  margarita: {
    paragraphs: [
      "60ml tequila, 30ml lime juice, 30ml Cointreau (orange liqueur). Shaken, served up or on ice with a salt rim.",
      "Along with Daiquiri and Whiskey Sour, Margarita is one of the classic simple sours that clusters reliably across every grouping strategy — base spirit + citrus + sweetener is unambiguous cocktail grammar."
    ]
  },

  manhattan: {
    paragraphs: [
      "60ml rye whiskey, 30ml sweet vermouth, bitters. Stirred, served up with a cherry.",
      "The Manhattan family — Manhattan, Rob Roy (same drink with scotch instead of rye), Perfect Manhattan — stays coherent across every view. These are unambiguous classics that define their category: rye + sweet vermouth stirred drinks, grouping with Remember the Maine, Greenpoint, and Little Italy."
    ]
  },

  rob_roy: {
    paragraphs: [
      "Rob Roy is the Manhattan made with scotch instead of rye whiskey. It stays tightly grouped with the rest of the Manhattan family across every clustering strategy — the base spirit swap doesn't change the drink's fundamental grammar or flavor envelope enough to pull it out of the cluster."
    ]
  },

  perfect_manhattan: {
    paragraphs: [
      "A Perfect Manhattan splits the vermouth between sweet and dry, rather than going all sweet. The Manhattan family — Manhattan, Rob Roy, Perfect Manhattan — stays coherent (Δ < 0.6) across every strategy; these drinks occupy unambiguous positions in cocktail space regardless of feature representation."
    ]
  },

  martini: {
    paragraphs: [
      "75ml gin, 15ml dry vermouth, orange bitters (5:1 ratio, served up) — the classic midcentury proportions. Modern 'dry' Martinis can run 10:1 or even higher.",
      "The Martini family (Martini, Fifty-Fifty, Vesper) always clusters together, with Δ < 0.5 across every grouping strategy. These are stable cores — unambiguous classics that define their category."
    ]
  },

  negroni: {
    paragraphs: [
      "30ml gin / 30ml sweet vermouth / 30ml Campari — equal parts, stirred, served on ice with an orange twist. The equal-parts ratio is key to the drink; some bartenders do 1.25:1:1 to let the gin lead.",
      "In grammar (role-slot) clustering, Negroni sits with Boulevardier, Old Pal, Mezcal Negroni, and White Negroni — all equal-parts 'base + modifier + accent' templates. But it and Manhattan don't cluster together in flavor view, even though they're structurally similar (spirit + aromatized wine + modifier), because one is bitter and herbaceous and the other is sweet and whiskey-forward."
    ]
  },

  boulevardier: {
    paragraphs: [
      "Boulevardier is a Negroni made with bourbon instead of gin — whiskey, sweet vermouth, Campari in equal parts.",
      "It's one of the great 'travelers': in structure view it sits with Negronis (same grammar), but in pure-flavor view it drifts toward whiskey-vermouth drinks and Old Fashioneds. It occupies the boundary between bitter aperitivo territory and Manhattan-land."
    ]
  },

  mezcal_negroni: {
    paragraphs: [
      "The Mezcal Negroni swaps gin for mezcal but keeps the equal-parts Negroni template. In grammar clustering it stays with Negroni, Boulevardier, Old Pal, and White Negroni — all 'base spirit + vermouth + bitter accent' in equal parts."
    ]
  },

  aviation: {
    paragraphs: [
      "Gin, lemon, maraschino cherry liqueur, crème de violette.",
      "Aviation is a classic 'traveler': in perceptual (intensity-weighted) view, the maraschino dominates and it groups with Last Word and Hemingway Daiquiri. In volume-weighted flavor view, the gin takes over and it becomes just another gin sour."
    ]
  },

  last_word: {
    paragraphs: [
      "22.5ml each of gin, lime, maraschino, and green Chartreuse. Equal parts, shaken, served up.",
      "Zero wiggle room on the ratio — it's definitionally equal parts. Along with Final Ward, Naked & Famous, Paper Plane, and Corpse Reviver #2, Last Word is one of the canonical equal-parts templates. Surprisingly balanced despite the intense Chartreuse."
    ]
  },

  paper_plane: {
    paragraphs: [
      "22.5ml each of bourbon, lemon juice, Aperol, and Amaro Nonino. Another equal-parts drink, shaken and served up. A modern classic.",
      "Paper Plane sits in the equal-parts template family with Last Word, Final Ward, Naked & Famous, and Corpse Reviver #2 — bartenders recognize this as a distinct structural category even when the flavor profiles spread widely."
    ]
  },

  corpse_reviver_2: {
    paragraphs: [
      "Equal parts gin, lemon, Cointreau, and Lillet, with an absinthe rinse.",
      "In intensity view, the absinthe rinse pulls it toward licorice and anise drinks. In grammar view, it clusters with other equal-parts templates. In pure flavor view, it's basically a gin sour. Each interpretation is defensible — it genuinely occupies the interesting space between categories."
    ]
  },

  gin_sour: {
    paragraphs: [
      "The gin sour is the archetype at the center of the sour family: base spirit + citrus + sweetener. All the sours — Daiquiri, Whiskey Sour, Margarita, and the rest — cluster together in grammar view because they share this structure, regardless of which spirit or citrus fills the slots."
    ]
  },

  whiskey_sour: {
    paragraphs: [
      "60ml bourbon, 22.5ml lemon juice, 15ml simple syrup. Shaken, served up or on ice.",
      "Whiskey Sour is one of the simple sours — Daiquiri, Whiskey Sour, Margarita — that clusters reliably across every strategy (Δ < 0.7). The grammar is unambiguous: base + citrus + sweetener."
    ]
  },

  gimlet: {
    paragraphs: [
      "60ml gin, 22.5ml lime juice, 15ml simple syrup. Shaken, served up. Basically a gin Daiquiri.",
      "Gimlet is one of the stable cores of cocktail space — alongside Daiquiri and Margarita, it clusters reliably no matter which strategy you use. The base-plus-citrus-plus-sweetener grammar is about as unambiguous as cocktails get."
    ]
  },

  old_fashioned: {
    paragraphs: [
      "60ml bourbon, 7.5ml demerara syrup, Angostura bitters. Built in the glass over ice, with an orange twist. Sugar cube vs. syrup is an eternal debate.",
      "In the flavor view Boulevardier drifts toward Old Fashioned territory as you move from structure to flavor — they share the whiskey core even though their grammars differ."
    ]
  },

  sazerac: {
    paragraphs: [
      "Whiskey, sugar, bitters, with an absinthe rinse — just a few drops coating the glass.",
      "In intensity-weighted clustering the absinthe rinse gets outsized influence — even a couple of milliliters pulls Sazerac toward anise-flavored drinks, because the model takes the strongest value each ingredient contributes to each flavor dimension before blending with the volume-weighted average."
    ]
  },

  division_bell: {
    paragraphs: [
      "Mezcal + Aperol + maraschino — a high-drift cocktail (Δ = 3.1) whose position changes dramatically depending on which feature representation you use. It creates a multi-intensity conflict: mezcal pulls it one way in perceptual view, the equal-parts grammar pulls it another way in role-slot, and the flavor profile sends it somewhere else entirely.",
      "High-drift cocktails like Division Bell occupy the interesting boundaries between flavor families and structural templates. It's a well-defined recipe — which cluster it belongs to just depends on your definition of similarity."
    ]
  },

  mezcal_sour: {
    paragraphs: [
      "A mezcal-based sour follows the canonical 'base + citrus + sweetener' template, but the smoke character of mezcal pulls it toward smoky drinks in intensity-weighted clustering. In role-slot view, it sits with the rest of the sour family."
    ]
  },

  brooklyn: {
    paragraphs: [
      "Brooklyn is one of the high-drift cocktails (Δ = 3.4) — the combination of dry vermouth plus a maraschino accent creates a unique grammar that doesn't sit comfortably in either the Manhattan or Martini cluster. Its position moves significantly between flavor-based and role-based views."
    ]
  },

  black_manhattan: {
    paragraphs: [
      "The Black Manhattan swaps Averna (an Italian amaro) for sweet vermouth in an otherwise standard Manhattan. In grammar clustering, the Manhattan variants — Rob Roy with scotch, Black Manhattan with Averna — stay together because the role structure is preserved even as the modifier ingredient changes."
    ]
  },

  martinez: {
    paragraphs: [
      "Old tom gin, sweet vermouth, maraschino, and bitters.",
      "Martinez is a classic in-between drink. In flavor view with the structure slider it moves between Negroni-land and Martini-land depending on whether you weight structure or flavor. In grammar view, the maraschino-as-accent makes its structure look more like Negroni than Martini, even though bartenders think of Martinez as a proto-Martini."
    ]
  },

  bijou: {
    paragraphs: [
      "Gin, vermouth, and green Chartreuse — an intensely herbal liqueur.",
      "In intensity-weighted clustering, Bijou groups with other Chartreuse-forward drinks rather than with standard Martini variations. Green Chartreuse punches well above its volumetric weight, so the model amplifies its herbal signature."
    ]
  },

  tuxedo: {
    paragraphs: [
      "Tuxedo is one of the high-drift cocktails (Δ = 3.4) — the combination of dry vermouth plus maraschino creates a grammar that's genuinely unique in the canon, so its position shifts substantially depending on whether you weight flavor or role structure."
    ]
  }
};
