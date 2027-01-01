/* reference_adult_side.js — side-view rig extracted from 05_references/characters/14475313_2021flat_27.svg (#side_stand, facing left).
   Shares the reference_adult actor API: make(palette, features) -> {S,t,f,step(dt),draw(f),pos}.
   Supports palette overrides (skin/hair/shirt/pants/shoe), Rule-14 gradients (incl. shared waist->ankle pants gradient),
   walk/run/dance loops, jump/talk/blink/idle, wave/raised-hand poses (hand.js front-hand shapes: together at rest,
   loose fists while running, gesture shapes for up/wave/thumb/peace/ok/point), per-mood mouths/brows,
   a procedural neck that stretches between head and collar, and the A.S.bones skeleton overlay. */
window.Assets=window.Assets||{};
Assets.rigs=Assets.rigs||{};
Assets.rigs.reference_adult_side=(function(){
'use strict';
const P={
"shoe": "<path style=\"fill:#FE8572;\" d=\"M1754.101,1633.875c2.089,45.095,3.181,110.698,4.002,118.688 c1.051,10.22,25.468-3.236,25.468-3.236s7.235-56.773,11.286-114.733C1781.269,1634.507,1767.689,1633.946,1754.101,1633.875z\" /><path style=\"fill:#E6E6E6;\" d=\"M1788.258,1742.602h-34.848l-0.755,15.386c0,0-11.87,17.975-7.83,25.826 c4.04,7.851,40.697,4.333,43.394-1.461C1790.917,1776.559,1788.258,1742.602,1788.258,1742.602z\" /><path style=\"fill:#7C91A8;\" d=\"M1767.478,1769.87c0,0-14.452-38.119-22.645-13.444l-15.285,15.034 c0,0-26.155,12.182-24.78,34.664l91.971,0.488c0,0-2.113-34.555-2.519-41.207s-4.39-15.467-5.224-12.467 c-0.337,1.212-0.326,15.983-2.544,17.834C1782.188,1774.332,1767.478,1769.87,1767.478,1769.87z\" /><path style=\"fill:#1A1A1A;\" d=\"M1753.121,1784.503c0.149,0.075,0.332,0.081,0.51,0c0.345-0.155,0.544-0.575,0.444-0.937 c-2.558-9.241-8.541-16.874-16.417-20.943c-0.002-0.001-0.004-0.002-0.006-0.003c-0.308-0.154-0.703,0.009-0.887,0.367 c-0.185,0.36-0.084,0.782,0.224,0.941c7.596,3.925,13.368,11.288,15.835,20.2 C1752.873,1784.304,1752.982,1784.434,1753.121,1784.503z\" /><path style=\"fill:#1A1A1A;\" d=\"M1730.306,1771.194c0.125,0.063,0.276,0.078,0.432,0.029c8.847-2.73,18.197-2.58,26.328,0.421 c0.326,0.121,0.714-0.086,0.865-0.461c0.151-0.375,0.004-0.776-0.318-0.897c-8.364-3.087-17.982-3.241-27.082-0.433 c-0.355,0.109-0.597,0.505-0.54,0.883C1730.024,1770.95,1730.144,1771.113,1730.306,1771.194z\" /><path style=\"fill:#1A1A1A;\" d=\"M1759.897,1769.484c0.201,0.101,0.458,0.073,0.67-0.098c0.306-0.246,0.402-0.695,0.214-1.003 c-3.94-6.446-10.287-11.108-17.415-12.786c-0.341-0.08-0.71,0.167-0.826,0.553c-0.116,0.386,0.065,0.763,0.407,0.844 c6.845,1.613,12.941,6.089,16.724,12.28C1759.73,1769.369,1759.808,1769.44,1759.897,1769.484z\" /><path style=\"fill:#1A1A1A;\" d=\"M1739.787,1760.178c0.123,0.062,0.271,0.077,0.423,0.032c6.938-2.038,15.869-1.405,22.753,1.614 c0.318,0.14,0.712-0.046,0.88-0.414c0.167-0.368,0.051-0.793-0.273-0.92c-7.112-3.119-16.356-3.769-23.55-1.655 c-0.356,0.104-0.602,0.497-0.55,0.877C1739.501,1759.929,1739.622,1760.095,1739.787,1760.178z\" />",
"hip": "<path style=\"fill:#1E2D46;\" d=\"M1806.622,1360.615c-4.338-23.18-26.41-70.802-26.41-70.802l-78.95-0.836 c0,0-0.856,33.476-0.968,58.821c-0.142,32.155,13.288,71.527,13.288,71.527s69.492-0.888,79.834-7.994 C1803.76,1404.224,1810.96,1383.794,1806.622,1360.615z\" /><path style=\"fill:#788190;\" d=\"M1712.606,1314.093c0,8.82,0,17.64,0,26.46c0,8.616,0,17.232,0,25.848c0,5.033,0,10.067,0,15.1 c0,0.937,1.456,0.938,1.456,0c0-8.82,0-17.64,0-26.46c0-8.616,0-17.232,0-25.848c0-5.033,0-10.067,0-15.1 C1714.062,1313.156,1712.606,1313.155,1712.606,1314.093L1712.606,1314.093z\" /><path style=\"fill:#788190;\" d=\"M1715.612,1319.134c0,11.716,0,23.432,0,35.147c0,3.313,0,6.625,0,9.938 c0,0.937,1.456,0.938,1.456,0c0-11.716,0-23.432,0-35.147c0-3.313,0-6.625,0-9.938 C1717.068,1318.197,1715.612,1318.195,1715.612,1319.134L1715.612,1319.134z\" /><path style=\"fill:#788190;\" d=\"M1703.134,1313.584c0,0,6.431,0.589,19.161,0.743c13.193,0.16,26.133,0.163,39.306-0.521 c8.152-0.423,16.3-0.932,24.446-1.459c0.93-0.06,0.937-1.516,0-1.456c-14.035,0.907-28.076,1.775-42.135,2.206 c-12.807,0.392-33.625-0.104-40.779-0.969C1702.206,1312.016,1702.214,1313.473,1703.134,1313.584L1703.134,1313.584z\" /><path style=\"fill:#788190;\" d=\"M1736.283,1335.955c1.321,11.139,5.509,21.882,12.099,30.963 c1.868,2.573,3.917,5.011,6.138,7.286c0.655,0.672,1.684-0.358,1.029-1.03c-7.634-7.823-13.184-17.598-16.044-28.145 c-0.807-2.977-1.404-6.012-1.767-9.075C1737.63,1335.036,1736.172,1335.025,1736.283,1335.955L1736.283,1335.955z\" />",
"torso": "<path style=\"fill:#F5B02F;\" d=\"M1803.101,1332.747c-4.361-28.259-3.812-192.347-5.281-195.807 c-1.469-3.46-21.759-20.304-29.939-20.304l-42.408,1.038c-8.446,1.046-23.092,47.352-23.801,53.573 c-3.893,34.178-3.422,133.403-7.764,161.601C1691.225,1350.271,1805.782,1350.115,1803.101,1332.747z\" />",
"neck": "<path style=\"fill:#FE8572;\" d=\"M1720.673,1145.12c-1.292-2.375,2.959-14.238,4.11-21.406c0.972-6.054,3.087-7.117,14.143-7.117 c1.264,0,30.482-0.123,30.877,1.078c1.047,3.185-8.095,15.177-23.846,23.31 C1736.732,1145.746,1724.519,1152.188,1720.673,1145.12z\" />",
"neckShadow": "<path style=\"fill:#1A1A1A;\" d=\"M1730.334,1078.509l-4.263,34.81c13.329,6.476,28.075,2.4,39.408-7.79l-3.309-27.02H1730.334z\" />",
"face": "<path style=\"fill:#FE8572;\" d=\"M1748.165,1000.018c50.477,2.604,40.977,63.31,29.665,79.265 c-16.927,23.875-41.725,36.297-57.434,31.422c-10.851-3.367-10.457-25.022-13.617-32.954c-0.98-2.46-1.875-5.036-1.459-7.483 c0.685-4.032,6.121-4.08,9.26-7.011c7.397-6.905,1.817-39.723,6.708-48.262C1726.8,1005.373,1740.828,999.639,1748.165,1000.018z \" />",
"brow": "<path style=\"fill:#1A1A1A;\" d=\"M1730.359,1042.834c3.203-1.231,6.764,0.417,8.335,3.807c0.222,0.48,0.684,0.746,1.144,0.494 c0.404-0.221,0.684-0.889,0.46-1.372c-0.948-2.045-2.41-3.666-4.234-4.587c-2.008-1.014-4.282-1.019-6.39-0.208 c-0.452,0.174-0.628,0.912-0.459,1.371C1729.418,1042.894,1729.904,1043.009,1730.359,1042.834L1730.359,1042.834z\" />",
"eye": "<path style=\"fill:#1A1A1A;\" d=\"M1735.538,1054.264c-0.371,2.969-2.747,4.998-5.143,4.692 c-2.396-0.306-3.904-2.833-3.533-5.801c0.37-2.969,2.613-5.127,5.009-4.82S1735.909,1051.295,1735.538,1054.264z\" />",
"smile": "<path style=\"fill:#FFFFFF;\" d=\"M1709.092,1078.019c1.566,5.256,3.382,8.733,5.962,11.645c0.672,0.183,1.345,0.326,2.014,0.378 c7.95,0.608,13.63-3.183,16.098-11.32C1723.602,1080.281,1715.538,1079.382,1709.092,1078.019z\" />",
"hair": "<path style=\"fill:#1E2D46;\" d=\"M1802.494,1072.872c1.848,1.354,4.83,1.037,6.144-0.95c1.642-2.484,2.557-5.335,2.669-8.218 c1.176,0.537,2.598,0.591,3.749,0.068c2.284-1.037,3.022-3.589,2.187-5.82c-0.924-2.467-2.001-4.858-3.223-7.189 c0.01-0.099,0.024-0.198,0.033-0.297c0.701,0.03,1.393-0.081,1.978-0.347c2.386-1.083,2.888-3.542,2.186-5.82 c-0.903-2.931-2.065-5.763-3.437-8.488c2.916-0.047,5.773-2.724,4.029-6.017c-1.983-3.743-4.799-6.5-8.307-8.291 c1.57-4.442,1.993-9.218,1.113-13.986c-0.661-3.578-4.498-4.256-6.869-2.794c-0.235-2.502-0.932-4.962-2.123-7.24 c-1.099-2.102-3.574-3.207-5.82-2.186c-0.299,0.136-0.579,0.312-0.837,0.517c-0.436-2.976-1.606-5.822-3.57-8.389 c-1.589-2.078-3.892-2.008-5.577-0.895c-2.382-3.965-5.811-6.985-10.057-9.079c-1.475-0.728-3.251-0.243-4.472,0.813 c-1.924-1.461-4.007-2.716-6.25-3.781c-2.458-1.167-4.454,0.121-5.313,2.039c-3.773-2.246-7.974-3.433-12.042-1.655 c-2.127,0.93-2.765,2.826-2.426,4.583c-4.733-1.614-10.483-0.423-13.977,3.187c-0.52,0.538-0.93,1.154-1.206,1.807 c-2.501-0.314-5.08,0.108-7.302,1.425c-1.972,1.169-3.342,3.544-2.187,5.82c0.017,0.033,0.038,0.065,0.056,0.097 c-2.54,0.269-4.993,1.285-6.896,3.077c-1.727,1.627-2.213,4.246-0.639,6.183c0.321,0.395,0.728,0.724,1.181,0.983 c-0.082,0.124-0.163,0.254-0.245,0.379c-3.384,0.844-6.539,2.572-8.994,5.105c-1.651,1.703-2.261,4.188-0.639,6.183 c0.393,0.483,0.938,0.88,1.552,1.162c-3.007,1.737-5.573,4.21-7.387,7.192c-0.455,0.748-0.719,1.578-0.772,2.402 c-0.41,0.041-0.821,0.077-1.235,0.102c-2.371,0.145-3.97,2.898-3.609,5.063c0.424,2.545,2.685,3.754,5.063,3.609 c6.405-0.391,12.361-2.678,17.613-6.315c0.222-0.154,0.413-0.317,0.59-0.486c8.042,5.778,15.717,9.588,25.308,11.244 c-0.463,1.913,0.194,4.074,2.55,5.01c2.012,0.799,4.084,1.444,6.19,1.946c-0.004,0.011-0.011,0.02-0.015,0.031 c-0.903,2.32,0.33,4.707,2.498,5.694c3.292,1.499,6.995,2.12,10.604,1.796c-1.004,2.413-0.011,5.88,3.38,6.443 c3.052,0.507,6.291,0.902,9.473,0.851c-0.899,0.828-1.789,1.667-2.661,2.527c-1.688,1.667-2.237,4.216-0.639,6.183 c0.587,0.722,1.482,1.247,2.447,1.486c-0.318,0.251-0.619,0.557-0.893,0.935c-4.039,5.579-7.975,12.764-6.949,19.882 c0.61,4.233,5.718,4.438,7.823,1.861c0.609,1.333,1.776,2.332,3.432,2.503c2.182,0.225,4.816-1.532,4.824-3.92 c0.01-2.865,2.557-5.095,4.441-7.383c1.393,0.488,2.98,0.172,4.321-0.695c4.108-2.655,6.714-6.729,7.915-11.358 C1801.56,1071.997,1801.961,1072.482,1802.494,1072.872z\" />",
"ear": "<path style=\"fill:#FE8572;\" d=\"M1763.666,1074.588c3.852-2.06,7.733-4.139,11.036-6.786c3.303-2.647,6.027-5.938,6.982-9.618 c0.955-3.68,1.378-8.273-3.327-10.24c-3.947-1.65-15.395,7.162-15.395,7.162L1763.666,1074.588z\" />",
"arm": "<path style=\"fill:#F5B02F;\" d=\"M1791.077,1127.328c-8.639-6.144-41.956-8.991-27.718,49.436 c11.814,48.475,10.384,78.7,16.042,93.79c5.813,15.504,40.267,27.14,45.745,6.081 C1830.625,1255.576,1807.439,1138.963,1791.077,1127.328z\" /><path style=\"fill:#FE8572;\" d=\"M1788.069,1376.648c0,0,5.926,18.047,5.666,20.77c-0.26,2.723-4.395,22.307-2.334,25.148 c2.061,2.842,6.492-0.44,7.589-6.178c1.097-5.738,3.551-19.936,2.946-22.22c-0.605-2.284-0.416-11.448-1.139-13.932 C1800.074,1377.753,1791.157,1367.31,1788.069,1376.648z\" /><path style=\"fill:#FE8572;\" d=\"M1799.499,1379.412c-1.771,3.988,3.972,14.63,3.635,15.766 c-0.337,1.135-3.789,15.342-4.386,20.199c-0.597,4.857,4.378,3.749,6.927-1.992c2.549-5.741,4.991-16.102,5.121-17.962 c0.13-1.861,0.738-16.713,0.134-20.371C1810.327,1371.394,1802.048,1373.671,1799.499,1379.412z\" /><path style=\"fill:#FE8572;\" d=\"M1803.682,1370.323c-0.826,4.192,6.41,14.312,6.34,15.474c-0.07,1.162-3.95,14.202-3.415,19.016 c0.535,4.814,5.194,2.815,6.383-3.219c1.189-6.034,5.768-16.972,5.465-18.798c-0.303-1.826-5.135-14.078-6.578-17.508 C1810.433,1361.859,1804.871,1364.288,1803.682,1370.323z\" /><path style=\"fill:#FE8572;\" d=\"M1785.881,1377.433c0.154,1.749,2.364,5.123,5.162,8.404c1.415-0.496,2.84-0.954,4.267-1.388 c5.288-1.608,10.617-2.903,15.892-4.61c1.173-0.38,2.346-0.784,3.511-1.216c0.194-9.644-5.879-30.874-19.592-23.491 C1795.121,1355.132,1785.533,1373.464,1785.881,1377.433z\" /><path style=\"fill:#FE8572;\" d=\"M1795.43,1354.975c0,0-8.907,8.66-11.83,12.02c-2.094,2.408-7.221,10.656-7.97,11.423 c-0.748,0.768,4.369,12.942,5.576,14.468c1.207,1.526,4.481,0.449,6.267-4.148c1.787-4.597-1.439-10.541-1.439-10.541 s11.983-8.211,14.286-13.459C1802.624,1359.49,1795.43,1354.975,1795.43,1354.975z\" /><path style=\"fill:#F5B02F;\" d=\"M1807.478,1236.221c18.489-0.001,19.619,20.059,19.364,37.066 c-0.182,12.169-2.815,90.716-2.815,90.716l-43.299-2.921c0,0,0.414-62.986-0.483-79.074 C1778.625,1252.97,1781.459,1236.222,1807.478,1236.221z\" />"
};
/* v2: elbow + knee joints (2-bone IK), planted-foot gait, spring-blended transitions, mood mouths/brows.
   Coordinates are art units; the character faces -x. Arm angles are WORLD directions:
   0 = hanging down, 90 = straight forward, 180 = straight up. */
const armPaths=P.arm.match(/<path[\s\S]*?\/>/g)||[];
const ART_HAND=armPaths.slice(1,-1).join('');
const shoePaths=P.shoe.match(/<path[\s\S]*?\/>/g)||[];

const SRC={skin:'#FE8572',hair:'#1E2D46',shirt:'#F5B02F',pants:'#1E2D46',shoe:'#7C91A8'};
const K=0.62, TX=210-1760.4*K, TY=670-1824*K;
const RAD=Math.PI/180, TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};

/* ---- key points ---- */
const ARM_DX=-23;                               /* shoulder joint sits mid-torso; the whole arm chain moves with it */
const SHO={x:1781+ARM_DX,y:1158}, ELB={x:1806+ARM_DX,y:1262}, WRIST={x:1802+ARM_DX,y:1370};
const UPPER0=-13.5, FORE0=2.1;                 /* direction of each bone as drawn */
const HIP_F={x:1758,y:1372}, HIP_B={x:1762,y:1370};
const LEG=165.5;
const SOCK={x:-3,y:45};                        /* sock collar, relative to the shoe pivot */
const ANKLE_Y=1700, ANK_X_F=1780, ANK_X_B=1746;
const SHOE_ANCHOR={x:1774,y:1700}, SHOE_DROP=18;
const TOE={x:-55,y:87}, HEEL={x:32,y:87};      /* sole contact points, relative to shoe pivot */
const HEAD_PIV={x:1750,y:1148}, HEAD_C={x:1750,y:1040};
const PELVIS_PIV={x:1760,y:1350};

/* upper, fore = world directions; g = hand.js pose; h = extra hand rotation
   HAND LOGIC (character faces left, so the viewer sees the LEFT side of the body):
     near arm = left hand, far arm = right hand. At rest both thumbs point forward (screen left),
     the near (left) hand shows its BACK and the far (right) hand shows its PALM.
     palm:true  = a gesture presented to the audience, so the palm shows on either hand.
     thumbBack  = hands on hips: fingers point forward, thumb goes behind.
     lean/tilt  = how the body and head support the gesture. */
const POSES={
  down:  {u:-5, f:13},
  relax: {u:-5, f:18},
  pocket:{u:-10,f:14},
  hips:  {u:-38,f:38, thumbBack:true, lean:1.5, tilt:3},
  up:    {u:112,f:166, g:'open', palm:true, lean:3, tilt:5},
  wave:  {u:96, f:163, g:'open', palm:true, lean:1.5, tilt:6},
  thumb: {u:28, f:108, g:'thumbsUp', lean:-1.5, tilt:3},
  peace: {u:58, f:160, g:'peace', palm:true, tilt:6},
  ok:    {u:42, f:128, g:'ok', h:24, palm:true, tilt:3},
  point: {u:80, f:93,  g:'point', lean:-4, tilt:-2}
};
const TILT={netral:0,senang:1.5,kaget:5,sedih:-8,marah:-4,tertawa:6,bingung:9};
/* brow strokes; the left end is the front of the face */
const BROW={netral:'M1727 1042Q1736 1039 1745 1042',senang:'M1727 1041Q1736 1036 1745 1041',kaget:'M1725 1041Q1734 1033 1743 1041',
  sedih:'M1727 1036Q1735 1041 1746 1044',marah:'M1726 1046L1746 1036',tertawa:'M1727 1039Q1736 1033 1745 1039',bingung:'M1726 1037Q1736 1035 1745 1044'};

function lite(hex,amt){
  const n=parseInt(hex.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;
  const m=v=>Math.round(clamp(amt>0?v+(255-v)*amt:v*(1+amt),0,255));
  return '#'+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
}
function rot(p,c,deg){
  const r=deg*RAD,dx=p.x-c.x,dy=p.y-c.y;
  return {x:c.x+dx*Math.cos(r)-dy*Math.sin(r),y:c.y+dx*Math.sin(r)+dy*Math.cos(r)};
}
/* two-bone IK, knee always bends forward (-x) */
function ik(hip,ank,THIGH,SHIN){
  let dx=ank.x-hip.x,dy=ank.y-hip.y,d=Math.hypot(dx,dy)||1;
  const max=THIGH+SHIN-.01;
  if(d>max){ank={x:hip.x+dx*max/d,y:hip.y+dy*max/d};dx=ank.x-hip.x;dy=ank.y-hip.y;d=max;}
  const a=(THIGH*THIGH-SHIN*SHIN+d*d)/(2*d),h=Math.sqrt(Math.max(0,THIGH*THIGH-a*a));
  const mx=hip.x+dx*a/d,my=hip.y+dy*a/d;
  return {hip,ank,knee:{x:mx-h*dy/d,y:my+h*dx/d}};
}
/* one foot over a gait cycle u in [0,1): planted while moving back, swings forward in the air */
function gait(u,duty,stride,height){
  u=((u%1)+1)%1;
  if(u<duty){
    const s=u/duty;
    const pitch=14*(1-smooth(s/.2))-28*smooth((s-.65)/.35);
    return {x:-stride+2*stride*s,lift:0,pitch};
  }
  const s=(u-duty)/(1-duty), s2=s*s, s3=s2*s, m=2*stride*(1-duty)/duty;   /* matched velocity at both ends */
  return {
    x:(2*s3-3*s2+1)*stride+(s3-2*s2+s)*m+(-2*s3+3*s2)*(-stride)+(s3-s2)*m,
    lift:height*Math.pow(Math.sin(Math.PI*s),2),
    pitch:-28+42*smooth(s)
  };
}

/* front-hand values for a resting hand: fingers together instead of fanned out */
const TOGETHER={index:[4,.14,0],middle:[0,.1,0],ring:[-4,.12,0],pinky:[-9,.16,0],thumb:[-30,-20,-12],rot:0};

function make(pal,feat){
  const norm=h=>{h=String(h||'').trim();if(!/^#?[0-9A-Fa-f]{6}$/.test(h))return null;return '#'+h.replace('#','').toUpperCase();};
  const pc={}; for(const k of Object.keys(SRC))pc[k]=norm(pal&&pal[k])||SRC[k];
  const uid='rs'+((Assets.__uid=(Assets.__uid||0)+1));
  const pantsB=lite(pc.pants,-.18), shirtB=lite(pc.shirt,-.18), skinB=lite(pc.skin,-.16);

  /* ---- build every art part ONCE (no per-frame string rewriting) ---- */
  const grads={};
  const grad=hex=>{hex=hex.toUpperCase();const id=uid+'_'+hex.slice(1);
    grads[id]=`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lite(hex,.12)}"/><stop offset="1" stop-color="${lite(hex,-.1)}"/></linearGradient>`;
    return `url(#${id})`;};
  const paint=(raw,map)=>raw.replace(/fill:\s*(#[0-9A-Fa-f]{6})/g,(m,c)=>{const u=c.toUpperCase();return 'fill:'+grad((map&&map[u])||u);});
  const base={[SRC.skin]:pc.skin,[SRC.shirt]:pc.shirt};
  const headMap={[SRC.skin]:pc.skin,[SRC.hair]:pc.hair};
  const ART={
    sleeve:grad(pc.shirt), sleeveB:grad(shirtB),
    hand:paint(ART_HAND,base),   handB:paint(ART_HAND,{[SRC.skin]:skinB}),
    shoe:paint(shoePaths.slice(1).join(''),{[SRC.skin]:pc.skin,[SRC.shoe]:pc.shoe}),
    shoeB:paint(shoePaths.slice(1).join(''),{[SRC.skin]:skinB,[SRC.shoe]:lite(pc.shoe,-.2),'#E6E6E6':lite('#E6E6E6',-.14)}),
    hip:paint(P.hip.split('#788190').join(lite(pc.pants,.26)),{[SRC.pants]:pc.pants}),
    torso:paint(P.torso,base),
    face:paint(P.face,headMap), neck:grad(pc.skin),
    brow:paint(P.brow), eye:paint(P.eye), smile:paint(P.smile),
    hair:paint(P.hair+P.ear,headMap)
  };
  /* gradients referenced during draw() (neck shadow, lowered lid, mouth interior) */
  grad(lite(pc.skin,-.22)); grad(lite(pc.skin,-.03)); grad('#7E1F24');
  const pg=(id,c,a,b,d)=>`<linearGradient id="${uid}_${id}" gradientUnits="userSpaceOnUse" x1="0" y1="1260" x2="0" y2="1730"><stop offset="0" stop-color="${lite(c,a)}"/><stop offset=".45" stop-color="${lite(c,b)}"/><stop offset="1" stop-color="${lite(c,d)}"/></linearGradient>`;
  const DEFS='<defs>'+Object.values(grads).join('')+pg('pants',pc.pants,.12,-.01,-.15)+pg('pantsB',pantsB,.08,-.05,-.14)+'</defs>';

  /* hands are the front hand from hand.js; without it the drawn side hand is used */
  const skinPal=c=>({tip:lite(c,.12),mid:c,deep:lite(c,-.08),shade:lite(c,-.3)});
  const handPal=skinPal(pc.skin), handPalB=skinPal(skinB);
  const frontHands=()=>Assets.rigs.hand&&Assets.rigs.hand.frameArt?Assets.rigs.hand:null;

  const S={mood:'senang',pose:{l:'down',r:'down'},loop:null,talkUntil:0,blinkAt:-1,jumpAt:-9,nodAt:-9,shakeAt:-9,look:[0,0],bones:false};
  const springs={}, shapes={};
  const A={S,t:0,f:null,pos:{x:640,y:665,s:.87}};
  let phase=0;
  /* damped spring, sub-stepped so large dt stays stable */
  function spring(name,target,k,d,dt){
    const s=springs[name]||(springs[name]={x:target,v:0});
    for(let rest=dt;rest>1e-9;){const h=Math.min(rest,1/240);s.v+=(k*(target-s.x)-d*s.v)*h;s.x+=s.v*h;rest-=h;}
    return s.x;
  }
  const isIdle=p=>!p||p==='down'||p==='relax'||p==='pocket';

  A.step=function(dt){
    dt=dt||0;
    const t=A.t+=dt,f={t};
    /* loop weights cross-fade, so walk/run/dance never snap */
    const ww=spring('wWalk',S.loop==='jalan'?1:0,60,15.5,dt);
    const wr=spring('wRun', S.loop==='run'?1:0,60,15.5,dt);
    const wd=spring('wDance',S.loop==='joget'?1:0,60,15.5,dt);
    const wi=clamp(1-ww-wr-wd,0,1);
    const move=ww+wr;
    /* own phase accumulator: cadence can change without jumping */
    if(move>.001)phase=(phase+dt*(ww*.85+wr*1.45)/move)%1;
    const beat=t*6.2;

    const legs=[0,.5].map((off,i)=>{
      const w=gait(phase+off,.6,76,48), r=gait(phase+off,.38,84,68), sign=i?1:-1;
      return {
        x:ww*w.x+wr*r.x+wd*sign*34*Math.cos(beat*.5),
        lift:Math.max(0,ww*w.lift+wr*r.lift+wd*22*Math.pow(Math.max(0,-sign*Math.sin(beat)),2)),
        pitch:ww*w.pitch+wr*r.pitch
      };
    });
    /* while walking both feet share one track; standing keeps them slightly apart */
    f.stance=clamp(1-move,0,1);

    /* body */
    let crouch=ww*(7+5*Math.cos(2*TAU*phase-.6))
              +wr*(20+13*Math.cos(TAU*(2*phase-.38)))
              +wd*(20+12*Math.sin(beat*2))
              +wi*(1.2+1.2*Math.sin(t*2.2));
    let lean=ww*-2+wr*-9+wd*5*Math.sin(beat*.5)+wi*.6*Math.sin(t*.9);
    let air=0,tuck=0;
    const j=t-S.jumpAt;
    if(j>=0&&j<1.25){
      if(j<.2)crouch+=46*smooth(j/.2);
      else if(j<.32)crouch+=46*(1-smooth((j-.2)/.12));
      else if(j>=.92)crouch+=40*Math.sin(Math.PI*clamp((j-.92)/.33,0,1));
      if(j>.26&&j<.92){const u=(j-.26)/.66;air=500*u*(1-u);tuck=34*Math.sin(Math.PI*u);}
    }
    const gp=[S.pose.l,S.pose.r].map(n=>POSES[n]||POSES.down);
    lean+=(gp[0].lean||gp[1].lean||0)-wi*1.4;
    f.shift=wi*3.2*Math.sin(t*.55);
    f.breath=wi*Math.sin(t*2.2);
    f.crouch=crouch; f.air=air; f.tuck=tuck; f.legs=legs;
    f.lean=spring('lean',lean,55,11,dt);

    /* head */
    let tilt=(TILT[S.mood]||0)+(gp[0].tilt||gp[1].tilt||0)+wi*(1.6*Math.sin(t*.7)+.9*Math.sin(t*1.9+1)), headX=0;
    tilt=spring('tilt',tilt+wd*6*Math.sin(beat*.5+.6),90,18,dt);
    const nod=t-S.nodAt, shake=t-S.shakeAt;
    if(nod>=0&&nod<1.2)tilt-=13*Math.pow(Math.sin(nod*TAU/1.2*1.5),2)*Math.sin(Math.PI*nod/1.2);
    if(shake>=0&&shake<1.2)headX=10*Math.sin(shake*TAU*2.5)*Math.sin(Math.PI*shake/1.2);
    f.tilt=tilt; f.headX=headX;
    f.headY=spring('headY',(S.mood==='sedih'?7:0)+ww*2.5*Math.cos(2*TAU*phase-1.2)+wi*1.2*Math.sin(t*2.2-.7),220,24,dt);

    /* arms: facing left we see the character's LEFT side, so near arm = pose.l, far arm = pose.r */
    const near=S.pose.l||'down', far=S.pose.r||'down';
    const swing=Math.cos(TAU*phase);
    function arm(tag,name,side){
      const p=POSES[name]||POSES.down, idle=isIdle(name);
      let u=p.u,fo=p.f,w=0;
      if(idle){
        /* pumps opposite to the same-side leg; forearm lags the upper arm a little */
        const lag=Math.cos(TAU*phase-.55);
        u+=side*(ww*24*swing+wr*42*swing)+wd*side*45*Math.sin(beat)+wi*1.6*Math.sin(t*1.7+(side<0?0:Math.PI))-air*.16;
        fo+=side*(ww*30*lag+wr*40*lag)+wr*72+ww*6+wd*side*60*Math.sin(beat-.5)+wi*2*Math.sin(t*1.7-.5+(side<0?0:Math.PI))-air*.22;
      }else if(name==='wave'){
        w=13*Math.sin(t*8.5-.8);
      }else if(name!=='hips'){
        fo+=2.5*Math.sin(t*2.1); u+=1.5*Math.sin(t*2.1+.5);
      }
      if(idle&&side>0){u-=17*wi;fo-=18*wi;}
      else if(side>0&&!isIdle(near)&&name!=='hips'){u+=14;fo+=10;}   /* offset the far arm so both hands read */
      const o={name, palm:!!p.palm, flip:p.thumbBack?1:-1,
        u:spring(tag+'u',u,idle?150:side<0?62:48,idle?23:13.5,dt),
        f:spring(tag+'f',fo,idle?150:side<0?42:34,idle?22:10,dt),   /* elbow follows the shoulder */
        w:w};
      const wv=spring(tag+'wv',name==='wave'?1:0,60,15.5,dt);
      o.u+=3*wv*Math.sin(t*8.5+.6); o.f+=18*wv*Math.sin(t*8.5); o.w*=wv;
      /* same hand as the front rig; finger values morph between poses, runners make loose fists */
      const H=frontHands();
      if(H){
        const want=p.g?H.POSES[p.g]:idle&&wr>.5?H.POSES.closed:TOGETHER;
        const cur=shapes[tag]||(shapes[tag]=H.clonePose(want));
        H.mixPose(cur,want,1-Math.exp(-dt*11));
        o.shape=H.clonePose(cur);
      }
      /* wrist drag: the hand trails behind the forearm, then settles */
      const vel=springs[tag+'f']?springs[tag+'f'].v:0;
      o.h=spring(tag+'h',(p.h||0)+clamp(-vel*.07,-24,24),120,15,dt);
      return o;
    }
    f.near=arm('n',near,-1); f.far=arm('f',far,1);
    f.blink=((t+1.8)%3.7<.11||(t-S.blinkAt>=0&&t-S.blinkAt<.13));
    A.f=f;return f;
  };

  const unit=(a,b)=>{const d=Math.hypot(b.x-a.x,b.y-a.y)||1;return{x:(b.x-a.x)/d,y:(b.y-a.y)/d};};
  const off=(p,n,w)=>`${(p.x+n.x*w).toFixed(1)} ${(p.y+n.y*w).toFixed(1)}`;
  const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
  const sockPoint=(ank,pitch)=>{const piv={x:ank.x,y:ank.y+SHOE_DROP};return rot({x:piv.x+SOCK.x,y:piv.y+SOCK.y},piv,pitch);};
  /* the trouser leg ends just above the sock, wherever the foot is, so the two never separate */
  function legSvg(j,sock,back){
    const {hip,knee}=j;
    const t=unit(hip,knee), up=unit(sock,knee);
    const end={x:sock.x+up.x*11,y:sock.y+up.y*11};
    const s=unit(knee,end);
    const nt={x:-t.y,y:t.x}, ns={x:-s.y,y:s.x};
    let nk={x:nt.x+ns.x,y:nt.y+ns.y};const l=Math.hypot(nk.x,nk.y)||1;nk={x:nk.x/l,y:nk.y/l};
    const k1=mix(hip,knee,.66), k2=mix(knee,end,.34);
    const fill=`url(#${uid}_pants${back?'B':''})`, top=back?33:43;
    const d=`M${off(hip,nt,top)}L${off(k1,nt,35)}Q${off(knee,nk,31)} ${off(k2,ns,28)}L${off(end,ns,24)}`
           +`L${off(end,ns,-24)}L${off(k2,ns,-28)}Q${off(knee,nk,-31)} ${off(k1,nt,-35)}L${off(hip,nt,-top)}Z`;
    const ang=Math.atan2(s.y,s.x)/RAD-90;
    return `<path d="${d}" fill="${fill}"/>`
      +`<g transform="translate(${end.x.toFixed(1)} ${end.y.toFixed(1)}) rotate(${ang.toFixed(1)})"><rect x="-27" y="-18" width="54" height="30" rx="8" fill="${fill}"/>`
      +`<path d="M-25 -7H25" stroke="${lite(pc.pants,back?0:.2)}" stroke-width="2" opacity=".6"/></g>`;
  }
  /* pelvis: one smooth shape from the shirt hem into the near thigh */
  function pelvisSvg(hip,knee,bodyPt){
    const t=unit(hip,knee), n={x:-t.y,y:t.x};           /* n points to the front (-x) */
    const at=(d,w)=>off({x:hip.x+t.x*d,y:hip.y+t.y*d},n,w);
    const P2=(x,y)=>{const q=bodyPt({x,y});return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`;};
    return `<path d="M${P2(1702,1318)}L${P2(1800,1318)}C${P2(1806,1344)} ${at(-4,-53)} ${at(44,-43)}`
      +`L${at(72,-39)}L${at(72,39)}L${at(36,45)}C${at(4,53)} ${P2(1700,1350)} ${P2(1702,1318)}Z" fill="url(#${uid}_pants)"/>`
      +`<path d="M${P2(1710,1352)}Q${P2(1718,1384)} ${P2(1742,1390)}" fill="none" stroke="${lite(pc.pants,.26)}" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  function footSvg(ank,pitch,art){
    return ''
      +`<g transform="translate(${(ank.x-SHOE_ANCHOR.x).toFixed(1)} ${(ank.y-SHOE_ANCHOR.y+SHOE_DROP).toFixed(1)}) rotate(${pitch.toFixed(1)} ${SHOE_ANCHOR.x} ${SHOE_ANCHOR.y})">${art}</g>`;
  }
  /* the whole arm is ONE shape: a tapered ribbon along a curve that rounds the elbow.
     Pieces are wound the same way inside a single path, so they merge with no seam or pinch. */
  function sleevePath(sho,elbow,wrist){
    const A0=mix(sho,elbow,.55), A1=mix(elbow,wrist,.45), pts=[];
    const line=(a,b,n)=>{for(let i=0;i<n;i++)pts.push(mix(a,b,i/n));};
    line(sho,A0,4);
    for(let i=0;i<10;i++){const u=i/10;pts.push(mix(mix(A0,elbow,u),mix(elbow,A1,u),u));}
    line(A1,wrist,4);pts.push(wrist);
    const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
    const total=len[len.length-1]||1;
    const width=u=>u<.5?29-12*u:23-4*(u-.5);          /* shoulder 29, elbow 23, cuff 21 */
    /* one clean outline: down one side, flat cuff, back up the other, round shoulder */
    const normal=i=>{const p=pts[Math.max(0,i-1)],q=pts[Math.min(pts.length-1,i+1)],L=Math.hypot(q.x-p.x,q.y-p.y)||1;return{x:-(q.y-p.y)/L,y:(q.x-p.x)/L};};
    const dist=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,u=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-dx*u,p.y-a.y-dy*u);};
    const side=sign=>pts.map((p,i)=>{const n=normal(i),w=width(len[i]/total);return{x:p.x+n.x*w*sign,y:p.y+n.y*w*sign,w,i};})
      /* on a tight bend the inner side folds over itself; drop the folded points */
      .filter(o=>o.i===0||o.i===pts.length-1||pts.every((a,k)=>k===pts.length-1||dist(o,a,pts[k+1])>o.w-1.2));
    const L=side(1),R=side(-1).reverse(),xy=o=>`${o.x.toFixed(1)} ${o.y.toFixed(1)}`;
    const r=width(0).toFixed(1);
    const d=`M${L.map(xy).join('L')}L${R.map(xy).join('L')}A${r} ${r} 0 0 0 ${xy(L[0])}Z`;
    return d;
  }
  function armSvg(a,back){
    const ts=a.u-UPPER0, te=a.f-FORE0-ts;          /* shoulder and elbow rotation */
    const elbow=rot(ELB,SHO,ts);
    const lift=(-2.2*a.breath).toFixed(1);
    const wrist=rot(rot(WRIST,ELB,te),SHO,ts);
    const H=a.shape&&frontHands();
    let s='';
    /* hand first, then the sleeve so the cuff covers the wrist */
    if(H)s+=`<g transform="translate(${wrist.x.toFixed(1)} ${wrist.y.toFixed(1)}) rotate(${(a.f+180+a.h+a.w).toFixed(1)}) scale(${(.27*a.flip).toFixed(2)} .27) translate(-200 -385)">`
      +H.frameArt({pose:a.shape,t:0,phase:0},uid+(back?'hb':'hn'),{forearm:false,view:back||a.palm?'front':'back',palette:back?handPalB:handPal})+`</g>`;
    else s+=`<g transform="rotate(${ts.toFixed(1)} ${SHO.x} ${SHO.y})"><g transform="rotate(${te.toFixed(1)} ${ELB.x} ${ELB.y})">`
      +`<g transform="rotate(${a.w.toFixed(1)} ${WRIST.x} ${WRIST.y})"><g transform="translate(${ARM_DX} 6)">${back?ART.handB:ART.hand}</g></g></g></g>`;
    /* soft edge so the arm reads against the shirt: stroke first, fill on top, fading out at the shoulder */
    const d=sleevePath(SHO,elbow,wrist), eid=uid+(back?'_eb':'_en'), edge=lite(back?shirtB:pc.shirt,-.2);
    s+=`<linearGradient id="${eid}" gradientUnits="userSpaceOnUse" x1="${SHO.x}" y1="${SHO.y}" x2="${elbow.x.toFixed(1)}" y2="${elbow.y.toFixed(1)}"><stop offset=".25" stop-color="${edge}" stop-opacity="0"/><stop offset=".85" stop-color="${edge}"/></linearGradient>`
      +`<path d="${d}" fill="none" stroke="url(#${eid})" stroke-width="6" stroke-linejoin="round"/>`
      +`<path d="${d}" fill="${back?ART.sleeveB:ART.sleeve}"/>`;
    return {svg:`<g transform="translate(0 ${lift})">${s}</g>`,sho:SHO,elbow,wrist};
  }

  A.draw=function(f){
    f=f||A.f||A.step(0);
    const bx=f.lean*.6+f.shift, by=f.crouch-f.air;
    const sway=f.lean*.55;
    const bodyPt=p=>{const q=rot(p,PELVIS_PIV,sway);return{x:q.x+bx,y:q.y+by};};
    const feet=[[HIP_F,ANK_X_F,0],[HIP_B,ANK_X_B,1]].map(([hip,ax,i])=>{
      const L=f.legs[i], r=L.pitch*RAD;
      /* raise the ankle so a tilted sole never sinks through the floor */
      const raise=Math.max(0,TOE.x*Math.sin(r)+TOE.y*Math.cos(r),HEEL.x*Math.sin(r)+HEEL.y*Math.cos(r))-TOE.y;
      const x=1768+(ax-1768)*f.stance+L.x;
      const ank={x,y:ANKLE_Y-L.lift-Math.max(0,raise)-f.air-f.tuck*(i?.7:1)};
      return {j:ik(bodyPt(hip),ank,LEG-2*f.stance,LEG-2*f.stance),pitch:L.pitch};
    });
    const k=1-Math.min(1,f.air/125)*.45;
    let s=`<ellipse cx="1768" cy="1808" rx="${(135*k).toFixed(0)}" ry="${(17*k).toFixed(0)}" fill="#1E2A4A" opacity="${(.13*k).toFixed(3)}"/>`;
    f.near.breath=f.far.breath=f.breath;
    const near=armSvg(f.near,false), far=armSvg(f.far,true);
    const open=`<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${sway.toFixed(1)} ${PELVIS_PIV.x} ${PELVIS_PIV.y})">`;

    s+=open+far.svg+'</g>';
    s+=footSvg(feet[1].j.ank,feet[1].pitch,ART.shoeB)+legSvg(feet[1].j,sockPoint(feet[1].j.ank,feet[1].pitch),true);
    s+=footSvg(feet[0].j.ank,feet[0].pitch,ART.shoe)+legSvg(feet[0].j,sockPoint(feet[0].j.ank,feet[0].pitch),false);

    /* head */
    const mood=S.mood, talking=f.t<S.talkUntil;
    const ink=(d,w,c)=>`<path d="${d}" fill="none" stroke="${c||'#1A1A1A'}" stroke-width="${w}" stroke-linecap="round"/>`;
    const lips='#7A2A28', inside=grad('#7E1F24');
    let head=ART.face+ink(BROW[mood]||BROW.netral,5.5);
    if(f.blink)head+=ink('M1724 1054q8 6 16 0',4.6);
    else{
      head+=mood==='kaget'?`<g transform="translate(1731 1055) scale(1.3) translate(-1731 -1055)">${ART.eye}</g>`:ART.eye;
      if(mood==='tertawa')head=head.slice(0,head.length-ART.eye.length)+ink('M1724 1058q8 -9 16 0',4.6);   /* laughing eyes */
      /* lowered lid */
      const lid={marah:'M1721 1044L1743 1043L1743 1049L1721 1055Z',sedih:'M1721 1043L1743 1043L1743 1055L1721 1049Z'}[mood];
      if(lid)head+=`<path d="${lid}" fill="${grad(lite(pc.skin,-.03))}"/>`;
    }
    /* mouth opening hinged at the back corner, front lip on the face outline */
    const open2=(h,teeth)=>`<path d="M1712 1086Q1722 1086 1732 1089Q1727 ${1091+h} 1715 ${1088+h}Q1711 ${1087+h*.5} 1712 1086Z" fill="${inside}"/>`
      +(teeth&&h>5?`<path d="M1713 1086.5Q1721 1087 1729 1089L1727 1092Q1720 1090.5 1713.5 1090Z" fill="#fff"/>`:'');
    if(talking){
      /* four clear mouth shapes, stepped like real lip-sync */
      const seq=[2,11,6,15,0,9,4,13], h=seq[Math.floor(f.t*9)%seq.length];
      head+=h?open2(h,true):ink('M1713 1089h17',3.6,lips);
    }else if(mood==='senang')head+=ART.smile;
    else if(mood==='tertawa')head+=open2(17+2*Math.sin(f.t*14),true);
    else if(mood==='kaget')head+=`<ellipse cx="1719" cy="1092" rx="7" ry="10" fill="${inside}"/>`;
    else if(mood==='sedih')head+=ink('M1713 1095Q1721 1085 1732 1090',4.5,lips);
    else if(mood==='marah')head+=ink('M1713 1094L1720 1088L1732 1089',4.5,lips);
    else if(mood==='bingung')head+=ink('M1713 1092q5 -6 10 -1t10 -2',4,lips);
    else head+=ink('M1713 1089h17',4,lips);
    head+=ART.hair;

    const onHead=(x,y)=>{const q=rot({x,y},HEAD_PIV,f.tilt);return `${(q.x+f.headX).toFixed(1)} ${(q.y+f.headY).toFixed(1)}`;};
    const rib=lite(pc.shirt,-.16);
    const neck=`<path d="M${onHead(1727,1086)}L${onHead(1768,1066)}Q1762 1096 1767 1116Q1746 1138 1723 1124Q1731 1108 ${onHead(1727,1086)}Z" fill="${ART.neck}"/>`
      +`<path d="M${onHead(1729,1104)}Q${onHead(1746,1112)} ${onHead(1768,1090)}L${onHead(1766,1076)}L${onHead(1729,1092)}Z" fill="${grad(lite(pc.skin,-.22))}" opacity=".45"/>`
      /* ribbed crew collar: high at the nape, low at the throat */
      +`<path d="M1720 1121Q1745 1136 1767 1111Q1773 1110 1775 1117Q1752 1149 1718 1132Q1716 1125 1720 1121Z" fill="${rib}"/>`
      +`<path d="M1721 1127Q1749 1141 1771 1115" fill="none" stroke="${lite(pc.shirt,.12)}" stroke-width="2" opacity=".7"/>`;
    s+=pelvisSvg(feet[0].j.hip,feet[0].j.knee,bodyPt);
    s+=open+ART.torso+neck
      +`<g transform="translate(${f.headX.toFixed(1)} ${f.headY.toFixed(1)}) rotate(${f.tilt.toFixed(1)} ${HEAD_PIV.x} ${HEAD_PIV.y})">${head}</g>`
      +near.svg+'</g>';

    /* key points (world space) */
    const armW=a=>({sho:bodyPt(a.sho),elbow:bodyPt(a.elbow),wrist:bodyPt(a.wrist)});
    const hc=rot(HEAD_C,HEAD_PIV,f.tilt);
    const J=f.joints={
      pelvis:bodyPt(PELVIS_PIV), chest:bodyPt({x:1762,y:1170}), neck:bodyPt(HEAD_PIV),
      head:bodyPt({x:hc.x+f.headX,y:hc.y+f.headY}),
      nearArm:armW(near), farArm:armW(far), nearLeg:feet[0].j, farLeg:feet[1].j
    };
    if(S.bones){
      const ln=(a,b,c)=>`<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
      const dot=(p,c)=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="10" fill="#fff" stroke="${c}" stroke-width="6"/>`;
      const chain=(pts,c)=>pts.slice(1).map((p,i)=>ln(pts[i],p,c)).join('')+pts.map(p=>dot(p,c)).join('');
      const arm=a=>[J.chest,a.sho,a.elbow,a.wrist], leg=l=>[J.pelvis,l.hip,l.knee,l.ank];
      s+=`<g opacity=".55">${chain(arm(J.farArm),'#7a8aa5')+chain(leg(J.farLeg),'#7a8aa5')}</g>`;
      s+=chain([J.pelvis,J.chest,J.neck,J.head],'#e5484d')+chain(arm(J.nearArm),'#2f6fed')+chain(leg(J.nearLeg),'#2f6fed');
    }
    return `<g transform="translate(${TX.toFixed(2)} ${TY.toFixed(2)}) scale(${K})">${DEFS}${s}</g>`;
  };
  return A;
}
return{make};
})();