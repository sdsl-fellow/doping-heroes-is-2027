import {learningPoints} from './learning-progress.mjs';
export const stageProps=Array.from({length:12},()=>({book:learningPoints.reading,pc:learningPoints.translation,pcApproach:learningPoints.translation,experiment:learningPoints.experiment,experimentSign:{x:learningPoints.experiment.x,y:learningPoints.experiment.y+34}}));
