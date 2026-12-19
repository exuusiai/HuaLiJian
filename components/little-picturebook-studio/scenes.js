// Child-drawn skies, garden creatures and a cactus neighbourhood.
// Vertices are in original page coordinates. Each articulated joint uses its
// original base as a pivot; large gestures carry the smaller joints along.
(()=>{
const {sin,cos,exp,min,max,PI}=Math, turn=2*PI;
const wave=(t,d=1)=> t>=0&&t<d?sin(PI*t/d)**2:0;
const ring=(t,v=16,k=2.3)=>t>=0&&t<5?sin(t*v)*exp(-k*t):0;
const ease=(t,d)=>t>=d?1:t<=0?0:0.5-0.5*cos(PI*t/d);
const nod=(t,p=1)=>sin(t*p)*.72+sin(t*p*2.03+.3)*.28;
const sky=(part,sprite,t,age,sun,clouds)=>{
  const [cx,cy,path]=sun, z=age('sun'), flash=wave(z,1.4);
  const k=1+.055*cos(t*2)+.26*flash;
  part(sprite('sun',path),'sun',{px:cx,py:cy,r:.075*sin(t*1.75)+.38*ring(z,10),sx:k,sy:k});
  clouds.forEach(([path,size,x,y],i)=>{
    const p=age('cloud'+i), f=wave(p,2.2), wind=wave(z-.18*i,2.6);
    part(sprite('cloud'+i,path),'cloud'+i,{
      dx:x+size*20*sin(i*4+t*.81)+size*(i%2? -50:50)*(wind+f),
      dy:y+size*(11*cos(i*3+t*1.09)-45*f),sx:size*(1+.18*ring(p)),sy:size*(1-.14*ring(p)),
      r:.065*sin(t*.9+i)+.21*ring(p,9)
    });
  });
};
registerScene(3576,1198,1660,'点点兔子和它的气球',({t,part,group,sprite,age,hit})=>{
  sky(part,sprite,t,age,[158,164,[31,30,287,30,285,187,260,186,239,249,215,293,39,293]],[
    [[264,188,270,162,490,165,498,388,221,389,231,254,259,225],.96,47,2],
    [[810,208,272,234],.97,10,-29]
  ]);
  const bloom=age('blossom'), tree=age('palm'), sun=age('sun');
  part(sprite('hills',[0,1502,639,1505,697,1525,735,1567,792,1552,830,1585,929,1549,939,1579,978,1585,1014,1644,0,1644]),'hills',
    {px:577,py:1644,sy:1+.03*sin(t*2)+.28*ring(age('hills'),10)+.18*wave(bloom,1)});
  part(sprite('palm',[800,778,1154,780,1154,1644,987,1644,970,1577,925,1578,935,1546,999,1356,991,1270,896,1236,863,1240,805,1217]),'palm',
    {px:1050,py:1613,dx:12,r:.031*nod(t,1.7)+.115*ring(tree,11,1.65)+.053*ring(bloom-.17,7.5)});
  const blossomSize=1+.034*sin(t*2+.6)+.19*wave(sun-.18,1.6)+.18*wave(bloom,1.6);
  group({px:785,py:1556,r:-.061*sin(t*2.1)-.18*ring(tree-.2,9)-.13*ring(bloom,12),sy:blossomSize,sx:blossomSize},()=>{
    part(sprite('flower',[607,1210,816,1204,832,1223,842,1230,874,1249,983,1249,990,1417,964,1459,908,1549,835,1596,794,1574,785,1554,737,1565,643,1522,600,1467]),'blossom');
    hit('blossom',710,1282,170,168);
  });
  const rabbit=age('rabbit'), e=age('ears'), l=age('balloonL'), r=age('balloonR');
  const p=min(l,r), j=min(e,rabbit), lift=wave(p,2.7), leap=wave(rabbit,1.35);
  group({px:512,py:839,dx:40+16*sin(t*1.6)+21*lift+25*leap,dy:18+32*sin(t*1.9)-99*lift-128*leap+22*wave(rabbit,.29),r:.034*sin(1.9*t)-.108*leap+.038*ring(p,7)},()=>{
    // Strings and balloons share the same knot, but have different inertia.
    part(sprite('leftBalloon',[3,521,189,519,191,683,167,711,236,774,300,814,314,847,216,792,148,743,106,765,2,765]),'balloonL',
      {px:300,py:832,r:.053*sin(t*1.51)+.224*ring(l,7.7,1.1)+.10*wave(l,1.5)+.049*ring(rabbit,8),sy:1+.067*wave(l,.85)});
    part(sprite('rightBalloon',[202,456,383,455,381,637,303,652,344,825,309,824,266,639,199,631]),'balloonR',
      {px:323,py:818,r:.075*sin(t*1.55+.86)+.24*ring(r,8.4,1.4)+.13*wave(r,1.7)+.052*ring(rabbit-.1,8),sy:1+.15*wave(r,.85)});
    part(sprite('pawL',[274,831,314,798,349,798,378,833,342,882,311,890,280,871]),'rabbit');
    part(sprite('pawR',[615,1005,679,1019,683,1090,625,1099,589,1057]),'rabbit',{px:611,py:1036,r:.14*sin(t*3)-.76*ring(j,15,1.58)-.18*leap});
    part(sprite('legL',[267,1102,343,1065,386,1109,372,1174,292,1176]),'rabbit',{px:362,py:1096,r:.13*sin(t*2.9)+.42*ring(rabbit,11,1.45)+.22*lift,dy:-5});
    part(sprite('legR',[382,1112,455,1115,475,1238,379,1232,373,1174]),'rabbit',{px:419,py:1120,r:.11*sin(t*2.9+2.2)-.38*ring(rabbit-.12,13,1.5)-.21*lift,dy:-4});
    part(sprite('chest',[438,789,513,841,635,918,645,973,623,1025,596,1058,547,1109,473,1146,388,1122,338,1086,298,999,295,940,317,890,356,851,370,825]),'rabbit');
    group({px:542,py:861,r:.038*sin(t*1.87+.5)-.158*wave(j,1.6)+.12*ring(rabbit,10)},()=>{
      part(sprite('earL',[607,332,797,333,793,455,707,616,667,595,607,592]),'ears',
        {px:658,py:597,r:.052*sin(t*2.49)-.32*ring(j,15.2,1.9)-.17*wave(j,1.1)+.05*ring(p,10),dy:4});
      part(sprite('earR',[749,649,816,535,930,510,951,534,902,644,811,741,787,728,779,691]),'ears',
        {px:775,py:686,r:.05*sin(t*2.5+1.2)+.32*ring(j-.08,15.1,1.85)+.13*wave(j,1.43),dx:-6,dy:4});
      // Keep the original facial expression. A tiny head tilt leads each jump.
      part(sprite('face',[419,775,439,665,576,592,629,592,697,595,751,625,757,663,781,686,794,742,830,844,788,921,705,959,619,947,568,879,450,823,430,808]),'rabbit');
      hit('rabbit',507,662,237,169);
    });
  });
});

registerScene(3578,1085,1440,'点点蜗牛壳和蝴蝶',({t,part,group,sprite,age,hit})=>{
  sky(part,sprite,t,age,[155,130,[34,16,251,228]],[
    [[346,19,172,128],.82,-30,1],[[166,256,316,258,374,302,356,413,166,414],.8,-16,-83],
    [[829,445,184,131],.77,79,82],[[43,885,143,129],.89,3,-11]
  ]);
  const grass=age('garden'), petal=age('flower'), wing=age('butterfly'), sun=age('sun');
  part(sprite('lawn',[5,1254,137,1241,487,1218,627,1238,687,1234,765,1236,838,1237,888,1379,894,1432,5,1432]),'garden',
    {px:90,py:1435,dx:8,sx:1.04,sy:1+.09*ring(grass,14)});
  part(sprite('spindlyTree',[815,1034,162,397]),'garden',{px:901,py:1423,dx:58,r:.04*sin(t*1.91)+.19*ring(grass,11,1.75)});
  part(sprite('gardenFlower',[591,1086,709,1005,800,1003,813,1197,797,1242,663,1244,617,1254,590,1215]),'flower',
    {px:697,py:1245,dx:-516,r:.055*sin(t*1.78)+.18*ring(petal,11,1.75)+.08*ring(wing-.91,8),sy:1+.18*wave(petal,1.72)+.08*ring(sun-.3,11)});
  const slide=age('snail'), shell=age('shell'), eyes=age('eyes'), towers=age('towers');
  const crawl=wave(slide,2.8), rock=wave(shell,1.78), step=t*2.85;
  // The shell rocks independently of the stretching foot and the feelers.
  group({px:506,py:1072,dx:94+26*sin(t*.89)-36*crawl,dy:71+8*cos(step)-41*rock,sy:1+.013*sin(step)+.027*ring(slide,12)},()=>{
    part(sprite('tail',[262,802,358,814,481,900,651,864,776,739,902,728,890,832,733,960,598,1045,560,1098,356,1101,218,1014,174,853]),'snail');
    group({px:280,py:816,r:.023*sin(step)+.071*ring(slide,10,1.55)+.051*wave(eyes,1.45),sy:1+.085*crawl},()=>{
      part(sprite('neck',[86,509,181,499,227,575,283,710,310,803,353,939,250,994,140,826,82,617]),'snail');
      part(sprite('feelerL',[2,268,66,270,73,319,75,389,97,460,113,529,95,550,29,435,2,405]),'eyes',
        {px:103,py:527,r:.047*sin(2.4*t)+.22*ring(eyes,15,2)-.041*wave(slide,1.6),sy:1+.075*wave(eyes,.71)});
      part(sprite('feelerR',[74,320,76,264,156,267,160,395,136,419,159,516,132,515,101,423,96,393,72,389]),'eyes',
        {px:140,py:513,r:.051*sin(2.42*t+.44)+.18*ring(eyes-.09,15,2)+.092*wave(eyes,1.32),sy:1+.078*wave(eyes-.13,.73)});
    });
    group({px:542,py:697,r:.024*sin(2*t)-.085*crawl+.103*ring(shell,8.5,1.5),dy:-3*sin(step)},()=>{
      part(sprite('towerL',[300,143,347,143,397,149,431,151,515,291,509,389,424,428,363,296,304,258]),'towers',
        {px:458,py:409,r:.039*sin(t*2.1)+.20*ring(towers,11,1.73)-.074*rock,dy:3,sy:1+.1*wave(towers,.78)});
      part(sprite('towerR',[542,49,659,60,667,392,554,368]),'towers',
        {px:604,py:366,r:.039*sin(t*2.1+.85)-.22*ring(towers-.08,11,1.6)+.078*rock,dy:3,sy:1+.10*wave(towers-.38,.78)});
      part(sprite('shell',[283,762,297,640,354,508,420,417,499,381,568,359,638,367,742,421,828,548,814,681,781,759,732,856,634,950,542,1009,449,1003,361,954,302,890]),'shell',
        {px:547,py:685,r:.044*sin(t*1.5)+turn*(ease(shell,1.78)-1),sx:1+.032*rock,sy:1+.032*rock});
      hit('shell',396,462,292,360);
    });
  });
  const w=min(wing,petal+.12), fly=wave(w,3), flap=t*5.8+(w<3?8*w:24);
  group({px:874,py:209,sx:.79,sy:.79,dx:50+14*sin(t*1.49)+68*sin(PI*2*min(w/3,1))*fly,dy:21+15*sin(t*2.2)+235*fly,r:.081*sin(t*2)+.18*ring(wing,6)+.29*fly},()=>{
    // Fold each wing towards the thorax, leaving the antennae unscaled.
    part(sprite('wingL',[674,69,822,70,831,195,832,393,703,408,675,336]),'butterfly',
      {px:829,py:208,sx:.79+.21*cos(flap),r:.033*sin(flap)});
    part(sprite('wingR',[913,72,1014,53,1014,367,910,345,932,193]),'butterfly',
      {px:923,py:200,sx:.77+.23*cos(flap+.11),r:-.033*sin(flap)});
    part(sprite('thorax',[792,3,921,3,939,183,924,332,891,416,842,414,824,370,811,99]),'butterfly');
    hit('butterfly',782,124,168,174);
  });
});

registerScene(3579,1170,1460,'点点黄球，让它弹起来',({t,part,group,sprite,age,hit})=>{
  const turtle=age('turtle'), bunny=age('bunny'), ball=age('ball'), gate=age('gate');
  const roll=min(ball,bunny+.22,gate+.1);
  const up=wave(roll,2.25), touch=wave(roll-.92,.44);
  const swim=min(turtle,age('head'),roll-1.08>=0?roll-1.08:Infinity);
  const kick=wave(swim,2), hop=wave(bunny,1.27)+.5*wave(bunny-1.29,.89);
  // Upper diagonal. Front and rear pairs move in opposite phases.
  group({px:506,py:238,dx:-2+38*sin(t*.93)+52*kick,dy:181+30*cos(t*1.6)-68*kick-23*touch,
         sx:1.41,sy:1.41,r:.042*sin(t*1.5)+.165*ring(swim,8,1.55)},()=>{
    part(sprite('tail',[190,249,304,278,309,325,211,331]),'turtle',
      {px:301,py:314,r:.13*sin(t*3.36)+.38*ring(swim,14,1.47)});
    const feet=[
      [362,318,[331,321,393,306,434,396,357,410]],
      [431,301,[404,305,453,291,485,361,436,385]],
      [555,266,[529,272,582,251,584,328,527,346]],
      [599,255,[580,257,622,238,655,309,587,335]]
    ];
    feet.forEach(([px,py,path],i)=>{
      const phase=i%2?-1:1;
      part(sprite('leg'+i,path),'turtle',{px,py,dy:-3,r:phase*(.19*sin(t*3.32)+.55*ring(swim,13,1.42))});
    });
    const head=age('head');
    part(sprite('smile',[625,120,717,2,839,6,833,175,714,191,642,224]),'head',
      {px:638,py:164,dx:-6,r:.071*sin(t*2.7)+.20*ring(swim,11,1.53)+.21*wave(head,1.59),sx:1+.13*wave(head,1.4)});
    part(sprite('body',[284,245,314,160,348,114,415,46,566,43,631,111,650,154,659,211,614,248,532,279,454,301,408,313,300,342]),'turtle',
      {px:490,py:231,sy:1+.041*wave(swim,1.7)});
    hit('turtle',340,159,244,102);
  });
  // The grid and leaves from the bottom margin become a little goal.
  group({px:391,py:842,dx:-307,dy:577,sx:1.57,sy:1.58},()=>{
    part(sprite('gate',[374,675,422,638,541,629,609,650,635,685,627,844,373,844]),'gate',
      {px:500,py:841,r:.018*sin(t*2)+.08*ring(gate,13),sy:1+.18*wave(gate,1.1)});
    part(sprite('plants',[625,698,840,697,835,839,627,843]),'gate',
      {px:737,py:842,r:.065*sin(t*1.85)+.25*ring(gate,13)+.12*ring(ball,10)});
  });
  group({px:980,py:823,dx:-82+19*sin(t*2.45)-37*hop,dy:596-114*hop+27*wave(bunny,.23),
        sx:1.265,sy:1.265+.022*sin(t*3)-.048*wave(bunny,.26),r:.019*sin(t*2.46)-.084*hop+.045*ring(roll-.88,8)},()=>{
    part(sprite('backPaw',[900,645,945,601,963,617,963,687,884,691]),'bunny',
      {px:956,py:622,r:.071*sin(t*2.8)+.57*ring(bunny,14,1.6)});
    part(sprite('frontPaw',[1023,606,1101,586,1117,642,1103,698,1046,687]),'bunny',
      {px:1039,py:637,r:.086*sin(t*2.92+.4)-.45*ring(bunny,13,1.6)});
    part(sprite('bodyRabbit',[944,586,1028,558,1048,683,1058,749,1074,831,958,834,958,754,952,694]),'bunny');
    group({px:962,py:575,r:.039*sin(t*1.94)+.135*ring(bunny,12,1.65)+.15*wave(roll,2.1)},()=>{
      part(sprite('earL',[818,197,876,187,907,205,916,311,876,336,820,259]),'bunny',
        {px:889,py:319,r:.049*sin(t*3)-.32*ring(bunny,14.5,1.7),dy:3});
      part(sprite('earR',[923,308,936,192,996,197,984,305]),'bunny',
        {px:953,py:304,r:.053*sin(t*3+.56)+.34*ring(bunny-.09,14,1.62),dy:3});
      part(sprite('headRabbit',[843,391,870,327,912,301,936,293,999,297,1095,311,1078,549,1015,588,957,597,911,577,876,508,849,449]),'bunny');
      hit('bunny',878,357,162,163);
    });
  });
  // A parabolic, slower-at-the-apex lob from the rabbit to the turtle.
  const u=min(1,roll/2.25), arch=4*u*(1-u);
  part(sprite('ball',[1057,703,1128,703,1128,791,1074,788,1055,752]),'ball',
    {px:1087,py:745,dx:-12-283*up,dy:580-982*arch-22*Math.abs(sin(3.6*t))+32*touch,
     sx:1.47+.26*ring(roll,15),sy:1.47-.22*ring(roll,15),r:turn*2*u+.1*sin(t*3.6)});
});

registerScene(3580,1340,1570,'点点小门，和房子打招呼',({c,t,sprite,part,group,age,count,hit})=>{
  const left=age('left'), right=age('right'), cap=age('cap'), house=age('house'), door=age('door');
  const hello=min(house,door), waveL=min(left,hello), waveR=min(right,hello-.12>=0?hello-.12:Infinity);
  // The doors repeat the colour of the original strokes. The warm glow is
  // visible only while someone is at home, controlled by tapping the door.
  const opening=(count('door')%2 ? ease(door,.58):1-ease(door,.58));
  const lights=max(opening,wave(house,2.72),wave(cap,2.23));
  const lantern=(path,k)=>{
    if(k<=0)return;
    c.save();
    c.fillStyle='rgba(255,207,76,'+.83*k+')';c.beginPath();
    for(let j=0;j<path.length;j+=2)j?c.lineTo(path[j],path[j+1]):c.moveTo(path[j],path[j+1]);
    c.closePath();c.fill();c.restore();
  };
  // Left and right houses sit at a different depth.
  group({px:203,py:900,dx:-14,dy:626,sx:.91,sy:.825,r:.018*sin(t*1.9)+.066*ring(left,12,1.88)},()=>{
    part(sprite('leftHouse',[3,276,121,263,257,178,430,173,435,420,368,472,371,557,333,575,349,656,331,690,270,722,257,903,60,903]),'left');
    lantern([225,309,261,311,265,327,215,321],.87*wave(left,2.5));
  });
  group({px:739,py:902,dx:-18,dy:623,sx:1.47,sy:1.806+.012*sin(t*2.24)+.033*ring(hello,11,1.74),r:.012*sin(t*1.55)+.029*ring(hello,9)},()=>{
    part(sprite('armL',[355,560,375,522,572,510,573,559,581,567,575,637,565,666,542,675,496,653,455,649,416,650,375,647,358,606]),'left',
      {px:578,py:598,dx:16,r:.29+.075*sin(2.09*t)+.35*wave(waveL,1.75)+.23*ring(waveL,13,1.43)});
    part(sprite('armR',[866,379,955,332,949,195,1119,172,1127,411,1031,467,877,460,881,414]),'right',
      {px:872,py:416,dx:-4,r:.071*sin(2.04*t+.76)-.187*wave(waveR,1.85)+.275*ring(waveR,13,1.46)});
    part(sprite('house',[498,302,563,286,837,275,873,292,864,351,887,399,879,453,968,461,1012,531,943,621,940,694,970,734,944,803,940,900,568,901,580,750,580,568,518,556,497,491]),'house');
    part(sprite('roof',[522,253,651,232,654,179,741,166,790,222,887,241,869,279,795,292,551,297]),'cap',
      {px:688,py:276,dy:-4*max(0,sin(t*2.17))-69*wave(cap,1.08)-17*wave(hello,1),r:.011*sin(t*1.5)+.12*ring(cap,8.8,1.67)});
    lantern([744,311,774,308,770,341,732,337],lights);
    lantern([779,307,803,311,811,346,774,341],lights);
    lantern([730,342,769,346,761,407,716,401],lights);
    lantern([775,347,808,353,811,406,766,408],lights);
    if(opening>0){
      c.save();
      c.beginPath();c.moveTo(710,898);c.lineTo(709,756);c.bezierCurveTo(709,608,812,581,826,756);c.lineTo(834,898);c.closePath();
      c.clip();c.fillStyle='#855438';c.fillRect(697,618,149,285);
      c.fillStyle='#ffcf61';c.fillRect(700,654,126,245);
      c.fillStyle='#fff0ac';c.beginPath();c.ellipse(757,747,58,96,-.09,0,turn);c.fill();
      c.restore();
      part(sprite('door',[704,670,751,623,788,630,823,680,840,897,704,897]),'door',{px:832,py:851,sx:1-.89*opening});
    }
    hit('door',663,588,188,311);
  });
  part(sprite('frontHouse',[163,596,185,541,232,536,270,573,269,674,284,680,281,617,315,613,367,642,365,687,394,689,409,649,458,643,483,658,481,714,514,681,545,679,567,710,576,898,254,903,249,740,171,702]),'front',
    {px:396,py:901,dx:-39,dy:625,r:.022*sin(t*2.03)+.102*ring(age('front'),12,1.94),sy:1.17+.22*wave(age('front'),1.77)});
  part(sprite('rightHouse',[946,833,972,742,1006,634,1155,651,1246,754,1244,887,1130,898,943,900]),'right',
    {px:1012,py:901,dx:1,dy:625,sx:1.21,sy:1.36+.19*wave(right,1.95),r:.033*sin(t*1.87)+.124*ring(waveR,13,1.6)});
});
})();

