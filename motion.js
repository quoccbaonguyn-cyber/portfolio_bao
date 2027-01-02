import {mountSensorReplay} from './sensor-replay.js'
import {createTunnelExit} from './tunnel-exit.js'
import {createPacketTunnel} from './packet-tunnel.js'
import {createLayerDive} from './layer-dive.js'
import {createCourtMap} from './court-map.js'
import {createCourtShot} from './court-shot.js'
import {createFlight} from './flight.js'
import {createFields} from './fields.js'
export const titles=['Identity','Profile','Intelligence','Deconstruction','Infrastructure','Network','NEXORA','Contact']
const sections=[...document.querySelectorAll('main > section')]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const narrow=matchMedia('(max-width: 700px)')
export function jump(index){
  const section=sections[index]
  if(!section)return
  const landingRatio={nexora:1.74,about:.6,intelligence:.65,deconstruction:.68,infrastructure:.7,network:.7,contact:.84}[section.id]||0
  const landing=reduced.matches?0:innerHeight*landingRatio
  scrollTo({top:scrollY+section.getBoundingClientRect().top+landing,behavior:reduced.matches?'instant':'smooth'})
}
export function motion(updateAudio){
  const replay=mountSensorReplay()
  const fields=createFields()
  const flight=createFlight()
  const courtShot=createCourtShot()
  const courtMap=createCourtMap()
  const layerDive=createLayerDive()
  const packetTunnel=createPacketTunnel()
  const tunnelExit=createTunnelExit()
  const networkIndex=sections.findIndex(section=>section.id==='network')
  const tunnelIndex=sections.findIndex(section=>section.id==='infrastructure')
  const layersIndex=sections.findIndex(section=>section.id==='deconstruction')
  const intelligenceIndex=sections.findIndex(section=>section.id==='intelligence')
  const aboutIndex=sections.findIndex(section=>section.id==='about')
  const coreIndex=sections.findIndex(section=>section.id==='nexora')
  const frames=sections.map(section=>section.querySelector('.chapter-frame'))
  const contactIndex=sections.findIndex(section=>section.id==='contact')
  const contact=frames[contactIndex]
  const contactCopy=contact.querySelector('.copy')
  const shutdown=sections[coreIndex].querySelector('.machine picture').cloneNode(true)
  shutdown.className='shutdown-core'
  shutdown.setAttribute('aria-hidden','true')
  shutdown.querySelector('img').alt=''
  contact.prepend(shutdown)
  let previousShutdown=-1
  const count=document.querySelector('#counter'),next=document.querySelector('#next')
  const progress=document.querySelector('.progress')
  let active=-1,paused=false,dirty=true,raf=0,last=0
  const work=document.querySelector('#portfolio-work')
  const inlineBlocks=[work,document.querySelector('.sensor-replay'),document.querySelector('#lab-index')]
  const shortcuts=document.querySelectorAll('.quick-nav [data-scene],.quick-nav a')
  let navKey,shotStart=null,shotFrom=0,shotArmed=false,touchY=0,shotLayout
  const stopShot=()=>{shotStart=null;shotArmed=false}
  function armShot(delta){
    if(delta<0)stopShot()
    else if(delta>0&&scrollY<sections[aboutIndex].offsetTop&&!paused){shotArmed=true;invalidate()}
  }
  addEventListener('wheel',event=>armShot(event.deltaY),{passive:true})
  addEventListener('touchstart',event=>{touchY=event.touches[0].clientY},{passive:true})
  addEventListener('touchmove',event=>{
    const y=event.touches[0].clientY
    armShot(touchY-y)
    touchY=y
  },{passive:true})
  addEventListener('pointerdown',stopShot,{passive:true})
  addEventListener('keydown',stopShot)
  function schedule(){
    if(!raf&&!paused&&!document.hidden)raf=requestAnimationFrame(render)
  }
  function invalidate(){dirty=true;schedule()}
  function render(time){
    raf=0
    if(paused||document.hidden)return
    const height=innerHeight
    if(!reduced.matches&&shotArmed&&shotStart===null&&scrollY>=4&&scrollY<sections[aboutIndex].offsetTop){
      shotArmed=false
      shotFrom=scrollY
      shotLayout={aboutTop:sections[aboutIndex].offsetTop,identityBottom:sections[0].getBoundingClientRect().bottom+shotFrom,
        mapTop:sections[intelligenceIndex].getBoundingClientRect().top+shotFrom}
      shotStart=time
    }
    if(shotStart!==null){
      const t=Math.min(1,(time-shotStart)/1550)
      const end=shotLayout.aboutTop+.6*height
      const y=shotFrom+(end-shotFrom)*t*t*(3-2*t)
      scrollTo({top:y,behavior:'instant'})
      dirty=true
      if(t===1)stopShot()
      else{
        const top=shotLayout.aboutTop-y
        frames[0].style.setProperty('--exit',Math.max(0,Math.min(1,1-(shotLayout.identityBottom-y)/height)))
        frames[aboutIndex].style.setProperty('--entry',Math.max(0,Math.min(1,top/height)))
        courtShot({top},height,false,{top:shotLayout.mapTop-y})
        updateAudio((.98-top/height)/1.53,0,0,0,0)
        schedule()
        return
      }
    }
    if(dirty){
      dirty=false
      replay(height,(reduced.matches||narrow.matches))
      const bounds=sections.map(section=>section.getBoundingClientRect())
      const shutdownPhase=(reduced.matches||narrow.matches)?1:Math.max(0,Math.min(1,(.22-bounds[contactIndex].top/height)/.98))
      if(shutdownPhase!==previousShutdown){
        previousShutdown=shutdownPhase
        const dim=Math.min(1,shutdownPhase/.61)
        const reveal=Math.max(0,Math.min(1,(shutdownPhase-.67)/.33))
        shutdown.style.opacity=1-dim*dim*(3-2*dim)
        contactCopy.style.opacity=reveal*reveal*(3-2*reveal)
        contactCopy.inert=reveal===0
        const locator=contact.querySelector('.contact-locator')
        locator.style.opacity=contactCopy.style.opacity
        locator.inert=contactCopy.inert
      }
      updateAudio((.98-bounds[aboutIndex].top/height)/1.53,(.9-bounds[tunnelIndex].top/height)/1.56,(.83-bounds[coreIndex].top/height)/2.53,(.95-bounds[intelligenceIndex].top/height)/1.58,(.93-bounds[layersIndex].top/height)/1.58)
      flight(bounds[coreIndex],height,(reduced.matches||narrow.matches))
      courtShot(bounds[aboutIndex],height,(reduced.matches||narrow.matches),bounds[intelligenceIndex])
      let chapter=0
      for(const [i,bound] of bounds.entries()){
        if(bound.top<height*.48)chapter=i
        if(bound.top>height||bound.bottom<0)continue
        const incoming=Math.max(0,Math.min(1,bound.top/height))
        const outgoing=Math.max(0,Math.min(1,1-bound.bottom/height))
        frames[i].style.setProperty('--entry',(reduced.matches||narrow.matches)?0:incoming)
        frames[i].style.setProperty('--exit',(reduced.matches||narrow.matches)?0:outgoing)
      }
      courtMap(bounds[intelligenceIndex],height,(reduced.matches||narrow.matches))
      layerDive(bounds[layersIndex],height,(reduced.matches||narrow.matches))
      packetTunnel(bounds[tunnelIndex],height,(reduced.matches||narrow.matches))
      tunnelExit(bounds[networkIndex],height,(reduced.matches||narrow.matches))
      const inlineBounds=inlineBlocks.map(block=>block.getBoundingClientRect())
      const inWork=inlineBounds[0].top<height*.55&&inlineBounds[0].bottom>height*.45
      document.body.classList.toggle('inline-reading',inlineBounds.some(r=>r.height&&r.top<height&&r.bottom>0))
      const key=inWork?'work':chapter===3||chapter===4?2:chapter
      if(navKey!==key){
        navKey=key
        for(const item of shortcuts){
          const current=(item.dataset.scene===undefined?'work':Number(item.dataset.scene))===key
          if(current)item.setAttribute('aria-current','location')
          else item.removeAttribute('aria-current')
        }
      }
      if(active!==chapter){
        active=chapter
        const end=active===sections.length-1
        count.innerHTML='0'+(active+1)+' <em>/</em> 08'
        next.firstElementChild.textContent=end?'Back to top':'Scroll'
        next.lastElementChild.style.transform=end?'rotate(180deg)':''
        document.documentElement.style.setProperty('--accent',sections[active].style.getPropertyValue('--ink')||'#e2e4e5')
      }
      progress.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-height)+')'
    }
    if(active>=2&&active<=4&&!(reduced.matches||narrow.matches)){
      if(time-last>=40){fields(active,time,scrollY/innerHeight);last=time}
      schedule()
    }
  }
  for(let i=aboutIndex;i<=tunnelIndex;i++){
    const frame=frames[i]
    let start
    frame.addEventListener('pointerdown',event=>{
      start=event.pointerType==='touch'&&event.isPrimary?[event.clientX,event.clientY,event.pointerId]:null
    })
    frame.addEventListener('pointercancel',()=>{start=null})
    frame.addEventListener('pointerup',event=>{
      if(!start||event.pointerId!==start[2])return
      const dx=event.clientX-start[0],dy=event.clientY-start[1]
      start=null
      if(paused||Math.abs(dy)<28||Math.abs(dx)>=Math.abs(dy))return
      const cancelTap=e=>{e.preventDefault();e.stopPropagation()}
      frame.addEventListener('click',cancelTap,{capture:true,once:true})
      setTimeout(()=>frame.removeEventListener('click',cancelTap,true),0)
      jump(i+(dy<0?1:-1))
    })
  }
  next.onclick=()=>jump((active+1)%sections.length)
  const visible=new IntersectionObserver(entries=>{
    for(const e of entries)e.target.classList.toggle('in-view',e.isIntersecting)
  })
  frames.forEach(frame=>visible.observe(frame))
  new ResizeObserver(invalidate).observe(document.querySelector('main'))
  addEventListener('scroll',invalidate,{passive:true})
  addEventListener('resize',invalidate)
  document.addEventListener('visibilitychange',invalidate)
  reduced.addEventListener('change',invalidate)
  invalidate()
  return state=>{paused=state;document.body.classList.toggle('reading',state);if(!state)invalidate()}
}
