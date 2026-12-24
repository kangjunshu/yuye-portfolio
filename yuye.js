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
 dlg.classList.add('closing');setTimeout(done,505)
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
 setTimeout(()=>location.assign(a.href),reduce.matches?0:510)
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
   all('.leaf').forEach(preview)
 }
 gate.style.setProperty('--reveal',reduce.matches?1:ease((end-.23)/.66))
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
// Both canvases share the same wave phase, cursor spring and glyph grid.
function current({ctx:c,w,h},t,hero=false){
 const night=dark(),mobile=w<700,turn=hero?1.64:ease(p),unit=Math.min(h,w*1.06)
 const cx=w*x,cy=h*y,focus=mobile?120:180
 const anchor=h*(hero?(mobile?.22:.25):.31)+unit*.032*Math.sin(t*.83)
 const bend=t*.62+turn*2.6
 const sw=(u)=>anchor+unit*(.16*Math.sin(5.5*u+bend)+.045*Math.cos(9*u-t*.7)+.11*(x-.5)*Math.cos(5*u)+.15*(y-.5))
 const height=(u)=>unit*(.065+.165*(.5+.5*Math.cos(5.9*u-t*.58+turn*3)))
 c.clearRect(0,0,w,h)
 c.globalCompositeOperation='source-over'
 halo(c,w*(.67+Math.sin(t*.47)*.18),anchor,w*.73,unit*.61,night?'#1263bc6e':'#b7e2ffb0',-.21)
 halo(c,w*(.27+Math.sin(t*.62)*.21),anchor*.61,w*.46,unit*.35,night?'#5045aa40':'#b4c7ff60',.39)
 c.globalCompositeOperation=night?'lighter':'source-over'
 const px=mobile?5:8
 const knots=[]
 for(let X=-px;X<=w+px;X+=px){
   const u=X/w,b=sw(u),r=height(u)
   const pull=Math.exp(-((X-cx)**2+(b-cy)**2)/(focus*focus*2))*(cy-b)*(.26+.35*impulse)
   knots.push([X,b+pull,r,u])
 }
 for(let j=0;j<3;j++){
   const shade=['#278dfa','#3bbff5','#778aff'][j]
   const grad=c.createLinearGradient(0,0,w,0)
   grad.addColorStop(0,shade+'20');grad.addColorStop(.32,shade+'a4');grad.addColorStop(.75,shade+'fa');grad.addColorStop(1,shade+'84')
   c.strokeStyle=grad
   for(let k=-18;k<=18;k++){
     const f=k/18
     c.globalAlpha=(night?.076:.109)*(1-f*f)+.004
     c.lineWidth=(k===0?1.15:Math.max(2.4,unit*.008))+Math.abs(f)*unit*.016
     c.beginPath()
     for(const [X,b,r,u] of knots){
       const z=Math.sin(u*6+t*.57+j*.6+turn)
       const Y=b+r*(.59*f*z+(j-1)*.34*Math.cos(5*u-t*.66+turn)+f*f*.18)
       c.lineTo(X,Y)
     }
     c.stroke()
   }
 }
 c.globalCompositeOperation='source-over'
 const step=mobile?10:13,row=mobile?14:17,letters='01010110Y01U10E01'
 c.font=(mobile?'10':'12')+'px ui-monospace,Menlo,Consolas,monospace'
 c.textAlign='center';c.textBaseline='middle'
 const off=(t*(mobile?14:20))%step,skip=Math.floor(t*(mobile?14:20)/step)
 for(let col=-1;col<=w/step+1;col++){
   const X=col*step+off,u=X/w,base=sw(u),r=height(u)+unit*.065
   const tilt=unit*.042*Math.sin(5.5*u+bend)+unit*.025*Math.cos(u*7.6-t*.6)
   for(let j=-2;j<h/row+2;j++){
     const Y=j*row+tilt,dy=Y-base,dx=X-cx,ds=Y-cy,d=Math.hypot(dx,ds)
     const hit=clamp(1-d/focus),flare=hit*hit*(.4+.6*impulse)
     const envelope=Math.exp(-2.2*(dy/r)**2)
     const protect=(1-ease((u-.16)/.44))*ease((Y/h-.34)/.13)*(1-ease((Y/h-.59)/.14))
     const seed=(col-skip)*79+j*409
     const shimmer=.61+.39*Math.sin(seed*5.17+t*1.6)
     const opacity=(envelope*(.24+.2*shimmer)+flare*.87)*(1-protect*.93)*(hero?.82:1)
     if(opacity<.044)continue
     const push=flare*(18+10*Math.cos(d*.06-5*t))/(d+1)
     c.fillStyle=night?(hit>.4?'#e9fbff':'#93dcff'):(hit>.4?'#064fa7':'#226ec5')
     c.globalAlpha=Math.min(.98,opacity)
     const ch=letters[Math.abs(seed+Math.floor(t*(hit>.5?10:.62)+u*3+j*.18))%letters.length]
     c.fillText(ch,X+dx*push,Y+ds*push)
   }
 }
 c.globalAlpha=1
}
function transition({ctx:c,w,h},q){
 c.clearRect(0,0,w,h)
 const g=c.createLinearGradient(0,0,w,0)
 ;['#497adf','#349eff','#4adbe9','#969afe','#edacdd','#ffbd92','#7fbcff'].forEach((v,i)=>g.addColorStop(i/6,v))
 c.fillStyle=c.strokeStyle=g
 const fold=ease((q-.16)/.28),rise=ease(q/.2),gather=ease((q-.43)/.32)
 const H=Math.max(1.5,h*.135*rise*(1-fold)),top=h*(.02+.06*fold)
 c.globalAlpha=(dark()?.62:.43)*(1-gather)
 c.beginPath();c.roundRect(0,top,w,H,Math.min(H/2,16));c.fill()
 for(let i=0;i<42;i++){
   const f=i/41,l=ease((q-.38-f*.15)/.26)
   const Y=top+H*f+Math.sin(l*pi)*f*18+h*l*.025
   c.globalAlpha=(.08+.51*fold)*(1-ease((q-.67)/.29))
   c.lineWidth=.86;c.beginPath();c.moveTo(0,Y)
   c.bezierCurveTo(w*.36,Y,w*.38,Y+h*.127*l,w*.5,Y+h*.127*l)
   c.bezierCurveTo(w*.62,Y+h*.127*l,w*.64,Y,w,Y);c.stroke()
 }
 c.globalAlpha=1
}
async function preview(a,index){
 if(new URL(a.href).origin!==location.origin)return
 try{
   const response=await fetch(a.href,{priority:'low'})
   if(!response.ok)return
   const page=new DOMParser().parseFromString(await response.text(),'text/html')
   const text=sel=>page.querySelector(sel)?.textContent.trim()
   if(index===0){
     const rows=[...page.querySelectorAll('.post-list .post-card')].map(c=>c.querySelector('.headline,.post-title')?.textContent.trim()).filter(Boolean)
     a.querySelectorAll('.issue p').forEach((p,i)=>{if(rows[i])p.textContent=rows[i]})
   }else{
     const title=text('.article.banner .title'),copy=[...page.querySelectorAll('article.md-text>p')].slice(0,3).map(el=>el.textContent.trim()).join(' ')
     if(title)a.querySelector('h3').textContent=title
     if(copy)a.querySelector('p').textContent=copy
   }
 }catch{/* The linked static previews remain available offline. */}
}
$('#mode').addEventListener('click',()=>dirty=true)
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
 if(p<=2){current(zones[0],phase);opening.style.visibility="visible"}else opening.style.visibility="hidden"
 if(p>1&&p<3.2)current(zones[1],phase,true)
 if(end>0&&dirty)transition(zones[2],end)
 dirty=false
}
function issue(){if(location.hash==='#print')$('#print').open=true; if(location.hash==='#research')$('#research details').open=true; if(location.hash==='#play')$('#play details').open=true}
issue();addEventListener('hashchange',issue)
size();requestAnimationFrame(tick)
})()
