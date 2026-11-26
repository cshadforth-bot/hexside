# Textilesme — draft 0.9, patchwork, Upcycle and effects (sold as seen; day 2 from the quilt; Upcycle over any card). Played once at a table, solo, 26 Nov 2026
18 cards, 1–2 tailors, ~20 minutes. Piece a quilt together from other people's old clothes, and remake what you can't use.

## Every card is a patch, and a garment
Each card is a garment cut into four patches: a **swatch** on its top, bottom, left and right edges, in one of six fabrics
(Denim, Wool, Silk, Lace, Knit, Canvas). 72 swatches in all, 12 of each fabric. The garment in the middle is drawn from the same four
fabrics, so you can read the edges off the picture. Every garment belongs to a **collection**, named under its title. All three garments in a
collection share one **effect**, printed on the card:

| Collection | Garments | Effect |
|---|---|---|
| Tops | Pocket Tee, Cardigan, Kimono | **Second pair of hands:** take another Rail card and use it. |
| Dresses | Slip Dress, Wedding Dress, Evening Gown | **Statement piece:** take 2 buttons for each matching seam this card made. |
| Workwear | Boiler Suit, Pinafore, Tote Bag | **Seam ripper:** turn any one card on the quilt 180° (not the Foundation). Take 2 buttons. |
| Outerwear | Denim Jacket, Peacoat, Patchwork Coat | **Rummage:** draw the top card of the deck and use it. |
| Accessories | Beanie, Scarf, Scrunchie | **Finishing touch:** take 3 buttons. |
| Linens | Hankie, Shawl, Quilt | **Remnant sale:** swap one Rail card for the top card of the deck (the swapped card is out for the day). Take 1 button. |

## Setup
Shuffle all 18. Turn the top card face up in the middle of the table: the **Foundation**. The fabric on its **top edge** is today's
**Trend**. Deal 4 cards face up in a row: **the Rail** (3 in solo). Keep the Rail in the order dealt, new cards at the far end. The rest is the
deck. Player 1 goes first.

## Your turn: take one Rail card and do one thing with it
- **Sew** it onto the quilt: lay it next to the cards already there, edge to edge, in a square grid (cards stay upright; you may turn it
  180 degrees). It must touch at least one card.
- **Upcycle** it: sew it **over** any card already on the quilt, the Foundation included. The covered card is unpicked and
  out of play for the day. A card that covers another can be covered in turn. Score the new card's seams against the cells around it as
  for a sew, then **pay 1 button** (unpicking takes time). The Foundation can be covered; the Trend does not change.
- **Seam:** each card it touches whose touching edge shows the **same fabric** scores **2 buttons**. A seam in the **Trend** fabric scores **+1**.
- **Perfect fit:** if the card touches 2 or more cards and **every** touching edge matches, **+2 buttons**.
- Edges that don't match score nothing and cost nothing. The Foundation scores nothing.
- **Effect:** after you sew or upcycle a card, score it, then resolve its collection's effect. Effects are not optional, except that you may choose
  not to turn a card with Seam ripper or not to swap with Remnant sale. Second pair of hands and Rummage only fire for a card you played
  yourself, not for a card they handed you. A card you are given must be sewn or upcycled, scoring as usual.
Then refill the Rail. Every card is sewn or upcycled: there is no pass and no discard. Taking a card is also how you keep it from your rival.

## Two days, and nothing is wasted
A day ends when the deck and the Rail are empty. **Unpicking:** the last card sewn stays on the table as it lies: it is day 2's **Foundation**,
and its top edge the new **Trend**. Take the rest of the quilt apart, covered cards included, and shuffle those cards: they are day 2's deck
(with two tailors, the other 17). Your buttons stay banked. Deal a new Rail and play day 2 the same way.
**Player 2 starts day 2.** **Score:** buttons from both days. Most buttons wins. A tie is a shared win.

## Solo
Rail of 3. After each of your turns the oldest Rail card is **sold as seen**: face down on a sold pile, gone for the game. Day 2 is sewn from
the cards you unpicked, and nothing is sold on day 2: refill the Rail and play until every card is on the quilt. Provisional ranks:
0–75 Patcher · 76–88 Seamstress · 89–99 Designer · 100+ Couturier. (Draft 0.7 said the card *goes cold and leaves the day*, with all 18
back for day 2, and that you play 9 cards a day. Rummage and Second pair of hands add cards without one leaving, so the first table game
played 11 a day. Both words came from the coffee games and were dropped after that game.)

**Keeping count:** the Buttons tracker cards (`trackers/`, `pdf/textilesme-buttons.pdf`): a track and a cover, a pair each tailor, no clips or coins.
Otherwise paper and the score log.

## What the simulator says (`node sim-patchwork.js 400 2 1 2 -1 all run 2 2 swap1 3`)
Strong bots, P1 / P2 / tie 47 / 50 / 3.5%; each player makes about 67 buttons and the seats average the same. Each effect fires about 5.5 times a
game, and there are about 2.4 Upcycles in about 33 plays. A strong bot beats a casual one (15% random moves) about 78% of the time. It beats a
greedy one that never blocks only about 52% to 45%: effects change the Rail so often that blocking is no longer reliable. Solo: strong bot mean 87
(p10 78, p90 95), casual bot mean 79. Draft 0.8 solo (`SOLO_DAY2=quilt ONLY=solo node sim-patchwork.js 4000 ...`): strong bot mean 85
(p10 76, p50 85, p90 94), casual 76; so the change costs the bots about two buttons and the ranks moved down by two. The first human game,
played under draft 0.8 with every placement scored out in advance, made 104 (52 a day).
Draft 0.9 (Upcycle over any card, still 1 button; `UPCYCLE_SAME=1` restores the same-collection rule in the sim): the same-collection rule made Upcycle
fire about once a solo game and twice a two-player game and be worth under a button, because only three cards share a collection. Over any card
it fires about 5 times a solo game and 10 times a two-player game (a third of all plays), the seats stay even (48 / 50 strong v strong), a
strong bot beats a casual one 82% (was 78%), and the means rise to 75 each in two-player and 92 solo (p10 81, p50 92, p90 103), so the solo
ranks moved up. At 2 buttons it fires 7 and 3.4 times; Chris chose 1. The collection tag now does one job: the effect.
Also draft 0.9: **the last card sewn on day 1 stays as day 2's Foundation**, as it lies, so day 2's Trend is set by play, not by a draw, and the
last card of day 1 is worth fighting over (`LAST_STAYS=0` restores the random day-2 Foundation in the sim). With player 2 starting day 2 as
before, 600 strong-v-strong games split 47.5 / 49 with the same mean each, and the player who sewed the last card won 56% of decided games,
within noise of even; the other way round (the non-sewer starts) tilted the seats, so it was not used. The bots cannot plan a Trend, so the
rule's value is for the table.
Effect values were measured as the score gap per trigger over 1,500 games with a random effect-to-collection mapping each game. Second pair of
hands and Rummage are worth about +1.2 to +1.4 buttons more than the rest, which sit within about a button of each other. The measurement noise is
about 0.4 buttons a trigger, so no finer tuning was possible. Earlier tuning: Jumble sale (scrap the Rail) cost the player who used it 0.7 buttons
and became Remnant sale; Upcycle must cost 1 button or it happens 5 to 14 times a game.
Not tested: how long a game takes with real people; whether the effect strength matters more than the seams; whether the
edge set is fair to the player who sews first on a particular Foundation.
(Earlier drafts built garments in recipe order and were close to Pour Decisions. Draft 0.4 is kept in `archive-stack/`.)