// Four paper puppets. Joint positions are in the coordinates of each drawing.
(()=>{
const masks = {
  capKid: {
    leftFoot: [778,960,875,965,880,1210,847,1390,767,1390],
    rightFoot:[907,962,981,953,1025,1385,902,1385],
    shirt:[592,531,625,526,726,553,735,566,751,570,813,564,866,551,924,545,946,535,970,505,1040,476,1055,568,1057,599,1077,671,1004,685,1012,943,994,974,943,973,865,981,804,977,724,984,697,683,586,659,599,617,604,590],
    head:[605,116,1148,130,1148,358,975,369,952,541,928,551,864,561,812,574,743,578,678,450,597,396],
    waving:[103,8,322,8,515,371,524,478,614,586,612,616,555,614,120,324],
    arm:[1046,577,1194,490,1199,560,1049,606]
  },
  robot: {
    armL:[180,1034,364,851,397,845,404,952,380,989,313,1146,207,1152],
    armR:[857,813,967,807,1091,951,1060,1139,912,1150,916,1019,873,968],
    legL:[385,1170,432,1109,483,1081,558,1076,608,1115,640,1160,660,1340,601,1527,355,1513],
    legR:[683,1066,791,1060,884,1110,888,1540,648,1523,667,1297],
    neck:[554,688,709,676,715,820,553,834],
    torso:[327,796,545,783,560,819,592,827,657,814,691,811,705,816,736,774,904,775,871,835,884,941,916,1037,914,1080,862,1112,816,1085,773,1072,701,1077,670,1102,592,1102,561,1085,489,1093,465,1117,377,1126,375,962,385,899,341,866],
    dome:[359,318,465,316,484,345,533,351,562,309,608,312,626,360,661,365,725,323,793,319,825,730,705,713,692,693,558,701,546,748,371,751],
    tipL:[370,191,512,190,552,331,535,361,474,351,381,284],
    tipR:[629,182,783,202,745,307,672,374,622,367,602,328]
  },
  chroma:{
    legL:[475,847,586,850,592,939,612,998,468,997],
    legR:[596,937,624,914,651,850,701,840,743,1004,607,1003],
    armL:[360,605,576,607,547,782,539,802,412,815],
    armR:[681,635,810,625,833,653,842,669,848,687,808,814,707,791,687,670],
    coat:[572,600,673,602,718,823,704,873,653,856,558,860,504,857,541,783,562,687],
    head:[492,351,514,407,570,384,615,378,659,375,708,383,730,393,859,346,880,508,768,540,735,607,664,615,582,615,496,590],
    flags:[514,138,831,150,736,396,697,390,649,385,603,390,579,394],
    stick:[371,368,399,348,535,410,533,431,396,395],
    wheel:[140,205,474,202,446,364,414,374,406,457,298,533,177,485]
  }
};
masks.guards = {
  spearL:[423,475,548,467,557,1571,543,1622,514,1629,458,1630,457,1350,482,1291,452,1284],
  armL:[309,1366,461,1240,478,1271,483,1307,342,1432],
  legLL:[195,1460,288,1455,299,1604,294,1622,222,1630,203,1610],
  legLR:[279,1454,343,1438,402,1575,385,1620,307,1621],
  tunicL:[99,1339,161,1347,222,1353,306,1315,333,1360,345,1427,367,1447,310,1471,230,1479,191,1476,173,1455,159,1537,100,1537],
  headL:[59,1116,356,1129,327,1281,316,1322,294,1340,253,1357,184,1366,116,1351],
  spearR:[1159,443,1303,437,1302,974,1292,1595,1279,1605,1227,1600,1214,1307,1217,1242,1196,1228,1203,1190],
  armR:[1059,1237,1133,1232,1200,1192,1217,1200,1206,1242,1155,1284,1105,1294,1086,1291],
  legRL:[954,1371,1029,1373,1028,1433,1048,1514,1108,1532,1112,1609,1031,1620,993,1618,965,1570],
  legRR:[1022,1397,1099,1352,1223,1521,1216,1596,1109,1608,1091,1514,1040,1456],
  tunicR:[851,1445,859,1319,939,1236,1017,1181,1083,1224,1136,1359,1071,1377,1035,1388,990,1391,955,1394,923,1428],
  sleeveR:[1015,1140,1110,1145,1153,1214,1136,1239,1056,1193],
  headR:[856,905,1061,913,1093,1141,1051,1167,1036,1201,987,1233,923,1245,850,1199]
};
const {sin,cos,PI,exp,pow}=Math;
const pi2=2*PI;
function pulse(t, len){
  if(t>=len||t<0)return 0;
  const a=Math.min(1,t/.16),b=Math.min(1,(len-t)/.4);
  return a*a*(3-2*a)*b*b*(3-2*b);
}
function parts(draw,defs,options) {
  const a={};
  for (const key in defs) a[key]=draw(key,defs[key],options);
  return a;
}
// Hand-drawn little action strokes. All originate from the moving part, not the paper.
function rays(c,x,y,r,angle,amount,color) {
  if(!amount)return;
  c.save();c.translate(x,y);c.rotate(angle);
  c.lineWidth=5;c.lineCap='round';c.strokeStyle=color;c.globalAlpha*=amount;
  for(let i=-1;i<2;i++){
    c.save(); c.rotate(i*.48);c.beginPath();
    c.moveTo(r+amount*7,0);c.lineTo(r+amount*(i?32:44),i*3);c.stroke();c.restore();
  }
  c.restore()
}
registerScene(3575,1320,1580,'点点帽子，再碰一碰手臂',({c,t,sprite,part,group,age,hit})=>{
  const p=parts(sprite,masks.capKid);
  const salute=age('hat'), wave=age('hand'), spring=age('step');
  const h=pulse(salute,1.9),w=pulse(wave,2.25),k=pulse(spring,2.2);
  const step=k?sin(spring*pi2*1.75)*k:0;
  const wig=w?sin(wave*pi2*2.3)*w:0;
  const bop=sin(t*PI),bob=sin(t*pi2/4);
  const tilt=h?sin(salute*pi2*1.75)*h:0;
  const free=w?sin(wave*pi2*2.3+.9)*w:0;
  const hop=Math.abs(step)*35;
  const drift=sin(t*pi2/6)*7;
  group({dx:4,dy:139},()=>{
    hit('step',749,937,272,433);
    hit('hand',131,50,239,314);
    hit('hand',1035,467,174,179);
    hit('hat',655,173,452,280);
    hit('step',695,601,329,381);
    group({dx:drift,dy:-hop},()=>{
      part(p.leftFoot,'step',{px:833,py:968,r:.285*step+.021*bop,sy:1+.06*step});
      part(p.rightFoot,'step',{px:946,py:966,r:-.285*step-.022*bop,sy:1-.06*step});
      group({px:856,py:960,r:.015*bob-.054*step+.019*wig,sy:1+.02*bop+.035*k},()=>{
        group({px:604,py:598,r:.053*bob-.112*wig+.034*step+.024*tilt},()=>{
          part(p.waving,'hand');
          rays(c,308,178,113,-.5,w,'#d7a427');
        });
        part(p.arm,'hand',{px:1051,py:583,r:-.16*bop-.68*free-.4*w-.42*step});
        part(p.head,'hat',{px:847,py:541,dy:8,r:.022*cos(t*pi2/4)-.106*tilt+.022*wig});
        part(p.shirt,'step');
        rays(c,1079,249,77,-1.15,h,'#d18c64');
      });
    });
  });
});
registerScene(3577,1320,1560,'点身体跳舞，碰天线发信号',({c,t,sprite,part,group,age,hit})=>{
  const p=parts(sprite,masks.robot,{mode:'dark'});
  const dance=age('dance'),radio=age('radio');
  const d=pulse(dance,3.3),h=pulse(radio,2.8);
  const b=sin(t*pi2/3);
  const beat=d?sin(dance*pi2*1.65):0;
  const sway=d?sin(dance*pi2*.825):0;
  const flail=d?cos(dance*pi2*1.65+.45):0;
  const deep=d?cos(dance*pi2*3.3):0;
  const ring=h?sin(radio*pi2*3.2)*h:0;
  const bounce=-14*b-30*d+deep*33*d;
  const tilt=.014*sin(t*PI/2)+sway*d*.088;
  const shift=24*d*sway;
  group({dx:21,dy:-57},()=>{
    hit('radio',371,203,437,490);
    hit('dance',273,788,726,327);
    hit('dance',406,1100,465,387);
    // Spring legs compress to absorb the downbeat, one foot remaining planted.
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      const up=110*Math.max(0,s*beat)*d;
      const y=bounce+125*s*tilt;
      part(i?p.legR:p.legL,'dance',{
        px:i?759:511,py:1075,dx:shift-8-s*6,dy:y-8,r:-s*up*.0021,
        sy:1-(y+up-8)/400
      });
    }
    group({px:639,py:1063,dx:shift,dy:bounce,r:tilt},()=>{
      part(p.armL,'dance',{px:395,py:907,dx:6,r:.105*b+d*(.76+.72*flail)+.065*ring});
      part(p.armR,'dance',{px:873,py:872,dx:-7,r:-.093*b+d*(-.76+.72*flail)-.065*ring});
      const neckLift=30*h+7*ring+10*b;
      part(p.neck,'dance',{px:628,py:816,sy:1+neckLift/135});
      group({px:631,py:685,dy:-neckLift+3,r:.037*cos(t*PI/2)-.16*d*beat+.04*ring},()=>{
        for(let i=0;i<2;i++){
          const s=i?1:-1;
          const x=i?700:451,y=i?273:263;
          group({px:i?647:505,py:i?362:351,r:s*.066*b+s*.155*ring+beat*d*.15},()=>{
            part(i?p.tipR:p.tipL,'radio');
            if(h){
              c.save();c.strokeStyle=i?'#278ebe':'#dc4477';c.lineCap='round';
              for(let j=0;j<2;j++){
                const u=(radio*1.55+j/2+i/4)%1;
                c.globalAlpha=.86*h*(1-u);c.lineWidth=9-5*u;
                c.beginPath();c.arc(x,y,36+86*u,-2.59+s*.42,-.56+s*.42);c.stroke();
              }
              c.restore();
            }
          });
        }
        part(p.dome,'radio');
      });
      part(p.torso,'dance');
      if(d){
        c.save();c.globalAlpha*=d*.83;c.fillStyle='#fff1a6';
        const u=(dance*1.77)%1,x=503+282*u;
        c.translate(x,988-28*u);c.rotate(-.06);c.beginPath();c.ellipse(0,0,6,47,0,0,pi2);c.fill();c.restore();
      }
    });
  });
});
registerScene(3583,898,1110,'拨一拨彩色风车，点点小人',({c,t,sprite,part,group,age,hit})=>{
  const p=parts(sprite,masks.chroma);
  const wind=age('wind'),hop=age('hop'),flag=age('flag');
  const flying=pulse(wind,2.45),play=pulse(hop,2),flutter=pulse(flag,2);
  const spin=wind<2.45?pi2*4*(1-pow(1-wind/2.45,2.1)):0;
  const jumps=play?sin(hop*pi2*1.3)*play:0;
  const bob=sin(t*pi2/3),swing=sin(t*pi2/4);
  const run=flutter?flutter*sin(flag*pi2*3):0;
  const jump=Math.abs(jumps)*79;
  group({dx:-61,dy:37},()=>{
    hit('wind',144,210,303,328);
    hit('hop',366,602,470,355);
    hit('flag',502,173,292,404);
    group({dx:12*jumps,dy:-jump},()=>{
      part(p.legL,'hop',{px:561,py:850,r:.33*jumps});
      part(p.legR,'hop',{px:666,py:847,r:-.33*jumps});
      group({px:615,py:847,sy:1+.028*bob,r:.016*swing-.046*jumps},()=>{
        part(p.armL,'hop',{px:568,py:635,r:.1*bob+1.2*play+.42*jumps});
        part(p.armR,'hop',{px:685,py:663,r:-.085*bob-1.2*play+.42*jumps});
        part(p.coat,'hop');
        group({px:626,py:603,r:.044*cos(t*pi2/3)-.081*jumps+.05*run+.037*flying},()=>{
          part(p.flags,'flag',{px:642,py:382,r:.058*swing+.19*run+.06*flying});
          part(p.stick,'wind');
          c.save();c.lineWidth=4;c.strokeStyle='#302935';c.beginPath();c.moveTo(315,365);c.lineTo(441,379);c.stroke();c.restore();
          part(p.wheel,'wind',{px:315,py:366,r:.24*swing+spin});
          part(p.head,'flag');
          rays(c,620,210,76,-1.31,flutter,'#db3b60');
        });
      });
    });
  });
});
registerScene(3588,1090,1490,'点点两位小卫士，看他们敬礼',({c,t,sprite,part,group,age,hit})=>{
  const p=parts(sprite,masks.guards,{mode:'ink'});
  // The guard's hand travels with the pole. Solve the angle and reach of his
  // arm from two anchors so that the shoulder and wrist both remain joined.
  for (let i=0;i<2;i++){
    const id=i?'right':'left',other=i?'left':'right',sg=i?1:-1;
    const tm=age(id),reply=age(other)-.56;
    const u=pulse(tm,2.1),v=pulse(reply,1.2);
    const nod=u?u*sin(tm*pi2*1.74):0;
    const cheer=v?v*sin(reply*pi2*1.35):0;
    const still=sin(t*pi2/4+i*2.25);
    const [x,y,wx,wy,hx,hy]=i?[1089,1273,1231,1210,981,1211]:[340,1391,484,1272,227,1340];
    const lift=-(118*u+45*nod+46*v+15*cheer);
    const offset=8*still-12*nod;
    const dy=-6*still-13*u-6*nod;
    const dx=7*still+5*nod;
    const initial=Math.atan2(wy-y,wx-x),angle=Math.atan2(wy+lift-y-dy,wx+offset-x-dx);
    const reach=Math.hypot(wy+lift-y-dy,wx+offset-x-dx)/Math.hypot(wy-y,wx-x);
    group({dx:i?-300:4,dy:-253},()=>{
      hit(id,i?842:105,i?938:1129,i?356:270,i?665:492);
      hit(id,i?1172:412,505,134,1107);
      for(let j=0;j<2;j++){
        const foot=j?1:-1;
        const height=i?229:164;
        const stomp=Math.max(0,nod*foot)*42;
        part(p['leg'+(i?'R':'L')+(j?'R':'L')],id,{px:hx,py:i?1382:1462,dy,dx,sy:1-(dy+stomp)/height,r:dx/height-.08*nod});
      }
      group({px:x,py:y,dx,dy,r:angle,sx:reach},()=>part(i?p.armR:p.armL,id,{px:x,py:y,r:-initial}));
      part(i?p.spearR:p.spearL,id,{px:wx,py:wy,dx:offset,dy:lift,r:.016*still+.049*nod});
      group({dx,dy},()=>{
        if(i)part(p.sleeveR,id,{px:1021,py:1164,r:.039*still-.14*nod});
        part(i?p.tunicR:p.tunicL,id);
        part(i?p.headR:p.headL,id,{px:hx,py:hy,r:.039*still+.081*nod+.12*cheer});
        rays(c,hx,i?956:1166,58,-1.63,v,'#c5963d');
      });
    });
  }
});
})();

