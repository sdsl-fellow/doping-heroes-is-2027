// Clock positions on the perspective plaza: 8, 10, 12, 2 and 4 o'clock.
/** @type {Record<string,{x:number,y:number}>} */
export const learningPoints={
 preview:{x:320,y:690},reading:{x:384,y:320},experiment:{x:768,y:210},
 translation:{x:1152,y:320},review:{x:1216,y:690},board:{x:768,y:520}
};
export const learningDirections=['preview','reading','experiment','translation','review'];
export const stageEntrance={x:768,y:916};
export const stageExit={x:768,y:976};
// Stop beside the progress board so its labels never cover the arriving hero.
export const stageArrivalTarget={x:876,y:650};
export const atStageExit=(x,y)=>y>=stageExit.y-24&&Math.abs(x-stageExit.x)<60;
