// ============================================================
//  Miladmoon: Moonhollow Days — game data
// ============================================================
const TILE = 32, MAP_W = 30, MAP_H = 18;
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
const SEASON_ICONS = ['🌸', '☀️', '🍂', '❄️'];
const DAYS_PER_SEASON = 14;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_START = 6 * 60, DAY_END = 24 * 60; // minutes
const SECONDS_PER_GAME_MINUTE = 0.25;      // 18h day ≈ 4.5 real minutes

// ---------------- Crops ----------------
// days = days of watering until ripe; regrow = days to ripen again after harvest
const CROPS = {
  carrot:    { name: 'Carrot',     icon: '🥕', season: 0, seed: 20,  days: 3, regrow: 0, sell: 45,  color: '#ff8c2b', shop: 'store' },
  strawberry:{ name: 'Strawberry', icon: '🍓', season: 0, seed: 60,  days: 5, regrow: 2, sell: 38,  color: '#e8304a', shop: 'store' },
  moonbean:  { name: 'Moonbean',   icon: '🫘', season: 0, seed: 90,  days: 5, regrow: 0, sell: 210, color: '#b9a5ff', shop: 'lab' },
  tomato:    { name: 'Tomato',     icon: '🍅', season: 1, seed: 40,  days: 4, regrow: 2, sell: 42,  color: '#f23d2e', shop: 'store' },
  corn:      { name: 'Sun Corn',   icon: '🌽', season: 1, seed: 55,  days: 5, regrow: 3, sell: 60,  color: '#ffd23f', shop: 'store' },
  starmelon: { name: 'Starmelon',  icon: '🍈', season: 1, seed: 130, days: 8, regrow: 0, sell: 380, color: '#9be36b', shop: 'lab' },
  eggplant:  { name: 'Eggplant',   icon: '🍆', season: 2, seed: 45,  days: 4, regrow: 2, sell: 48,  color: '#7b3fa0', shop: 'store' },
  pumpkin:   { name: 'Pumpkin',    icon: '🎃', season: 2, seed: 110, days: 7, regrow: 0, sell: 290, color: '#ff8a1c', shop: 'store' },
  glowcap:   { name: 'Glowcap',    icon: '🍄', season: 2, seed: 80,  days: 4, regrow: 0, sell: 170, color: '#ff6fb5', shop: 'lab' },
  frostleaf: { name: 'Frostleaf',  icon: '🥬', season: 3, seed: 50,  days: 4, regrow: 0, sell: 115, color: '#9fe8ff', shop: 'store' },
  snowpear:  { name: 'Snowpear',   icon: '🍐', season: 3, seed: 100, days: 6, regrow: 3, sell: 120, color: '#e9f7a8', shop: 'lab' },
  sunflower: { name: 'Sunflower',  icon: '🌻', season: -1, seed: 70, days: 6, regrow: 0, sell: 160, color: '#ffcc00', shop: 'lab', seasons: [0, 1, 2] },
};

