/* ───────── EDIT ME: all event info lives here (placeholders marked TODO) ───────── */
export const FORM="https://example.com/register"; // TODO registration link
export const SC={
 gate:{img:"ext",side:"l",kick:"CodeCell presents",title:"TSEC HACKS",tag:"A 24-hour offline hackathon in a village that does not want you to leave.",rows:[["When","February 2027, dates soon"],["Where","TSEC campus, Bandra"],["Format","24 hours, no internet"],["Host","CodeCell, TSEC"]],cta:["Approach the house","doors"]}, // TODO dates
 foyer:{img:"foyer",side:"r",kick:"The Foyer",title:"The Registrar",tag:"He writes every guest into the book. Nobody has been crossed out. Yet.",rows:[["Who","Students from any college"],["Team","2 to 4 builders"],["Cost","Free, food included"]],cta:["Enter the corridor","corridor"]}, // TODO confirm
 parlor:{img:"parlor",side:"l",kick:"Room 1 of 4",title:"The Parlor",tag:"She watches the static. The static watches back. Choose your track.",rows:[["Haunted AI","Models that know too much"],["Cursed Hardware","Circuits that should not work"],["Digital Dread","Security and privacy, the creeping kind"],["Open Nightmare","Any idea that scares you"]]}, // TODO tracks
 nursery:{img:"nursery",side:"r",kick:"Room 2 of 4",title:"The Nursery",tag:"The doll has read the rulebook. Keep the rules short and the code original.",rows:[["Offline","No internet for all 24 hours"],["Original","Every line is written at the event"],["Teams","2 to 4 members"],["Judged","Live demo to the panel at hour 24"]]}, // TODO rules
 kitchen:{img:"kitchen",side:"l",kick:"Room 3 of 4",title:"The Kitchen",tag:"Something is cooking. Eat anyway, you will need it.",rows:[["Food","Meals and midnight snacks provided"],["Power","Extension boards at every table"],["Bring","Laptop, charger, ID, a sleeping bag"],["Mentors","Mentors roam the house all night"]]}, // TODO
 banquet:{img:"banquet",side:"r",kick:"Room 4 of 4",title:"The Banquet",tag:"The ghosts saved you a seat. They also saved the prizes.",rows:[["First","Prize amount to be announced"],["Second","Prize amount to be announced"],["Third","Prize amount to be announced"],["Most haunting","Best spooky project, swag and glory"]]}, // TODO prizes
 attic:{img:"attic",side:"l",kick:"The Attic",title:"The night plan",tag:"They are waiting for one more name in the circle.",rows:[["Hour 0","Doors open, teams check in"],["Hour 2","The hacking begins"],["Hour 12","Midnight mentor round"],["Hour 20","Final push, lights flicker"],["Hour 24","Demos, results, daylight"]],cta:["Sign the guest book",FORM],foot:"Questions? codecell@example.com"} // TODO schedule, email
};
export const ROOMS=["parlor","nursery","kitchen","banquet"];
export const HS=[ // corridor doors, % of the image
 ["parlor","The Parlor",17.5,4,8,76],["nursery","The Nursery",77.6,5,6.8,78],["kitchen","The Kitchen",31,13,4.5,40],["banquet","The Banquet",62.5,13,4.5,38],["attic","The Attic",46.8,27,6,33]];
export const BACK={doors:["gate","‹ Back"],foyer:["gate","‹ Back to the gate"],corridor:["foyer","‹ Back"],parlor:["corridor","‹ Back to the corridor"],nursery:["corridor","‹ Back to the corridor"],kitchen:["corridor","‹ Back to the corridor"],banquet:["corridor","‹ Back to the corridor"],attic:["corridor","‹ Back to the corridor"]};


// Portrait phones crop the image; this is the focal point (% from left) kept on screen
export const FX={gate:68,doors:50,foyer:36,corridor:50,parlor:50,nursery:24,kitchen:46,banquet:48,attic:50};
// Living light sources inside each image: [x%, y%, width%, height%, "r,g,b"]
export const GLOW={
 gate:[[67,32,6,10,"120,255,170"]],
 foyer:[[10,38,12,26,"255,190,100"],[93,55,8,18,"255,190,100"]],
 parlor:[[44,45,22,32,"170,200,255"]],
 nursery:[[91,38,10,22,"255,200,120"]],
 kitchen:[[55,23,12,22,"255,190,90"]],
 banquet:[[46,24,16,24,"255,190,100"],[28,10,14,18,"255,190,100"]],
 attic:[[50,56,22,30,"120,255,160"]]
};


/* ───────── Home page content ───────── */
export const EVENT = { // TODO confirm all of these
  name: "TSEC Hacks",
  host: "CodeCell, TSEC",
  when: "February 2027, dates soon",
  where: "TSEC campus, Bandra",
  email: "codecell@example.com",
};

// The playable note on the road (old-Mac window)
export const ROAD = {
  intro: [
    "You are on the old road. The pines lean in, and the fog is thickest to the south, where the lights are.",
    "Someone has nailed a board to a tree. It says: DO NOT GO TO THE VILLAGE.",
  ],
  verbs: {
    examine: [
      "The board is old. The nails are new. Someone keeps fixing it.",
      "Under the warning, in different handwriting: they will feed you, and you will not want to stop.",
      "Teams of two to four went in. Every team came back with something built.",
    ],
    open: ["There is nothing here to open. The village has doors. A great many."],
    speak: ["\"Don't go,\" says a voice close behind you. A moment ago there was nobody there."],
    consume: ["You have nothing to eat. The village will take care of that. Meals and midnight snacks are provided."],
    hit: ["You hit the board. Your knuckles split. The board is warm."],
  },
  go: [
    "You walk toward the lights. The fog closes behind you, and then the road closes behind the fog. The sign is gone.",
    "You are already at the gate.",
  ],
  items: [
    { id: "laptop", name: "Laptop", text: "Bring it charged. There are extension boards at every table, and no internet for 24 hours." },
    { id: "plug", name: "Charger", text: "Bring the charger too. Nobody inside will lend you theirs." },
    { id: "card", name: "College ID", text: "Students from any college may sign the guest book. The ID proves you are one." },
    { id: "bag", name: "Sleeping bag", text: "You may sleep. Few do. Bring it anyway." },
  ],
};

export const STEPS = [
  { n: 1, head: "Gather your team", text: "Two to four builders, from any college. Choose people you can stand to be locked in with.", act: null },
  { n: 2, head: "Sign the guest book", text: "Registration is free, and food is included. Nobody has been crossed out yet.", act: ["Register", "form"] },
  { n: 3, head: "Walk in at your own risk", text: "Twenty-four hours, no internet. You were warned on the road.", act: ["Enter the village", "enter"] },
];

export const STILLS = [
  { img: "parlor", cap: "The parlor. The television is on. Nobody has paid for the power." },
  { img: "nursery", cap: "The nursery. The chair was facing the wall when we left." },
  { img: "kitchen", cap: "The kitchen. Something is always cooking." },
  { img: "banquet", cap: "The banquet hall. A seat is kept for the winners." },
  { img: "attic", cap: "The attic. We did not draw that circle." },
  { img: "corridor", cap: "The corridor. Count the doors twice." },
];
