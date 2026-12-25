const $=s=>document.querySelector(s),C=window.SITE;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
/* intro and sound */
const iv=$('#iv'),music=$('#music'),mute=$('#mute');let inIntro=true,muted=false;
let locked=false; // true while the browser is holding back sound
async function startIntro(){iv.volume=C.introVolume;iv.muted=muted;
 try{await iv.play()}catch{locked=true;iv.muted=true;$('#start').hidden=false;iv.play().catch(()=>{})}}
function unlock(e){if(!locked||e.target.closest?.('#skip,#mute'))return;locked=false;$('#start').hidden=true;
 if(inIntro){iv.muted=muted;iv.currentTime=0;iv.play()}}
addEventListener('click',unlock);addEventListener('keydown',unlock);
function endIntro(){if(!inIntro)return;inIntro=false;iv.pause();$('#intro').classList.add('done');$('#skip').hidden=true;
 music.volume=C.homeVolume;music.muted=muted;music.play().catch(()=>addEventListener('click',()=>music.play(),{once:true}))}
$('#skip').onclick=endIntro;iv.onended=iv.onerror=endIntro;
mute.onclick=()=>{muted=!muted;iv.muted=music.muted=muted;mute.textContent=muted?'Unmute':'Mute'};
startIntro();

/* scroll video */
const bg=$('#bg');let target=0;
const ready=()=>{$('#load').hidden=true;bg.play().then(()=>bg.pause()).catch(()=>{})};
bg.addEventListener('loadeddata',ready,{once:true});
bg.onerror=()=>{$('#load').hidden=false;$('#load').textContent='Video unavailable: check assets/scroll.mp4'};
// a blob seeks reliably on any server; the direct path covers opening index.html from disk
fetch('assets/scroll.mp4').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>bg.src=URL.createObjectURL(b)).catch(()=>bg.src='assets/scroll.mp4');
addEventListener('touchstart',()=>bg.play().then(()=>bg.pause()).catch(()=>{}),{once:true});
(function tick(){const max=document.documentElement.scrollHeight-innerHeight,p=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
 $('#bar').style.transform=`scaleX(${p})`;
 if(bg.duration&&!bg.seeking){target=p*(bg.duration-.04);const d=target-bg.currentTime;if(Math.abs(d)>.02)bg.currentTime+=d*.35}
 requestAnimationFrame(tick)})();

/* cursor: left click pulse */
const cur=$('#cur');let last=0;
const probe=new Image;probe.onload=()=>{cur.style.setProperty('--i','url(assets/cursor.png)');cur.classList.add('img')};probe.src='assets/cursor.png';
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;cur.style.translate=`${e.clientX}px ${e.clientY}px`;document.documentElement.classList.add('mouse');cur.classList.toggle('hot',!!e.target.closest('a,button,video,audio'));
 });
addEventListener('pointerdown',e=>{if(e.button||e.pointerType!=='mouse'||Date.now()-last<350)return;last=Date.now();
 const f=(s,css,to,ms)=>{const n=el('div',{className:'fx'});n.style.cssText=`left:${e.clientX-s/2}px;top:${e.clientY-s/2}px;width:${s}px;height:${s}px;${css}`;document.body.append(n);n.animate(to,{duration:ms,easing:'ease-out',fill:'forwards'}).onfinish=()=>n.remove()};
 f(40,'border:2px solid #7ab8ff;box-shadow:0 0 20px #7a3cff,inset 0 0 20px #2ea8ff',{transform:['scale(.2)','scale(4)'],opacity:[1,0]},600);
 for(let i=0;i<10;i++){const a=i*.628;f(6,'background:#5cc0ff;box-shadow:0 0 8px #5cc0ff',{transform:['translate(0,0)',`translate(${Math.cos(a)*70}px,${Math.sin(a)*70}px)`],opacity:[1,0]},500)}},true);

/* sections, filled from content.js */
function media(src){const k=/\.(png|jpe?g|webp|gif)$/i.test(src)?'img':/\.(mp4|webm)$/i.test(src)?'video':/\.(mp3|m4a|wav|ogg)$/i.test(src)?'audio':'a';
 if(k==='img')return el('img',{src,alt:'',loading:'lazy'});
 if(k==='a')return el('a',{href:src,textContent:src.split('/').pop(),target:'_blank'});
 const v=el(k,{src,controls:true,preload:'none'});v.onplay=()=>music.pause();v.onpause=v.onended=()=>music.play().catch(()=>{});return v}
C.sections.forEach(s=>{const sec=el('section',{},el('h2',{textContent:s.title}));
 s.items.forEach(i=>{const a=el('article',{},el('h3',{textContent:i.title||''}),el('small',{textContent:i.date||''}),el('p',{textContent:i.details||''}));
  (i.media||[]).forEach(m=>a.append(media(m)));
  (i.links||[]).forEach(x=>a.append(el('div',{},el('a',{href:x,textContent:x,target:'_blank',rel:'noopener'}))));
  sec.append(a)});
 $('#content').append(sec)});
document.addEventListener('mouseleave',()=>document.documentElement.classList.remove('mouse'));