// ---------------- Items ----------------
const ITEMS = {
  hoe:   { name: 'Hoe', icon: '⛏️', tool: true, desc: 'Till grass into soil.' },
  can:   { name: 'Watering Can', icon: '🚿', tool: true, desc: 'Water crops. Refill at water.' },
  hammer:{ name: 'Clearing Hammer', icon: '🔨', tool: true, desc: 'Smash rocks, weeds & stumps.' },
  rod:   { name: 'Fishing Rod', icon: '🎣', tool: true, desc: 'Face water and cast.' },

  // forage
  blossom: { name: 'Moon Blossom', icon: '🌸', sell: 30, desc: 'Spring forage.' },
  herb:    { name: 'Wild Herb', icon: '🌿', sell: 22, desc: 'Fragrant and useful.' },
  shell:   { name: 'Starshell', icon: '🐚', sell: 35, desc: 'Found on the shore.' },
  coconut: { name: 'Coconut', icon: '🥥', sell: 55, desc: 'Summer shore treat.' },
  chestnut:{ name: 'Chestnut', icon: '🌰', sell: 40, desc: 'Autumn forage.' },
  grapes:  { name: 'Wild Grapes', icon: '🍇', sell: 60, desc: 'Sweet autumn forage.' },
  crystal: { name: 'Frost Crystal', icon: '💎', sell: 90, desc: 'Glitters in winter snow.' },
  pinecone:{ name: 'Pinecone', icon: '🌲', sell: 25, desc: 'Smells like winter.' },

  // fish
  minnow:  { name: 'Silver Minnow', icon: '🐟', sell: 45, desc: 'Common fish.' },
  reef:    { name: 'Reef Darter', icon: '🐠', sell: 95, desc: 'Colourful and quick.' },
  puffer:  { name: 'Grumpfish', icon: '🐡', sell: 160, desc: 'Looks annoyed.' },
  squid:   { name: 'Moon Squid', icon: '🦑', sell: 420, desc: 'Only bites at night.' },
  boot:    { name: 'Old Boot', icon: '👢', sell: 2, desc: 'Somebody lost this.' },

  // animal
  egg:     { name: 'Egg', icon: '🥚', sell: 55, desc: 'Fresh from the coop.' },
  goldegg: { name: 'Golden Egg', icon: '🌕', sell: 180, desc: 'From a very happy hen.' },
  milk:    { name: 'Milk', icon: '🥛', sell: 130, desc: 'Creamy cow milk.' },
  goldmilk:{ name: 'Moon Milk', icon: '🍶', sell: 360, desc: 'From a deeply loved cow.' },

  // food & specials
  bread:   { name: 'Honey Bread', icon: '🍞', sell: 30, food: 35, desc: 'Restores 35 energy.' },
  stew:    { name: 'Hearty Stew', icon: '🍲', sell: 70, food: 80, desc: 'Restores 80 energy.' },
  tea:     { name: 'Moonleaf Tea', icon: '🍵', sell: 40, food: 50, desc: 'Restores 50 energy.' },
  cake:    { name: 'Star Cake', icon: '🍰', sell: 120, food: 60, desc: 'A lovely gift.' },
  starfruit:{ name: 'Star Fruit', icon: '⭐', sell: 0, desc: 'Eat to raise max energy by 25!', starfruit: true },
  pendant: { name: 'Moon Pendant', icon: '🌙', sell: 0, desc: 'Give to your sweetheart to propose.' },
  sprinkler:{ name: 'Sprinkler', icon: '⛲', sell: 100, place: true, desc: 'Place on the farm. Waters the 8 tiles around it every morning.' },
  fertilizer:{ name: 'Moon Dust', icon: '✨', sell: 10, desc: 'Sprinkle on soil: crops grow twice as fast there.' },
  trophy:  { name: 'Fair Ribbon', icon: '🎖️', sell: 0, desc: 'Proof of your farming skill.' },
  // mine
  copper_ore: { name: 'Copper Ore', icon: '🟤', sell: 15, desc: 'Sol uses it for Copper upgrades.' },
  silver_ore: { name: 'Moonsilver Ore', icon: '⚪', sell: 35, desc: 'Sol uses it for Moonsilver upgrades.' },
  gold_ore:   { name: 'Gold Ore', icon: '🟡', sell: 70, desc: 'Needed for the finest tools.' },
  amethyst:   { name: 'Amethyst', icon: '🔮', sell: 140, desc: 'A purple gem. Lovely gift.' },
  moonstone:  { name: 'Moonstone', icon: '💠', sell: 320, desc: 'Glows faintly. Found deep below.' },
  cavecap:    { name: 'Cave Mushroom', icon: '🍄‍🟫', sell: 30, food: 25, desc: 'Restores 25 energy.' },
};
// ---------------- Recipes (need the Kitchen) ----------------
const RECIPES = {
  carrot_soup:  { name: 'Carrot Soup',     icon: '🥣', sell: 140, food: 60,  ing: { carrot: 2 } },
  berry_tart:   { name: 'Berry Tart',      icon: '🥧', sell: 260, food: 50,  ing: { strawberry: 3, egg: 1 } },
  omelette:     { name: 'Fluffy Omelette', icon: '🍳', sell: 300, food: 70,  ing: { egg: 2, milk: 1 } },
  fish_skewer:  { name: 'Fish Skewer',     icon: '🍢', sell: 150, food: 60,  ing: { minnow: 1, herb: 1 } },
  sushi:        { name: 'Reef Sushi',      icon: '🍣', sell: 250, food: 90,  ing: { reef: 1, minnow: 1 } },
  chowder:      { name: 'Sunny Chowder',   icon: '🍜', sell: 330, food: 90,  ing: { corn: 2, milk: 1 } },
  tomato_pasta: { name: 'Tomato Pasta',    icon: '🍝', sell: 170, food: 70,  ing: { tomato: 2, herb: 1 } },
  grape_juice:  { name: 'Grape Juice',     icon: '🧃', sell: 170, food: 40,  ing: { grapes: 2 } },
  risotto:      { name: 'Glowcap Risotto', icon: '🍛', sell: 320, food: 80,  ing: { glowcap: 1, herb: 1 } },
  pumpkin_pie:  { name: 'Pumpkin Pie',     icon: '🥮', sell: 650, food: 120, ing: { pumpkin: 1, egg: 1, milk: 1 } },
  frost_stew:   { name: 'Frost Stew',      icon: '🫕', sell: 360, food: 100, ing: { frostleaf: 2, minnow: 1 } },
  sorbet:       { name: 'Snowpear Sorbet', icon: '🍧', sell: 320, food: 60,  ing: { snowpear: 2 } },
  dumplings:    { name: 'Moon Dumplings',  icon: '🍡', sell: 720, food: 150, ing: { moonbean: 2, milk: 1 } },
  miner_lunch:  { name: "Miner's Lunch",   icon: '🍱', sell: 200, food: 110, ing: { cavecap: 2, egg: 1 } },
};
for (const [id, r] of Object.entries(RECIPES)) ITEMS[id] = { name: r.name, icon: r.icon, sell: r.sell, food: r.food, dish: true, desc: `Restores ${r.food} energy. Home-cooked!` };

