/* A two-sided flexible sheet. Input spreads are flat snapshots, each 1600 × 1040. */
(() => {
  'use strict';
  let finishLast;
  window.flipPage = (before,after,dir=1) => new Promise(resolve => {
    if (finishLast) finishLast();
    const mount=document.getElementById('turn');
    if (!mount || !before || !after || document.hidden ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return resolve();
    dir=dir<0?-1:1;
    const W=800,H=1040,C=H*.6, count=128;
    const sheet=document.createElement('canvas');
    const g=sheet.getContext('2d');
    if(!g) return resolve();
    sheet.width=W*2; sheet.height=C*2;
    sheet.style.cssText='position:absolute;inset:-10% 0 auto 0;width:100%;height:120%;display:block;pointer-events:none';
    sheet.setAttribute('aria-hidden','true');
    mount.appendChild(sheet);
    const rgba=v=>'rgba(73,45,24,'+Math.max(0,Math.min(1,v))+')';
    const ramp=(a,b,stops)=>{
      const grad=g.createLinearGradient(a,0,b,0);
      for(const [at,col] of stops) grad.addColorStop(at,col);
      return grad;
    };
    function draw(t) {
      const lift=Math.sin(t*Math.PI),step=W/count;
      g.setTransform(1,0,0,1,W,C);
      g.clearRect(-W,-C,W*2,C*2);
      // The already-turned stack beneath is visible on the opposite side.
      const start=dir>0?-W:0;
      g.drawImage(before,W+start,0,W,H,start,-H/2,W,H);
      g.fillStyle=ramp(0,-dir*92,[[0,rgba(.29)],[.14,rgba(.14)],[.47,rgba(.035)],[1,rgba(0)]]);
      g.fillRect(start,-H/2,W,H);
      // Integrate the tangent from the spine to the free edge. The corner
      // leads the page, and the binding settles first on the second half.
      let x=0,z=0,right=0,left=0,split=count;
      const pts=[];
      for(let i=0;i<=count;i++) {
        const u=i/count;
        const angle=q=>Math.PI*t+lift*(.75*(2*q-1)+.12*Math.cos(Math.PI*t));
        if(i) {
          const a=angle((i-.5)/count);
          x+=step*Math.cos(a); z+=step*Math.sin(a);
        }
        const k=z/W, mag=1/(1-.094*k), px=x*mag;
        const lean=.048*W*k, top=(-.5*mag-.012*k)*H, bottom=(.5*mag-.012*k)*H;
        pts.push({x:dir*px,xt:dir*(px+lean),xb:dir*(px-lean),top,bottom,angle:angle(u)});
        if(i && split===count && px<dir*pts[i-1].x)split=i-1;
        left=Math.min(left,px); right=Math.max(right,px);
      }
      // Diffuse cast shadow with a narrow contact shadow at the spine.
      g.save(); g.beginPath(); g.rect(-W,-H/2,2*W,H);g.clip();
      for(const side of [-1,1]) {
        const extent=side>0?right:-left;
        const spread=extent+lift*(side*dir>0?193:123)+4;
        g.fillStyle=ramp(0,side*dir*spread,[[0,rgba(.23*lift)],[.32,rgba(.21*lift)],[.64,rgba(.13*lift)],[.87,rgba(.032*lift)],[1,rgba(0)]]);
        g.fillRect(0,-H/2,side*dir*spread,H);
      }
      g.restore();

      // Project each narrow section of the drawing along its vertical rule.
      // The face at larger depth is painted last, so the curled edge occludes
      // the front as it rounds the fold.
      function face(first,last,front) {
        if(last<=first) return;
        const a=pts[first],b=pts[last];
        if(Math.abs(a.x-b.x)<.28) return;
        const sign=front?dir:-dir;
        const contour=new Path2D();
        contour.moveTo(a.xt,a.top);
        for(let i=first+1;i<=last;i++)contour.lineTo(pts[i].xt,pts[i].top);
        for(let i=last;i>=first;i--)contour.lineTo(pts[i].xb,pts[i].bottom);
        contour.closePath();
        g.save();
        g.fillStyle='#fffcf2';g.fill(contour);g.clip(contour);
        for(let i=first;i<last;i++) {
          const p=pts[i],q=pts[i+1],width=Math.abs(q.x-p.x);
          if(width<.015)continue;
          const tx=(p.xt+q.xt)/2,bx=(p.xb+q.xb)/2;
          const top=(p.top+q.top)/2, h=(p.bottom+q.bottom)/2-top;
          const pad=Math.min(.94,width*.42);
          const offset=pad/width*step;
          const sourceX=sign>0?W+i*step:W-(i+1)*step;
          const extraL=i===first&&sign>0||i===last-1&&sign<0?0:offset;
          const extraR=i===first&&sign<0||i===last-1&&sign>0?0:offset;
          const dL=extraL?pad:0, dR=extraR?pad:0;
          g.setTransform(1,0,(bx-tx)/h,1,W+tx-width/2-dL,C+top-.8);
          g.drawImage(front?before:after,sourceX-extraL,0,step+extraL+extraR,H,0,0,width+dL+dR,h+1.6);
        }
        g.setTransform(1,0,0,1,W,C);
        const shade=g.createLinearGradient(a.x,0,b.x,0);
        for(let i=first;i<=last;i++) {
          const p=pts[i],tangent=Math.abs(Math.cos(p.angle));
          const tone=lift*(.018+.27*(1-tangent)**1.45+(front?0:.045));
          const depth=.26*Math.exp(-i/4.45);
          shade.addColorStop(Math.max(0,Math.min(1,(p.x-a.x)/(b.x-a.x))),rgba(depth+tone));
        }
        g.fillStyle=shade; g.fillRect(-W,-C,2*W,2*C);
        if(lift>.01) {
          const glint=lift*(front?.13:.075);
          g.fillStyle=ramp(a.x,b.x,[[0,'rgba(255,255,248,0)'],[.42,'rgba(255,255,248,'+glint+')'],[1,'rgba(255,255,248,0)']]);
          g.fillRect(-W,-C,2*W,2*C);
        }
        g.restore();
        g.lineWidth=1.6;g.strokeStyle=rgba(.22*lift);g.stroke(contour);
      }
      face(0,split,true);
      face(split,count,false);
      const rim=pts[count];
      g.strokeStyle='rgba(255,255,251,'+(.9*lift)+')';g.lineWidth=2.5;
      g.beginPath();g.moveTo(rim.xt,rim.top);g.lineTo(rim.xb,rim.bottom);g.stroke();
    }
    let start,raf,timer,done=false;
    function finish(){
      if(done)return;
      done=true;cancelAnimationFrame(raf);clearTimeout(timer);
      if(finishLast===finish)finishLast=null;
      sheet.remove(); resolve();
    }
    finishLast=finish;
    function tick(now){
      if(start==null)start=now;
      const q=Math.min(1,Math.max(0,(now-start)/760));
      if(q>=1 || document.hidden) return finish();
      try {
        draw(.22*q+.78*q*q*(3-2*q));
        raf=requestAnimationFrame(tick);
      }catch(e){ console.warn('Page turn skipped',e);finish(); }
    }
    timer=setTimeout(finish,1800);
    tick(performance.now());
  });
})();
