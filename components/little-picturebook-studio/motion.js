/* Moving paper cutouts for a browser canvas. All work stays on the device. */
(() => {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAU = 2 * Math.PI;
  function surface(w, h) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    return el;
  }
  function dimensions(w, h, max) {
    const factor = Math.min(1, max / Math.max(w, h));
    return [Math.max(1, Math.round(w * factor)), Math.max(1, Math.round(h * factor))];
  }

  // Get the common colour of the paper, compensating for shadows and grain.
  // The border has extra votes so a large character won't become the paper.
  function paperMap(rgba, w, h) {
    const n = w * h, counts = new Int32Array(32769), ids = new Uint16Array(n);
    let best = 0;
    for (let i = 0; i < n; ++i) {
      const k = i * 4, x = i % w, y = (i / w) | 0;
      const id = rgba[k+3] < 42 ? 32768 :
        (rgba[k] >> 3) * 1024 + (rgba[k+1] >> 3) * 32 + (rgba[k+2] >> 3);
      ids[i] = id;
      counts[id] += (x < .05*w || y < .05*h || x > .95*w || y > .95*h) ? 3 : 1;
      if (counts[id] > counts[best]) best = id;
    }
    const clear = best === 32768;
    let r = 0, g = 0, b = 0, total = 0;
    for (let i = 0; i < n; i++) if (ids[i] === best) {
      r += rgba[4*i]; g += rgba[4*i+1]; b += rgba[4*i+2]; total++;
    }
    r /= total; g /= total; b /= total;
    const light = Math.min(r, g, b) > 158 && Math.max(r, g, b) - Math.min(r, g, b) < 62;
    const dist = new Uint8Array(n), histogram = new Uint32Array(256);
    for (let i = 0; i < n; i++) {
      const k = i * 4, a = rgba[k+3], dr = rgba[k]-r, dg = rgba[k+1]-g, db = rgba[k+2]-b;
      const high = Math.max(dr,dg,db), low = Math.min(dr,dg,db);
      const diff = clear ? a : a / 255 * Math.max(
        light ? .55 * high : high, light ? -.76 * low : -low, (high - low) * 1.18
      );
      dist[i] = Math.min(255, diff);
      histogram[dist[i]]++;
    }
    let sum = 0, q = 0;
    while (q < 255 && (sum += histogram[q]) < n * .32) q++;
    const threshold = clear ? 29 : clamp(2*q + 7, 18, 44);
    const ink = new Uint8Array(n);
    let coverage = 0;
    for (let i = 0; i < n; ++i) if (dist[i] > threshold) {
      ink[i] = 1; coverage++;
    }
    return { ink, paper: 1 - coverage/n, clear };
  }

  // Small binary morph operations join sketch strokes without losing their texture.
  function grow(mask, w, h, steps) {
    let a = mask, b = new Uint8Array(a.length);
    for (let step = 0; step < steps; step++) {
      for (let i = 0; i < a.length; i++) {
        const x = i % w;
        b[i] = a[i] || (x && a[i-1]) || (x+1 < w && a[i+1]) || a[i-w] || a[i+w] || 0;
      }
      const prev = a;
      a = b;
      b = prev === mask ? new Uint8Array(a.length) : prev;
    }
    return a;
  }

  // Flood the outside, preserving enclosed white eyes, faces and other details.
  function enclose(mask, w, h) {
    const n = w*h, q = new Int32Array(n);
    let start = 0, end = 0;
    function visit(i) {
      if (!mask[i]) { mask[i] = 2; q[end++] = i; }
    }
    for (let x = 0; x < w; x++) { visit(x); visit(n-1-x); }
    for (let y = 0; y < n; y += w) { visit(y); visit(y+w-1); }
    while (start < end) {
      const i = q[start++], x = i % w;
      if (x) visit(i-1);
      if (x+1 < w) visit(i+1);
      if (i >= w) visit(i-w);
      if (i+w < n) visit(i+w);
    }
    for (let i = 0; i < n; i++) mask[i] = mask[i] === 2 ? 0 : 1;
    return mask;
  }

  function components(ink, w, h, radius) {
    const n = w*h, expanded = grow(ink,w,h,radius);
    const q = new Int32Array(n), result = [];
    for (let i = 0; i < n; i++) {
      if (!expanded[i]) continue;
      let start = 0, end = 0, x0 = w, y0 = h, x1 = 0, y1 = 0, mass = 0;
      q[end++] = i; expanded[i] = 0;
      while (start < end) {
        const j = q[start++], x = j % w, y = (j/w)|0;
        x0 = Math.min(x0,x); x1 = Math.max(x1,x);
        y0 = Math.min(y0,y); y1 = Math.max(y1,y);
        mass += ink[j];
        if (x && expanded[j-1]) { expanded[j-1] = 0; q[end++] = j-1; }
        if (x+1 < w && expanded[j+1]) { expanded[j+1] = 0; q[end++] = j+1; }
        if (expanded[j-w]) { expanded[j-w] = 0; q[end++] = j-w; }
        if (expanded[j+w]) { expanded[j+w] = 0; q[end++] = j+w; }
      }
      const a = x1-x0+1, b = y1-y0+1, longest = Math.max(w,h);
      const edges = (x0===0) + (y0===0) + (x1===w-1) + (y1===h-1);
      if (edges >= 2 || a > .92*w || b > .95*h || mass < Math.max(8,n*.00028) ||
          a*b < n*.00085 || Math.max(a,b) < longest*.023 || Math.min(a,b) < 4 ||
          Math.max(a/b,b/a) > 8 || a*b > .73*n) continue;
      // Reward both filled characters and fine outlines. Keep the ground stationary.
      const score = (Math.sqrt(a*b)+Math.sqrt(mass)*1.7) * (edges ? .5 : 1);
      result.push({ pixels: q.slice(0,end), x0,y0,x1,y1,score,mass });
    }
    return result.sort((a,b) => b.score - a.score);
  }

  function autoMasks(model, w, h) {
    const {ink,paper} = model;
    const radius = clamp(Math.round(Math.max(w,h)*.006), 1, 3);
    let objects = components(ink,w,h,radius);
    // Thin crayon marks sometimes join neighbouring objects, so retry more narrowly.
    if (radius > 1 && (!objects.length || objects[0].mass < ink.length*.003)) {
      const narrower = components(ink,w,h,1);
      if (narrower.length && (!objects.length || narrower[0].mass > objects[0].mass)) objects = narrower;
    }
    if (paper < .22) return [];
    const masks = [];
    for (const obj of objects.slice(0,8)) {
      if (paper < .46 && obj.mass < ink.length*.003) continue;
      const {x0,y0,x1,y1} = obj, ww = x1-x0+1, hh = y1-y0+1;
      const bits = new Uint8Array(ww*hh);
      for (const i of obj.pixels) bits[((i/w|0)-y0)*ww+i%w-x0] = 1;
      enclose(bits,ww,hh);
      const cy = (y0+y1)/(2*h);
      const mode = cy < .43 ? (ww > hh*1.48 ? 'fly' : 'float') :
        hh > ww*1.3 ? 'swing' : (masks.length % 2 ? 'swing' : 'jump');
      masks.push({x0,y0,ww,hh,bits,mode});
    }
    return masks;
  }

  function manualMask(region, model, w, h) {
    const pts = region.points.filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1]));
    if (pts.length < 3) return null;
    let x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0,p[0]*w); x1 = Math.max(x1,p[0]*w);
      y0 = Math.min(y0,p[1]*h); y1 = Math.max(y1,p[1]*h);
    }
    x0 = Math.max(0,Math.floor(x0)-2); y0 = Math.max(0,Math.floor(y0)-2);
    x1 = Math.min(w,Math.ceil(x1)+2); y1 = Math.min(h,Math.ceil(y1)+2);
    const ww = x1-x0, hh = y1-y0;
    if (ww < 3 || hh < 3) return null;
    const c = surface(ww,hh), ctx = c.getContext('2d');
    ctx.beginPath();
    for (const [x,y] of pts) ctx.lineTo(x*w-x0,y*h-y0);
    ctx.closePath(); ctx.fill('evenodd');
    const inside = ctx.getImageData(0,0,ww,hh).data;
    const selection = new Uint8Array(ww*hh), ink = new Uint8Array(ww*hh);
    let area = 0, count = 0, perimeter = 0, onEdge = 0;
    for (let i = 0; i < selection.length; ++i) if (inside[4*i+3] > 96) {
      selection[i] = 1; area++;
      ink[i] = model.ink[((i/ww|0)+y0)*w+x0+i%ww]; count += ink[i];
      if (inside[4*(i-1)+3] < 97 || inside[4*(i+1)+3] < 97 ||
          inside[4*(i-ww)+3] < 97 || inside[4*(i+ww)+3] < 97) {
        perimeter++; onEdge += ink[i];
      }
    }
    if (area < 4) return null;
    // Refine a generous lasso when it is surrounded by paper. For textured
    // scenes or a lasso crossing ink, the child's exact contour takes precedence.
    const refine = model.paper > .2 && count > 3 && count/area > .004 &&
      count/area < .93 && onEdge < .43*perimeter;
    if (refine) {
      const outline = enclose(grow(ink,ww,hh,2),ww,hh);
      for (let i = 0; i < selection.length; i++) selection[i] &= outline[i];
    }
    return {x0,y0,ww,hh,bits:selection,mode:region.mode || 'float'};
  }

  // Propagate the surrounding colour inwards, then relax it. The low-resolution
  // result replaces only the holes, leaving the original paper elsewhere intact.
  function inpaint(image, owner, w, h) {
    const n = w*h, data = image.data;
    const order = new Int32Array(n), done = new Uint8Array(n);
    let front = 0, back = 0;
    for (let i = 0; i < n; i++) {
      if (!owner[i]) continue;
      const x = i%w;
      if ((x && !owner[i-1]) || (x+1 < w && !owner[i+1]) ||
          (i >= w && !owner[i-w]) || (i+w < n && !owner[i+w])) {
        order[back++] = i; done[i] = 1;
      }
    }
    if (back === 0) return false;
    while (front < back) {
      const i = order[front++], x = i%w;
      let r = 0, g = 0, b = 0, a = 0, total = 0;
      for (let dir = 0; dir < 4; dir++) {
        if ((dir === 0 && !x) || (dir === 1 && x+1 === w)) continue;
        const j = dir === 0 ? i-1 : dir === 1 ? i+1 : dir === 2 ? i-w : i+w;
        if (j < 0 || j >= n) continue;
        if (!owner[j] || done[j] === 2) {
          const k = j*4, op = data[k+3];
          r += data[k]*op; g += data[k+1]*op; b += data[k+2]*op;
          a += op; total++;
        } else if (!done[j]) {
          done[j] = 1; order[back++] = j;
        }
      }
      const k = i*4;
      data[k] = a ? r/a : 0; data[k+1] = a ? g/a : 0; data[k+2] = a ? b/a : 0;
      data[k+3] = total ? a/total : 0;
      done[i] = 2;
    }
    for (let pass = 0; pass < 3; pass++) {
      for (let j = back-1; j >= 0; j--) {
        const i = order[j], x = i%w;
        if (!x || x+1 === w || i < w || i+w >= n) continue;
        const end = i*4+4;
        for (let k = i*4; k < end; k++) {
          data[k] = (data[k-4]+data[k+4]+data[k-w*4]+data[k+w*4]+2*data[k])/6;
        }
      }
    }
    return true;
  }

  function prepare(img, regions = []) {
    const iw = img.naturalWidth || img.videoWidth || img.width;
    const ih = img.naturalHeight || img.videoHeight || img.height;
    if (!(iw && ih)) throw new Error('请等待图片加载完成');
    const [width,height] = dimensions(iw,ih,1600);
    const [w,h] = dimensions(width,height,480);
    const cache = {width,height,original:img,base:img,parts:[],fallback:true};
    const small = surface(w,h), ctx = small.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img,0,0,w,h);
    const source = ctx.getImageData(0,0,w,h);
    const model = paperMap(source.data,w,h);
    const manual = Array.isArray(regions) && regions.length;
    const masks = manual ? regions.filter(r => Array.isArray(r?.points))
      .map(r => manualMask(r,model,w,h)).filter(Boolean) : autoMasks(model,w,h);
    if (!masks.length) return cache;
    // Each pixel belongs to only one character, even for overlapping selections.
    const owner = new Uint16Array(w*h);
    masks.forEach(({x0,y0,ww,bits},id) => {
      for (let i = 0; i < bits.length; i++) if (bits[i]) {
        const j = (y0+(i/ww|0))*w+x0+i%ww;
        if (!owner[j] || manual) owner[j] = id+1;
      }
    });
    if (!inpaint(source,owner,w,h)) return cache;
    const base = surface(width,height), bg = base.getContext('2d');
    if (width === iw && height === ih) {
      bg.drawImage(img,0,0);
    } else {
      bg.imageSmoothingQuality = 'high';
      bg.drawImage(img,0,0,width,height);
    }
    const sx = width/w, sy = height/h;
    masks.forEach(({x0,y0,ww,hh,mode},id) => {
      // A loose lasso shouldn't change a character's pivot or restrict its travel.
      let left = w, right = -1, top = h, bottom = -1;
      for (let j = y0; j < y0+hh; j++) for (let i = x0; i < x0+ww; i++) {
        if (owner[j*w+i] !== id+1) continue;
        left = Math.min(left,i); right = Math.max(right,i);
        top = Math.min(top,j); bottom = Math.max(bottom,j);
      }
      if (right < left) return;
      const mx = Math.max(left-2,0), my = Math.max(top-2,0);
      const mw = Math.min(w,right+3)-mx, mh = Math.min(h,bottom+3)-my;
      const m = surface(mw,mh), mc = m.getContext('2d'), pixels = mc.createImageData(mw,mh);
      for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) {
        if (owner[(my+j)*w+mx+i] === id+1) {
          pixels.data[(j*mw+i)*4+3] = 255;
        }
      }
      mc.putImageData(pixels,0,0);
      const x = Math.floor(mx*sx), y = Math.floor(my*sy);
      const pw = Math.ceil((mx+mw)*sx)-x, ph = Math.ceil((my+mh)*sy)-y;
      const cutout = surface(pw,ph), cx = cutout.getContext('2d');
      cx.drawImage(base,-x,-y);
      cx.globalCompositeOperation = 'destination-in';
      cx.drawImage(m,mx*sx-x,my*sy-y,mw*sx,mh*sy);
      cache.parts.push({image:cutout,x,y,w:pw,h:ph,mode});
      m.width = m.height = 1;
    });
    if (!cache.parts.length) return cache;
    const union = ctx.createImageData(w,h);
    for (let i = 0; i < owner.length; i++) union.data[4*i+3] = owner[i] ? 255 : 0;
    ctx.putImageData(union,0,0);
    bg.imageSmoothingQuality = 'low';
    bg.globalCompositeOperation = 'destination-out';
    bg.drawImage(small,0,0,width,height);
    // A one-pixel bleed keeps slanted edges opaque, including on tinted paper.
    const bleed = grow(unionMask(owner),w,h,2);
    for (let i = 0; i < owner.length; i++) if (!bleed[i]) source.data[4*i+3] = 0;
    ctx.putImageData(source,0,0);
    bg.globalCompositeOperation = 'destination-over';
    bg.drawImage(small,0,0,width,height);
    bg.globalCompositeOperation = 'source-over';
    cache.base = base;
    cache.fallback = false;
    return cache;
  }

  function unionMask(owner) {
    const bits = new Uint8Array(owner.length);
    for (let i = 0; i < bits.length; ++i) bits[i] = owner[i] ? 1 : 0;
    return bits;
  }

  function move(ctx, part, index, cache, t, requested) {
    const {width:W,height:H} = cache, {x,y,w,h} = part;
    const mode = !requested || requested === 'auto' ? part.mode : requested;
    const phase = index*2.391 + .19, speed = 1 + .07*Math.sin(phase*4);
    const time = t*speed, s = Math.min(W,H), span = Math.min(s*.065,Math.max(s*.022,Math.sqrt(w*h)*.19));
    let dx = 0, dy = 0, tilt = 0, sx = 1, sy = 1, foot = 0;
    if (mode === 'jump') {
      // A parabolic trajectory with short squash and recovery at takeoff/impact.
      const p = ((time*.68 + .27*index)%1+1)%1, u = (p-.115)/.56;
      const air = u > 0 && u < 1 ? 4*u*(1-u) : 0;
      const squat = .094*Math.exp(-Math.pow((p-.077)/.046,2)) +
        .116*Math.exp(-Math.pow((p-.707)/.055,2));
      dy = -span*1.38*air; tilt = .075*air*Math.sin(TAU*u);
      sx = 1 + squat*.8 - air*.019; sy = 1 - squat + air*.025;
      foot = .45;
    } else if (mode === 'swing') {
      tilt = Math.min(.19,.084*s/h)*Math.sin(time*2.72 + phase);
      sy = 1 + .018*Math.sin(time*5.44+phase);
      foot = .44;
    } else if (mode === 'fly') {
      const p = time*1.15+phase;
      dx = Math.min(W*.16,span*3.25)*Math.sin(p);
      dy = span*.83*Math.sin(p*2+.3);
      tilt = .113*Math.cos(p*2+.3);
    } else if (mode === 'spin') {
      tilt = time*1.27 + index*.52;
      dy = span*.28*Math.sin(time*2.54);
    } else if (mode !== 'still') {
      dx = span*.33*Math.sin(time*1.6+phase*.7);
      dy = span*.85*Math.sin(time*2.06+phase);
      tilt = .071*Math.sin(time*1.51+phase);
    }
    const sin = Math.sin(tilt), cos = Math.cos(tilt);
    const rw = Math.abs(cos*w*sx)+Math.abs(sin*h*sy);
    const rh = Math.abs(sin*w*sx)+Math.abs(cos*h*sy);
    const fit = Math.min(1,W/rw,H/rh);
    sx *= fit; sy *= fit;
    const cx = clamp(x+w/2+dx+sin*h*foot*sy, rw*fit/2, W-rw*fit/2);
    const cy = clamp(y+h/2+dy+h*foot*(1-cos*sy), rh*fit/2, H-rh*fit/2);
    ctx.save();
    ctx.translate(cx,cy); ctx.rotate(tilt); ctx.scale(sx,sy);
    ctx.drawImage(part.image,-w/2,-h/2);
    ctx.restore();
  }

  function draw(ctx, cache, seconds = 0, mode = 'auto') {
    const {width:W,height:H,parts} = cache, w = ctx.canvas.width, h = ctx.canvas.height;
    if (!w || !h) return;
    ctx.save();
    ctx.setTransform(w/W,0,0,h/H,0,0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0,0,W,H);
    if (mode === 'still') {
      ctx.drawImage(cache.original,0,0,W,H);
     } else if(cache.fallback && mode!=='auto'){
      // Explicit choices still move dense drawings. A lasso isolates one actor.
      const a=seconds*Math.PI/3, f=Math.sin(a), k=seconds%2-1;
      ctx.translate(W*.5,H*.5);
      if(mode==='jump')ctx.translate(0,-H*.09*(1-k*k)+H*.045);
      if(mode==='float')ctx.translate(W*.02*Math.cos(a),H*.04*f);
      if(mode==='swing')ctx.rotate(.105*f);
      if(mode==='fly')ctx.translate(.072*W*f,.04*H*Math.sin(2*a));
      if(mode==='spin')ctx.rotate(a);
      const zoom=mode==='spin' ? .93*Math.min(W,H)/Math.hypot(W,H):mode==='fly'?.84:.91;
      ctx.scale(zoom,zoom);ctx.drawImage(cache.original,-W/2,-H/2,W,H);
    } else if (cache.fallback) {
      // No confident cutout in a densely painted scene. A gentle camera move
      // preserves the entire composition instead of detaching arbitrary colours.
      const z = .024 * (1 - Math.cos(seconds*1.08));
      ctx.drawImage(cache.original,-W*z*(.5+.34*Math.sin(seconds*.6)),
        -H*z*(.5+.28*Math.cos(seconds*.65)),W*(1+z),H*(1+z));
    } else {
      ctx.drawImage(cache.base,0,0,W,H);
      for (let i = 0; i < parts.length; i++) move(ctx,parts[i],i,cache,seconds,mode);
    }
    ctx.restore();
  }

  window.ArtMotion = {prepare,draw};
})();
