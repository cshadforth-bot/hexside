// Textilesme card data (draft 1.0, patchwork, Upcycle and nine effects). Every card is a patch with a fabric on each of its four edges.
// edges: 'TBLR' = top, bottom, left, right fabric. Rotating a card 180 degrees swaps top/bottom and left/right.
// 18 cards x 4 edges = 72 swatches, exactly 12 of each fabric. Every card shows 2 or 3 different fabrics.
const FABRICS = { D: ['Denim', '#2f6fd0'], W: ['Wool', '#e8643c'], S: ['Silk', '#c2408f'], L: ['Lace', '#ffe9c7'], K: ['Knit', '#3fae6a'], C: ['Canvas', '#f2b632'] };
const NAMES = ['Pocket Tee', 'Scarf', 'Scrunchie', 'Tote Bag', 'Beanie', 'Hankie', 'Denim Jacket', 'Cardigan', 'Slip Dress', 'Boiler Suit', 'Peacoat', 'Kimono', 'Pinafore', 'Shawl', 'Patchwork Coat', 'Wedding Dress', 'Quilt', 'Evening Gown'];
const EDGES = ['WSWS', 'SCCL', 'SKCC', 'SSKW', 'SKKS', 'CDDL', 'SCCD', 'LSKL', 'LWWL', 'WLWC', 'WWSW', 'DKDK', 'DKDL', 'KDLD', 'CCLW', 'DKKC', 'SDDW', 'CLKL'];
// Six collections of three garments: the garment's family, printed nowhere and used only by the simulator's draft 0.9 mode (EFFECTS_BY=collection).
const COLLECTIONS = { Tops: ['Pocket Tee', 'Cardigan', 'Kimono'], Dresses: ['Slip Dress', 'Wedding Dress', 'Evening Gown'], Workwear: ['Boiler Suit', 'Pinafore', 'Tote Bag'],
  Outerwear: ['Denim Jacket', 'Peacoat', 'Patchwork Coat'], Accessories: ['Beanie', 'Scarf', 'Scrunchie'], Linens: ['Hankie', 'Shawl', 'Quilt'] };
// Draft 1.0: nine effects, each on two cards. An effect fires after you sew or upcycle its card. Three of them bite the other player.
const EFFECTS = {
  'Second pair of hands': 'Take another Rail card and use it.',
  'Statement piece': 'Take 2 buttons for each matching seam this card made.',
  'Seam ripper': 'You may rotate one card on the quilt 180\u00B0 (not the Foundation). Take 2 buttons either way.',
  'Rummage': 'Draw the top card of the deck and use it.',
  'Finishing touch': 'Take 3 buttons.',
  'Remnant sale': 'You may swap one Rail card for the top card of the deck; the swapped card goes under the deck. Take 1 button either way.',
  'Poach': 'Take 2 buttons from your rival. Solo: take 1 button.',
  'Sold out': 'Put any Rail card face down on the sold pile, gone for the game. Solo: you choose which card is sold this turn.',
  'New season': 'The Trend is now this card\u2019s top edge, as laid, for the rest of the day.',
};
// The effect on each card, by card number. The strongest effects sit on the cards with the weakest edges (Peacoat, Slip Dress, Boiler Suit, Pocket Tee,
// Evening Gown: 2.7 to 3.0 seam buttons a play against 3.2 to 3.5 for the Shawl, Scarf, Pinafore and Denim Jacket), so every card is worth taking.
const CARD_EFFECTS = ['Second pair of hands', 'New season', 'Finishing touch', 'Sold out', 'New season', 'Finishing touch', 'Seam ripper', 'Sold out', 'Poach',
  'Second pair of hands', 'Rummage', 'Statement piece', 'Seam ripper', 'Remnant sale', 'Rummage', 'Statement piece', 'Remnant sale', 'Poach'];
const collectionOf = name => Object.keys(COLLECTIONS).find(k => COLLECTIONS[k].includes(name));
const CARDS = NAMES.map((name, i) => ({ name, collection: collectionOf(name), effect: [CARD_EFFECTS[i], EFFECTS[CARD_EFFECTS[i]]], edges: EDGES[i], top: EDGES[i][0], bottom: EDGES[i][1], left: EDGES[i][2], right: EDGES[i][3] }));
if (typeof module !== 'undefined') module.exports = { FABRICS, COLLECTIONS, EFFECTS, CARD_EFFECTS, CARDS };