/* Head passes and a moving bus. Each mask follows one line in the original drawing. */
(()=>{
const {sin,cos,PI,abs,max,min,exp,floor,hypot}=Math, tau=2*PI;
const unit=x=>min(1,max(0,x)), arch=x=>4*x*(1-x), bump=(x,width)=>abs(x)<width?cos(PI*x/(2*width))**2:0;
const ping=(a,d=1)=>a>=0&&a<d?sin(PI*a/d):0;
function shade(c,x,y,rx,ry,alpha=.09){
 c.save();c.fillStyle='#735438';c.globalAlpha*=alpha;c.beginPath();c.ellipse(x,y,rx,ry,-.015,0,tau);c.fill();c.restore();
}
const field=[
 {id:'blue',x:264,y:774,scale:1.03,bx:345,by:746,crown:263,lift:50,hx:-28},
 {id:'cap',x:595,y:914,scale:1.23,bx:701,by:695,crown:444,lift:69,hx:40},
 {id:'star',x:1361,y:641,scale:1.13,bx:944,by:502,crown:160,lift:58,hx:12},
 {id:'pink',x:1021,y:937,scale:1.03,bx:1004,by:982,crown:673,lift:53,hx:32}
];
const players={
 blue:[149,245,497,245,540,529,541,631,459,639,468,657,475,688,477,719,446,742,399,739,397,672,384,648,356,669,336,685,335,723,327,747,298,753,228,759,133,647],
 cap:[544,582,589,507,652,470,702,461,732,437,778,433,793,486,821,520,825,545,826,576,846,605,842,655,785,657,781,701,618,701,611,652,540,653],
 star:[775,343,867,283,902,137,1118,139,1118,414,1033,518,861,514,855,433,843,406,775,405],
 pink:[902,767,954,652,1163,642,1166,723,1145,742,1137,750,1135,795,1104,853,1088,887,1079,954,1054,977,1005,977,998,967,981,981,943,984,916,966,921,914,904,846,914,814,911,780],
 left:[780,743,928,765,929,791,928,828,808,859,772,822],
 right:[1123,751,1177,686,1234,675,1253,718,1249,742,1112,816,1121,782],
 fan:[171,936,488,936,488,1102,171,1102],
 ball:[535,270,654,270,687,291,710,323,708,377,677,422,611,428,566,415,543,387],
 streak:[673,138,118,122],
 under:[529,400,565,423,610,432,647,430,711,412,721,435,695,451,632,457,529,442]
};
const base=field.map(f=>({x:f.x+f.hx,y:f.y-(f.by-f.crown)*f.scale-f.lift-67}));
const passLen=(x,y,b)=>.84+min(.56,hypot(x-b.x,y-b.y)/1350);
function flight(a,b,u,angle,extra=0){
 const room=Math.sqrt(max(0,a.y-95))+Math.sqrt(max(0,b.y-95));
 const h=min(275+extra,.24*room*room);
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u-h*arch(u),r:angle+(b.x>=a.x?1:-1)*(3.25+abs(b.x-a.x)/225)*u}
}
registerScene(3585,1600,1040,'点一个小伙伴，把球传给它',({c,t,sprite,part,group,age,count,last,state,hit})=>{
 const tex=k=>sprite(k,players[k],{threshold:k==='right'||k==='pink'?28:22});
 const ids=['blue','cap','star','pink','ball','fan'];
 const taps=ids.reduce((n,k)=>n+count(k),0);
 if(!state.squad)state.squad={taps:0};
 const s=state.squad;
 if(s.taps!==taps){
  const id=last(),choice=ids.indexOf(id),a=s.pos||{x:800,y:244,r:0};
  const receiver=choice>=0&&choice<4?choice:((s.next??0)+(choice===4?1:2))%4;
  s.taps=taps;s.pass={from:a,to:receiver,span:passLen(a.x,a.y,base[receiver]),id};
 }
 let phase=t+.1,origin=0,r0=0,ball,contacts=[9,9,9,9];
 const duration=1.42;
 if(s.pass){
  let k=s.pass,elapsed=age(k.id),u=unit(elapsed/k.span);
  origin=k.to;const p=flight(k.from,base[origin],u,k.from.r,35);
  r0=p.r;phase=elapsed-k.span;
  if(phase<0){ball=p;contacts[origin]=phase;s.next=origin}
 }
 if(!ball){
  const lap=floor(phase/duration),i=(lap+origin)%4,j=(i+1)%4,u=phase/duration-lap;
  // Keep angular phase continuous through all four contacts.
  const spin=k=>{let dx=base[(k+1)%4].x-base[k].x;return (dx>=0?1:-1)*(3.25+abs(dx)/225)};
  for(let k=0;k<lap%4;k++)r0+=spin((k+origin)%4);
  ball=flight(base[i],base[j],u,r0);
  contacts[i]=u*duration;contacts[j]=(u-1)*duration;s.next=j;
 }
 s.pos=ball;
 field.forEach((f,i)=>{
  const p=contacts[i],jump=abs(p)<.33?arch((p+.33)/.66):0;
  const land=bump(abs(p)-.39,.115),cheer=ping(age(f.id),.69);
  const swing=sin(t*2.65+i*1.7),squash=land*.115+.08*cheer;
  const lift=jump*f.lift;
  const tilt=(.032*swing+.103*cheer)* (1-jump)+.075*jump*(i%2?-1:1);
  const sx=f.scale*(1+.66*squash),sy=f.scale*(1-squash+.012*swing*(1-jump));
  const x=f.x+5*swing+tilt*(f.crown-f.by)*sy,y=f.y-lift;
  shade(c,f.x,f.y-2,112*f.scale-22*jump,14-4*jump,.085-jump*.043);
  group({px:f.bx,py:f.by,dx:x-f.bx,dy:y-f.by,sx,sy,r:tilt},()=>{
   hit(f.id,f.bx-99,f.crown+44,198,f.by-f.crown-48);
   if(i===3){
    const liftArm=.14*sin(4*t)+jump*.33+cheer*.6;
    part(tex('left'),f.id,{px:917,py:798,r:liftArm,dx:6});
    part(tex('right'),f.id,{px:1131,py:774,r:.05-liftArm*.82,dx:-5,dy:3});
   }
   part(tex(f.id),f.id);
  });
 });
 // The original drawing has one more onlooker peeping up at the bottom of the paper.
 const fan=ping(age('fan'),1.05);
 part(tex('fan'),'fan',{px:316,py:1102,dx:-61,dy:-43+9*cos(t*3.4)-6*fan,r:.028*sin(t*3.4)+.009*fan,sx:.96+.12*fan,sy:.96+.16*fan});
 const contact=max(...contacts.map(p=>bump(p,.185)));
 let xx=ball.x,yy=ball.y,bs=.875;
 const fly=s.pass?ping(age(s.pass.id),.57):0;
 if(contact>.01||fly>.01){
  let m=max(fly,contact);
  part(tex('streak'),null,{px:733,py:201,dx:xx-733+((xx<800)?102:-102),dy:yy-201-49,r:xx<800?.01:-1.36,sx:.55+.13*m,sy:.55+.13*m,a:m*.9});
 }
 group({px:625,py:352,dx:xx-625,dy:yy-352,sx:bs*(1+contact*.12),sy:bs*(1-contact*.085)},()=>{
  hit('ball',548,280,156,142);part(tex('ball'),'ball',{px:625,py:352,r:ball.r});
  if(!contact)part(tex('under'),null,{a:.4+.25*cos(t*6),dy:3});
 });
});
// Rigid chassis, suspended body, the two rotating wheels, and the cabin are
// deliberately separate. The cats can lean out without moving the wheel hubs.
const bus={
 hood:[82,1041,232,1043,268,1044,328,1037,396,1028,526,1013,657,1002,705,997,908,993,1069,997,1086,984,1133,1199,1172,1222,1170,1263,1145,1278,1138,1326,1036,1326,1024,1215,964,1177,910,1186,863,1238,875,1315,497,1320,494,1210,445,1177,377,1187,324,1234,318,1322,94,1325],
 front:[222,1065,222,543,367,439,443,441,446,459,499,458,507,480,371,485,273,581,268,1018,310,1030,316,1050],
 post:[492,469,558,462,557,600,562,721,565,1021,523,1031,516,805,516,676,512,593],
 rear:[943,440,963,434,978,480,1028,662,1088,996,1071,1007,1062,863,1015,710,969,548],
 driver:[285,945,332,837,479,833,484,1024,407,1033,300,1056],
 plume:[1168,1201,1218,1189,1222,1306,1173,1299],
 wheelL:[316,1290,327,1241,363,1203,421,1178,458,1185,493,1232,496,1309,472,1366,366,1386,318,1350],
 wheelR:[875,1251,886,1215,916,1184,967,1180,1007,1220,1021,1277,1015,1339,972,1366,911,1351,873,1303],
 peek:[321,561,420,566,487,601,519,635,523,705,519,806,425,781,325,690],
 pinkTail:[1064,906,1111,895,1145,887,1143,858,1092,786,1086,689,1152,688,1179,790,1203,908,1179,947,1069,963],
 rose:[824,714,844,620,880,579,947,577,991,621,1044,822,1067,920,1077,1005,1033,1002,1020,979,991,829,965,780,956,716,873,713,863,815,850,851],
 green:[660,765,686,649,711,601,797,596,830,697,846,785,878,1000,825,1003,801,889,785,841,786,788,712,788,709,855,697,924,687,946],
 blue:[554,781,589,698,655,699,672,806,691,929,708,1006,562,1018],
 plum:[695,932,710,867,707,798,773,785,784,831,838,1003,700,1007],
 coral:[855,851,879,794,869,709,961,707,969,782,993,822,1037,1005,876,1004],
 fish0:[626,459,647,455,661,499,706,508,702,548,609,548,603,507,632,495],
 fish1:[713,457,731,451,762,546,783,554,789,587,701,594,701,541,728,542],
 fish2:[786,449,803,444,829,504,866,508,861,570,783,557,782,521,801,512],
 roof:[436,450,480,386,531,355,603,337,697,367,862,389,943,407,955,439,717,456,498,472,440,472],
 curl:[842,385,877,329,955,321,1000,385,996,450,939,436,938,412,897,400,865,411],
 heart:[392,12,521,12,500,89,406,88],
 wing:[564,43,628,4,691,17,659,59,618,66,578,65],
 flower:[496,134,575,118,558,76,598,62,652,68,726,70,755,158,731,202,660,197,637,243,552,248,564,198,492,184],
 carrot:[753,156,790,146,811,116,965,111,959,237,790,217,763,227]
};
const landmarks=[
 [334,23,517,22,518,126,470,127,443,117,426,145,365,149,343,126],
 [42,881,162,881,192,906,193,1018,36,1016],
 [167,257,307,253,336,277,367,318,367,398,163,419]
];
const wobble=(a,f=13)=>a>=0&&a<3?sin(a*f)*exp(-2.55*a):0;
registerScene(3586,1600,1040,'点车轮加速，摸摸猫咪和气球',({c,t,sprite,part,group,age,count,state,hit})=>{
 const tex=k=>sprite(k,bus[k],{threshold:31});
 const go=age('drive'),amt=ping(go,2),boost=go<4?exp(-go*1.51):0;
 const ticks=count('drive');
 if(ticks!==state.ticks){state.offset=state.extra||0;state.ticks=ticks}
 state.extra=(state.offset||0)+(ticks?810*(1-boost):0);
 const km=t*177+state.extra;
 const zoom=.667,mid=783+107*cos(.61*t)-138*amt;
 // Short, moving strokes on the road and clouds borrowed from the snail drawing.
 for(let i=0;i<4;i++){
  let n=i%3,x=((111+i*498+km*.18)%1992)-190,y=[216,131,198,289][i]+22*cos(t*.72+i);
  const id='cloud'+i,a=age(id),sz=(i%2?.91:1.16)*(1+.17*ping(a,.9));
  const u=[432,120,268][n],v=[88,946,334][n];
  part(sprite('sky'+n,landmarks[n],{source:3578}),id,{px:u,py:v,dx:x-u,dy:y-v-55*ping(a,1.34),sx:sz,sy:sz,r:.04*sin(i+t)+.29*wobble(a),a:.84*unit((abs(mid-x)-145)/145)});
 }
 const ground=968;
 c.save();c.lineWidth=4;c.lineCap='round';c.strokeStyle='#8c6a3e36';c.beginPath();
 c.moveTo(58,ground-4);c.quadraticCurveTo(485,ground+7,888,ground-3);c.quadraticCurveTo(1254,ground-8,1542,ground);c.stroke();
 c.strokeStyle='#b68e4a68';c.lineWidth=4.1;
 for(let j=0;j<14;j++){
  const x=(j*117+km*zoom)%1638-60,y=ground+17+7*sin(j*5.3);
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+12,y+1.2,x+33+(j*31)%37,y-1.2);c.stroke();
 }
 c.restore();
 shade(c,mid-7,ground-7,385,14,.064);
 const travel=sin(km/30),bounce=travel*4+3*sin(km/15.2)-6*amt;
 group({px:643,py:1374,dx:mid-643,dy:ground-1374,sx:zoom,sy:zoom},()=>{
  // Normalise the photographed oval tyres before spinning around their hubs.
  for(const [key,x,y,sx,sy] of [['wheelL',403,1277,1.13,1],['wheelR',947,1271,1.19,1.08]]){
   group({px:x,py:y,dx:0,dy:1371-y-(key==='wheelL'?95:91),r:-km/(key==='wheelL'?95:91),sx,sy},()=>{
    hit('drive',x-72,y-74,144,148);part(tex(key),'drive')
   });
  }
  group({px:645,py:1109,r:.005*sin(km/54)+.014*wobble(go,8),dy:bounce},()=>{
   hit('drive',160,1063,940,106);
   // A flexible cord lets a balloon flutter independently when touched.
   const knots=[['heart',447,83,41,27],['wing',583,48,39,10],['flower',584,170,61,-3],['carrot',782,191,81,2]];
   for(const [i,[key,bx,by,drift,swirl]] of knots.entries()){
    const a=age(key),p=ping(a,1.12),dx=drift+28*sin(t*1.38+i)+89*amt+38*wobble(a,7),dy=swirl+8*sin(t*2.5+i)+11*amt-(i<=1?18:72)*p;
    c.save();c.strokeStyle='#352f36';c.lineWidth=4.4;c.lineCap='round';c.beginPath();c.moveTo(403,467);
    c.quadraticCurveTo(409+i*12+52*amt,287+i*41,dx+bx,dy+by);c.stroke();c.restore();
    const z=1+(i<2?.21:.13)*p;
    part(tex(key),key,{px:bx,py:by,dx,dy,sx:z,sy:z,r:.064*sin(t*2+i)+.4*wobble(a,11)+.12*amt});
   }
   part(tex('front'),'drive');part(tex('rear'),'drive');
   part(tex('driver'),'driver',{px:370,py:1035,r:.035*travel+.19*wobble(age('driver')),sy:1+.1*ping(age('driver'),1)});
   part(tex('peek'),'peek',{px:520,py:740,dx:-42*ping(age('peek'),1.57)+4,dy:9*sin(2*t),r:.061*cos(t*2.2)+.2*ping(age('peek'),1.45)});
   part(tex('post'),'drive');
   for(let i=0;i<3;i++){
    let k='fish'+i,x=[637,718,796][i],y=[458,452,446][i];
    part(tex(k),k,{px:x,py:y,r:-.16+.2*sin(4.04*t+i*.48)-.47*amt+.72*wobble(age(k),10.1),sy:1-.22*ping(age(k),.86)});
   }
   const tail=min(age('rose'),age('tail'));
   part(tex('pinkTail'),'tail',{px:1071,py:929,r:.13*sin(t*3.2)-.42*wobble(tail),dx:-5});
   const cats=[['rose',946,1001],['green',773,1005],['blue',623,1011],['coral',953,1001],['plum',762,1004]];
   cats.forEach(([key,px,py],i)=>{
    const p=age(key),j=ping(p,.91),v=sin(2.86*t+i*1.27),sx=1+.011*v-.04*j;
    const sy=1+.017*v+.193*j-.079*ping(p,.14)-.052*ping(p-.91,.21)+.031*wobble(go-.04*i);
    group({px,py,sx,sy,r:.013*v+.041*wobble(p)+.015*amt,dy:3},()=>{
     // The small cats in front cover these areas in the drawing.
     if(i<2){
      c.save();c.fillStyle=i===0?'#ff94b4':'#6dce84';c.beginPath();c.rect(830-165*i,635,197,368);c.clip();c.beginPath();
      if(!i)c.ellipse(936,888,87,224,0,0,tau);else c.ellipse(753,897,71,157,0,0,tau);
      c.fill();c.restore();
     }
     part(tex(key),key);
    });
   });
   part(tex('hood'),'drive');
   part(tex('plume'),'drive',{px:1166,py:1248,dx:12+travel*9+51*amt,sx:1+.47*amt,sy:1+.4*amt,a:.65+.29*travel});
   let q=age('roof');
   group({px:688,py:453,sy:1+.041*sin(2.5*t)+.23*ping(q,1.35)},()=>{
    part(tex('curl'),'roof',{px:947,py:425,r:.13*cos(3*t)+.5*wobble(q,12),dx:-4});
    part(tex('roof'),'roof');
   });
  });
 });
});
})();

