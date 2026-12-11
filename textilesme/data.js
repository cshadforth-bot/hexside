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
// THE ORDER BOOK (expansion): six order cards, three out a day. pat = rows of the pattern (X a card, * the card you lay, . empty);
// seams = joins to mark on the picture, [[row,col],[row,col],fabric|'trend'|null]; v = buttons. code matches the simulator's ORDER_DEF.
const ORDERS = [
  { code: 'line4', name: 'The Runner', client: 'A table runner for the Harvest supper', v: 3, text: 'The card you lay makes a straight line of four cards.', pat: ['XXX*'], legend: 'cards touching edge to edge' },
  { code: 'line5', name: 'The Bolt', client: 'A bolt of patchwork for the market stall', v: 4, text: 'The card you lay makes a straight line of five cards.', pat: ['XXXX*'], legend: 'cards touching edge to edge' },
  { code: 'perfect4', name: 'The Perfect Block', client: 'A cot quilt for the Pryces\u2019 new baby', v: 5, text: 'The card you lay completes a block of four whose four inner seams all match.', pat: ['XX', 'X*'], seams: [[[0, 0], [0, 1], 'W'], [[1, 0], [1, 1], 'D'], [[0, 0], [1, 0], 'S'], [[0, 1], [1, 1], 'K']], legend: 'every inner seam matches' },
  { code: 'longseam', name: 'The Long Seam', client: 'A bench cushion for the bandstand', v: 4, text: 'The card you lay is one of three in a line, joined by two seams in the same fabric.', pat: ['XX*'], seams: [[[0, 0], [0, 1], 'W'], [[0, 1], [0, 2], 'W']], legend: 'both seams in one fabric' },
  { code: 'twofab', name: 'The Mix', client: 'A two-tone throw for the vicarage', v: 3, text: 'The card you lay makes seams in two different fabrics.', pat: ['.X.', 'X*.'], seams: [[[0, 1], [1, 1], 'D'], [[1, 0], [1, 1], 'W']], legend: 'two seams, two fabrics' },
  { code: 'square9', name: 'The Nine-Patch', client: 'A nine-patch for the village raffle', v: 6, text: 'The card you lay completes a block of nine cards, three by three. Solo: a block of six.', pat: ['XXX', 'X*X', 'XXX'], legend: 'cards touching edge to edge' },
];
if (typeof module !== 'undefined') module.exports = { FABRICS, COLLECTIONS, EFFECTS, CARD_EFFECTS, CARDS, ORDERS };
