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
  a.style.setProperty('--i',Math.min(5,results.children.length+1));a.href=path;a.textContent=name;s.textContent=cat;a.append(s);results.append(a)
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
 if(!dlg.open||(!now&&dlg.classList.contains('closing')))return
 const done=()=>{dlg.close();dlg.classList.remove('closing')}
 if(now||reduce.matches)return done()
 dlg.classList.add('closing');setTimeout(done,340)
}
$('#menu').onclick=()=>openMenu(false)
$('#find').onclick=()=>openMenu(true)
$('#close').onclick=()=>closeMenu()
dlg.oncancel=e=>{e.preventDefault();closeMenu()}
dlg.onclick=e=>{
 const a=e.target.closest('a')
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 if(dlg.classList.contains('closing'))return
 closeMenu()
 setTimeout(()=>location.assign(a.href),reduce.matches?0:350)
}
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
const planes=all('.plane'),titles=planes.map(e=>e.querySelector('h1'))
titles.forEach(h=>{const str=h.textContent;h.setAttribute('aria-label',str);h.replaceChildren(...[...str].map(c=>{let s=document.createElement('span');s.textContent=c;return s}))})
const clock=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})
function updateTime(){$('time').textContent='北海　'+clock.format(new Date())}
updateTime();setInterval(updateTime,1000)
const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>clamp(t)**2*(3-2*clamp(t)),pi=Math.PI
const zones=all('canvas').map(el=>({el,ctx:el.getContext('2d')}))
let x=.6,y=.4,tx=x,ty=y,vx=0,vy=0,impulse=0,p=0,end=0,phase=0,restoring=false,prepared=false,navTimer,leaving=false,dirty=true
const frame=$('#next'),homeTitle=document.title,same=new URL(dest).origin===location.origin
let waiting=false,inside=false,backing=false
function prepare(){
 if(prepared)return
 prepared=true
 const reveal=()=>{
  if(frame.classList.contains('ready'))return
  if(same&&!frame.contentDocument?.querySelector('.post-list'))return
  frame.classList.add('ready')
  if(same){
   const doc=frame.contentDocument
   doc.addEventListener('click',e=>{
     const a=e.target.closest('a[href]')
     if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||a.target||a.hasAttribute('download'))return
     const link=new URL(a.href)
     if(!/^https?:$/.test(link.protocol)||link.pathname==='/blog/'&&link.hash)return
     e.preventDefault();location.assign(link.href)
   })
   doc.querySelector('.lucky-page')?.addEventListener('click',e=>{
    e.stopImmediatePropagation()
    const links=[...doc.querySelectorAll('a.post-card,.post-card a[href]')]
    if(links.length)location.assign(links[Math.floor(Math.random()*links.length)].href)
   },true)
  }
  sync()
 }
 frame.onload=reveal
 if(same){
  const inspect=()=>{
    if(frame.classList.contains('ready')||leaving)return
    const doc=frame.contentDocument
    if(doc?.readyState!=='loading'&&doc?.querySelector('.post-list'))reveal()
    else if(!inside&&performance.now()-start<10000)setTimeout(inspect,80)
  }
  const start=performance.now()
  setTimeout(inspect,80)
 }
 const parent=frame.parentNode
 frame.remove();frame.src=dest;parent.append(frame)
}
function handover(){
 if(inside||backing||dlg.open||end<.997||restoring||leaving)return
 if(!same||!frame.classList.contains('ready')){location.assign(dest);return}
 inside=true
 if(location.hash==='#blog'&&!history.state?.yuyeBlog)history.replaceState({yuyeBlog:true,direct:true},'',location.href)
 if(location.hash!=='#blog')history.pushState({yuyeBlog:true},'','#blog')
 document.title=frame.contentDocument.title
 frame.inert=false;frame.tabIndex=0;frame.classList.add('live')
 main.inert=true;opening.inert=true
 frame.focus({preventScroll:true})
}
function undo(){
 inside=false;main.inert=false;opening.inert=false
 frame.inert=true;frame.tabIndex=-1;frame.classList.remove('live')
 document.title=homeTitle
}
addEventListener('popstate',()=>{
 if(location.hash==='#blog'){restoring=false;scrollTo(0,gate.offsetTop);sync();return}
 if(!inside&&!backing&&end<.98)return
 restoring=true;undo()
 if(!backing)requestAnimationFrame(()=>{
  const to=document.getElementById(location.hash.slice(1))
  scrollTo(0,to?to.offsetTop:gate.offsetTop-innerHeight)
 })
 backing=false
 requestAnimationFrame(()=>requestAnimationFrame(()=>{restoring=false;sync()}))
})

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
 const arrival=ease((p-1.08)/.86)
 root.style.setProperty('--arrival',arrival)
 root.style.setProperty('--caption',ease((p-1.59)/.35))
 root.style.setProperty('--offset',Math.min(0,scrollY-Y)+'px')
 opening.inert=p>=1.94
 main.style.pointerEvents=p<1.94?'none':''
 if(p<2.1){
  const t=ease((p-.12)/.78)
  planes[1].style.opacity=t*(1-ease((p-1.36)/.26))
  planes[0].style.opacity=1-ease((p-.63)/.36)
  titles.forEach((h,i)=>[...h.children].forEach((s,k)=>{
    const q=i?1-ease((p-.22-.073*k)/.41)+ease((p-1.03-.07*k)/.48):ease((p-.03-.07*k)/.48)
    s.style.opacity=1-q;s.style.transform='translateY('+(reduce.matches?0:q*(i&&p<1?28:-28))+'px)'
  }))
 }
 const r=gate.getBoundingClientRect()
 end=clamp((innerHeight-r.top)/r.height)

 if(r.top<innerHeight*2.15)prepare()
 const edge=30*(1-ease((end-.66)/.34))
 frame.style.borderRadius=edge+'px '+edge+'px 0 0'
 $('header').style.opacity=ease((p-1.56)/.44)*(1-ease(end*3))
 $('header').inert=end>.3
 if(inside&&end<.985&&location.hash==="#blog"&&!backing){if(history.state?.direct){history.replaceState(null,'','#portfolio');undo()}else{backing=true;history.back()}}
 if(end>.997&&!inside&&!restoring&&!leaving&&!dlg.open){
   if(frame.classList.contains('ready')){clearTimeout(navTimer);handover()}
   else if(!waiting){waiting=true;navTimer=setTimeout(()=>{waiting=false;handover()},1800)}
 }else{clearTimeout(navTimer);waiting=false}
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
 if(location.hash==='#blog'&&!inside){
  restoring=false;root.classList.add('free');prepare()
  requestAnimationFrame(()=>{scrollTo(0,gate.offsetTop);size()})
  return
 }
 requestAnimationFrame(()=>{if(!inside&&restoring&&location.hash!=='#blog'&&(gate.getBoundingClientRect().top<innerHeight*.4))scrollTo(0,gate.offsetTop-innerHeight);restoring=false;size()})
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
function current({ctx:c,w,h},t,hero=false){
 const night=dark(),mobile=w<700,u=Math.min(w,h),q=ease(p),v=1-q
 const mx=w*x,my=h*y,r=mobile?106:171,px=(x-.5)*u*.07,py=(y-.5)*u*.05
 const cx=w*(mobile?.67:.71)+px+Math.sin(t*.37)*u*.032
 const cy=h*(mobile?.285:.42)+py+Math.cos(t*.45)*u*.037
 const rad=u*((mobile?.32:.33)+.014*Math.sin(t*.95))
 c.clearRect(0,0,w,h)
 c.globalCompositeOperation='source-over'
 const glow=(X,Y,W,H,a,col,rot=0)=>{c.globalAlpha=a;halo(c,X,Y,W,H,col,rot)}
 const blue=night?'#226dfaab':'#639fffb0',cyan=night?'#29bce697':'#80ebffb0',iris=night?'#584de184':'#9597ff96'
 const crest=X=>h*(mobile?.32:.43)+u*(.12*Math.sin(t*.49+X/w*2.1)-.54*(X/w-.4))+py
 if(hero){
  const ax=w*(.82+.1*Math.sin(.52*t))+px,ay=h*(.14+.052*Math.cos(.7*t))+py
  glow(ax,ay,w*.65,u*.67,1,night?'#235debca':'#438efed1',-.22)
  glow(ax-u*.19,ay+u*.1,w*.49,u*.36,.62,night?'#4a66f4ac':'#86baffc8',-.32)
  glow(w*(.55+.1*Math.sin(.49*t)),ay-.07*u,w*.43,u*.36,.85,iris,-.32)
  glow(ax-u*.08,ay+u*.08,w*.37,u*.31,.97,cyan,-.26)
 }else{
  if(v>.001){
   glow(w*.64,crest(w*.64),w*.92,u*.57,v*.65,blue,-.3)
   glow(w*.38,crest(w*.38)+.02*u,w*.63,u*.31,v*.54,cyan,-.4)
   for(let k=0;k<7;k++){
    const b=k/6,dy=(b-.5)*u*.38
    const g = c.createLinearGradient(0,0,w,0)
    const hue=[iris,blue,cyan,blue,iris,cyan,blue][k]
    g.addColorStop(0,hue.slice(0,7)+'00');g.addColorStop(.52+.25*Math.sin(t*.68+b*6),hue);g.addColorStop(1,hue.slice(0,7)+'00')
    c.strokeStyle=g
    for(let j=1;j<=9;j++){
     c.globalAlpha=v*.10;c.lineWidth=u*(.003+.016*j)
     c.beginPath()
     for(let i=-1;i<=61;i++){
      const X=w*i/60
      c.lineTo(X,crest(X)+dy*(.68+.24*Math.cos(i/16+t*.51))+u*.036*Math.sin(i/17+t*.71+b*5))
     }
     c.stroke()
    }
   }
  }
  if(q>.001){
   glow(cx,cy,rad*2.04,rad*1.97,q*.63,iris)
   const a=t*.49+q*1.7
   for(let k=0;k<3;k++){
    let ang=a+k*2.095
    glow(cx+Math.cos(ang)*rad,cy+Math.sin(ang)*rad,rad*.83,rad*.43,q*.92,[blue,cyan,iris][k],ang+pi/2)
    c.strokeStyle=[blue,cyan,iris][k]
    for(let j=1;j<=16;j++){
     c.lineWidth=rad*(.002+j*j*.0016);c.globalAlpha=q*(.024+.12/j)
     c.beginPath();c.arc(cx,cy,rad,ang-1.12,ang+1.12);c.stroke()
    }
   }
  }
 }
 c.globalCompositeOperation='source-over'
 const step=mobile?10:14,row=mobile?14:18,letters='010110Y0U101E01',flow=t*(hero?10:18)
 c.font=(mobile?'10':'12')+'px ui-monospace,Menlo,monospace'
 c.textAlign='center';c.textBaseline='middle'
 for(let i=-1;i<w/step+1;i++){
  let X=i*step+flow%step,f=X/w,base=crest(X)
  let shift=hero?0:v*.15*(base-crest(0))+q*row*Math.sin(t*.5+f*3)
  for(let j=-Math.ceil(u*.16/row);j<h/row+Math.ceil(u*.16/row);j++){
   const Y=j*row+shift,dx=X-mx,dy=Y-my,dist=Math.hypot(dx,dy)
   const near=clamp(1-dist/r)**2*impulse
   let fade
   if(hero)fade=Math.exp(-(((X-cx)/(w*.39))**2+((Y-h*.16-py+u*.09*Math.sin(t*.56+f*3))/(u*.26))**2))
   else fade=v*Math.exp(-(((Y-base)/(u*.18))**2))+q*Math.exp(-(((Math.hypot(X-cx,Y-cy)-rad)/(u*.11))**2))
   const seed=(i-Math.floor(flow/step))*79+j*409
   const strength=(fade*(.32+.095*Math.sin(seed+t*1.5))+near*.93)*(1-.92*(1-ease((f-.2)/.44))*ease((Y/h-.36)/.11)*(1-ease((Y/h-.58)/.13)))
   if(strength<.046)continue
   const push=near*27/(dist+1)
   c.globalAlpha=Math.min(.95,strength)
   c.fillStyle=night?'#b2e7ff':'#185aa9'
   c.fillText(letters[Math.abs(seed+Math.floor(t*(near>.22?10:.42)+f*3))%letters.length],X+dx*push,Y+dy*push)
  }
 }
 c.globalAlpha=1
}
function transition({ctx:c,w,h},q){
 c.clearRect(0,0,w,h)
 if(!q||q>=1||reduce.matches)return
 const g=c.createLinearGradient(0,0,w,0)
 ;['#497adf','#349eff','#4adbe9','#969afe','#edacdd','#ffbd92','#7fbcff'].forEach((v,i)=>g.addColorStop(i/6,v))
 c.fillStyle=c.strokeStyle=g
 const fold=ease((q-.16)/.28),rise=ease(q/.2),gather=ease((q-.43)/.32)
 const H=Math.max(1.5,h*.52*rise*(1-fold)),top=h*(.17+.22*fold)
 c.globalAlpha=(dark()?.62:.43)*(1-gather)
 c.beginPath();c.roundRect(0,top,w,H,Math.min(H/2,16));c.fill()
 for(let i=0;i<42;i++){
   const f=i/41,l=ease((q-.38-f*.15)/.26)
   const Y=top+H*f+Math.sin(l*pi)*f*h*.12+h*l*.055
   c.globalAlpha=(.08+.51*fold)*(1-ease((q-.67)/.29))
   c.lineWidth=.86;c.beginPath();c.moveTo(0,Y)
   c.bezierCurveTo(w*.36,Y,w*.38,Y+h*.36*l,w*.5,Y+h*.36*l)
   c.bezierCurveTo(w*.62,Y+h*.36*l,w*.64,Y,w,Y);c.stroke()
 }
 c.globalAlpha=1
}
$('#mode').addEventListener('click',()=>dirty=true)
let last=0
function tick(ms){
 requestAnimationFrame(tick)
 const quiet=reduce.matches
 if(document.hidden||dlg.open||(!dirty&&p>3.2)||(!dirty&&(quiet||ms-last<32)))return
 const dt=Math.min(.04,(ms-last)/1000);last=ms
 if(!quiet){
  vx+=(75*(tx-x)-15*vx)*dt;vy+=(75*(ty-y)-15*vy)*dt;x+=vx*dt;y+=vy*dt
  impulse*=Math.exp(-dt*3);phase+=dt
 }
 if(p<=2){current(zones[0],phase);opening.style.visibility="visible"}else opening.style.visibility="hidden"
 if(p>1&&p<3.2)current(zones[1],phase,true)
 if(dirty){
  const height=zones[2].h
  const progress=clamp((innerHeight-gate.getBoundingClientRect().top+height+24)/(innerHeight-12))
  transition(zones[2],progress)
 }
 dirty=false
}
function issue(){if(location.hash==='#print')$('#print').open=true; if(location.hash==='#research')$('#research details').open=true; if(location.hash==='#play')$('#play details').open=true}
issue();addEventListener('hashchange',issue)
size();requestAnimationFrame(tick)
})()
