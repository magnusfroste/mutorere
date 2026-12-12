# Mū tōrere

Mū tōrere är ett spel från Aotearoa Nya Zeeland som förknippas med Ngāti Porou. Flytta till det tomma stället och stäng in den andra! Lär dig steg för steg, spela mot Kotten eller en kompis. För fk–åk 6, fungerar offline.

![Mū tōrere](https://www.skolappar.org/images/d9486d9d22415072ac01a60f094aadb3.png)

**Spela:** https://mutorere.skolappar.org · **På Skolappar:** [skolappar.org/app/mutorere](https://www.skolappar.org/app/mutorere) · öppen källkod (MIT)

## Läroplanen

Mū tōrere är gjord efter svensk läroplan (Lgr22) men är ännu inte kopplad till ett visst centralt innehåll på Skolappar.

## Om Skolappar

Mū tōrere är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Mū tōrere körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

Det finns också en `Dockerfile` för att köra appen i en container.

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

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
