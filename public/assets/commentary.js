// public/assets/commentary.js
// Per-cocktail commentary. Source of truth lives in commentary-draft.md.
// Rules applied in this bake:
//   - No recipe recap (the recipe card sits right above this section in the UI).
//   - Prep instructions go in the method field in cocktails.js, not here.
//   - Fix outright typos but preserve the user's voice and any
//     edge-of-grammatical constructions.

export const COMMENTARY = {
  /* key: cocktail id (must match drink.id from cocktails.js) */
  /* value: { paragraphs: string[] } */

  manhattan: {
    paragraphs: [
      "The Manhattan is the namesake of the stirred-whiskey family — the drink the rest of the branch is defined against.",
      "A good Manhattan wants a bar spoon (5–10 ml) of maraschino liqueur: too little to show up as \"maraschino\" but enough to round out the vermouth and bridge the cherry garnish back into the drink. Think of it as seasoning, not a fourth ingredient.",
      "Every other drink on the rye branch is a Manhattan with one thing swapped: dry vermouth added (Perfect), dry instead of sweet plus maraschino (Brooklyn), Averna in place of vermouth (Black Manhattan), a float of yellow Chartreuse (Greenpoint), Bénédictine instead of vermouth (Monte Carlo), or cognac sharing the base (Vieux Carré)."
    ]
  },

  martini: {
    paragraphs: [
      "The root of the gin-and-dry-vermouth branch.",
      "5:1 is the classic midcentury ratio, but with modern vermouths actually having a flavor worth experiencing, we recommend a 2:1 ratio to give the vermouth more room to play."
    ]
  },

  martinez: {
    paragraphs: [
      "The Martinez is the gin branch of the Manhattan family, and the bridge to the Negroni. Because gin is drier than rye, the maraschino compensates, also adding nuttiness to balance the drink.",
      "The recipe calls for old tom gin, which is sweeter and lower ABV than other gins. However, the Martinez is great with any style of gin, just nudge up the sweetness to accommodate.",
      "And don't be afraid to experiment with swapping any amaro for the sweet vermouth. At the extreme, you'll wind up with something closer to a Negroni, but there's a whole spectrum of flavor in between."
    ]
  },

  negroni: {
    paragraphs: [
      "Equal parts is the whole drink; some bartenders push it to 1.25:1:1 to let the gin lead, but any further and you've stopped making a Negroni. The Boulevardier (bourbon in place of gin) and Mezcal Negroni (mezcal in place of gin) are one-swap descendants."
    ]
  },

  daiquiri: {
    paragraphs: [
      "Ratios vary — roughly 2:0.75:0.5, or 1:1:1 for a fruitier take.",
      "This is the archetype of the sour template: base spirit + citrus + sweetener, shaken, up. Every other sour on the tree is a Daiquiri whose spirit, citrus, or sweetener has been swapped for something else."
    ]
  },

  margarita: {
    paragraphs: [
      "On this tree, Tommy's Margarita (agave syrup in place of Cointreau) is the parent and the Margarita is the one-swap child — the agave-to-orange-liqueur direction is a later move, even though the name has since eclipsed it."
    ]
  },

  whiskey_sour: {
    paragraphs: [
      "The namesake of the whiskey-sour branch. Gold Rush (honey instead of simple), Paper Plane (Aperol + Amaro Nonino in place of the syrup), and Final Ward (rye + green Chartreuse) all descend from here."
    ]
  },

  gin_sour: {
    paragraphs: [
      "The cleanest expression of \"base + citrus + sweetener\" with juniper at the center.",
      "Bee's Knees swaps the simple for honey syrup, Fitzgerald adds bitters, White Lady swaps the simple for Cointreau, and the Army & Navy uses orgeat — all one-step variations."
    ]
  },

  gimlet: {
    paragraphs: [
      "Effectively a gin Daiquiri. Southside adds mint; Last Word takes the sweetener all the way to equal parts maraschino and green Chartreuse."
    ]
  },

  sidecar: {
    paragraphs: [
      "The whole cognac branch of the sour family in one drink. Champs-Élysées is what you get when you swap the Cointreau for yellow Chartreuse and add a splash of simple."
    ]
  },

  rob_roy: {
    paragraphs: [
      "A Manhattan made with scotch. The scotch introduces a different kind of smoke and grain — the drink holds its shape, but the edges feel longer and softer. Bobby Burns is the one-step descendant: add Bénédictine."
    ]
  },

  old_fashioned: {
    paragraphs: [
      "The Old Fashioned sits off to the side of the stirred tree as a \"degenerate Manhattan\" — what you get when you collapse the vermouth down to sugar. The family is redeemed by the Oaxaca Old Fashioned, which swaps in reposado with a mezcal modifier and agave syrup; Sazerac replaces bourbon with rye, Angostura with Peychaud's, and adds an absinthe rinse.",
      "Sugar cube vs. demerara syrup is an eternal debate. Syrup dissolves evenly; the cube is traditional and gives you something to stir against while you wait."
    ]
  },

  bees_knees: {
    paragraphs: [
      "Gin sour with honey syrup instead of simple. The honey gives the drink a floral, slightly funky roundness. It's much better with barrel-aged gin than on a bright London dry."
    ]
  },

  fitzgerald: {
    paragraphs: [
      "Gin sour plus a couple dashes of Angostura. The bitters anchor what's otherwise a very pale drink — a useful pattern whenever you want a gin sour to taste more like a cocktail than a lemonade."
    ]
  },

  white_lady: {
    paragraphs: [
      "Gin sour with Cointreau swapping in for simple syrup. Triple sec brings its own bitterness and orange oils, so the drink reads spicier and more complex. The direct ancestor of Aviation (add violette, swap Cointreau for maraschino) and Corpse Reviver #2 (add Cocchi Americano, add an absinthe rinse)."
    ]
  },

  aviation: {
    paragraphs: [
      "Gin, lemon, maraschino, and crème de violette — the violette brings the color and the maraschino brings the cherry-almond character. Use the violette sparingly; a heavy pour turns it into a floral candy."
    ]
  },

  corpse_reviver_2: {
    paragraphs: [
      "Equal parts gin, lemon, Cointreau, and Cocchi Americano (Lillet Blanc's more bracing cousin), with an absinthe rinse. Punches above its weight — the name isn't wrong."
    ]
  },

  army_navy: {
    paragraphs: [
      "Gin, lemon, orgeat. The almond syrup gives the drink a nutty sweetness that balances lemon surprisingly well, and the drink is a nice alternative when you want a sour without the sharpness of simple or honey. Play with bitters to make this unique. We like a heavy hand with galangal bitters."
    ]
  },

  southside: {
    paragraphs: [
      "Gimlet with mint."
    ]
  },

  last_word: {
    paragraphs: [
      "Given the scarcity of green Chartreuse these days, there are many great herbal liqueurs that make for a great drink. The Chartreuse and maraschino round each other off into something surprisingly harmonious.",
      "A note: the equal-parts ratio should be taken as a starting point. Taste and adjust as your lime juice demands. Our recipe follows Little Branch NYC's method of splitting the maraschino with simple syrup."
    ]
  },

  gold_rush: {
    paragraphs: [
      "Whiskey sour with honey syrup. Bourbon and honey belong together — keep this one in rotation if you have a decent bourbon and good honey."
    ]
  },

  paper_plane: {
    paragraphs: [
      "A modern classic that works because Aperol and Nonino cover two different registers of \"bittersweet.\""
    ]
  },

  final_ward: {
    paragraphs: [
      "A Last Word with rye and lemon in place of gin and lime. Same equal-parts geometry, different register — darker and spicier."
    ]
  },

  champs_elysees: {
    paragraphs: [
      "Sidecar with yellow Chartreuse instead of Cointreau, plus a splash of simple. Softer and herbal where the Sidecar is bright and citrus-forward."
    ]
  },

  tommys_margarita: {
    paragraphs: [
      "The \"clean\" Margarita — no orange liqueur, nothing sweet except the agave. Use good tequila; there's nowhere to hide."
    ]
  },

  mezcal_sour: {
    paragraphs: [
      "Depending on the mezcal, this ranges from \"gently smoky sour\" to \"campfire in a glass.\" Egg white optional but helps balance the smoke."
    ]
  },

  naked_and_famous: {
    paragraphs: [
      "The Last Word template rebuilt on mezcal with Aperol standing in for the bitter-herbal half of maraschino + green Chartreuse."
    ]
  },

  division_bell: {
    paragraphs: [
      "The maraschino is an accent (just a bar spoon), not equal parts — which makes the result drier and smokier than Naked & Famous."
    ]
  },

  perfect_manhattan: {
    paragraphs: [
      "Split the vermouth half sweet, half dry. The dry vermouth dries the finish and gives the drink more lift, which works nicely when your rye is on the sweeter side."
    ]
  },

  brooklyn: {
    paragraphs: [
      "Dry vermouth instead of sweet, plus a bar spoon of maraschino. Amer Picon is the traditional bitters if you can find it; otherwise Angostura + a dash of orange."
    ]
  },

  black_manhattan: {
    paragraphs: [
      "Amaro in place of sweet vermouth. Darker, rounder, and a source of infinite variety. Averna is the most common choice, but any amaro that's not too bitter works."
    ]
  },

  greenpoint: {
    paragraphs: [
      "Manhattan with a small float of yellow Chartreuse. The Chartreuse adds an herbal lift that makes the drink feel brighter than its ingredients suggest."
    ]
  },

  monte_carlo: {
    paragraphs: [
      "Manhattan with Bénédictine in place of the vermouth. More honeyed and monastic than a regular Manhattan."
    ]
  },

  vieux_carre: {
    paragraphs: [
      "Essentially a Manhattan if you ordered everything on the menu."
    ]
  },

  vancouver: {
    paragraphs: [
      "Martinez with Bénédictine standing in for the maraschino. Rounder and less cherry-forward."
    ]
  },

  bijou: {
    paragraphs: [
      "Equal parts gin, sweet vermouth, green Chartreuse. The Chartreuse punches far above its weight here — pick a gin that can stand up to it."
    ]
  },

  boulevardier: {
    paragraphs: [
      "Negroni made with bourbon instead of gin. The bourbon and vermouth share a sweetness register, so the Campari reads louder than in a Negroni."
    ]
  },

  mezcal_negroni: {
    paragraphs: [
      "Negroni with mezcal in place of gin. The smoke amplifies the Campari's bitterness; a lighter hand with the Campari works."
    ]
  },

  fifty_fifty_martini: {
    paragraphs: [
      "Pick your vermouth wisely, we recommend Lo Fi or something equally flavorful that carries its weight."
    ]
  },

  tuxedo: {
    paragraphs: [
      "Martini with a bar spoon of maraschino and an absinthe rinse."
    ]
  },

  alaska: {
    paragraphs: [
      "No vermouth — the Chartreuse plays both anchor and accent. Orange bitters keep it from going flat."
    ]
  },

  palmetto: {
    paragraphs: [
      "A Manhattan structure with the gentleness of rum in place of rye."
    ]
  },

  bobby_burns: {
    paragraphs: [
      "Rob Roy with Bénédictine added as a small accent. Scotch and Bénédictine are old friends."
    ]
  },

  tipperary: {
    paragraphs: [
      "The greenest-tasting drink on the tree — it's basically a Bijou with Irish whiskey."
    ]
  },

  oaxaca_old_fashioned: {
    paragraphs: [
      "Demerara would work; agave keeps the drink inside its own flavor vocabulary."
    ]
  },

  sazerac: {
    paragraphs: [
      "Rye Old Fashioned with Peychaud's instead of Angostura and an absinthe rinse on the glass."
    ]
  }
};
