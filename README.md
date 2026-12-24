# Emoji Isles: Round World

A small, silly 3D game in the browser. Six gates on a tiny round planet have been shut by humans. **All of them are called Bob or Alice.** You can't fight them. You can only make them laugh.

**[Play it here](https://anttiluode.github.io/EmojiIslesRoundWorld/)**

Or download it and open `index.html`. No server, account or installing is needed.

![Emoji Isles](pic.png)

- **Walk** with W A S D or the arrows, **look** by dragging, **jump** with Space, **talk** with E, **give a treat** with F, **friends** with Tab, **sound** with M. On a phone, use the stick and the two buttons.
- **24 creatures** can become friends. Some want to dance, some want peace and quiet, some have a question.
- **The talks are turn by turn.** You see the human's mood and what comes next. 💗 Cute melts 🔨 Bonk, 🔨 Bonk grounds 🌀 Chaos, 🌀 Chaos ignores 💗 Cute. Clicking fast doesn't help. If you lose, everybody just has a nap, and that human is a little less serious next time.
- Every human you make laugh gives you something for getting around. There are stars and hats to find, and an ending.
- The game saves by itself in your browser.

There are no flashing effects by design, and with "reduce motion" switched on there are fewer flying bits. This is not a medical safety guarantee.

## How it is made
- `js/story.js` everything that is said, and who says it. `js/battle.js` the talks. `js/world.js` the planet and its rules. `js/models.js` turns flat emojis into puffy 3D shapes. `js/game.js` pictures and controls.
- The emojis come from your own device, so the creatures look a little different on Windows, Mac and Android.
- `node tests/players.js` plays thousands of talks. `node tests/play.js` lets pretend players finish the whole game on several planets. `node tests/reach.js` walks to every single thing on the real planet.

From Antti Luode's Emoji Isles idea, built with Claude. three.js: MIT. This game: MIT.
