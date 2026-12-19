/* Little crayon drawings. Draw on a transparent 200 × 200 coordinate plane. */
(() => {
  'use strict';
  const red='#f54632', wine='#bc202c', pink='#ff8592', peach='#ffae7e', orange='#ff8e15',
    gold='#ffbc08', lemon='#ffe242', moss='#288244', leaf='#75c732', mint='#19ae89',
    sea='#04baca', sky='#54cafa', blue='#1267f6', navy='#1644ba', grape='#8c62de',
    ink='#222340', milk='#fff8de', white='#ffffff';
  const list=[];
  function crayon(name,paint) {
    const id=list.length+1;
    list.push({name, draw(c) {
      let n=id*973+63;
      const r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
      const path=p=>typeof p==='string'?new Path2D(p):p;
      c.save();
      try {
        c.lineJoin='round'; c.lineCap='round';
        function trace(p,color,w=3,a=1) {
          const s=path(p); c.save(); c.strokeStyle=color;
          for(const [width,alpha,offset] of [[w,.87,0],[w*.6,.48,.37],[w*.37,.6,.65],[w*.2,.4,.87]]){
            c.save();
            c.translate((r()-.5)*offset*w*1.5,(r()-.5)*offset*w*1.5);
            c.globalAlpha*=alpha*a;
            c.lineWidth=width; c.stroke(s); c.restore();
          } c.restore();
        }
        function fill(p,base,edge,w=3) {
          const s=path(p); c.save(); c.globalAlpha*=.965; c.fillStyle=base;
          c.fill(s); c.clip(s);
          const shade=c.createLinearGradient(30,16,127,189);
          shade.addColorStop(0,'#fff7b033'); shade.addColorStop(.4,'#fff6b000'); shade.addColorStop(1,'#7b164e1c');
          c.fillStyle=shade; c.fillRect(-8,-8,216,216);
          c.save(); c.translate(100,100); c.rotate(-.27-r()*.60);
          for(const [color,count,width,len] of [[ink,145,2.4,69],[white,186,2.3,37],[milk,330,1.25,8],[white,175,.82,26],[white,900,1.4,2.8]]){
            const g=new Path2D();
            for(let k=0;k<count;k++){
              let x=r()*280-140,y=r()*280-140,l=1+len*r();
              g.moveTo(x-l*.45,y);
              g.quadraticCurveTo(x,y+r()*3-1.5,x+l*.55,y+r()*4-2);
            }
            c.strokeStyle=color; c.globalAlpha=({145:.105,186:.18,330:.48,175:.44,900:.58})[count];
            c.lineWidth=width; c.stroke(g);
          } c.restore(); c.restore();
          if(edge) trace(s,edge,w);
        }
        function oval(x,y,rx,ry,color,edge,w=3,rot=0){
          const p=new Path2D(); p.ellipse(x,y,rx,ry,rot,0,Math.PI*2); p.closePath();
          fill(p,color,edge,w);
        }
        function dot(x,y,rad,color,ry=rad,rot=0) {
          c.save(); c.fillStyle=color; c.beginPath();
          c.ellipse(x,y,rad,ry,rot,0,Math.PI*2); c.fill(); c.restore();
        }
        function face(x,y,size=1,blink=false) {
          c.save(); c.translate(x,y); c.scale(size,size);
          dot(-26,8,7,pink,4.8,-.2);dot(26,8,7,pink,4.8,.1);
          for(const i of [-1,1]){
            if(blink) trace('M'+(i*17-4)+' 1 q4 -9 9 0',ink,3.7);
            else {dot(i*17,-1,3.75,ink,5.2); dot(i*17-.6,-3,1.15,white);}
          }
          trace('M-7 5 C-5 14 4 14 8 5',ink,3.25); c.restore();
        }
        function star(x,y,size,color=gold) {
          c.save(); c.translate(x,y); c.scale(size/10,size/10);
          fill('M0 -11 Q0 -1 9 0 Q1 1 0 11 Q-2 1 -9 0 Q-1 -2 0 -11Z',color,color,1.2);
          c.restore();
        }
        function at(x,y,angle,fn,sx=1,sy=sx) {
          c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy); fn(); c.restore();
        }
        paint(fill,trace,oval,dot,face,star,at);
      } finally { c.restore(); }
    }});
  }
  crayon('彩虹',(f,l,o,d,face) => {
    f('M17 139 C12 70 56 24 103 25 C161 26 184 82 182 142 L128 142 Q95 72 71 144Z',red,wine,3.5);
    f('M31 140 C26 79 63 38 102 39 C154 42 170 94 168 143 L129 145 Q94 91 69 146Z',gold,orange,3);
    f('M44 142 C42 92 68 52 104 54 C141 55 158 103 154 144 L116 145 Q94 98 76 146Z',leaf,moss,2.4);
    f('M56 142 C55 97 76 67 103 68 C131 68 146 111 141 144 L120 144 C121 116 113 88 100 87 C86 86 75 109 75 143Z',sky,blue,2.8);
    for(const [x,y,t] of [[51,147,-.055],[148,148,.08]]){
      atCloud(x,y,t);
    }
    function atCloud(x,y,t){
      let q=(x2,y2)=>[x+x2*Math.cos(t)-y2*Math.sin(t),y+x2*Math.sin(t)+y2*Math.cos(t)].join(' ');
      f('M'+q(-34,12)+' C'+q(-50,-1)+' '+q(-32,-26)+' '+q(-18,-18)+' C'+q(-12,-43)+' '+q(16,-38)+' '+q(20,-17)+' C'+q(48,-20)+' '+q(47,15)+' '+q(29,16)+' Q'+q(7,27)+' '+q(-18,20)+' Q'+q(-33,21)+' '+q(-34,12)+'Z',milk,navy,3.2);
      face(x,y,.71,x>100);
    }
    l('M51 56 Q59 44 77 39 M141 75 L149 89',milk,2.8,.82);
  });
  crayon('小花',(f,l,o,d,face,star,at) => {
    l('M98 101 Q111 137 98 183',moss,9);
    l('M99 102 Q108 141 97 177',leaf,3);
    f('M102 168 C89 137 66 137 37 136 Q53 175 102 168Z',leaf,moss);
    f('M103 157 Q119 120 162 119 Q148 159 103 157Z',mint,moss);
    l('M51 145 L94 165 M113 148 L151 126',lemon,2.8);
    for(let i=0;i<7;i++) at(99,74,i*Math.PI*2/7-.06,()=>{
      f('M-8 -14 C-41 -43 -18 -61 2 -60 Q37 -58 13 -20 L6 -13Z',i%2?pink:'#ff6e81',wine,3);
      l('M-12 -42 Q-9 -50 -4 -51 M0 -28 L-1 -39',milk,2.4,.8);
    });
    o(99,74,31,30,lemon,orange,3);face(99,73,.94,true);
  });
  crayon('爱心',(f,l,o,d,face,star) => {
    f('M97 179 C61 151 10 110 14 65 C16 34 48 18 74 31 Q90 40 97 59 C118 9 174 10 184 54 Q201 108 97 179Z','#ff453e',wine,4);
    l('M32 83 Q20 55 50 43 M56 43 L62 45',milk,6);
    l('M90 159 Q120 151 155 104 M106 144 L142 111',wine,5,.55);
    face(100,94,1.34);star(173,139,11,gold);
  });
  crayon('小鱼',(f,l,o,d,face,star,at) => {
    f('M79 62 C72 47 119 16 150 48 L128 78Z',gold,red,4);
    f('M126 111 Q159 68 185 64 Q190 86 170 107 Q187 121 181 148 Q153 147 126 111Z',orange,red,3.5);
    l('M153 103 L171 82 M153 110 L172 134 M145 109 L161 109',wine,2.6);
    f('M14 106 C22 74 63 46 102 60 Q137 69 149 106 Q117 170 56 151 Q24 143 14 106Z',orange,red,4);
    f('M66 61 Q52 96 73 154 L95 153 Q76 111 88 58Z',milk,red,3.3);
    f('M111 64 Q93 101 119 142 L132 130 Q116 104 124 74Z',milk,red,3);
    f('M78 107 C83 95 114 105 107 118 Q98 138 78 107Z',lemon,red,2.9);
    d(43,96,7,ink,8);d(41,93,2,white);d(50,111,6,pink,4);
    l('M18 112 Q32 122 39 111',ink,3.4);
    o(26,54,8,8,'#d3f5fb',sea,2.5);o(47,33,5,5,milk,sky,2);
  });
  crayon('草莓',(f,l,o,d,face) => {
    f('M39 53 C1 82 61 174 105 185 C135 187 189 94 167 62 Q148 33 103 47 Q71 31 39 53Z',red,wine,4.2);
    l('M44 91 Q37 71 57 64',milk,5);
    l('M118 168 Q143 141 153 112',wine,4,.6);
    f('M90 46 Q69 13 93 15 L105 41 Q122 20 161 25 L131 47 Q150 47 163 67 Q135 69 114 61 L105 88 Q87 79 81 60 Q52 70 31 59 Q52 41 71 43 L54 21 Q76 26 90 46Z',leaf,moss,3.5);
    l('M94 49 L104 72 M113 48 L138 35 M80 49 L52 55',lemon,2.8);
    for(const [x,y,k] of [[53,103,-.3],[68,79,.4],[135,77,.3],[151,94,.25],[64,131,-.4],[88,139,.1],[118,134,.3],[138,120,.25],[105,160,0]])d(x,y,2.7,lemon,5,k);
    face(102,106,1.1);
  });
  crayon('蝴蝶',(f,l,o,d,face,star,at) => {
    for(const s of [-1,1]) at(100,100,0,()=>{
      f('M2 3 C15 -53 77 -101 86 -52 Q91 -9 57 13 Q86 56 48 68 Q18 74 3 28Z',lemon,orange,4.3);
      f('M25 6 Q46 -53 76 -55 Q73 -19 25 6Z',orange,red,2.7);
      l('M17 13 Q52 4 60 16 M14 30 L30 47',orange,4);
      o(42,36,14,15,pink,red,2.6);
      d(53,-27,6,milk,9,.5);d(60,-42,3.3,milk,5,.3);
      l('M5 -5 Q8 -33 25 -48',ink,3.4);d(25,-48,4.7,ink);
    },s,1);
    o(100,117,9,40,grape,navy,3.6);o(100,94,18,17,'#c1abf1',navy,3.3);
    l('M94 128 L106 128 M96 141 L104 141',milk,3);
    face(100,93,.48);
  });
  crayon('火箭',(f,l,o,d,face,star,at) => {
    at(100,100,.74,()=>{
      f('M-15 48 Q-33 70 -10 89 L-10 78 L-3 108 Q17 95 18 52Z',gold,red,4);
      f('M-10 55 L2 86 L11 57Z',lemon,orange);
      f('M-19 -4 Q-57 10 -55 58 L-23 39 L24 38 L56 58 Q57 6 17 -3Z',red,wine,3.8);
      f('M-22 36 L-22 60 L23 59 L21 36Z',sky,navy,4);
      f('M0 -108 Q-48 -51 -28 42 L29 42 Q45 -53 0 -108Z',milk,navy,4.4);
      f('M0 -108 Q-17 -85 -23 -61 L23 -61 Q12 -94 0 -108Z',red,wine,3.3);
      l('M-26 18 L29 18 L28 30 L-26 30Z',blue,6);
      o(0,-21,19,20,sky,navy,4); l('M-12 -21 Q-11 -31 -4 -33',white,3.8);
      l('M-7 41 L-1 8 L5 41 L1 69Z',red,5);
    });
    star(49,39,15,gold);star(166,137,12,lemon);star(136,164,7,red);
  });
  crayon('月亮',(f,l,o,d,face,star) => {
    f('M115 15 C48 8 5 57 16 116 C29 189 136 224 181 123 C108 172 39 68 115 15Z',gold,orange,4);
    l('M36 119 Q17 67 70 36 M47 137 L52 143',lemon,7);
    l('M98 159 Q128 171 149 151',orange,4.5);
    l('M47 87 Q54 96 62 87 M47 94 L43 97 M56 94 L55 99',ink,3);
    d(56,108,10,pink,6,-.1);
    l('M66 100 Q74 108 82 101',ink,3);
    star(144,50,25,gold);star(107,82,12,orange);star(170,93,10,sky);
  });
  crayon('小猫',(f,l,o,d,face,star) => {
    f('M34 77 Q17 30 31 21 Q45 19 74 48 Q99 40 123 48 Q159 15 171 26 Q179 37 166 86 C201 143 162 176 96 175 C29 173 -3 133 34 77Z',peach,'#bb5535',3.7);
    f('M40 67 L36 36 L61 55Z',pink,'#be533f',2.5);
    f('M138 55 L161 36 L155 71Z',pink,'#be533f',2.6);
    f('M45 138 Q62 105 98 117 Q133 103 156 141 Q134 170 98 170 Q63 167 45 138Z',milk);
    l('M77 55 L82 71 M96 50 L98 76 M116 56 L112 70',orange,7);
    for(const i of [-1,1]){
      d(100+34*i,100,6.1,ink,8);d(98+34*i,97,2,white);
      d(100+45*i,120,12,pink,7,.1*i);
      l(i>0?'M152 111 L186 104 M154 125 L185 131 M149 137 L176 151':'M47 109 L14 102 M45 122 L13 127 M48 135 L23 148',ink,3);
    }
    f('M92 115 Q99 111 107 115 L99 123Z',wine,wine,2.2);
    l('M99 123 Q96 138 82 127 M99 123 Q103 138 116 126',ink,3.1);
  });
  crayon('风筝',(f,l,o,d,face,star,at) => {
    l('M81 118 C113 145 96 165 66 166 Q27 167 31 184',navy,3.3);
    for(const [x,y,t,col] of [[96,146,.2,gold],[71,165,1.3,red]]){
      at(x,y,t,()=>f('M0 0 L-12 -9 L-14 9 L0 2 L14 9 L11 -10Z',col,wine,2.5));
    }
    f('M24 42 L124 14 L169 75 L82 131Z',red,wine,3.6);
    f('M24 42 L112 62 L82 131Z',sky,navy,2.8);
    f('M112 62 L124 14 L169 75Z',lemon,orange,3);
    f('M112 62 L169 75 L82 131Z',orange,red,3.2);
    l('M24 42 L169 75 M125 14 L82 131',ink,2.5);
    l('M51 40 L95 27 M60 72 L71 83',milk,3);
    l('M133 129 Q156 121 178 98 M152 135 L182 114 M17 72 L37 93',sky,3.4);
  });
  crayon('小螃蟹',(f,l,o,d,face,star,at) => {
    for(const s of [-1,1])at(100,100,0,()=>{
      l('M38 -3 Q83 -5 65 -37 M42 8 Q76 5 83 23 M35 19 Q73 28 73 42 M27 26 Q55 41 55 57',wine,6.5);
      l('M38 -3 Q83 -5 65 -37 M42 8 Q76 5 83 23 M35 19 Q73 28 73 42 M27 26 Q55 41 55 57',red,3.8);
      f('M62 -30 C38 -32 34 -59 47 -69 L61 -49 L68 -74 Q103 -46 62 -30Z',red,wine,3.7);
      l('M80 -47 L77 -41',milk,4);
    },s,1);
    o(100,108,54,40,red,wine,4);
    for(const x of [77,123]){
      o(x,72,14,17,milk,wine,3);
      d(x,73,6.5,ink,8);d(x-2,70,2,white);d(x,110,9,'#ffac87',5);
    }
    l('M86 106 Q100 126 115 106',ink,3.6);
    l('M78 132 Q94 141 113 136',orange,4);
  });
  crayon('嫩芽',(f,l,o,d,face,star) => {
    l('M99 161 Q93 96 127 69',moss,9);
    f('M97 123 Q22 131 14 55 C82 54 107 90 97 123Z',leaf,moss,4);
    f('M108 91 C104 27 161 31 182 16 Q188 92 108 91Z',mint,moss,4);
    l('M33 71 Q69 90 95 120 M52 94 L76 101 M69 80 L75 99 M113 87 L165 39 M135 66 L139 50 M137 66 L155 62',lemon,3.7);
    f('M29 175 Q43 154 64 154 Q90 131 121 143 Q150 145 169 176 Q98 184 29 175Z','#ce7952','#83442c',3);
    face(97,159,.8);star(50,28,12,gold);star(155,118,10,lemon);
  });
  crayon('蘑菇',(f,l,o,d,face,star) => {
    f('M77 89 Q78 119 58 150 C41 194 166 195 143 145 Q121 115 127 89Z',milk,'#a75f30',4);
    f('M16 101 C19 68 57 17 99 18 C138 17 185 68 185 100 C182 119 149 110 101 107 Q2 129 16 101Z',red,wine,4.1);
    for(const [x,y,rx,ry,t] of [[97,41,14,13,.1],[48,79,14,10,-.8],[138,74,14,15,.1],[87,91,8,7,.3],[157,91,5,4,.2]])o(x,y,rx,ry,milk,null,0,t);
    face(101,141,1.06);
    l('M38 169 L20 151 M41 169 L37 142 M156 166 L166 137 M159 169 L179 152',leaf,5);
  });
  crayon('气球',(f,l,o,d,face,star) => {
    l('M101 134 C136 145 68 164 95 185',navy,3);
    f('M99 122 L85 138 L113 137Z',red,wine,3.4);
    f('M99 125 C75 123 42 94 48 55 C58 -9 155 2 154 65 Q153 106 99 125Z','#ff5671',wine,4);
    l('M64 58 Q67 31 89 29 M64 70 L65 73',milk,5.2);
    face(103,79,1.1,true);
    l('M94 125 L105 125',navy,3.7);star(31,95,13,gold);star(167,130,15,sky);star(28,31,8,red);
  });
  crayon('纸飞机',(f,l,o,d,face,star) => {
    l('M13 139 Q31 121 48 113 M33 153 L50 141 M88 171 L104 149',sky,3.6);
    f('M14 78 L185 27 L124 159 L82 119 L61 150 L57 99Z','#e1f7fd',navy,4);
    f('M57 99 L185 27 L82 119 L61 150Z',sky,blue,3.2);
    f('M61 150 L72 109 L83 118Z',blue,navy,2.7);
    f('M72 109 L185 27 L124 159Z',milk,navy,3.1);
    l('M102 121 L116 134 L153 74 M44 78 L116 55 M127 117 L140 96',sky,3);
    star(50,43,10,gold);star(165,149,11,gold);
  });
  crayon('瓢虫',(f,l,o,d,face,star,at) => {
    at(99,101,.55,()=>{
      for(const s of [-1,1])at(0,0,0,()=>{
        l('M45 -28 Q60 -28 74 -44 M52 0 L79 3 M47 28 Q64 30 71 53 M11 -60 L32 -78',ink,5);
        d(33,-78,5.1,ink);
      },s,1);
      o(0,-46,37,28,ink,ink,3);
      d(-15,-55,7,milk);d(15,-55,7,milk);d(-15,-56,4,ink);d(15,-56,4,ink);
      o(0,15,59,66,red,wine,4.1);
      l('M1 -48 Q-4 9 1 79',ink,4.5);
      for(const [x,y,rad] of [[24,-22,10],[40,15,11],[22,49,9],[-24,-22,11],[-39,13,10],[-21,49,9]])o(x,y,rad,rad,ink);
      l('M-47 -9 Q-45 -20 -39 -25 M-49 1 L-49 3',milk,4.2);
    });
  });
  window.Stickers=list;
})();