// Three wide drawings. Masks and joints live in the coordinates of the original sheets.
(()=>{
const {sin,cos,PI,max,min,abs}=Math, tau=PI*2;
const pulse=(x,d=1)=>x>=0&&x<d?sin(PI*x/d):0;

function flecks(c,x,y,t,colours,n=10,reach=85){
 if(t<0||t>=1)return;
 c.save();c.translate(x,y); c.globalAlpha*=min(1,(1-t)*3);
 for(let k=0;k<n;k++){
  let r=tau*k/n,dx=(.7+sin(k*47)*.29)*reach;
  c.save();c.translate(sin(r)*dx*t,((cos(r)-1.2)*t+1.6*t*t)*reach);c.rotate(t*7+k);
  c.fillStyle=colours[k%colours.length];c.beginPath();c.moveTo(-3,-8);c.lineTo(4,-6);c.lineTo(2,7);c.lineTo(-4,6);c.fill();c.restore();
 }
 c.restore()
}
registerScene(3582,1480,962,'点点恐龙，拍拍小翅膀',({c,t,sprite,part,group,age,hit})=>{
 const P=(key,poly,id,tr)=>part(sprite(key,poly),id,tr);
 const growl=age('rex'),chomp=pulse(growl,1.6),walk=pulse(growl,2.4),stamp=age('sail'),hurry=pulse(stamp,2.5),gust=pulse(age('tree'),2.1);
 const green=['#56b999','#fbd13e','#99d2b9'];
 // Spotted canopy with its three hanging swings, each moving on its own hinge.
 group({px:0,py:0,sx:.94,sy:1.044},()=>{
  P('wood',[191,480,303,453,311,517,276,810,254,824,189,833],'tree');
  [[6,525,78,549,68,802,50,829,0,809],[79,544,135,552,132,764,96,825,54,811,71,739],[136,541,191,545,183,724,167,825,121,815,128,799,148,752],[311,477,387,493,366,569,354,810,350,832,281,824]].forEach((q,i)=>{
   const x=[48,99,162,351][i],y=[535,545,545,492][i],id='swing'+i;
   P(id,q,id,{px:x,py:y,r:(.036+.125*pulse(age(id),2)+gust*.038)*sin(2.8*t+i*.6)});
   hit(id,x-20,y+120,40,130)
  });
  P('leaves',[0,0,236,0,462,150,512,159,557,211,580,243,634,260,644,392,591,442,480,486,395,507,317,516,275,556,205,560,149,574,79,568,0,534],'tree',{px:5,py:2,sx:1.014+.018*sin(t)+gust*.024*sin(t*14),sy:1.008+.01*cos(t*1.8)+gust*.014*cos(t*13)});
  for(let i=0;i<6;i++){
   let v=(age('tree')-.08*i)/1.8;
   if(v>=0&&v<1){
    c.save();c.globalAlpha*=sin(PI*v);c.fillStyle=green[i%3];c.translate(400+i*35+sin(v*7+i)*54,380+445*v);c.rotate(v*6+i);c.beginPath();c.ellipse(0,0,9,20,0,0,tau);c.fill();c.restore()
   }
  }
 });
 // Ground strip and flowers are lifted separately from the photograph.
 group({px:0,py:935,dx:0,dy:27,sx:1480/1320,sy:1.22},()=>{
  P('ground',[0,834,103,851,251,814,355,831,372,805,417,821,458,831,510,849,610,848,692,846,792,838,974,846,1075,820,1156,847,1200,844,1248,842,1320,816,1320,939,0,939],'soil');
 });
 [[706,685,732,669,761,683,765,728,773,807,752,862,728,863,714,774,695,742],[778,697,799,666,819,665,821,695,848,698,851,740,826,777,814,854,783,861,777,788,755,757,764,721],[1208,620,1267,625,1275,742,1240,781,1230,886,1214,884,1209,755,1178,727,1183,681,1197,656]].forEach((p,i)=>{
  let x=[736,798,1223][i],y=[860,855,874][i],id='flower'+i;
  P(id,p,id,{px:x,py:y,dx:[30,28,167][i],dy:6,r:.09*sin(2.3*t+i)+.28*pulse(age(id),1.4)*sin(12*t),sy:1+.14*pulse(age(id),.8)});
  flecks(c,x+[30,28,167][i],y-175,age(id),['#ef7968','#ffcd59','#58bc95'],7,61)
 });
 // Green dino. Tilt its tail from the hip, move the legs in counterphase, hinge both jaws.
 group({dx:176-walk*39,dy:76-13*abs(sin(t*7.8))*walk},()=>{
  const nod=sin(t*2.2);
  for(let i=0;i<2;i++){
   const step=sin(7.8*t+i*PI);
   P('leg'+i,i?[1026,562,1059,569,1058,721,1072,763,1062,783,984,788,987,745,1012,745,1009,616]:[922,563,958,567,967,783,921,792,879,784,883,753,910,739,899,631],'rex',
   {px:i?1037:934,py:592,r:walk*step*.22,dy:-walk*max(0,cos(7.8*t+i*PI))*28})
  }
  P('tail',[1040,580,1085,467,1116,329,1134,116,1207,17,1246,21,1236,427,1200,561,1178,594,1150,618,1086,619],'tail',
   {px:1069,py:574,r:.055*sin(t*2.35)+.095*sin(t*8.4)*pulse(age('tail'),2)+walk*.036*sin(t*6)});
  group({px:963,py:595,r:.016*nod+chomp*.095,sy:1+.027*cos(2.2*t)+chomp*.055},()=>{
   P('claws',[824,489,888,546,849,647,838,690,825,695,819,653,782,674,779,641,744,623,757,598,776,606],'rex',{px:840,py:537,r:.08*nod+chomp*.31*sin(t*8)});
   P('back',[794,456,829,431,910,407,1038,409,1090,441,1098,488,1104,548,1070,596,998,606,931,597,869,580,801,532],'rex');
   const snap=.035*sin(t*3.3)+chomp*(.145+.195*cos(growl<1.6?growl*13:0));
   P('snout',[666,403,835,403,829,444,802,467,674,467],'rex',{px:816,py:453,r:snap*.65});
   P('mandible',[667,467,721,472,761,467,800,469,818,519,766,533,683,526,658,496],'rex',{px:806,py:510,r:-snap});
   hit('rex',665,401,177,138);
   if(chomp>0){
    c.save();c.strokeStyle='#52967c';c.lineWidth=5;c.lineCap='round';c.globalAlpha*=chomp;
    for(let j=-1;j<=1;j++){let z=14*abs(cos(t*6));c.beginPath();c.moveTo(638-z,465+j*20);c.lineTo(616-z*2,465+j*39);c.stroke()}
    c.restore()
   }
  })
 });
 // The little sailback steps on alternate feet and looks up.
 group({dx:51+32*hurry,dy:6-19*hurry*abs(cos(8*t))},()=>{
  for(let i=0;i<2;i++){
   const phase=t*8+i*PI;
   P('smallfoot'+i,i?[594,675,646,658,649,738,691,817,696,853,635,846,536,811,523,797,544,756,595,751]:[454,675,508,675,529,796,561,808,547,844,514,848,435,813,438,793,471,747],'sail',
   {px:i?615:496,py:696,r:hurry*.28*sin(phase),dy:-max(0,cos(phase))*hurry*32})
  }
  group({px:537,py:692,sy:1+.027*cos(t*2.7),r:.015*sin(t*2.7)+.044*sin(t*7)*hurry},()=>{
   P('fintail',[594,614,641,608,707,554,787,554,785,586,744,611,726,648,690,688,603,677],'sail',{px:612,py:648,r:.11*sin(t*3.15)+.23*hurry*cos(t*7)});
   P('fin',[448,595,446,539,498,481,548,452,616,458,641,516,620,595,648,630,622,680,583,712,546,721,487,700,454,656],'sail');
   P('chin',[371,568,402,547,424,558,435,583,458,582,492,624,475,670,394,673,364,653],'sail',{px:472,py:628,r:.072*sin(t*2.3)+hurry*.28});
  })
 });
 // Two dancing paint blots and the pterosaur on a separate flight path.
 const flutter=pulse(age('blot'),2.1);
 group({dx:-82+28*cos(t*1.65)+flutter*35,dy:43+16*sin(t*2.95)+flutter*83},()=>{
  P('blotl',[589,77,688,77,695,171,589,171],'blot',{px:681,py:117,sx:.76+.26*sin(9*t),r:.18*sin(8*t)});
  P('blotr',[687,32,797,32,797,134,755,148,691,150],'blot',{px:696,py:115,sx:.76+.26*sin(9*t),r:-.18*sin(8*t)})
 });
 const fly=pulse(age('fly'),2.45),flap=.34+.37*sin(4.6*t)+.27*fly*sin(11*t),bob=sin(4.6*t-1);
 group({px:930,py:159,dx:3+34*sin(t*1.45)-fly*185,dy:66+13*bob-fly*20,r:.034*sin(1.45*t)+fly*.086*sin(5*t)},()=>{
  P('wing1',[741,186,801,111,894,83,906,103,910,150,859,256,740,309],'fly',{px:906,py:126,r:flap,sy:1-.29*flap});
  P('wing2',[971,124,1008,99,1055,117,1122,340,1111,369,1058,371,1005,307,977,272,964,230],'fly',{px:973,py:128,r:-flap,sy:1-.29*flap});
  P('flyingfeet',[885,225,970,225,970,282,998,306,1000,340,883,344],'fly',{px:944,py:227,r:.105*sin(t*4)});
  P('flyingbody',[897,88,925,37,948,37,986,53,975,150,968,225,940,247,903,232],'fly');
  P('flyinghead',[819,0,1022,0,1022,42,961,58,926,48,815,24],'fly',{px:938,py:39,r:.067*sin(t*2.4)});
  hit('fly',875,16,125,222)
 });
 flecks(c,929,825,age('soil'),green);
});
registerScene(3584,1380,897,'点云朵变雨量，点小人跳水花',({c,t,sprite,part,group,age,count,hit})=>{
 const P=(key,poly,id,tr)=>part(sprite(key,poly),id,tr);
 const water=['#398acf','#6fc2d7','#9bd9e5'];
 const sunny=count('sun')%2, wind=sin(t*1.93)*6;
 const sunRise=pulse(age('sun'),1.3);
 P('sun',[0,40,14,27,51,28,51,16,90,21,89,28,111,20,156,73,164,197,25,200,0,108],'sun',{px:40,py:46,dx:-8,dy:-27,r:.04*sin(2*t)+sunRise*.16,sx:1+.46*sunny+.22*sunRise,sy:1+.42*sunny+.22*sunRise});
 hit('sun',0,0,128,147);
 const clouds=[[155,66,198,21,256,23,307,31,355,47,351,136,155,143],[361,122,395,35,577,33,599,126,523,138,506,178,437,165,371,158],[617,33,896,36,891,139,820,132,787,162,626,163],[897,27,1191,26,1188,149,902,147]];
 const pos=[305,563,856,1190],src=[252,479,756,1038];
 const active=i=>count('cloud'+i)%2!==sunny?0:1;
 const drop=sprite('drop',[340,362,29,34]);
 for(let i=0;i<4;i++){
  let x=pos[i]+sin(t*.75+i*1.7)*19,y=[103,98,91,97][i]+sin(t*1.9+i)*6;
  const id='cloud'+i,burst=pulse(age(id),1.1);
  for(let j=0;j<23;j++){
   let phase=(t*(.47+.094*sin(j*6721))+j*.6327+i*.197)%1;
   if(!active(i))continue;
   let dx=x+sin(j*6321+i)*139+wind+51*phase,dy=y+35+(810-y)*phase;
   part(drop,null,{px:355,py:379,dx:dx-355,dy:dy-379,r:-.12+sin(j)*.075,sx:.57+.27*abs(cos(j)),sy:.74+.21*sin(j),a:min(1,phase*7,(1-phase)*13)*.86});
  }
  P(id,clouds[i],id,{px:src[i],py:96,dx:x-src[i],dy:y-96+burst*17,sx:1+burst*.095,sy:1-burst*.16,a:active(i)?1:.6});
  hit(id,x-80,y-42,160,84)
 }
 // Grass strip repeated with the photographed black border excluded.
 for(let i=0;i<7;i++){
  P('grass',[285,827,513,821,527,860,528,882,285,892],'grass',{px:285,py:890,dx:214*i-285,dy:24+3*cos(i*2),sx:.924,sy:1.32+.14*cos(i*4),r:.02*sin(t*2+i)});
 }
 const kidTime=age('kid'),jump=pulse(kidTime,.88),jump2=pulse(kidTime-.88,.44),height=jump*jump*130+jump2*jump2*38;
 // Tree trunks bend slightly around their roots. The crowns follow the hinge.
 const trees=[
  [249,892,[166,376,192,378,207,405,287,893,200,899],[42,352,94,244,186,247,235,242,259,226,272,226,287,234,321,273,313,334,246,401,191,409,151,427,41,396],180,395,-54,16],
  [672,884,[566,547,632,544,710,694,743,777,754,786,777,869,578,882,533,693],[380,570,404,532,430,515,438,457,479,446,492,399,546,381,578,330,624,323,659,338,692,329,743,361,779,391,799,444,854,486,799,562,753,603,659,636,629,578,514,631,475,604,428,573,399,580],615,548,-26,29],
  [1068,861,[1038,384,1087,386,1145,588,1121,858,1004,860,997,747,1041,642],[953,347,975,279,1051,213,1121,214,1185,313,1162,391,1112,415,1089,443,1003,441,970,419],1067,422,129,57]
 ];
 trees.forEach(([x,y,trunk,crown,hx,hy,dx,dy],i)=>{
  const id='tree'+i,shake=pulse(age(id),1.72);
  group({px:x,py:y,dx,dy,r:.019*sin(1.9*t+i)+shake*.038*cos(t*11)},()=>{
   P('trunk'+i,trunk,id);
   P('crown'+i,crown,id,{px:hx,py:hy,r:.037*sin(2.6*t+.7*i)+.145*shake*sin(t*11-1.2),sx:1+shake*.04,sy:1+.012*cos(t*1.7)})
  });
  flecks(c,hx+dx,hy+dy-117,age(id),['#76b661','#d2c12d','#66bc7a'],11,130)
 });
 // Tiny flier's wings articulate separately, as does its sleepy purple neighbour.
 const soar=pulse(age('bird'),2.8);
 group({px:394,py:241,dx:48+cos(t*1.7)*52-soar*171,dy:3+sin(t*3.4)*15+soar*128,r:.126*cos(t*1.7)},()=>{
  let flap=.36*sin(t*11.5);
  P('topWing',[388,170,458,171,474,175,486,202,445,230,405,233],'bird',{px:417,py:226,r:flap,sy:.81+.24*cos(t*11.5)});
  P('lowWing',[392,262,438,255,479,288,450,313,391,312],'bird',{px:418,py:258,r:-flap,sy:.81+.24*cos(t*11.5)});
  P('flight',[308,251,337,230,356,207,373,197,412,217,450,219,532,185,541,258,534,270,502,292,461,261,416,262,364,277],'bird');
  hit('bird',325,201,151,77)
 });
 const spin=pulse(age('moth'),2.35);
 P('moth',[651,167,838,168,830,326,720,325,648,304],'moth',{px:752,py:246,dx:107+54*sin(t*1.5)+spin*185,dy:41+23*cos(t*2.9)+spin*115,r:.15*sin(t*5)+spin*1.5,sx:.89+.17*sin(t*9)});
 // A curved splash, a second smaller bounce, then the shoes land.
 const kidX=83+22*jump;
 group({px:813,py:838,dx:kidX,dy:26-height,r:.037*sin(t*2.8)+.16*jump,sx:1.12,sy:1.12+.022*cos(3*t)-.14*pulse(kidTime-.79,.18)},()=>{
  P('kidArmL',[739,757,749,744,778,731,794,744,768,758,767,781,747,782],'kid',{px:783,py:745,r:jump*1.05+.17*sin(3*t)});
  P('kidArmR',[821,720,911,727,910,779,870,780,860,749,819,739],'kid',{px:824,py:733,r:-jump*.8+.28*cos(3*t)});
  P('kidLegL',[788,790,815,791,811,842,793,846,781,839],'kid',{px:803,py:800,r:.48*jump});
  P('kidLegR',[819,796,845,793,859,838,840,850,821,844],'kid',{px:833,py:800,r:-.78*jump});
  P('kidDress',[788,761,784,732,797,718,822,711,837,757,872,787,852,815,797,809,771,789],'kid');
  P('kidHead',[690,652,713,614,742,603,764,617,778,598,820,578,849,600,849,626,834,649,842,687,824,690,807,711,789,727,766,721,735,722,710,668],'kid',{px:793,py:714,dy:4,r:.086*cos(2.1*t)+.13*jump});
  hit('kid',721,605,167,243)
 });
 for(let i=0;i<2;i++){
  let d=(kidTime-[.79,1.24][i])/.68;
  flecks(c,898,852,d,water,12,i?69:121);
  if(d>0&&d<1){c.save();c.lineWidth=5;c.strokeStyle='#64b8df';c.globalAlpha*=1-d;c.beginPath();c.ellipse(898,863,(i?95:135)*d,19*d,0,0,tau);c.stroke();c.restore()}
 }
 flecks(c,496,858,age('grass'),water,13,88)
});
registerScene(3587,1320,858,'点蜡烛许愿，点蛋糕上色',({c,t,sprite,part,group,age,count,hit})=>{
 const P=(key,poly,id,tr)=>part(sprite(key,poly,{mode:'ink'}),id,tr);
 const icing=['#fd9d94','#f6c05c','#84d3c1','#bda0ec','#91c6eb','#f49dba'];
 const out=count('wick')%2===1,wish=age('wick');
 const tiers=[
  [467,255,486,254,530,237,573,209,592,269,517,302,475,314],
  [436,320,471,314,518,301,590,271,624,254,645,238,661,314,608,332,552,355,485,381,447,386],
  [379,388,448,387,486,381,551,356,611,332,665,314,719,293,754,277,766,286,793,425,750,435,700,441,628,442,588,445,505,456,450,462,394,468],
  [347,471,400,468,493,458,586,445,632,442,708,440,784,428,830,417,895,393,900,425,895,487,830,502,757,515,670,522,578,531,478,537,353,535],
  [316,534,472,537,574,532,704,521,807,508,896,487,960,468,974,548,972,599,885,620,778,640,673,658,543,681,463,685,392,681,328,672],
  [230,681,253,672,281,668,356,675,409,682,473,684,549,681,602,673,722,652,856,627,968,600,1017,588,1051,575,1067,634,1067,734,1052,823,254,823,235,771,228,722]
 ];
 const fillPaths=[
  'M468 260 Q524 246 572 214 L577 239 Q560 238 557 251 T534 262 Q505 288 488 279 L471 284Z',
  'M437 320 Q534 306 644 239 L649 270 Q646 311 617 298 Q604 296 574 319 Q551 337 531 329 Q521 326 504 340 Q483 356 468 338 Q464 329 450 343 L441 343Z',
  'M380 388 Q453 393 495 378 Q537 365 602 335 L753 278 Q767 287 772 316 Q777 351 745 375 L696 414 Q671 424 646 360 Q634 335 616 363 L592 399 Q566 438 537 407 Q520 380 504 397 Q481 450 452 420 Q435 404 418 419 Q399 435 385 420Z',
  'M347 471 Q469 460 586 445 Q785 443 894 393 L898 438 L870 459 L792 466 Q767 496 734 465 L690 463 Q636 491 581 483 Q470 493 437 505 Q402 495 390 499 L349 507Z',
  'M316 535 Q708 551 960 468 L966 510 Q940 487 928 547 Q896 572 877 523 Q858 509 874 565 Q857 578 831 541 Q815 495 801 569 Q761 585 749 533 Q735 526 727 578 Q687 542 661 583 Q621 630 599 582 Q579 547 553 582 Q523 611 510 581 Q497 543 467 576 Q431 602 396 583 Q378 573 360 582 Q329 600 320 583Z',
  'M230 681 Q263 662 328 672 Q470 695 591 676 L895 618 L1050 575 Q1031 694 1019 638 Q994 699 980 636 Q927 614 926 683 Q892 716 892 653 Q867 684 851 647 Q835 638 845 683 Q818 726 804 650 Q734 683 727 698 Q694 748 691 691 Q665 661 651 724 Q616 765 610 699 Q600 668 586 737 Q559 767 556 705 Q531 668 529 740 Q512 762 487 711 Q459 683 468 764 Q448 789 431 721 Q404 670 424 766 Q384 779 379 697 Q342 680 371 750 Q329 776 338 703 Q317 727 322 742 Q291 753 285 690 Q264 674 260 735 Q242 768 230 705Z'
 ];
 const bounce=max(...tiers.map((_,i)=>pulse(age('layer'+i),.65)));
 const eyelets=[[477,218],[502,198],[528,186]];
 group({px:638,py:831,dy:37,r:.0045*sin(1.85*t)+bounce*.017*sin(t*16),sy:1+.005*cos(2*t)+bounce*.025},()=>{
  tiers.forEach((q,i)=>{
   let id='layer'+i,taps=count(id);if(!taps)return;
   c.save();c.beginPath();c.moveTo(q[0],q[1]);for(let n=2;n<q.length;n+=2)c.lineTo(q[n],q[n+1]);
   c.closePath();c.clip();
   let centerX=(q[0]+[572,640,790,900,969,1066][i])/2,centerY=[257,314,362,467,570,706][i];
   const d=Math.min(1,age(id)/.55);
   c.beginPath();c.arc(centerX,centerY,600*(1-(1-d)**3),0,tau);c.clip();
   c.fillStyle=icing[(i+taps-1)%icing.length];c.globalAlpha*=.32;c.fillRect(206,190,880,642);
   c.globalAlpha*=1.95;
   if(typeof Path2D!=='undefined')c.fill(new Path2D(fillPaths[i]));
   c.restore()
  });
  P('cake',[218,675,319,651,293,464,380,460,358,371,423,372,423,310,463,305,440,246,497,244,547,219,577,197,597,260,654,224,676,293,764,261,796,324,804,412,907,378,917,464,974,453,994,584,1049,569,1083,634,1070,823,220,823],null);
  [[464,245,110,48],[437,295,209,59],[384,353,395,78],[350,432,541,79],[318,518,652,111],[233,638,824,179]].forEach(([x,y,w,h],i)=>hit('layer'+i,x,y,w,h));
  // Topmost overlapping cream belongs to the layer whose outline it follows.
  hit('layer5',975,599,78,41);hit('layer4',886,484,71,43);
  hit('layer3',798,410,89,39);hit('layer2',672,307,89,62);
  P('candles',[476,222,495,213,504,218,500,204,519,197,528,216,530,198,544,188,560,222,505,250,481,256],'wick');
  eyelets.forEach(([x,y],i)=>{
   if(!out){
    let f=sin(t*8+i)+.6*cos(t*15-i*3),r=35+f*3;
    let glow=c.createRadialGradient(x,y-14,0,x,y-14,r);
    glow.addColorStop(0,'rgba(255,165,43,.84)');glow.addColorStop(.27,'rgba(255,203,69,.68)');glow.addColorStop(1,'rgba(255,216,66,0)');
    c.fillStyle=glow;c.fillRect(x-r,y-r-14,r*2,r*2);
    P('wick'+i,[[464,183,490,187,489,215,465,221],[488,165,512,165,519,198,493,204],[517,151,542,150,543,187,523,194]][i],'wick',
    {px:x,py:y,r:.11*f,sx:1.12,sy:1.22+.083*f})
   }else if(wish<1.65){
    c.save();c.globalAlpha*=.6*(1-wish/1.65);c.lineWidth=2;c.lineCap='round';c.strokeStyle='#92725f';c.beginPath();
    for(let j=0;j<31;j++){let u=j/30;c.lineTo(x+sin(u*7+t*5+i)*7,y-94*wish*(.34+u*.66))}
    c.stroke();c.restore()
   }
  });
  hit('wick',420,102,172,147);
  hit('layer0',494,242,80,47);
  P('acrobat',[1045,573,1105,528,1125,575,1121,598,1156,615,1197,664,1211,790,1138,805,1079,795,1076,657,1075,602,1062,582],'acrobat',{px:1051,py:577,r:-.067+.056*sin(t*2.5)+.17*sin(7*t)*pulse(age('acrobat'),2.5)});
  hit('acrobat',1083,586,125,202);
 });
 // The little dog bounces underneath its present. Tapping the box opens a shower of colour.
 let gift=pulse(age('gift'),1.35),dog=age('dog'),hop=(pulse(dog,.66)+.67*pulse(dog-.66,.45)+.39*pulse(dog-1.11,.3))**2;
 group({px:120,py:827,dx:19*hop,dy:40-90*hop,r:.024*sin(t*2.7)-.1*hop},()=>{
  P('dog',[57,755,156,759,168,724,208,724,218,811,199,823,60,823],'dog');
  P('gift',[71,590,153,590,160,699,159,767,65,746],'gift',{px:127,py:753,dy:-125*gift,r:.045*cos(t*2.2)+.23*gift});
  hit('gift',67,602-125*gift,85,145);hit('dog',53,755,150,67)
 });
 flecks(c,113,580,(age('gift')-.26)/1.25,icing,21,115);
 if(out&&wish<3){
  flecks(c,514,217,wish/1.64,icing,23,137);
  for(let i=0;i<58;i++){
   let p=(wish-.62*((i*.58)%1))/2.3;
   if(p<0||p>=1)continue;
   const x=656+sin(i*234)*620+32*sin(p*9+i),y=-40+p*p*944;
   c.save();c.translate(x,y);c.rotate(9*p+i);c.globalAlpha*=min(1,(1-p)*7);c.fillStyle=icing[i%6];c.fillRect(-4,-9,9,19);c.restore()
  }
 }
});
})();