for (const [id, c] of Object.entries(CROPS)) {
  ITEMS[id] = { name: c.name, icon: c.icon, sell: c.sell, desc: 'Ship it or gift it.', crop: true };
  ITEMS[id + '_seed'] = { name: c.name + ' Seeds', icon: c.icon, seedOf: id,
    desc: `${c.seasons ? 'Spring–Autumn' : SEASONS[c.season]} · ${c.days} days${c.regrow ? ` · regrows every ${c.regrow}` : ''}` };
}

const FORAGE = [
  ['blossom', 'herb'], ['shell', 'coconut', 'herb'], ['chestnut', 'grapes', 'herb'], ['crystal', 'pinecone'],
];

const FISH_TABLE = [ // [id, weight, difficulty 0..1, nightOnly]
  ['minnow', 50, 0.2], ['reef', 28, 0.45], ['puffer', 14, 0.65], ['squid', 8, 0.85, true], ['boot', 8, 0.05],
];

// ---------------- Shops ----------------
const SHOPS = {
  store: { title: "Rafi's Bakery & General Store", owner: 'rafi', open: [8, 20], stock: s => [
    ...seedsFor('store', s), { id: 'bread', price: 80 }, { id: 'cake', price: 300 },
    { id: 'pendant', price: 2000, cond: () => anyHearts(8) },
  ] },
  lab: { title: "Juniper's Greenhouse Lab", owner: 'juniper', open: [9, 18], stock: s => [
    ...seedsFor('lab', s), { id: 'fertilizer', price: 40 },
  ] },
  smithy: { title: "Sol's Forge", owner: 'sol', open: [9, 19], stock: s => [
    { id: 'sprinkler', price: 600 },
    { upgrade: 'can', level: 2, name: 'Copper Can (waters 3 in a row, holds 40)', price: 900, ore: 'copper_ore', oreQ: 6 },
    { upgrade: 'can', level: 3, name: 'Moonsilver Can (waters 3×3, holds 90)', price: 3000, ore: 'silver_ore', oreQ: 6 },
    { upgrade: 'hoe', level: 2, name: 'Copper Hoe (tills 3 in a row)', price: 800, ore: 'copper_ore', oreQ: 6 },
    { upgrade: 'hoe', level: 3, name: 'Moonsilver Hoe (tills 3×3)', price: 2800, ore: 'silver_ore', oreQ: 6 },
    { upgrade: 'hammer', level: 2, name: 'Copper Hammer (half energy per smash)', price: 700, ore: 'copper_ore', oreQ: 8 },
    { upgrade: 'hammer', level: 3, name: 'Gold Hammer (smashes 3 rocks in a row)', price: 3000, ore: 'gold_ore', oreQ: 6 },
    { upgrade: 'rod', level: 2, name: 'Gold Rod (bigger catch zone, rarer fish)', price: 2500, ore: 'gold_ore', oreQ: 5 },
    { upgrade: 'bag', level: 2, name: 'Big Backpack (+6 slots)', price: 1500 },
  ] },
  tea: { title: "Mira's Tea House", owner: 'mira', open: [7, 23], stock: s => [
    { id: 'tea', price: 60 }, { id: 'stew', price: 140 }, { id: 'cake', price: 300 },
  ] },
  hall: { title: 'Moonhollow Town Hall · Livestock Office', owner: 'odette', open: [9, 17], stock: s => [
    { animal: 'chicken', name: 'Chicken 🐔 (lays eggs)', price: 700 },
    { animal: 'cow', name: 'Cow 🐄 (gives milk)', price: 2400 },
    { house: 'kitchen', name: '🍳 Kitchen for your home — cook recipes at home', price: 2500 },
    { house: 'greenhouse', name: '🌿 Greenhouse — any crop, any season, never withers', price: 9000 },
  ] },
};
function seedsFor(shop, s) {
  return Object.entries(CROPS)
    .filter(([id, c]) => c.shop === shop && (c.season === s || (c.seasons && c.seasons.includes(s))))
    .map(([id, c]) => ({ id: id + '_seed', price: c.seed }));
}

