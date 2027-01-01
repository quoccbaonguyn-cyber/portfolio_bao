export function createPacketTunnel(){
  const outgoing=document.querySelector('#deconstruction .art')
  const incoming=document.querySelector('#infrastructure .art')
  const section=incoming.closest('section')
  const menu=section.querySelector('.rows')
  const stage=document.createElement('canvas')
  stage.className='packet-tunnel'
  stage.setAttribute('aria-hidden','true')
  stage.hidden=true
  document.body.append(stage)
  const ctx=stage.getContext('2d')
  const clamp=n=>Math.min(1,Math.max(0,n))
  const mix=(a,b,t)=>a+(b-a)*t
  function ease(a,b,p){
    const t=clamp((p-a)/(b-a))
    return t*t*(3-2*t)
  }
  const packets=Array.from({length:48},(_,i)=>{
    const row=Math.floor(i/8),col=i%8
    const u=((col%4)-1.5)/2,v=(Math.floor(col/4)-.5)
    return {x:(276+(u-v)*100)/551,y:(124+64*row+(u+v)*36)/598,angle:i*2.4,delay:(col%3+row)*.013}
  })
  let last=-1,width=0,height=0,lastStill
  return (bounds,h,still)=>{
    const p=clamp((.9*h-bounds.top)/(h*1.56))
    const live=p>0&&p<1&&!still&&!!ctx
    const resize=innerWidth!==width||h!==height
    if(last===p&&lastStill===still&&(!live||!resize))return
    last=p;lastStill=still
    const arrival=still?1:ease(.79,.97,p)
    section.style.setProperty('--tunnel-copy',arrival)
    section.style.setProperty('--tunnel-image',still?1:ease(.48,.77,p))
    outgoing.style.setProperty('--breakup',still?1:1-ease(.09,.48,p))
    menu.inert=arrival===0
    stage.hidden=!live
    if(!live)return
    if(resize){
      width=innerWidth;height=h
      const ratio=Math.min(devicePixelRatio,1.25)
      stage.width=Math.round(width*ratio);stage.height=Math.round(h*ratio)
      ctx.setTransform(ratio,0,0,ratio,0,0)
    }
    const src=outgoing.getBoundingClientRect(),dst=incoming.getBoundingClientRect()
    const pull=ease(.33,.69,p)
    const cx=mix(width*.52,dst.left+dst.width*270/551,pull)
    const cy=mix(h*.47,dst.top+dst.height*288/598,pull)
    const span=Math.min(width,h)
    ctx.clearRect(0,0,width,h)
    ctx.fillStyle='rgba(5,6,13,'+(.88*ease(.12,.35,p)*(1-ease(.53,.82,p)))+')'
    ctx.fillRect(0,0,width,h)
    ctx.lineWidth=1.2
    for(const [i,packet] of packets.entries()){
      const gather=ease(.13+packet.delay,.58+packet.delay,p)
      const chase=ease(.51,.97,p)
      const angle=packet.angle+chase*.32
      const radius=span*(.035+(1+(i%7)*.24)*chase*chase*1.25)
      const x=mix(src.left+packet.x*src.width,cx+Math.cos(angle)*radius,gather)
      const y=mix(src.top+packet.y*src.height,cy+Math.sin(angle)*radius,gather)
      const opacity=ease(.015,.15,p)*(1-ease(.75,1,p))
      ctx.save();ctx.translate(x,y);ctx.rotate(mix(-.35,angle,gather))
      ctx.globalAlpha=opacity
      ctx.strokeStyle=gather<.65?'#ce9cff':i%3?'#71dce8':'#dcc7ff'
      const size=mix(Math.min(src.width*.036,17),3+chase*9,gather)
      ctx.strokeRect(-size,-size*.35,size*2,size*.7)
      ctx.beginPath();ctx.moveTo(-size,0);ctx.lineTo(-size*(1+chase*6),0);ctx.stroke()
      ctx.restore()
    }
  }
}