// The vegetable court • each silhouette is cut on its original marker outline.
// Dancers are planted at their feet. The two fan shafts turn from the hands.
(()=>{
const cuts={
 tea:'108 51 89 31 93 25 106 36 108 15 117 13 119 33 129 26 134 31 118 49 141 54 154 68 155 90 149 106 161 113 179 109 183 91 196 90 200 111 214 110 218 148 210 157 147 159 151 185 124 188 126 213 133 218 126 225 117 220 116 190 107 189 105 211 110 222 101 227 94 225 97 190 83 187 82 162 72 151 76 139 69 131 71 117 84 113 74 90 74 69 80 52',
 fanL:'266 79 291 67 301 66 292 35 294 26 304 26 310 36 315 22 325 23 325 33 337 27 348 32 332 55 324 68 347 77 361 95 366 122 362 146 346 162 365 169 358 185 344 177 346 192 318 203 319 237 306 246 297 243 284 244 282 232 288 208 251 211 269 169 274 155 259 128 255 107 260 88 242 90 234 106 218 115 224 81 237 70 247 79',
 fanLstick:'323 211 409 89 397 78 389 53 393 29 403 11 410 0 509 0 519 19 514 39 500 65 478 84 448 96 425 91 344 204',
 fanR:'759 157 766 124 779 105 793 98 797 88 779 57 790 52 801 64 801 40 811 40 818 66 834 52 841 58 824 93 888 85 900 101 905 122 889 132 874 124 876 152 863 187 881 227 856 234 855 260 845 266 836 254 833 266 822 264 828 238 803 233 792 212 772 203 770 184',
 fanRstick:'798 237 709 96 675 97 654 89 646 77 636 48 637 11 647 0 730 0 746 23 750 54 735 79 724 87 807 230',
 cushion:'665 278 680 269 692 267 707 260 741 253 755 237 797 250 786 268 759 287 701 322 676 299',
 seat:'421 234 385 166 388 143 405 137 431 167 449 179 578 171 601 181 620 219 628 249 568 262 486 264 428 267',
 king:'423 239 437 184 422 180 416 140 426 119 441 109 454 111 468 94 465 48 478 46 495 63 507 40 522 36 526 0 544 0 545 12 554 2 568 5 557 37 565 47 575 55 593 44 599 48 595 67 609 61 616 73 601 108 623 123 628 159 614 177 587 182 599 255 529 256 522 281 495 274 493 249 449 246',
 queen:'612 115 629 99 625 82 597 29 613 18 621 25 630 15 640 57 651 86 651 94 669 94 684 100 696 118 700 162 700 182 723 208 758 232 749 247 705 262 695 259 692 268 668 276 657 269 646 255 627 215 624 203 604 199 603 193 622 188 618 172 625 157 626 142 620 126',
 guardA:'957 94 966 84 960 68 963 47 974 28 999 23 1024 25 1049 41 1053 64 1037 104 1013 137 1019 166 1033 178 1027 195 1019 199 1015 221 1017 243 1010 252 982 249 980 242 986 223 979 217 980 176 962 156 959 211 944 224 948 150 931 146 943 126 935 107 952 85',
 guardB:'1079 81 1096 95 1092 74 1111 86 1089 41 1102 40 1123 73 1127 33 1136 35 1138 80 1156 54 1167 58 1150 87 1174 71 1179 78 1140 125 1147 164 1164 170 1160 189 1150 194 1141 215 1144 243 1134 247 1123 235 1113 242 1106 236 1118 215 1105 204 1107 172 1091 165 1086 238 1078 239 1078 141 1060 136 1067 119 1063 102',
 guardC:'1189 91 1198 58 1207 47 1238 40 1261 54 1272 75 1266 100 1235 141 1239 164 1260 175 1252 191 1243 192 1236 224 1241 243 1233 249 1222 241 1222 227 1216 245 1204 242 1210 218 1206 203 1208 173 1195 171 1194 234 1183 237 1182 150 1165 145 1175 127 1168 115',
 guardD:'1198 237 1216 251 1213 269 1239 259 1260 261 1264 284 1250 327 1264 341 1256 349 1249 370 1253 389 1224 393 1225 366 1218 351 1205 345 1206 389 1195 390 1189 300 1175 293 1185 273 1176 259',
 guardE:'1199 416 1214 430 1206 403 1213 399 1227 412 1227 392 1251 392 1250 413 1261 400 1271 405 1264 423 1274 415 1285 426 1259 449 1273 480 1288 488 1282 504 1275 506 1270 536 1281 566 1264 570 1255 545 1255 566 1240 569 1244 537 1233 525 1227 505 1212 495 1216 564 1203 563 1198 479 1181 476 1189 456 1180 437',
 green:'50 345 23 288 29 276 43 284 42 247 56 245 67 268 73 230 82 228 89 266 103 240 117 247 108 279 127 266 134 278 95 334 107 316 127 321 119 343 98 354 89 390 84 402 86 428 72 430 68 401 63 430 47 431 52 397 39 378 31 365 36 353',
 sweep:'167 360 163 299 176 296 187 310 206 301 214 309 188 357 209 368 219 399 216 416 227 395 240 398 210 504 262 551 255 559 238 552 241 567 201 572 177 567 176 557 157 565 142 556 158 542 148 537 151 514 123 508 130 485 121 473 128 460 124 445 136 438 149 442 135 392 131 371 149 359',
 dancerA:'341 349 344 314 361 305 377 313 369 283 380 277 389 285 393 263 401 260 410 286 418 278 425 294 410 308 421 313 439 307 453 323 444 354 435 353 431 332 429 378 446 435 404 441 396 464 406 471 402 478 392 477 386 474 375 476 385 443 341 443 359 383 352 343 343 355',
 dancerB:'281 618 272 589 279 568 300 556 303 552 288 520 298 517 307 523 306 509 321 506 328 522 338 513 346 524 329 553 351 564 359 590 347 624 376 708 356 719 322 702 320 726 296 729 297 704 258 718 242 703 273 651',
 dancerC:'73 749 73 706 87 682 96 680 87 649 96 643 107 648 117 637 129 649 146 643 154 657 134 683 152 698 158 719 142 759 158 808 198 846 147 865 48 867 18 844 58 798',
 dancerD:'741 359 737 334 752 314 770 309 757 286 771 277 784 285 802 277 810 288 791 306 813 316 822 344 810 393 820 474 795 475 791 491 766 493 762 478 742 474',
 dancerE:'759 563 768 548 791 541 778 511 787 504 800 508 805 495 823 497 832 508 815 542 845 554 876 547 887 566 855 571 885 579 886 595 871 599 853 586 848 628 862 678 898 715 891 726 811 729 796 733 790 700 778 674 777 628 762 587 740 598 727 585 759 573 734 566 729 546',
 singer:'921 328 919 301 938 279 928 230 942 228 951 242 968 236 981 246 963 275 984 282 994 299 989 340 993 369 981 378 982 398 965 397 974 410 967 419 929 415 935 399 925 397 931 344',
 captain:'525 595 509 560 509 536 518 506 547 483 578 487 597 501 608 539 602 566 575 595 591 612 578 622 580 644 593 652 583 684 570 698 558 682 547 684 545 711 534 718 526 705 534 672 534 630',
 spear:'618 585 619 569 637 540 656 572 671 610 659 616 647 612 646 693 629 695 630 597',
 staff:'371 889 391 853 389 795 401 765 419 756 413 701 427 694 434 704 445 691 452 699 450 710 463 708 453 739 444 752 462 770 469 791 475 800 495 767 484 738 495 714 519 701 538 710 546 772 532 803 511 803 511 763 482 817 487 831 472 846 458 881 460 889',
 minister:'916 676 913 652 924 631 942 622 920 591 926 584 947 596 956 575 969 584 974 605 986 590 995 606 981 621 1006 633 1019 677 1002 689 1014 698 1023 689 1039 708 1032 753 1016 785 1025 802 1007 816 1037 845 1098 861 1098 871 993 880 948 881 907 878 884 853 925 807 904 796 906 775 897 748 908 708 933 686',
 lute:'984 407 996 395 1011 404 1028 393 1032 389 1024 342 1037 338 1045 347 1055 334 1062 348 1074 346 1054 391 1093 405 1097 394 1113 395 1113 410 1097 417 1073 407 1079 436 1063 471 1091 499 1140 522 1125 540 1040 565 1014 548 1008 519 992 501 998 469 1011 462',
 flute:'1146 690 1148 664 1169 651 1156 597 1167 591 1176 597 1189 591 1194 603 1206 597 1209 615 1196 649 1232 659 1234 648 1244 650 1248 665 1239 674 1215 671 1216 697 1238 701 1235 713 1213 715 1212 729 1259 763 1276 785 1269 800 1242 816 1212 828 1197 817 1167 776 1160 739 1151 718 1122 713 1122 697 1149 697'
};
const {sin,cos,PI,min,max,exp}=Math;
for(const id in cuts)cuts[id]=cuts[id].split(' ').map(Number);
// Wax crayon checks, slightly out of register, echo the child's original floor.
const backdrop=()=>{
 const tile=document.createElement('canvas');tile.width=1380;tile.height=899;
 const g=tile.getContext('2d');g.translate(30,5);g.fillStyle='#fff9ef';g.fillRect(-30,-5,1380,900);
 let seed=93;const rnd=()=>((seed=(seed*48271)%2147483647)/2147483647);
 function curve(path,color,width){
  g.beginPath();g.moveTo(path[0],path[1]);for(let i=2;i<path.length;i+=2)g.lineTo(path[i],path[i+1]);
  g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function grid(step,w,shift,color,alpha){
  for(let vertical=0;vertical<2;vertical++){
   for(let i=-2*step;i<(vertical?1430:940);i+=step){
    const pts=[],offset=(rnd()-.5)*.09*step,lean=(rnd()-.5)*.025;
    for(let j=-100;j<1501;j+=40){
      const k=i+offset+lean*j+(vertical?j*.026:shift*j/1320)+1.4*rnd();
      if(vertical)pts.push(k,j);else pts.push(j,k);
    }
    g.globalAlpha=alpha+rnd()*.09;curve(pts,color,w);
    for(let n=0;n<22;n++){
     let a=(rnd()-.5)*(w+3);g.globalAlpha=.08+.16*rnd();
     curve(pts.map((v,i)=>v+(i%2===+vertical?0:a+rnd()*2)),n%3?color:'#fff',rnd()*1.7+.6);
    }
   }
  }
 }
 grid(93,45,48,'#f38a17',.48);
 g.save();g.beginPath();g.moveTo(-32,-7);g.lineTo(1355,-6);g.lineTo(1355,217);g.lineTo(-32,184);g.closePath();g.clip();
 g.fillStyle='#fffcea';g.globalAlpha=1;g.fillRect(-32,-6,1386,240);
 grid(19,11,19,'#efa91f',.69);g.restore();
 g.globalAlpha=.85;curve([-30,184,495,191,893,207,1352,218],'#b97732',2.6);
 g.save();g.beginPath();g.moveTo(483,227);g.quadraticCurveTo(477,486,342,904);g.lineTo(766,904);
 g.quadraticCurveTo(674,456,701,231);g.closePath();
 g.globalAlpha=1;g.fillStyle='#fffce5';g.fill();g.strokeStyle='#614231';g.lineWidth=3.8;g.stroke();g.clip();
 g.globalAlpha=.56;
 for(let y=237;y<962;y+=73)for(let x=300;x<830;x+=64){
  let a=rnd()*6,rx=x+14*rnd(),ry=y+25*rnd(),pts=[];
  for(let j=0;j<78;j++){let k=j*.45;pts.push(rx+k*cos(a+j*.155)+rnd(),ry+k*sin(a+j*.155)+rnd())}
  curve(pts,'#eccf43',4.5+rnd()*3);
 }
 g.restore();g.globalAlpha=1;return tile;
};
const tree=[
 ['guardA',997,241],['guardB',1127,236],['guardC',1225,236],['guardD',1239,386],['guardE',1249,558],
 ['tea',113,219],['green',68,425],['sweep',178,529],['dancerA',393,468],['dancerB',313,717],
 ['dancerC',112,845],['dancerD',777,480],['dancerE',811,723],['singer',950,405],
 ['captain',558,692],['staff',428,886],['minister',957,870],['lute',1055,551],['flute',1204,811]
];
const swell=(x,len)=>x>=0&&x<len?sin(PI*x/len)**2:0;
const tilt=(x,speed=7)=>x>=0&&x<4?sin(x*speed)*exp(-x*1.3):0;
registerScene(3581,1380,897,'点国王一起跳舞，点乐手演奏',({c,t,sprite,part,group,age,state,hit})=>{
 if(!state.stage)state.stage=backdrop();
 c.save();c.drawImage(state.stage,0,0);c.translate(30,5);
 const piece=(k,id,pose)=>{
   const raw=['cushion','seat','fanLstick','fanRstick','dancerA','dancerB','queen'].includes(k);
   part(sprite(k,cuts[k],{mode:raw?'raw':'court'}),id,pose);
 };
 const royal=age('king'), music=min(royal,age('lute'),age('flute'),age('singer'));
 const dance=swell(music,3.3),beat=t*4.65;
 const notes=sprite('note',[892,368,909,368,924,408,893,410],{mode:'court'});
 const pair=sprite('pair',[1050,640,1085,640,1094,686,1049,687],{mode:'court'});
 const musicNote=(x,y,n,a,id)=>{
  const one=n%2===0,px=one?909:1073,py=one?392:661;
  const q=(t*.72+n*.237)%1;
  part(one?notes:pair,id,{px,py,dx:x-px+(22+a*11)*sin(5*q+n),dy:y-py-q*(68+a*38),r:sin(6*q+n)*.18,a:Math.pow(sin(q*PI),.58)*(.64+.36*a),sx:.76+a*.38,sy:.82+a*.4});
 };
 // The queen stands just right of the gutter.
 c.save();c.beginPath();c.moveTo(585,183);c.lineTo(704,195);c.lineTo(733,265);
 c.lineTo(567,270);c.fillStyle='#cd873c';c.fill();c.strokeStyle='#55341e';c.lineWidth=3;c.stroke();c.restore();
 piece('seat',null,{px:571,py:215,dx:17,dy:12,sx:1.11});
 for(let side of ['fanL','fanR']){
  const left=side==='fanL',k=left?1:-1,a=age(side),px=left?304:840,py=left?235:249;
  const fly=swell(a,1.5),reaction=swell(royal-.16,1.8);
  group({px,py,dy:10-15*fly,dx:left?-8:36,r:.024*sin(beat*.54+k)+k*(.1*reaction+.22*tilt(a))},()=>{
   piece(side,side);
   group({px:left?351:788,py:left?172:199,
     r:k*(.071*sin(beat*.59)+.24*tilt(a)+.08*reaction),dy:-6},()=>{
      c.save();c.translate(left?458:688,0);
      c.beginPath();c.moveTo(-46,3);c.quadraticCurveTo(-4,-25,49,3);
      c.lineTo(48,5);c.lineTo(-46,5);c.fillStyle='#53bf69';c.fill();
      c.beginPath();c.moveTo(-46,3);c.quadraticCurveTo(-4,-25,49,3);c.lineWidth=3.5;c.strokeStyle='#18331a';c.stroke();
      c.restore();
      piece(side+'stick',side);
    });
  });
 }
 piece('cushion','queen',{px:701,py:277,dx:58,dy:2,sx:.88,sy:.79});
 group({px:665,py:265,dx:59,dy:10-22*swell(age('queen'),1.13),r:.024*cos(beat*.5)+.23*tilt(age('queen'))-.11*swell(royal-.18,.86)},()=>{
  c.save();c.beginPath();c.moveTo(613,115);c.quadraticCurveTo(605,139,618,172);
  c.strokeStyle='#252033';c.lineWidth=4;c.stroke();c.lineTo(640,175);c.lineTo(635,111);
  c.fillStyle='#f1f1f9';c.fill();c.restore();
  piece('queen','queen');
 });
 const lift=swell(royal,1.35),pop=tilt(royal,11);
 piece('king','king',{px:516,py:244,dx:3,dy:19-19*lift,r:.022*sin(beat*.5)+.172*tilt(royal,7),sy:1+.017*sin(beat)+.11*pop,sx:1-.06*pop});
 hit('king',445,98,149,155);
 // Individual jumps, royal bows travelling outward from the throne, and a
 // marching response that starts from the captain in front of the carpet.
 for(let i=0;i<tree.length;i++){
  const [id,x,y]=tree[i],a=age(id),guard=i<5||id==='captain',musician=i>=17||id==='singer';
  const shift=Math.hypot(x-516,y-240)/790;
  const bow=swell(royal-shift*.83,.83),solo=swell(a,1.55),soloTilt=tilt(a,11);
  const march=guard?swell(age('captain')-.138*i,2.4):0;
  const spin=sin(beat*1.05-2.4*shift),step=.5+.5*cos(beat*2.1-i*.36);
  const dx=([0,0,0,0,0,0,0,0,0,0,0,10,12,0,0,0,0,1,3][i])+sin(beat-i)*solo*11;
  const dy=(id==='staff'?14:0)-(guard?6:3)*step-(guard?19*march:11*dance)*step-(guard?18:31)*solo*step;
  const r=(x<572?1:-1)*.172*bow+soloTilt*(guard?.21:.28)+spin*((guard?.009:.027)+dance*.056+march*.05);
  const sy=1-bow*.17+sin(beat*2-i)*(.014+.044*solo)-.039*march*step;
  group({px:x,py:y,r,dx,dy,sy,sx:1+bow*.05-.04*soloTilt},()=>{
   piece(id,id);
   if(id==='captain')piece('spear',id,{px:636,py:631,r:.02*cos(beat)+.25*tilt(a,10),dy:-swell(a,1.25)*50});
   if(id==='sweep')hit(id,139,380,77,128);
   if(musician){
    const k=id==='flute'?1:id==='lute'?2:3;
    musicNote(x-84,y-105,k,max(dance,solo),id);
    musicNote(x-49,y-83,k+1,max(dance,solo),id);
    if(solo>.1||dance>.1)musicNote(x+64,y-145,k+2,max(dance,solo),id);
   }
  });
 }
 c.restore();
});
})();
