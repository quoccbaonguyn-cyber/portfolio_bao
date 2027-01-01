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
  function schedule(){
    if(!raf&&!paused&&!document.hidden)raf=requestAnimationFrame(render)
  }
  function invalidate(){dirty=true;schedule()}
  function render(time){
    raf=0
    if(paused||document.hidden)return
    if(dirty){
      dirty=false
      const height=innerHeight
      replay(height,reduced.matches)
      const bounds=sections.map(section=>section.getBoundingClientRect())
      const shutdownPhase=reduced.matches?1:Math.max(0,Math.min(1,(.22-bounds[contactIndex].top/height)/.98))
      if(shutdownPhase!==previousShutdown){
        previousShutdown=shutdownPhase
        const dim=Math.min(1,shutdownPhase/.61)
        const reveal=Math.max(0,Math.min(1,(shutdownPhase-.67)/.33))
        shutdown.style.opacity=1-dim*dim*(3-2*dim)
        contactCopy.style.opacity=reveal*reveal*(3-2*reveal)
        contactCopy.inert=reveal===0
      }
      updateAudio((.98-bounds[aboutIndex].top/height)/1.53,(.9-bounds[tunnelIndex].top/height)/1.56,(.83-bounds[coreIndex].top/height)/2.53,(.95-bounds[intelligenceIndex].top/height)/1.58,(.93-bounds[layersIndex].top/height)/1.58)
      flight(bounds[coreIndex],height,reduced.matches)
      courtShot(bounds[aboutIndex],height,reduced.matches,bounds[intelligenceIndex])
      let chapter=0
      for(const [i,bound] of bounds.entries()){
        if(bound.top<height*.48)chapter=i
        if(bound.top>height||bound.bottom<0)continue
        const incoming=Math.max(0,Math.min(1,bound.top/height))
        const outgoing=Math.max(0,Math.min(1,1-bound.bottom/height))
        frames[i].style.setProperty('--entry',reduced.matches?0:incoming)
        frames[i].style.setProperty('--exit',reduced.matches?0:outgoing)
      }
      courtMap(bounds[intelligenceIndex],height,reduced.matches)
      layerDive(bounds[layersIndex],height,reduced.matches)
      packetTunnel(bounds[tunnelIndex],height,reduced.matches)
      tunnelExit(bounds[networkIndex],height,reduced.matches)
      if(active!==chapter){
        active=chapter
        const group=active===1?0:active===3||active===4?2:active
        for(const button of document.querySelectorAll('.quick-nav button')){
          button.setAttribute('aria-current',Number(button.dataset.scene)===group?'location':'false')
        }
        const end=active===sections.length-1
        count.innerHTML='0'+(active+1)+' <em>/</em> 08'
        next.firstElementChild.textContent=end?'Back to top':'Scroll'
        next.lastElementChild.style.transform=end?'rotate(180deg)':''
        document.documentElement.style.setProperty('--accent',sections[active].style.getPropertyValue('--ink')||'#e2e4e5')
      }
      progress.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-height)+')'
    }
    if(active>=2&&active<=4&&!reduced.matches){
      if(time-last>=40){fields(active,time,scrollY/innerHeight);last=time}
      schedule()
    }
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
