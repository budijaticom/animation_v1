/* woman_hair.js — reusable female hairstyle variants for front-view adult rigs.
   Same structure and head-art frame as man_hair.js (reference_adult: eyes at y 293-317,
   head centre x 467). HC = palette hair color placeholder. z:'front' draws over the
   face and shoulders. Load before rigs that use it. */
window.Assets=window.Assets||{};
Assets.rigs=Assets.rigs||{};
Assets.rigs.woman_hair=(function(){
'use strict';
const hair=d=>`<path d="${d}" fill="HC"/>`;
const line=d=>`<path d="${d}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="4" stroke-linecap="round"/>`;
const tie=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="13" ry="8" fill="#c8506a"/>`;
/* draw once on the left, repeat mirrored on the right */
const both=art=>art+`<g transform="translate(934 0) scale(-1 1)">${art}</g>`;
/* pulled-back cap with centre part and short sideburn wisps */
const UP=hair("M 364 270 C 350 186 400 142 467 142 C 534 142 584 186 570 270 C 570 292 566 308 560 320 C 556 296 556 282 548 262 C 540 222 496 210 467 180 C 438 210 394 222 386 262 C 378 282 378 296 374 320 C 368 308 364 292 364 270 Z")
  +line("M 467 178 L 467 148 M 446 196 C 420 190 394 210 380 244 M 488 196 C 514 190 540 210 554 244");
/* round bun or braid bead */
const ball=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="HC"/>`;
const front=art=>({z:'front',art});
const VARIANTS={
  straight:front(both(hair("M 467 146 C 392 140 354 190 354 262 C 352 330 346 420 340 500 C 362 510 392 510 410 500 C 398 440 386 370 386 300 C 388 252 440 232 467 178 Z")+line("M 450 172 C 392 204 366 270 364 480"))),
  wavy:front(both(hair("M 467 146 C 392 140 354 190 354 262 C 354 296 330 314 346 346 C 362 378 322 400 336 436 C 348 464 326 484 338 504 C 362 524 384 500 408 508 C 424 478 392 462 402 432 C 414 398 378 384 394 350 C 404 326 384 318 386 296 C 388 252 440 232 467 178 Z")+line("M 450 174 C 380 220 364 286 370 330 C 378 368 348 396 362 440 C 370 466 358 478 362 492"))),
  bob:front(both(hair("M 467 146 C 392 140 354 190 354 262 C 350 320 340 366 352 392 C 364 414 398 416 422 402 C 396 392 384 356 386 300 C 388 252 440 232 467 178 Z")+line("M 448 172 C 386 208 366 280 370 370 Q 374 390 388 396"))),
  bangs:front(both(hair("M 390 250 C 372 300 384 372 402 420 C 380 432 356 432 338 420 C 352 360 350 320 354 262 Z"))+
    hair("M 354 270 C 346 184 396 142 467 142 C 538 142 588 184 580 270 L 548 270 Q 544 260 540 252 Q 505 262 470 254 Q 432 264 394 254 Q 390 262 386 270 Z")+
    line("M 420 180 Q 408 214 410 244 M 467 172 L 467 244 M 514 180 Q 526 214 524 244")),
  sideswept:front(hair("M 420 150 C 376 164 354 206 354 262 C 352 330 346 420 340 494 C 362 506 390 506 408 496 C 394 430 386 370 386 300 C 386 280 388 264 392 250 C 440 244 500 222 520 180 C 530 214 544 234 548 262 C 552 290 550 310 546 330 C 560 326 572 312 576 296 C 590 220 566 164 516 148 C 484 136 450 138 420 150 Z")+
    line("M 510 168 C 486 208 440 228 394 234 M 526 176 C 536 208 556 232 562 270 M 376 250 C 366 320 366 400 366 476")),
  curly:front(both(hair("M 467 146 C 392 140 354 190 354 262 C 330 270 328 300 346 314 C 320 328 322 364 346 376 C 322 392 326 430 354 436 C 340 466 368 490 392 476 C 404 500 440 486 428 460 C 448 440 430 414 408 416 C 428 392 408 366 390 372 C 404 346 398 322 386 318 L 386 296 C 388 252 440 232 467 178 Z")+line("M 356 310 q 22 8 10 30 M 352 378 q 26 2 18 32 M 374 438 q 22 -6 30 16 M 372 240 q 20 -4 22 18"))),
  pixie:front(hair("M 362 280 C 346 190 394 138 472 140 C 546 142 588 196 572 280 C 570 300 562 312 554 318 C 556 292 552 270 544 254 C 534 240 528 228 524 214 C 492 254 438 266 388 262 C 384 280 386 298 388 312 C 376 308 366 296 362 280 Z")+
    line("M 516 180 C 488 224 440 244 396 244 M 494 164 C 466 196 430 212 398 214 M 540 196 Q 556 220 556 252")),
  ponytail:front(hair("M 512 164 C 580 134 626 186 612 262 C 602 316 622 356 600 410 C 596 384 578 372 576 344 C 572 300 590 250 560 214 Z")+
    UP+
    tie(548,184)+
    line("M 574 184 C 616 232 584 310 600 376")),
  twintails:front(both(hair("M 372 218 C 322 214 316 280 328 320 C 340 362 304 392 318 438 C 346 424 372 394 368 344 C 364 300 366 262 392 234 Z")+line("M 356 240 C 330 282 358 344 334 410"))+
    UP+
    both(tie(376,224))),
  bun:front(hair("M 420 154 C 396 124 420 82 467 84 C 514 82 538 124 514 154 Z")+
    UP+
    line("M 432 140 Q 467 160 502 140 M 438 110 Q 466 90 496 112")),
  spacebuns:front(both(ball(384,160,42)+line("M 362 160 q 8 -26 36 -18 q 18 12 0 28"))+
    UP),
  braids:front(both([[370,330,23],[364,364,22],[360,397,21],[357,429,19],[355,459,17]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${p[2]+3}" fill="HC"/>`+line(`M ${p[0]-14} ${p[1]+6} Q ${p[0]} ${p[1]+22} ${p[0]+14} ${p[1]+6}`)).join("")+hair("M 344 490 Q 350 470 356 478 Q 368 470 370 492 Q 356 508 344 490 Z")+tie(356,480))+
    UP+
    hair("M 364 262 C 362 290 354 306 350 322 L 392 322 C 386 306 388 284 390 254 Z")+
    hair("M 570 262 C 572 290 580 306 584 322 L 542 322 C 548 306 546 284 544 254 Z")),
  afropuff:front(ball(467,136,50)+ball(426,146,28)+ball(508,146,28)+ball(443,116,28)+ball(491,116,28)+
    UP+
    tie(467,170))
};
const NAMES=['straight','wavy','bob','bangs','sideswept','curly','pixie','ponytail','twintails','bun','spacebuns','braids','afropuff'];
return {VARIANTS,NAMES};
})();