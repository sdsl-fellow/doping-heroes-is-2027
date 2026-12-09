import {playerArt} from './player-art.mjs';

// Landmarks are measured on the actual alpha-trimmed artwork, in normalized
// image coordinates. Profile entries are already right-facing, after the flip.
// Hair and ear volume must not be mistaken for the width/centre of the face.
const legacyRects=[
 [[65,9,245,216],[387,10,246,215],[713,9,246,216]],
 [[74,263,224,208],[393,267,228,203],[723,263,223,209]],
 [[56,514,258,205],[390,517,242,202],[709,514,251,206]],
 [[74,755,231,246],[390,757,236,245],[720,755,227,247]],
 [[48,1019,272,257],[385,1024,247,253],[701,1021,273,258]],
 [[65,1294,242,207],[377,1291,252,208],[716,1291,237,212]],
];
export const legacyHeadRects=legacyRects;
const faces={
 bedhead:{eyes:[[[.398,.695],[.657,.694]],[[.766,.673]]],temples:[[[.228,.736],[.8,.735]],[[.49,.746]]]},
 curly_long:{eyes:[[[.344,.649],[.594,.647]],[[.805,.622]]],temples:[[[.213,.697],[.744,.695]],[[.533,.721]]]},
 bangs:{eyes:[[[.389,.708],[.697,.706]],[[.75,.664]]],temples:[[[.22,.77],[.85,.77]],[[.47,.75]]]},
 bob:{eyes:[[[.39,.696],[.667,.694]],[[.746,.647]]],temples:[[[.23,.76],[.83,.76]],[[.47,.75]]]},
 bangslong:{eyes:[[[.354,.587],[.675,.586]],[[.746,.58]]],temples:[[[.2,.65],[.83,.65]],[[.46,.66]]]},
 afro:{eyes:[[[.392,.693],[.679,.692]],[[.708,.677]]],temples:[[[.22,.77],[.84,.77]],[[.44,.76]]]},
 dog:{eyes:[[[.393,.43],[.63,.43]],[[.718,.398]]],temples:[[[.255,.46],[.765,.46]],[[.43,.435]]]},
 cat:{eyes:[[[.327,.584],[.672,.58]],[[.766,.554]]],temples:[[[.167,.63],[.835,.63]],[[.41,.59]]]},
};
export function playerHeadArt(c,direction){
 const animal=c.gender==='neutral',style=animal?c.species:(faces[c.hair]?c.hair:'bedhead');
 const modern=style==='bedhead'||style==='curly_long';
 const name=animal?c.species:modern?'heads':'legacy-heads';
 const row=animal?0:modern?(style==='curly_long'?1:0):['bedhead','bangs','bob','bangslong','curly_long','afro'].indexOf(style);
 const rect=name==='legacy-heads'?legacyRects[row][direction]:playerArt[name].rects[row][direction];
 return {name,row,rect,face:faces[style]??faces.bedhead};
}
export function headGeometry(c,direction,y,height,x=32){
 const {rect}=playerHeadArt(c,direction);
 return {x,y,w:Math.min(33,rect[2]/rect[3]*height),h:height};
}
export function faceGeometry(c,p){
 const {face}=playerHeadArt(c,p.direction),h=p.head,index=p.side?1:0;
 const map=([x,y])=>[h.x+(x-.5)*h.w,h.y+y*h.h];
 const points=face.eyes[index].map(map),temples=face.temples[index].map(map);
 const rx=p.animal?(p.cat?2.25:1.75):2.45,ry=p.animal?(p.cat?2.5:1.9):2.55;
 return {points,temples,rx:p.side?rx*.68:rx,ry};
}
