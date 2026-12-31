![Semente de Lobo: the title over the maned wolf, next to a game map](cover.png)

# Semente de Lobo

> [!WARNING]
> Work in progress. Nobody has played the game on paper yet, so the rules may still change.

A small print and play game about the maned wolf, the long legged animal of the Brazilian savanna, where I live. One sheet, one pen and two dice.

You draw the path of a wolf at night. It eats a fruit, walks on, and a few steps later the seed comes out and a new plant grows there. Your job is to be in the right place when that happens.

**To play on the screen**, download this repository and open `index.html` in a browser. **To play on paper**, [print the sheet (PDF)](semente-de-lobo.pdf).

**To see how it works**, [watch the video](semente-de-lobo.mp4), a minute and a half in Portuguese, with a synthetic voice.

The game is in Portuguese for now.

## What you need

- 1 to 6 players
- Two dice for the table
- A pen and a printed map for each player. Everyone uses the same map
- A4 paper. Print page 2 once, it has the rules. Page 1 is the story behind the game

## How it plays

1. **Den.** Roll a die to see where your wolf starts.
2. **Dice.** Each round, two dice are rolled for everyone. You choose: one is how far the wolf walks, the other is how long the seed takes.
3. **Walk.** Draw the path, hexagon by hexagon. The wolf never goes back to a place it has been.
4. **Eat and plant.** Pass over a fruit and eat it. Count the seed die from there, along your path. That is where the plant grows. On the road or on another fruit, the seed is lost.
5. **Fence.** After rounds 2 and 5, your neighbor draws a fence on your map.
6. **Jump.** No way out? Spend a paw and jump to the nearest free hexagon. A paw you keep is worth a point.

After 8 rounds, plants that touch each other form a grove, and big groves are worth much more. Plants on burnt land score extra.

The full rules are on page 2 of the PDF.

## The story: a very important poop

The maned wolf is not a wolf. It is not a fox either. It is its own animal, the largest canid in South America, and it looks like someone put black socks on and then climbed onto high heels. The long legs help it walk through the tall grass of the cerrado, the Brazilian savanna.

Its favorite food is a fruit, the lobeira (*Solanum lycocarpum*), a wild relative of the tomato that can be [up to half of its diet][embrapa]. The wolf eats, goes for a walk and, at some point, nature calls. Done: a new plant, fertilizer included. "Semente de lobo" means "wolf seed", and now you know where it comes from.

It gets better. Sometimes the wolf does it right on top of a leafcutter ant nest, to mark its territory. The ants carry the poop inside (no judgment) and throw many of the seeds out, where they [sprout better than anywhere else][ants]. A BBC crew filmed the ants at work in Emas National Park, in the state of Goiás.

Goiás is also where my father comes into the story. He lived in Hidrolina, a small town that began in the early 1950s and was first called [Lobeira][ibge], because the plant was all over the place. Nobody wrote down who planted so many. I suspect someone with long legs.

And before it was a game piece, the lobeira was already a toy: people from the countryside of Goiás [remember][ball] using the hard green fruit as a ball.

The road and the burnt land on the map are real too. Cars and fires are among the main threats to the maned wolf. So a seed on the road is lost, and a plant on burnt land is worth more.

The PDF has a full page with this story, in Portuguese.

[embrapa]: https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1140022/1/Especies-Arboreas-Brasileiras-vol-4-Lobeira.pdf
[ants]: https://www.discoverwildlife.com/animal-facts/mammals/maned-wolf-guide
[ibge]: https://biblioteca.ibge.gov.br/visualizacao/dtb/goias/hidrolina.pdf
[ball]: https://piri.com.br/imagem-do-dia/lobeira-entre-as-memorias-da-infancia-e-a-vida-no-cerrado/

## Under the hood

The game is one HTML file with no dependencies. The same code draws the screen and the printed sheet, and a map number always gives the same map, from 1 to 9999.

```sh
node test.js      # checks the rules and all 9999 maps
node sim.js 150   # plays games between two computer players
node arte/cut.js  # cuts the art again and puts it in the page (needs ffmpeg)
```

The simulator answered a real question: if everyone has the same map and the same dice, does everyone draw the same path? With two players who think exactly alike, 25% of the path is shared. With different dice for each one, it is 26%, so the rest is chance.

It also led to the jump. In the first version the wolf could get stuck, and the player had to stop. Now nobody ever stops, and the test tries 20,000 times to prove it wrong.

## Relatives

If you like this one, try [Voyages](https://en.boardgamearena.com/gamepanel?game=voyages) and [Cartographers](https://en.boardgamearena.com/gamepanel?game=cartographers).

## Credits and license

Game and code by [Leo AD](https://theleoad.com). The art was made with an image generator from my prompts, then cut and assembled by script.

Code: [MIT](LICENSE). Font: [Grandstander](https://github.com/Etcetera-Type-Co/Grandstander), [SIL Open Font License](arte/fonte/OFL.txt).
