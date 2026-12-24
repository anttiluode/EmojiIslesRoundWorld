/* Emoji Isles: Round World. Everything that is said, and everyone who says it. */
(function (root) {
"use strict";
/* Three styles, like rock, paper, scissors */
const STYLE = {
  cute: { e: "💗", n: "Cute", beats: "bonk", why: "nobody stays tough around Cute" },
  bonk: { e: "🔨", n: "Bonk", beats: "chaos", why: "Bonk brings Chaos back to earth" },
  chaos: { e: "🌀", n: "Chaos", beats: "cute", why: "Chaos doesn't notice Cute" },
};
/* what a full Joy meter can do */
const JOY = {
  hug: { e: "🫂", n: "Group Hug", d: "everyone rests a little" },
  wow: { e: "🎇", n: "Big Finish", d: "one enormous silly move" },
  nap: { e: "💤", n: "Lullaby", d: "the human skips a turn" },
  fort: { e: "🏰", n: "Pillow Fort", d: "the next 3 hits are halved" },
  tickle: { e: "🪶", n: "Tickle", d: "the human hits softer for the rest of the talk" },
};
/* way: how it wants to become friends. still | treat | hop | chase | quiz */
const S = (e, n, r, home, style, way, joy, size, move, m1, second, m2, hi) => ({ e, n, r, home, style, way, joy, size, move, m1, second, m2, hi });
const SPECIES = {
  bunny: S("🐰", "Bunbun", 1, "meadow", "cute", "hop", "hug", 1, "hop", "Nose Boop", "bonk", "Both Feet", "Bunbun only trusts people who can jump."),
  cow: S("🐄", "Moochi", 1, "meadow", "bonk", "still", "fort", 1.3, "walk", "Lean On You", "cute", "Slow Blink", "Moochi is thinking. It takes a while. Stand still and think too."),
  bee: S("🐝", "Buzz", 1, "meadow", "chaos", "chase", "tickle", 0.7, "fly", "Bzzzzzz", "bonk", "Headbutt", "Buzz is late for something. Keep up!"),
  mouse: S("🐭", "Crumb", 1, "meadow", "cute", "treat", "nap", 0.7, "walk", "Tiny Wave", "chaos", "Steal A Sock", "Crumb smells a snack in your pocket."),
  frog: S("🐸", "Boing", 1, "forest", "chaos", "hop", "wow", 0.8, "hop", "Boing", "cute", "Big Eyes", "Boing says: boing. You say?"),
  owl: S("🦉", "Hootie", 2, "forest", "bonk", "quiz", "nap", 0.9, "fly", "Hard Fact", "chaos", "Head Spin", "Hootie has a question for you."),
  fox: S("🦊", "Ember", 2, "forest", "chaos", "chase", "tickle", 1, "walk", "Zoomies", "cute", "Tail Blanket", "Ember wants to be chased. Not caught. Chased."),
  bear: S("🐻", "Bruno", 2, "forest", "bonk", "treat", "hug", 1.4, "walk", "Bear Hug", "cute", "Sit Down Heavily", "Bruno was asleep for five months and missed breakfast."),
  panda: S("🐼", "Bamboo", 3, "candy", "cute", "still", "fort", 1.2, "walk", "Fall Over", "bonk", "Fall On You", "Bamboo is having a rest. From resting."),
  pig: S("🐷", "Truffle", 1, "candy", "bonk", "treat", "wow", 1.05, "walk", "Mud Pie", "chaos", "Victory Roll", "Truffle has eaten everything here except your treats."),
  butterfly: S("🦋", "Flitter", 2, "candy", "cute", "still", "tickle", 0.7, "fly", "Land On Nose", "chaos", "Flutter Off Topic", "Flitter lands only on things that don't move."),
  unicorn: S("🦄", "Prisma", 4, "rainbow", "chaos", "quiz", "wow", 1.35, "hop", "Sparkle Sneeze", "cute", "Dramatic Mane", "Prisma does not believe in you either."),
  camel: S("🐪", "Dune", 1, "dunes", "bonk", "still", "fort", 1.4, "walk", "Unimpressed Stare", "chaos", "Spit Take", "Dune is in no hurry. Dune has never been in a hurry."),
  snake: S("🐍", "Noodle", 2, "dunes", "chaos", "quiz", "tickle", 0.9, "walk", "Be A Scarf", "cute", "Heart Shape", "Noodle hass a quesstion."),
  turtle: S("🐢", "Tortel", 1, "dunes", "bonk", "chase", "fort", 0.95, "walk", "Slow Ram", "cute", "Peekaboo", "Tortel challenges you to a race. Try not to win by too much."),
  crab: S("🦀", "Snippy", 1, "dunes", "bonk", "hop", "wow", 0.8, "walk", "Tie Laces Together", "chaos", "Sideways Everything", "Snippy is dancing. It would be rude not to."),
  penguin: S("🐧", "Wobble", 1, "frost", "cute", "hop", "hug", 0.95, "hop", "Belly Slide", "bonk", "Formal Slap", "Wobble is dressed for a party. Show Wobble some moves."),
  seal: S("🦭", "Blubby", 2, "frost", "cute", "treat", "nap", 1.15, "walk", "Clap Clap", "bonk", "Belly Flop", "Blubby claps. Blubby expects payment."),
  mammoth: S("🦣", "Woolly", 3, "frost", "bonk", "still", "wow", 1.7, "walk", "Extinct? Me?", "cute", "Warm Wool", "Woolly thinks everyone left ten thousand years ago. Go gently."),
  parrot: S("🦜", "Mango", 2, "rainbow", "chaos", "quiz", "tickle", 0.85, "fly", "Repeat Everything", "bonk", "Peck Order", "Mango repeats everything. Mango repeats everything."),
  octopus: S("🐙", "Inky", 3, "rainbow", "chaos", "hop", "hug", 1.05, "walk", "Eight Handshakes", "bonk", "Eight Slaps", "Inky counts your jumps on one arm. There are more arms."),
  snail: S("🐌", "Zoomie", 1, "candy", "cute", "chase", "nap", 0.7, "walk", "Overtake You Slowly", "chaos", "Leave A Trail", "Zoomie says: catch me if you can. Zoomie means it."),
  dino: S("🦕", "Neckolas", 3, "forest", "bonk", "treat", "fort", 1.7, "walk", "Long Look Down", "cute", "Very Tall Nuzzle", "Neckolas can see your snacks from here. Neckolas can see everyone's snacks."),
  dragon: S("🐉", "Zephyr", 4, "frost", "chaos", "treat", "wow", 1.7, "fly", "Accidental Sneeze", "bonk", "Tail Of Regret", "Zephyr hoards snacks, not gold. Gold tastes awful."),
};
const QUIZ = {
  owl: { q: "Who?", a: ["Who?", "Bob.", "It's 'whom'."], ok: 0, yes: "Hootie: Finally. A conversation.", no: "Hootie blinks one eye at a time. Not that." },
  snake: { q: "Do theesse sshoess ssuit me?", a: ["You have no feet.", "They're lovely on you.", "Sssss."], ok: 1, yes: "Noodle: Ssso kind.", no: "Noodle looks down at where feet would be." },
  unicorn: { q: "Be honest. Is the horn too much?", a: ["A little.", "What horn?", "It is not enough horn."], ok: 2, yes: "Prisma: At last, someone with taste.", no: "Prisma turns away in slow motion." },
  parrot: { q: "Who's a pretty bird?", a: ["You are!", "Who's a pretty bird?", "I am."], ok: 1, yes: "Mango: Who's a pretty bird? ...You're good.", no: "Mango tilts its head. That is not how this works." },
};
const LAND = {
  meadow: { n: "Blossom Meadow", e: "🌸" }, forest: { n: "Whispering Forest", e: "🌳" }, candy: { n: "Candy Hills", e: "🍭" },
  dunes: { n: "Sleepy Dunes", e: "🏜️" }, frost: { n: "Frosty Bottom", e: "❄️" }, rainbow: { n: "Rainbow's End", e: "🌈" },
};
/* The humans. hp is seriousness. Moves are what they do, in words. */
const GATES = [
  { id: 1, land: "meadow", who: "Bob", job: "Parking Warden", e: "👮‍♂️", laugh: "🤣", moods: ["bonk", "bonk", "cute"], hp: 78, atk: 15, plan: { hit: 6, big: 1, guard: 1 },
    intro: ["Halt! You can't park that rabbit here.", "This is a planet. Planets have rules. Rule one: no hopping in a no-hopping zone.", "I have closed this gate for everyone's safety. Mainly mine."],
    hit: ["writes you a parking ticket", "tickets the ticket", "blows a very small whistle"], big: ["reaches for the BIG ticket book", "slams down the BIG ticket book"], guard: "hides behind his clipboard", tea: "sips from a flask marked TEA (OFFICIAL)", rant: "recites paragraph 9", form: "hands your friend a form",
    lose: ["Hm. Hm-hm. HA! Oh no. I've parked my own bicycle here.", "Eleven years I've been ticketing myself.", "Take my roller skates. They were evidence."], win: "Move along. And take your adorable accomplices with you.",
    hint: "He's in a Bonk mood most of the time. Cute melts Bonk.", gift: { id: "skates", e: "🛼", n: "Roller skates", d: "You move faster now." } },
  { id: 2, land: "forest", who: "Alice", job: "Chair of the Neighbourhood Committee", e: "👩‍🏫", laugh: "😂", moods: ["chaos", "chaos", "bonk", "chaos"], hp: 108, atk: 25, plan: { hit: 5, big: 2, guard: 1, rant: 2 },
    intro: ["Good. You're here. That tree is four centimetres too tall.", "So is that one. And that squirrel is an unapproved colour.", "I've written to the forest eleven times. The forest has not replied."],
    hit: ["snaps her measuring tape", "sends a strongly worded letter", "sighs in capital letters"], big: ["starts drafting a LETTER TO EVERYONE", "sends the LETTER TO EVERYONE"], guard: "stands behind the agenda", tea: "drinks chamomile, aggressively", rant: "calls an extraordinary meeting", form: "appoints your friend to a subcommittee",
    lose: ["Pff. Pfffhaha. I've just measured myself.", "I'm four centimetres too tall.", "Here, my umbrella. It is also slightly too large. You could practically fly with it."], win: "Motion carried. You're out of order, and so is your frog.",
    hint: "When she takes a deep breath for something BIG, block it. She's mostly Chaos, so use Bonk.", gift: { id: "umbrella", e: "☂️", n: "Slightly too large umbrella", d: "Hold jump in the air to glide." } },
  { id: 3, land: "candy", who: "Bob", job: "Wellness Coach", e: "👨‍⚕️", laugh: "😆", moods: ["cute", "chaos", "cute", "bonk"], hp: 142, atk: 32, plan: { hit: 5, big: 2, guard: 2, tea: 3 },
    intro: ["Welcome to your journey! I'm Bob. I live in a hill made of candy, and I have never once been tempted.", "What's on my chin? That is a wellness crumb.", "Nobody passes until everybody has had enough water."],
    hit: ["offers you unseasoned broccoli", "asks if you've tried mornings", "counts your steps out loud"], big: ["unrolls the PLANK CHALLENGE mat", "begins the PLANK CHALLENGE"], guard: "retreats into mindfulness", tea: "drinks something green and feels better", rant: "says 'no pain no gain'", form: "puts your friend on a juice cleanse",
    lose: ["I can't. I can't! Ha! There's a whole gingerbread house in my bag!", "I've been eating the planet. I am the erosion.", "Have my magnet. It was for finding my iron levels."], win: "Remember: you didn't lose. You gained a learning.",
    hint: "He heals with green juice. A strong hit while he's drinking makes him spill it.", gift: { id: "magnet", e: "🧲", n: "Snack magnet", d: "Coins and treats fly to you." } },
  { id: 4, land: "dunes", who: "Alice", job: "Real Estate Agent", e: "👩‍💼", laugh: "🤣", moods: ["bonk", "cute", "chaos"], hp: 182, atk: 42, plan: { hit: 5, big: 2, guard: 1, rant: 2, form: 2 },
    intro: ["You have an eye for quality, I can tell. This? Beachfront property.", "The ocean is pending.", "I've sold this dune forty times. It keeps moving. That's called a dynamic market."],
    hit: ["shows you the floor plan of a hole", "calls the wind 'natural air conditioning'", "says 'cosy'"], big: ["reaches for the CONTRACT", "unrolls 400 pages of CONTRACT"], guard: "is on another call", tea: "has a cucumber water", rant: "raises the price", form: "makes your friend sign something",
    lose: ["Ha... haha! A family of beetles just outbid me.", "I don't own any of this. I came here on holiday. In March. Some March.", "Take the goggles. I've never seen the ocean. Would you tell me about it?"], win: "It's not a no, it's a not-in-your-price-range.",
    hint: "Her mood goes round: Bonk, Cute, Chaos. Bring one friend of each style. If she makes someone sign a form, swap.", gift: { id: "goggles", e: "🥽", n: "Swim goggles", d: "You swim as fast as you run." } },
  { id: 5, land: "frost", who: "Bob", job: "IT Support", e: "👨‍💻", laugh: "😹", moods: ["chaos", "cute", "cute", "bonk"], hp: 232, atk: 45, plan: { hit: 5, big: 3, guard: 2, tea: 2, form: 2 },
    intro: ["Ticket number? No? Then I can't see you.", "The glacier has frozen. I've tried turning it off and on again.", "It's been thinking for nine thousand years. I think it's an update."],
    hit: ["asks for your password", "says 'works on my planet'", "closes your ticket"], big: ["announces: RESTARTING IN 1 TURN", "RESTARTS EVERYTHING"], guard: "is away from keyboard", tea: "drinks a cold coffee from 2009", rant: "opens 60 more tabs", form: "locks your friend's account",
    lose: ["Heh. Heheh. HAHA! It was never plugged in!", "The glacier was never plugged in!", "Here. Balloons. It's the only cloud storage I trust."], win: "Have you tried turning your team off and on again?",
    hint: "RESTARTING means block next turn, always. And when he's away from keyboard, don't waste your best move: rest or swap.", gift: { id: "balloons", e: "🎈", n: "Balloons", d: "Hold jump to float up. Yes, up." } },
  { id: 6, land: "rainbow", who: "Alice & Bob", job: "The Original Ones", e: "👴", e2: "👵", laugh: "🥹", moods: ["bonk", "chaos", "bonk", "cute"], moods2: ["cute", "chaos", "bonk"], hp: 168, hp2: 178, atk: 48, plan: { hit: 5, big: 2, guard: 1, tea: 2, rant: 2, form: 1 },
    intro: ["Bob: Is someone there? Alice, someone's there. Alice: Send me a message about it, dear.", "Alice: We've been sending each other messages for almost fifty years. In every example. In every textbook.", "Bob: Everybody asks if the message got through. Nobody ever asks how we are.", "Alice: So we closed the gates. If nobody's coming, we thought, let's at least make it official."],
    hit: ["sends a message you can't read", "drops a very old punchline", "says 'back in our day'"], big: ["clears a throat for THE LONG STORY", "tells THE LONG STORY"], guard: "pretends to be asleep", tea: "shares a biscuit", rant: "remembers something else", form: "asks your friend to fix the printer",
    turn: ["Bob: Ha! Oh, that's a good one. Alice, you try.", "Alice: Stand back, dear. I invented this."],
    lose: ["Alice: Hee. Heehee. Bob, are you crying? Bob: It's the message. I finally got the message.", "Alice: What does it say? Bob: It says... there's a party. And we're invited.", "Come home, everyone's waiting. Bring the balloons."], win: "Alice: So nice of you to visit. Do try again, we get so few.",
    hint: "Two of them, one after the other. Save a treat and a full Joy meter for Alice.", gift: { id: "party", e: "🥳", n: "An invitation", d: "Go home. There's a party." } },
];
const NEWS = { locked: "Form {n} first. I don't make the rules. (I do make the rules.)", again: ["I'm off duty! Look at me, I'm hopping!", "Best Tuesday of my life. Is it Tuesday?", "Do you want a biscuit? I have biscuits now.", "I put a hat on the gate."] };
const WIZARD = { e: "🧙", n: "Warble", hi: ["I'm a wizard. I can turn coins into snacks.", "Some call it a shop. I call it a very local spell.", "Hats? Yes. No powers. That's what makes them honest."],
  start: ["Ah! You're the new face. Literally, you're just a face.", "Six gates on this planet have been shut by humans. All of them are called Bob or Alice. We don't know why.", "You can't fight them. You can only make them laugh. Seriousness is all they've got, and it runs out.", "Make some friends first. Every creature wants something different. Then go and see Bob in the meadow, he's just over there."] };
const HATS = ["🎩", "👑", "🧢", "👒", "🎓", "⛑️", "🍄", "🪣", "🥨", "🍳", "🌵", "🛸"];
const END = ["The gates stayed open. Nobody could remember why they'd been shut.", "Parking Bob now gives out tickets for good hopping.", "Committee Alice measured the tallest tree and gave it a medal.", "Wellness Bob opened a bakery. It's in the hill. It is the hill.", "Estate Alice finally saw the ocean. She said it was cosy.", "IT Bob plugged in the glacier. It just hummed.", "And every evening, the first Alice and the first Bob get a message. It says: how are you?", "They always answer."];
root.Story = { STYLE, JOY, SPECIES, QUIZ, LAND, GATES, NEWS, WIZARD, HATS, END };
if (typeof module !== "undefined") module.exports = root.Story;
})(typeof window !== "undefined" ? window : globalThis);
