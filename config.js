/* EDIT THIS FILE to adjust your game. Save, then refresh the browser. */

// chance = percent (all must add up to 100). dx, dy, scale, rotate fine-tune ONE bouquet on the postcard.
const FLOWERS = [
  {id:"cherry-blossom", name:"Cherry Blossom", chance:16, rarity:"Common", color:"#F6B8CF", message:"May your days be gentle and lovely."},
  {id:"babys-breath", name:"Baby's Breath", chance:15, rarity:"Common", color:"#B9DDF5", message:"Little things make life beautiful."},
  {id:"tulips", name:"Tulips", chance:15, rarity:"Common", color:"#F7BFA8", message:"You deserve beautiful beginnings."},
  {id:"lavender", name:"Lavender", chance:14, rarity:"Common", color:"#C3AEE8", message:"A little peace for your heart."},
  {id:"daisies", name:"Daisies", chance:13, rarity:"Common", color:"#F7D75C", message:"Don't forget to smile today."},
  {id:"peonies", name:"Peonies", chance:12, rarity:"Common", color:"#F2A7BC", message:"You are worthy of lovely things."},
  {id:"hydrangeas", name:"Hydrangeas", chance:10, rarity:"Uncommon", color:"#D7A8E0", message:"Sending you a little piece of happiness."},
  {id:"padauk", name:"Padauk", chance:5, rarity:"Rare", color:"#E8B21E", message:"A little sunshine from Myanmar."}
].map(f => ({dx:0, dy:0, scale:1, rotate:0, ...f, image:`assets/flowers/${f.id}.png`}));

// [file name in assets/hairstyles, button label]
const HAIRS = [["girl-short","Short"],["girl-bob","Bob"],["girl-shoulder-straight","Long straight"],["girl-shoulder-curly","Shoulder curl"],
  ["girl-long-wavy","Long wavy"],["boy-military","Military"],["boy-kpop","K-pop"],["boy-gel","Gel"]];

// Fishing picture and string. Numbers are pixels on your 1000 x 1000 drawing.
const FISHING = {
  tipX:122, tipY:358,       // fishing rod tip
  length:450,               // how far the string hangs
  curve:-45,                // bend (negative bends left)
  sway:14,                  // movement amount
  speed:1.6,                // movement speed
  zoneWidth:22,             // green area, % of bar (bigger = easier)
  dotSeconds:1.8            // one trip of the dot and back (bigger = slower)
};

// The character drawing uses your shared 1000 x 1000 canvas.
const CHARACTER_FIT = {
  hair:{x:0, y:0, scale:1},
  glasses:{x:24, y:0, scale:1}
};

// Postcard is 1080 x 1350 (4:5). x goes right, y goes down.
const POSTCARD_CONFIG = {
  width:1080, height:1350, background:["#DCEEFF","#FFF9ED","#FFF0B5"],
  title:{x:540, y:155, width:850, scale:1},          // x,y = centre
  character:{x:50, y:150, width:980, height:980},    // top-left corner
  bouquet:{x:545, y:915, width:460, height:460, rotation:-6}, // x,y = centre, rotation in degrees
  frame:{x:60, y:260, width:960, height:870, radius:60, line:8},
  text:{x:540, nameY:1198, messageY:1250, dateY:1296, nameSize:56, messageSize:32, align:"center"},
  stars:[[120,320,26],[950,350,20],[140,640,16],[935,690,28],[110,990,22],[970,1010,16],[260,290,12],[830,285,14],[190,1200,18],[890,1205,18]],
  flowers:[[60,60,30],[1020,60,30],[60,1290,30],[1020,1290,30],[120,790,18],[960,860,18]],
  sparkles:{count:70, size:5}
};
