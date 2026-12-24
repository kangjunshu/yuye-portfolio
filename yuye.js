(()=>{
'use strict'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme:dark)')
const dark=()=>root.dataset.mode==='dark'
let override=!!root.dataset.mode
function mode(v){root.dataset.mode=v?'dark':'light';$('#mode').setAttribute('aria-label',v?'浅色模式':'深色模式')}
if(!override)mode(system.matches);else mode(dark())
system.onchange=()=>{if(!override)mode(system.matches)}
$('#mode').onclick=()=>{override=true;mode(!dark());try{localStorage.yuyeMode=root.dataset.mode}catch{}}
const dlg=$('dialog'),input=$('input'),results=$('#results'),entries=JSON.parse($('#data').textContent)
all('#links a').forEach((a,i)=>a.style.setProperty('--i',i))
function search(){
 const term=input.value.trim().toLowerCase()
 results.replaceChildren()
 for(let [name,path,cat] of entries){
  if(!(name+cat).toLowerCase().includes(term))continue
  const a=document.createElement('a'),s=document.createElement('small')
  a.href=path;a.textContent=name;s.textContent=cat;a.append(s);results.append(a)
 }
 if(!results.children.length)results.textContent='没有找到相关内容'
}
function openMenu(find){
 if(dlg.open)return
 $('#links').hidden=find;$('#search').hidden=!find
 dlg.showModal();dlg.scrollTop=0
 if(find){input.value='';search();input.focus({preventScroll:true})}
}
function closeMenu(now=false){
 if(!dlg.open)return
 const done=()=>{dlg.close();dlg.classList.remove('closing')}
 if(now||reduce.matches)return done()
 dlg.classList.add('closing');setTimeout(done,270)
}
$('#menu').onclick=()=>openMenu(false)
$('#find').onclick=()=>openMenu(true)
$('#close').onclick=()=>closeMenu()
dlg.oncancel=e=>{e.preventDefault();closeMenu()}
dlg.onclick=e=>{if(e.target.closest('a'))closeMenu(true)}
input.oninput=search
input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)results.querySelector('a')?.click()}
addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(dlg.open)closeMenu(true);openMenu(true)}
})
addEventListener('pagehide',()=>closeMenu(true))
if($('#list')){
 const tabs=all('[data-filter]')
 function choose(){
  let tab=tabs.find(b=>encodeURIComponent(b.dataset.filter)===location.hash.slice(1))||tabs[0]
  tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab))
  all('[data-cat]').forEach(a=>a.hidden=tab!==tabs[0]&&tab.dataset.filter!==a.dataset.cat)
 }
 tabs.forEach(b=>b.onclick=()=>{location.hash=b.dataset.filter;choose()})
 addEventListener('hashchange',choose);choose();return
}
const main=$('main'),opening=$('#opening'),advance=$('#advance'),gate=$('#gate'),dest=$('#enter').href
const planes=all('.plane'),titles=planes.map(e=>e.querySelector('h1')),paintings=planes.map(e=>e.querySelector('img'))
titles.forEach(h=>{const str=h.textContent;h.setAttribute('aria-label',str);h.replaceChildren(...[...str].map(c=>{let s=document.createElement('span');s.textContent=c;return s}))})
const clock=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})
function updateTime(){$('time').textContent='北海　'+clock.format(new Date())}
updateTime();setInterval(updateTime,1000)
const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>clamp(t)**2*(3-2*clamp(t)),pi=Math.PI
const zones=all('canvas').map(el=>({el,ctx:el.getContext('2d')}))
let x=.6,y=.4,tx=x,ty=y,vx=0,vy=0,impulse=0,p=0,end=0,phase=0,restoring=false,prepared=false,navTimer,leaving=false,dirty=true
function size(){
 for(const z of zones){
  let r=Math.min(devicePixelRatio,1.6)
  z.w=z.el.offsetWidth;z.h=z.el.offsetHeight;z.el.width=z.w*r;z.el.height=z.h*r;z.ctx.setTransform(r,0,0,r,0,0)
 }
 sync()
}
function sync(){
 const h=$('#second').offsetHeight
 p=scrollY/h
 const Y=main.offsetTop
 root.classList.toggle('free',scrollY>=Y-1)
 main.classList.toggle('scrolled',scrollY>Y+70)
 advance.href=p<.55?'#second':'#portfolio'
 if(p<2.1){
  const t=ease((p-.12)/.78)
  planes[1].style.opacity=t
  planes[0].style.opacity=1-ease((p-.63)/.36)
  titles.forEach((h,i)=>[...h.children].forEach((s,k)=>{
    const q=i?1-ease((p-.26-.09*k)/.5):ease((p-.03-.07*k)/.48)
    s.style.opacity=1-q;s.style.transform='translateY('+(reduce.matches?0:q*(i?28:-28))+'px)'
  }))
 }
 const r=gate.getBoundingClientRect()
 end=clamp((innerHeight-r.top)/r.height)
 main.style.borderRadius=(38*(1-ease((p-1.8)/.2)))+"px "+(38*(1-ease((p-1.8)/.2)))+"px 0 0"
 if(r.top<innerHeight*1.7&&!prepared){
   prepared=true
   const hint=document.createElement('link');hint.rel='prefetch';hint.href=dest;hint.as='document';document.head.append(hint)
 }
 $('#pull a').style.opacity=clamp((end-.58)*4)
 $('header').style.opacity=1-ease(end*3)
 $('header').inert=end>.3
 clearTimeout(navTimer)
 if(end>.997&&!restoring&&!leaving&&!dlg.open){
  navTimer=setTimeout(()=>{if(end>.997&&!dlg.open){leaving=true;location.assign(dest)}},240)
 }
 dirty=true
}
addEventListener('scroll',sync,{passive:true});addEventListener('resize',size)
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth;ty=e.clientY/innerHeight;impulse=Math.min(1,impulse+.13)},{passive:true})
addEventListener('pointerdown',e=>{tx=e.clientX/innerWidth;ty=e.clientY/innerHeight;impulse=1},{passive:true})
addEventListener('pagehide',()=>{clearTimeout(navTimer);leaving=true})
addEventListener('pageshow',e=>{
 sync()
 restoring=e.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward'
 leaving=false
 requestAnimationFrame(()=>{if(restoring&&(gate.getBoundingClientRect().top<innerHeight*.4))scrollTo(0,gate.offsetTop-innerHeight);restoring=false;size()})
})
for(let a of [$('.skip'),advance,$('#enter')])a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 if(a.id==='enter'&&reduce.matches)return
 e.preventDefault()
 const target=a.id==='enter'?gate:$(a.hash)
 target.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'})
}
function halo(c,cx,cy,rx,ry,color,tilt=0){
 c.save();c.translate(cx,cy);c.rotate(tilt);c.scale(rx,ry)
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function coast({ctx:c,w,h},t){
 const night=dark()
 for(let i=0;i<2;i++)paintings[i].style.transform='translate3d('+((.5-x)*2.6)+'%,'+((.5-y)*2.8+(i-p)*1.6)+'%,0) scale('+(1.085+.012*Math.sin(.51*t+i))+')'
 c.clearRect(0,0,w,h)
 halo(c,w*(.69+.08*Math.sin(t*.55)+.15*(x-.5)),h*(.38+.15*(y-.5)),w*.55,h*.26,night?'#2da9ff4d':'#ffffffcc',-.32+.1*Math.sin(.7*t))
 c.fillStyle=night?'#8bdcff':'white'
 for(let i=0;i<118;i++){
  const k=i*73.54,u=(k+t*(.005+i%4*.002))%1,v=.63+.34*((k*1.273)%1)+.013*Math.sin(t*.62+i)
  c.globalAlpha=(.55+.45*Math.sin(k+t*1.4))*(.35+.5*u)
  c.beginPath();c.ellipse(u*w,v*h,1.4+i%7,.72,-.09,0,pi*2);c.fill()
 }
 c.globalAlpha=1
 if(impulse>.02){
  c.strokeStyle='rgba(255,255,255,'+impulse*.6+')'
  c.beginPath();c.ellipse(x*w,y*h,90*(1-impulse),26*(1-impulse),-.1,0,pi*2);c.stroke()
 }
}
function silk({ctx:c,w,h},t){
 c.clearRect(0,0,w,h)
 const darkMode=dark(),m=w<700
 const px=.73+.12*(x-.5)+.04*Math.cos(t*.45),py=.225+.12*(y-.5)
 halo(c,w*px,h*py,w*(m?.96:.59),h*.46,darkMode?'#084fb369':'#b6ddff9e',-.18)
 halo(c,w*(px+.18),h*(py+.06),w*.38,h*.24,darkMode?'#0b96c24d':'#a6f1ff87',-.54)
 c.save()
 c.translate(w*px,h*py);c.scale((m?w*1.56:w)/1000,Math.min(1.35,h/800)*(m?.67:1))
 let a=c.createLinearGradient(-510,0,470,0)
 a.addColorStop(0,'#459fff00');a.addColorStop(.34,darkMode?'#1a78fb':'#459fff');a.addColorStop(.61,darkMode?'#57ddff':'#2196f3');a.addColorStop(1,'#2196f300')
 c.strokeStyle=a
 for(let i=0;i<76;i++){
  let f=i/75
  c.beginPath()
  c.moveTo(-520,-180+f*130)
  c.bezierCurveTo(-120,-390+f*510+80*Math.sin(t*.44),-150+350*x,490-390*f+90*Math.cos(t*.47+f)+y*65,510,-265+f*280)
  c.lineWidth=1+2*Math.sin(f*pi);c.globalAlpha=(.05+.13*Math.sin(f*pi))*(darkMode?.7:1);c.stroke()
 }
 c.restore()
}
function transition({ctx:c,w,h},q){
 c.clearRect(0,0,w,h)
 const g=c.createLinearGradient(0,0,w,0)
 ;['#395ee6','#349eff','#4adbe9','#969afe','#edacdd','#ffbd92','#7fbcff'].forEach((v,i)=>g.addColorStop(i/6,v))
 c.fillStyle=c.strokeStyle=g
 const fold=ease((q-.32)/.32),rise=ease(q/.37),gather=ease((q-.64)/.24)
 const H=Math.max(2,Math.min(h*.32,246)*rise*(1-fold)),top=h*(.01+.045*rise+.23*fold)
 c.globalAlpha=(dark()?.64:.48)*(1-gather);c.beginPath();c.roundRect(0,top,w,H,Math.min(H/2,32));c.fill()
 c.globalAlpha=1
 for(let i=0;i<40;i++){
  const f=i/39,l=ease((q-.59-f*.1)/.25)
  const Y=top+H*f+Math.sin(l*pi)*f*80+h*l*.16
  c.globalAlpha=(.16+.5*fold)*(1-ease((q-.83)/.15))
  c.lineWidth=.85;c.beginPath();c.moveTo(0,Y)
  c.bezierCurveTo(w*.36,Y,w*.39,Y+h*.15*l,w*.5,Y+h*.15*l)
  c.bezierCurveTo(w*.61,Y+h*.15*l,w*.64,Y,w,Y);c.stroke()
 }
 c.globalAlpha=1
}
let last=0
function tick(ms){
 requestAnimationFrame(tick)
 const quiet=reduce.matches
 if(document.hidden||dlg.open||(!dirty&&(quiet||ms-last<32)))return
 const dt=Math.min(.04,(ms-last)/1000);last=ms
 if(!quiet){
  vx+=(75*(tx-x)-15*vx)*dt;vy+=(75*(ty-y)-15*vy)*dt;x+=vx*dt;y+=vy*dt
  impulse*=Math.exp(-dt*3);phase+=dt
 }
 if(p<=2){coast(zones[0],phase);opening.style.visibility="visible"}else opening.style.visibility="hidden"
 if(p>1&&p<3.2)silk(zones[1],phase)
 if(end>0&&dirty)transition(zones[2],end)
 dirty=false
}
function issue(){if(location.hash==='#print')$('#print').open=true}
issue();addEventListener('hashchange',issue)
size();requestAnimationFrame(tick)
})()
