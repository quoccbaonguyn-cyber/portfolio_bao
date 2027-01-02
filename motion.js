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
function landingTop(section){
  const landingRatio={nexora:1.74,about:.6,intelligence:.65,deconstruction:.68,infrastructure:.7,network:.7,contact:.84}[section.id]||0
  const landing=reduced.matches?0:innerHeight*landingRatio
  return scrollY+section.getBoundingClientRect().top+landing
}
export function jump(index){
  if(sections[index])scrollTo({top:landingTop(sections[index]),behavior:reduced.matches?'instant':'smooth'})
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
        const locator=contact.querySelector('.contact-locator')
        locator.style.opacity=contactCopy.style.opacity
        locator.inert=contactCopy.inert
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
    if(active>=2&&active<=4&&!reduced.matches){
      if(time-last>=40){fields(active,time,scrollY/innerHeight);last=time}
      schedule()
    }
  }
  const main=document.querySelector('main')
  const demo=document.querySelector('.sensor-replay')
  const replayStage=demo.querySelector('.replay-stage')
  function fitReplay(){replayStage.style.setProperty('--replay-touch',replayStage.offsetHeight>innerHeight+2?'auto':'pan-x pinch-zoom')}
  new ResizeObserver(fitReplay).observe(replayStage)
  addEventListener('resize',fitReplay)
  let drag=null
  main.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='touch'||!event.isPrimary||paused){drag=null;return}
    const frame=event.target.closest('.chapter-frame,.replay-stage')
    if(!frame||frame===frames[0]||frame===contact||reduced.matches)return
    const labs=document.querySelector('#lab-index')
    if(frame===frames[networkIndex]&&!labs.hidden)return
    if(frame.classList.contains('replay-stage')&&frame.offsetHeight>innerHeight+2)return
    const stops=sections.slice(0,coreIndex+1).map(landingTop)
    const demoTop=scrollY+demo.getBoundingClientRect().top
    stops.push(demoTop+(replayStage.offsetHeight>innerHeight+2?0:innerHeight*.46),scrollY+work.getBoundingClientRect().top)
    const origin=stops.reduce((best,y,i)=>Math.abs(y-scrollY)<Math.abs(stops[best]-scrollY)?i:best,0)
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,from:scrollY,origin,stops,moved:false}
  })
  main.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return
    const dy=drag.y-event.clientY
    if(!drag.moved){
      if(Math.abs(dy)<7||Math.abs(dy)<=Math.abs(event.clientX-drag.x))return
      drag.moved=true
      event.target.setPointerCapture(event.pointerId)
    }
    const index=Math.max(0,Math.min(drag.stops.length-1,drag.origin+Math.sign(dy)))
    const fraction=Math.min(1,Math.abs(dy)/(innerHeight*.75))
    scrollTo({top:drag.from+(drag.stops[index]-drag.from)*fraction,behavior:'instant'})
  })
  function release(event){
    if(!drag||drag.id!==event.pointerId)return
    const {moved,origin,stops,y}=drag
    drag=null
    if(!moved)return
    const dy=y-event.clientY
    const step=event.type==='pointerup'&&Math.abs(dy)>=Math.min(180,innerHeight*.2)?Math.sign(dy):0
    const index=Math.max(0,Math.min(stops.length-1,origin+step))
    scrollTo({top:stops[index],behavior:'smooth'})
    const cancelClick=e=>{e.preventDefault();e.stopPropagation()}
    main.addEventListener('click',cancelClick,{capture:true,once:true})
    setTimeout(()=>main.removeEventListener('click',cancelClick,true),0)
  }
  main.addEventListener('pointerup',release)
  main.addEventListener('pointercancel',release)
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
