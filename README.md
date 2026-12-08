# Mū tōrere

The Māori game linked to Ngāti Porou (Aotearoa New Zealand) as a school app in the series
**Världens spel**. Swedish text, for fk–åk 6. Plain HTML/CSS/JS, no build step, no requests at run time,
works offline (`sw.js`). Meant for `https://mutorere.skolappar.org/`.

The app marks plainly that a pre-contact origin is debated (Te Ara). Names are written with tohutō
(Mū tōrere, Māori, Ngāti Porou, pūtahi, kāwai). The text has not been reviewed by a Māori institution;
the teacher page suggests Te Ara / Te Papa or a Māori educator.

## Rules as the app plays them

- Eight outer points (kāwai) in a star and the middle (pūtahi). Each side has 4 pieces on four
  neighbouring points; the middle starts empty. Dark begins.
- There is always exactly one empty place; a move puts a piece there: to the next outer point, from
  the middle out, or into the middle – the last only when the piece stands next to an opponent's piece.
- The player who cannot move loses. 20 moves each without a result: a draw (the game is a draw with
  perfect play). Sources describe the rules differently; the app follows the common description.

## Test hook

```js
__mt.start('kotten', { mig: 0, niva: 'mastare' })  // mig 0 = dark, 1 = light
__mt.state(), __mt.drag(), __mt.gor('3>8'), __mt.forslag('mastare'), __mt.tryck(cell),
__mt.lektionsDrag(), __mt.nasta()
```
Cells 0–7 go round the star from the top, 8 is the middle.

## AI levels

The whole game (1 260 positions) is solved when the page loads (`spel.js`). Snäll plays at random and
takes a winning move only 30 % of the time. Klurig takes a win and avoids moves that lose at once, with
20 % random moves. Mästare plays perfectly: wins as fast as it can, otherwise keeps the draw – a child
can draw against it but not win.

## AI

The texts, rules and structure were written with AI (Claude) when the game was built, from the sources
on the teacher page, and ship ready in the app. Kotten's play is computed in the browser; no AI service
is called while a child plays and no child's data leaves the device.
