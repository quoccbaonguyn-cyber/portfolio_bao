const clamp = value => Math.max(0, Math.min(1, value))
function smooth(start, end, value) {
  const t = clamp((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}

export function createCourtShot() {
  const identity = document.querySelector('#identity')
  const about = document.querySelector('#about')
  const copy = about.querySelector('.copy')
  const stage = document.createElement('div')
  stage.className = 'court-shot'
  stage.hidden = true
  stage.setAttribute('aria-hidden','true')
  stage.innerHTML = `<div class="shot-mist"></div>
    <svg viewBox="0 0 640 440" fill="none">
      <defs>
        <radialGradient id="orange-leather" cx=".32" cy=".25" r=".8">
          <stop stop-color="#ffd494"/><stop offset=".35" stop-color="#d98140"/><stop offset=".76" stop-color="#8f4226"/><stop offset="1" stop-color="#381e19"/>
        </radialGradient>
        <linearGradient id="rim-metal"><stop stop-color="#783c28"/><stop offset=".5" stop-color="#ffc597"/><stop offset="1" stop-color="#a04829"/></linearGradient>
      </defs>
      <g class="shot-camera">
        <path d="M528 189V79H449V185H507M464 164v-35h38v35" stroke="#9aa6aa" stroke-opacity=".6" stroke-width="2"/>
        <path d="M528 137l106 37v12l-106-23" stroke="#68737a"/>
        <ellipse cx="462" cy="173" rx="32" ry="7" stroke="#ad6241" stroke-width="3"/>
        <g class="shot-net" stroke="#b8b7ab" stroke-width="1.3">
          <path class="net-eye" d="M462 192l10 10-10 12-10-12Z" stroke="#eedec0" stroke-width="2"/>
          <path d="M432 174l12 46q16 9 35 0l13-46M434 177l43 43m-33-43 38 32m-25-31 28 22m-17-21 19 13m-44 27 41-42m-44 32 36-31m-39 21 27-20m-29 12 17-13"/>
        </g>
        <path class="ball-trail" stroke="#d19d72" stroke-width="1.3" stroke-linecap="round"/>
        <g class="shot-ball"><circle r="14" fill="url(#orange-leather)"/>
          <g class="spin-marks" stroke="#382019" stroke-width="1.6"><path d="M-14 0H14M0-14V14M-9-10Q2 0-9 10M9-10Q-2 0 9 10"/><text x="2" y="-3" fill="#fff2ce" stroke="none" font-size="5" font-family="monospace">23</text></g>
        </g>
        <path d="M430 173c1 9 62 9 64 0" stroke="url(#rim-metal)" stroke-width="3.2"/>
      </g>
    </svg>`
  document.body.append(stage)
  const camera = stage.querySelector('.shot-camera')
  const ball = stage.querySelector('.shot-ball')
  const marks=ball.querySelector('.spin-marks')
  const trail = stage.querySelector('.ball-trail')
  const net = stage.querySelector('.shot-net')
  const artwork = stage.querySelector('svg')
  const mist = stage.querySelector('.shot-mist')
  let previous = -1, lastBridge, wasStill, lastReveal, lastPresence, lastFade
  function position(t) {
    if (t > 1) return [462 + 20*(t-1), 173 + 410*(t-1)]
    const u = 1-t
    return [u*u*52 + 2*u*t*265 + t*t*462, u*u*326 - 2*u*t*84 + t*t*173]
  }
  return (bounds, height, still, mapBounds) => {
    const p = clamp((height*.98-bounds.top)/(height*1.53))
    const bridge=clamp((.95*height-mapBounds.top)/(1.58*height))
    if (p===previous && still===wasStill && bridge===lastBridge) return
    lastBridge=bridge
    previous=p
    wasStill=still
    const reveal = still ? 1 : smooth(.79,.98,p)
    const presence=still ? 1 : 1-smooth(.01,.32,p)
    if(presence!==lastPresence){
      identity.style.setProperty('--portrait-presence',presence)
      lastPresence=presence
    }
    if(reveal!==lastReveal){
      about.style.setProperty('--court-reveal',reveal)
      copy.inert=reveal===0
      lastReveal=reveal
    }
    stage.hidden = still || p===0 || (p===1 && bridge===0) || bridge>=.90
    if(stage.hidden)return
    const t=clamp((p-.22)/.57)+.17*smooth(.79,.92,p)
    const [x,y]=position(t)
    const follow=smooth(.22,.79,p)
    const zoom=1+follow*.7
    const tx=-(x-52)*.7*follow+25*follow
    const ty=-(y-326)*.55*follow-14*follow
    camera.setAttribute('transform',`translate(320 220) scale(${zoom}) translate(${-320+tx/zoom} ${-220+ty/zoom})`)
    ball.setAttribute('transform',`translate(${x} ${y}) scale(${1+.52*Math.sin(Math.PI*Math.min(t,1))})`)
    marks.setAttribute('transform',`rotate(${t*630})`)
    const [ax,ay]=position(Math.max(0,t-.096))
    const [mx,my]=position(Math.max(0,t-.048))
    trail.setAttribute('d',`M${ax} ${ay}Q${2*mx-(ax+x)/2} ${2*my-(ay+y)/2} ${x} ${y}`)
    const flex=Math.sin(Math.PI*smooth(.79,.94,p))
    net.setAttribute('transform',`translate(462 173) rotate(${-18*flex}) scale(${1-flex*.13} ${1+flex*.58}) translate(-462 -173)`)
    const fade=1-smooth(.88,1,p)
    if(fade!==lastFade){
      for(const part of camera.children)if(part!==net)part.style.opacity=fade
      lastFade=fade
    }
    net.lastElementChild.style.opacity=1-.88*smooth(.90,1,p)
    artwork.style.opacity=smooth(.19,.31,p)*(1-smooth(.02,.19,bridge))
    mist.style.opacity=smooth(0,.21,p)*(1-smooth(.17,.37,p))
    mist.style.transform=`translate3d(${(p-.4)*12}%,${-p*6}%,0) scale(1.12)`
  }
}