// ---------------- Villagers ----------------
// schedule: [hour, map, x, y] — position from that hour onward
const NPCS = {
  rafi: {
    name: 'Rafi', title: 'Baker', romance: true, birthday: [0, 9],
    skin: '#c98b5a', hair: '#2b1a10', shirt: '#f2a541', hairStyle: 'curly',
    personality: 'Warm, loud, always covered in flour. Bakes when nervous — which is often.',
    loves: ['berry_tart', 'omelette', 'cake', 'strawberry', 'egg', 'goldegg', 'milk', 'grapes'], likes: ['carrot', 'corn', 'pumpkin', 'bread', 'chestnut'],
    hates: ['boot', 'glowcap'],
    schedule: [[6, 'village', 6, 6], [12, 'village', 12, 7], [14, 'village', 6, 6], [19, 'village', 6, 17 - 1], [21, 'village', 6, 6]],
    lines: [
      ["Fresh bread's in the oven! You look like a sourdough person.", "Welcome to Moonhollow! Need flour? Seeds? A hug? I sell two of those."],
      ["Saved you the crispy end of the loaf. Don't tell anyone.", "My grandma said bread is just patience you can eat."],
      ["I tried a new recipe and thought of you first. Weird, right?", "When you walk in, the whole shop gets warmer. Might be the oven. Might not."],
      ["Every morning I bake an extra roll in case you stop by. You always do.", "Moonhollow felt quiet before you came. Now it feels like home."],
    ],
    events: [
      { title: 'Burnt Batch', text: [
        "Rafi is staring at a tray of charcoal-black buns.",
        "Rafi: Ugh. The festival order is due tomorrow and I've burnt three batches. I'm a fraud.",
      ], choices: [["Help knead the next batch together", 60, "You both end up covered in flour, laughing. The fourth batch is perfect."],
                   ["Burnt toast is a delicacy somewhere", 25, "Rafi snorts. \"Okay. That helped. A little.\""]] },
      { title: 'The Old Recipe', text: [
        "Rafi hands you a stained, folded card.",
        "Rafi: My grandma's Star Cake recipe. She made it for the person she loved. I've never shown anyone.",
      ], choices: [["Ask Rafi to teach you", 60, "You bake it together. It tastes like a memory you never had."],
                   ["Promise to keep it secret", 40, "Rafi tucks it away, smiling. \"I knew I could trust you.\""]] },
      { title: 'Rooftop Bread', text: [
        "Rafi drags you up to the bakery roof at sunset with a warm loaf.",
        "Rafi: I come here to think. Lately I mostly think about... you. Is that okay?",
      ], choices: [["\"It's more than okay.\"", 80, "Rafi grins so wide the loaf almost falls off the roof."],
                   ["Tear the bread in half and share", 50, "You sit quietly until the stars come out."]] },
    ],
  },
  juniper: {
    name: 'Juniper', title: 'Botanist', romance: true, birthday: [1, 4],
    skin: '#f1d1b5', hair: '#3e7b3a', shirt: '#6fbf8f', hairStyle: 'long',
    personality: 'Quiet, curious and blunt. Talks to plants more than people. Secretly writing a field guide.',
    loves: ['risotto', 'amethyst', 'sunflower', 'moonbean', 'herb', 'blossom', 'glowcap', 'tea'], likes: ['strawberry', 'frostleaf', 'snowpear', 'grapes'],
    hates: ['boot', 'stew'],
    schedule: [[6, 'village', 26, 5], [11, 'shore', 8, 8], [14, 'village', 26, 5], [18, 'farm', 20, 12], [20, 'village', 26, 5]],
    lines: [
      ["Don't step on the moss. It's having a hard week.", "...Oh. Hello. Are you the new farmer? Your soil is very sad."],
      ["Your carrots looked healthy today. I checked. For science.", "Did you know sunflowers follow the sun? I find that relatable."],
      ["I named a new fern after you. It's small and stubborn.", "I like listening to you talk. You don't fill the silence with nonsense."],
      ["My field guide has a page about you now. Under 'rare and wonderful'.", "Plants grow toward light. I think I grow toward you."],
    ],
    events: [
      { title: 'The Lost Seedling', text: [
        "Juniper is on her knees in the mud, searching frantically.",
        "Juniper: My moonbean seedling! It fell from the cart. It's the last one of its kind.",
      ], choices: [["Search the mud together until you find it", 60, "You find it under a leaf. Juniper holds it like a tiny star."],
                   ["Offer to give her one from your farm", 30, "\"...That's kind. But this one is special.\" She keeps looking."]] },
      { title: 'Field Guide', text: [
        "Juniper hesitantly hands you a thick notebook full of drawings.",
        "Juniper: Nobody's read this. Tell me honestly. Is it any good?",
      ], choices: [["\"It's beautiful. You should publish it.\"", 60, "Her ears go pink. \"...Maybe. If you help me.\""],
                   ["Point out a typo on page 12", 35, "\"Oh no. You're right.\" She seems weirdly happy you read that far."]] },
      { title: 'Night Bloom', text: [
        "Juniper leads you to the shore at midnight. A flower opens, glowing silver.",
        "Juniper: It blooms once a year. I wanted to see it with someone. With you.",
      ], choices: [["Hold her hand while it glows", 80, "Neither of you says anything. You don't need to."],
                   ["Whisper: \"It's the second most beautiful thing here.\"", 70, "She hides her face in her scarf, laughing quietly."]] },
    ],
  },
  sol: {
    name: 'Sol', title: 'Blacksmith', romance: true, birthday: [2, 6],
    skin: '#8d5a3b', hair: '#d94e1f', shirt: '#4b5563', hairStyle: 'short',
    personality: 'Gruff, proud and secretly soft-hearted. Took over the forge after a family argument.',
    loves: ['chowder', 'fish_skewer', 'gold_ore', 'corn', 'squid', 'puffer', 'stew', 'crystal', 'pumpkin'], likes: ['reef', 'minnow', 'chestnut', 'bread', 'egg'],
    hates: ['blossom', 'cake'],
    schedule: [[6, 'village', 21, 6], [13, 'village', 18, 10], [15, 'village', 21, 6], [19, 'shore', 15, 12], [21, 'village', 21, 6]],
    lines: [
      ["Hmph. Need something fixed? Make it quick.", "Don't touch the anvil. It's hot. Everything's hot. It's a forge."],
      ["...Your hoe's handle was cracked. I fixed it. Don't mention it.", "My dad wanted me to be a lawyer. Imagine me in a suit."],
      ["I made you a hook for your rod. Extra sharp. Whatever.", "You're the only one who doesn't flinch when I yell at the furnace."],
      ["The forge feels empty when you're not around. ...Forget I said that. No, don't forget.", "I'd make you a crown if you asked. Just saying."],
    ],
    events: [
      { title: 'Cracked Anvil', text: [
        "Sol slams the hammer down. The old anvil has split in two.",
        "Sol: It was my grandfather's. I wrecked it. Of course I did.",
      ], choices: [["\"Let's melt it into something new.\"", 60, "Sol stares at you, then slowly smiles. \"...Yeah. Yeah, we could.\""],
                   ["Sit with Sol in silence", 40, "After a while, Sol mutters, \"Thanks for staying.\""]] },
      { title: 'Letter From Home', text: [
        "Sol is holding an unopened letter at the pier.",
        "Sol: It's from my dad. Haven't spoken in three years. I can't open it.",
      ], choices: [["Offer to read it together", 60, "It says \"I'm proud of you.\" Sol has to look at the sea for a long time."],
                   ["\"Open it when you're ready.\"", 40, "Sol pockets it. \"...Thanks for not pushing.\""]] },
      { title: 'Forged Ring', text: [
        "Sol presses a small, warm metal ring into your palm.",
        "Sol: Practice piece. Ugly. ...I made it while thinking about you. Every single strike.",
      ], choices: [["Put it on right away", 80, "Sol turns redder than the forge."],
                   ["\"It's not ugly. It's perfect.\"", 70, "Sol coughs, mumbles, and grins anyway."]] },
    ],
  },
  noor: {
    name: 'Noor', title: 'Lighthouse Keeper', romance: true, birthday: [3, 11],
    skin: '#e0b48f', hair: '#1c2a4a', shirt: '#3f6fd8', hairStyle: 'bun',
    personality: 'Dreamy stargazer who keeps the lighthouse lit. Believes the moon listens.',
    loves: ['sushi', 'sorbet', 'moonstone', 'shell', 'squid', 'starmelon', 'crystal', 'tea', 'goldmilk'], likes: ['coconut', 'snowpear', 'reef', 'blossom', 'strawberry'],
    hates: ['boot', 'eggplant'],
    schedule: [[6, 'shore', 24, 8], [10, 'shore', 18, 10], [13, 'village', 15, 11], [16, 'shore', 24, 8], [20, 'shore', 15, 12], [23, 'shore', 24, 8]],
    lines: [
      ["The tide told me someone new would come. I thought it meant a fish.", "Hello! Do you know the names of the stars? I'll teach you."],
      ["There's a star I call the Farmer. It came out the night you arrived.", "The moon is shy tonight. So am I, a little."],
      ["I wrote your name in the lighthouse logbook. In the 'important' column.", "When the light turns, I always look toward your farm."],
      ["Sailors follow my light home. I think you're mine.", "I asked the moon for one wish. You already know what it was."],
    ],
    events: [
      { title: 'Light Goes Out', text: [
        "A storm wind blows out the lighthouse lamp. Noor panics at the top of the stairs.",
        "Noor: A boat is still out there! The wick is soaked, I can't—",
      ], choices: [["Shield the flame with your coat while Noor relights it", 60, "The beam swings out over the sea. Far away, a horn sounds: safe."],
                   ["Run for dry matches", 40, "You make it back just in time. Noor hugs you, then the lamp."]] },
      { title: 'Star Map', text: [
        "Noor unrolls a huge hand-painted star map on the sand.",
        "Noor: My mother painted this before she sailed away. One star is missing. I've looked for years.",
      ], choices: [["Lie down and search the sky together", 60, "Near dawn you spot it. Noor cries and laughs at once."],
                   ["\"Maybe she left it blank for you to finish.\"", 50, "Noor goes very quiet, then paints a tiny star. \"For you.\""]] },
      { title: 'Moon Wish', text: [
        "On the lighthouse balcony, Noor offers you a paper lantern.",
        "Noor: Let's each make a wish and let it go. Then tell each other. Deal?",
      ], choices: [["\"I wished to stay with you.\"", 80, "Noor: \"...Mine was the same. Word for word.\""],
                   ["Keep your wish secret, smile", 60, "Noor pokes your arm. \"Fine. But I'll guess it eventually.\""]] },
    ],
  },
  mira: {
    name: 'Mira', title: 'Tea House Owner', romance: false, birthday: [0, 12],
    skin: '#f5c9a9', hair: '#c9c9c9', shirt: '#b5523b', hairStyle: 'bun',
    personality: 'Town gossip with a heart of gold. Knows everything, tells most of it.',
    loves: ['grape_juice', 'tomato_pasta', 'tea', 'herb', 'grapes', 'snowpear'], likes: ['egg', 'milk', 'strawberry', 'chestnut'], hates: ['boot'],
    schedule: [[6, 'village', 7, 16], [15, 'village', 12, 10], [17, 'village', 7, 16]],
    lines: [
      ["Sit, sit! Tea? You look like you've been wrestling turnips.", "Did you hear? Sol and the furnace had another argument. The furnace won."],
      ["Rafi's been humming all week. I wonder whyyy~", "Juniper visited your farm again. 'For science', she says. Mm-hm."],
      ["You've made this town brighter, dear. Even Odette smiles now.", "Your grandmother Wren would be so proud of what you've done."],
      ["You're family to me now. That means free refills forever.", "Wren used to sit right there. Now you do. Life's funny."],
    ],
  },
  odette: {
    name: 'Mayor Odette', title: 'Mayor', romance: false, birthday: [3, 3],
    skin: '#f0d0b0', hair: '#eeeeee', shirt: '#5b4b8a', hairStyle: 'bun',
    personality: 'Strict, sharp, fair. Gave you one year to bring Wren\'s farm back to life.',
    loves: ['pumpkin_pie', 'dumplings', 'pumpkin', 'starmelon', 'goldmilk', 'cake'], likes: ['milk', 'egg', 'corn', 'tomato'], hates: ['boot', 'coconut'],
    schedule: [[6, 'village', 23, 17 - 1], [10, 'village', 16, 7], [12, 'village', 23, 16]],
    lines: [
      ["One year. Show me Wren's farm can live again.", "The town ledger doesn't lie. Neither do I."],
      ["Hm. The fields look less tragic. Carry on.", "Wren was my best friend. Don't make me regret trusting her grandchild."],
      ["You've earned some respect, farmer. Don't let it go to your head.", "The festivals have been livelier since you arrived."],
      ["Moonhollow is lucky to have you. I said it. Once.", "Wren left the farm to you for a reason. I see it now."],
    ],
  },
  pip: {
    name: 'Pip', title: 'Kid Explorer', romance: false, birthday: [1, 12],
    skin: '#ffd9b3', hair: '#f5b12a', shirt: '#e84d6b', hairStyle: 'spiky', small: true,
    personality: 'Ten years old, fearless, collects "treasures". Convinced a dragon lives in the pond.',
    loves: ['berry_tart', 'amethyst', 'cavecap', 'shell', 'crystal', 'strawberry', 'cake', 'boot'], likes: ['coconut', 'chestnut', 'bread', 'carrot'], hates: ['eggplant', 'herb'],
    schedule: [[7, 'farm', 16, 9], [10, 'shore', 10, 10], [14, 'village', 16, 12], [18, 'village', 25, 9], [20, 'village', 24, 16]],
    lines: [
      ["Are you a pirate? You look like a pirate. A farm pirate.", "I'm looking for the pond dragon. Don't tell Mayor Odette."],
      ["I found a shiny rock! It's mine though. You can look.", "Noor says stars are just far-away suns. That's so cool."],
      ["You're my best grown-up friend. Don't tell Mira, she thinks it's her.", "Teach me to fish? Pleeeease?"],
      ["When I grow up I'm gonna be a farm pirate like you!", "I made you a treasure map. X is your house. It's a good treasure."],
    ],
  },
};

