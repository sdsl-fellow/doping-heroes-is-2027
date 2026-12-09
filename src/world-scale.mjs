// A standing LPC human occupies about 50 visible pixels of its 64px frame.
// Local scenes therefore use an ~80px human next to an 80px illustrated NPC.
// The continent is an overview map and uses a smaller traveler.
export const learningTableWidth=140*.85;
export const worldScale={
 character:{local:1.6,adventure:1.15},
 npcHeight:80,
 props:{preview:learningTableWidth,reading:learningTableWidth,experiment:learningTableWidth,translation:learningTableWidth,review:learningTableWidth,board:110,lantern:28}
};
