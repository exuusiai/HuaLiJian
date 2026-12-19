const $=selector=>document.querySelector(selector), $$=selector=>[...document.querySelectorAll(selector)];
const icons={
 sound:'M11.5 3 6 8H2.5v8H6l5.5 5zM15.5 8c2 2.2 2 5.8 0 8M18.7 4.8c3.9 4.2 3.9 10.2 0 14.4',
 silent:'M11.5 3 6 8H2.5v8H6l5.5 5zM16 9l5 6M21 9l-5 6',
 books:'M4 4v16m4-15v15m4-17v17m4-15 5 14M3 8h2m6 0h2',
 undo:'M9 5 3 10l6 5M4 10h10c5.7 0 7 4.5 6 9',
 redo:'m15 5 6 5-6 5m5-5H10c-5.7 0-7 4.5-6 9',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 save:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 close:'m6 6 12 12m0-12L6 18',plus:'M5 12h14m-7-7v14',
 trash:'M3 6h18M9 6V3h6v3M5 7l1 14h12l1-14M10 10v7m4-7v7',
 copy:'M9 8h12v13H9zM5 16H3V3h12v2',
 type:'M4 8V4h16v4M12 4v16m-4 0h8',
 draw:'M3 8C8 2 21 1 11 10S2 22 12 17 23 12 20 20',
 sticker:'M21 12c0 1.8-.5 3-2.2 4.7l-2.3 2.4c-1.4 1.4-3 1.9-4.5 1.9A9 9 0 1 1 21 12ZM13 21v-4a4 4 0 0 1 4-4h4',
 addpage:'M14 21H5a1 1 0 0 1-1-1V4q0-1 1-1h9l5 5v4M13 3v6h6m-1 6v7m-3.5-3.5h7',
 place:'M4 14l4.9-5 6.3 6.3M20 11V5.5A1.5 1.5 0 0 0 18.5 4h-13A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H12M18.5 15v7M15 18.5h7 M16 9a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0Z',
 wand:'M10 4c1.1 6 2.5 7.4 8 8.5-5.5 1.1-6.9 2.5-8 8.5C9 15 7.5 13.6 2 12.5 7.5 11.4 9 10 10 4ZM19 2v6m-3-3h6M19 17v4m-2-2h4',
 up:'M3 16v3q0 2 2 2h14q2 0 2-2v-3M7 9l5-5 5 5m-5-5v12',
 rotate:'M20 9A9 9 0 1 0 20 16M20 4v5h-5',
 check:'m4 12 5 5L20 6',zoom:'M4 4h6M4 4v6m16 10h-6m6 0v-6M4 4l16 16',minus:'M5 12h14',
 eraser:'m3 14 11-11 7 7-11 11H8Zm5-5 7 7m-6 5h12',
 layers:'m12 3 10 5-10 5L2 8zM2 13l10 5 10-5M2 17l10 5 10-5',
 loop:'M9 18C3 17 0 10 5 6 8 3 16 2 20 7s0 11-6 11M6 18a3 3 0 1 1 6 0 3 3 0 0 1-6 0m3 3q0 2-5 1',
 image:'M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M15 8h.01',
 star:'m12 2 3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1Z'
};
function icon(k){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(k==='pause'?'<path d="M8 5v14m8-14v14" stroke-width="4"/>':k==='play'?'<path d="m8 5 11 7-11 7Z" fill="currentColor"/>':'<path d="'+icons[k]+'"/>')+'</svg>'}
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const dockItems=[['upload','上传画作','place'],['pieces','我的素材','layers'],['magic','动起来','wand'],['text','文字','type'],['sticker','贴纸','sticker'],['pen','涂鸦','draw'],['add','加页','addpage']];
$('#dock').innerHTML=dockItems.map(([k,t,s],i)=>(i===2||i===6?'<i class="sep"></i>':'')+'<button data-act="'+k+'" aria-label="'+t+'">'+icon(s)+'<span>'+t+'</span></button>').join('');
function esc(t){return String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function btn(k,t,ic='',cl=''){return '<button class="'+cl+'" data-act="'+k+'" title="'+esc(t)+'">'+(ic?icon(ic):'')+(cl.includes('square')?'':esc(t))+'</button>'}
let toastTimer,modalToken=0;
function toast(msg,delay=2300){const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,delay)}
function modal(title,html,cls=''){
 Pieces.cleanup();modalToken++;$('#veil').hidden=false;const m=$('#panel');m.className=cls;
 m.innerHTML='<div class="modhead"><h2 id="modalTitle">'+esc(title)+'</h2>'+btn('close','关闭','close','square')+'</div>'+html;
 m.scrollTop=0;
}
function closeModal(){Pieces.cleanup();$('#veil').hidden=true;$('#panel').innerHTML='';modalToken++}
function canvas(w,h){let c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c}
function noise(){const c=canvas(230,230),ctx=c.getContext('2d'),im=ctx.createImageData(230,230);
for(let k=0;k<im.data.length;k+=4){let p=255-Math.pow(Math.random(),3)*47;im.data[k]=p;im.data[k+1]=p-1;im.data[k+2]=p-2;im.data[k+3]=255}
ctx.putImageData(im,0,0);document.documentElement.style.setProperty('--noise','url('+c.toDataURL()+')')}
noise();