// Moon Shrine milestones (total offered value)
const SHRINE_MILESTONES = [
  { pts: 300,  key: 'water12',  text: 'The Moonlings will water 12 of your crops every morning!' },
  { pts: 1500, key: 'waterAll', text: 'The Moonlings will now water ALL your crops every morning!' },
  { pts: 3500, key: 'star1',    text: 'The Moonlings leave you a ⭐ Star Fruit!' },
  { pts: 7000, key: 'bloom',    text: 'Moon Bloom! Your crops have a chance to grow extra each night.' },
  { pts: 12000, key: 'star2',   text: 'Another ⭐ Star Fruit glimmers on the altar!' },
];

const FESTIVALS = [
  { season: 0, day: 10, name: 'Blossom Dance', icon: '💃' },
  { season: 1, day: 10, name: 'Lantern Night', icon: '🏮' },
  { season: 2, day: 10, name: 'Harvest Fair', icon: '🏆' },
  { season: 3, day: 10, name: 'Starfall Eve', icon: '🌠' },
];

// Morning letters (first days) — light onboarding
const LETTERS = [
  ['Rafi', 'Welcome to town! Carrots grow in just 3 days — plant a bunch, water daily, ship them in the 💰 bin. Easy money. Come say hi! — R'],
  ['Sol', 'Heard you water by hand. Buy a ⛲ sprinkler at the Forge. And bring me ore from the sea-cave mine on the shore if you want better tools. — Sol'],
  ['Noor', 'The Moonlings at the shrine on the shore love offerings. Give them a little and they\'ll water your crops for you. 🌙 — Noor'],
  ['Mira', 'Pet your animals every single day, dear. Happy hens lay golden eggs, and I pay attention to gossip about neglected cows. — Mira'],
  ['Mayor Odette', 'The Town Hall sells animals, a 🍳 Kitchen and a 🌿 Greenhouse for winter. Plan your gold accordingly. — O.'],
  ['Juniper', 'Moon Dust ✨ from my lab doubles growth speed on a tile. Rare seeds too. Not that I care if you visit. — J'],
];

const MINE_REWARDS = { 10: 'starfruit', 20: 'starfruit', 30: 'moonstone' };
