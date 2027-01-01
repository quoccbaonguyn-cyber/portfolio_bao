import {osintLock} from './layer-dive.js'
const clamp = value => Math.max(0, Math.min(1, value))
const mix = (a,b,t) => a+(b-a)*t
function ramp(a,b,value){
  const t=clamp((value-a)/(b-a))
  return t*t*(3-2*t)
}

export function createCourtMap(){
  const scene=document.querySelector('#intelligence')
  const globe=scene.querySelector('.art')
  const menu=scene.querySelector('.rows')
  const court=document.querySelector('#about .playbook')
  const canvas=document.createElement('canvas')
  canvas.className='court-map'
  canvas.hidden=true
  canvas.setAttribute('aria-hidden','true')
  document.body.append(canvas)
  const ctx=canvas.getContext('2d')
  const lines=[]
  const steps=24
  for(let i=0;i<13;i++){
    const vertical=i<7
    const index=vertical?i:i-7
    const v=vertical?index/6:index/5
    const points=[]
    for(let k=0;k<=steps;k++){
      const u=k/steps
      const lat=vertical?(u-.5)*Math.PI:(v-.5)*Math.PI
      const lon=vertical?(v-.5)*Math.PI:(u-.5)*Math.PI
      let sx=vertical?16+388*v:16+388*u
      let sy=vertical?20+240*u:20+240*v
      if(vertical && (index===2||index===4)){
        sx=index===2?126:294
        sy=20+85*u
      }
      if(!vertical && index===2){
        sx=126+168*u
        sy=105+194*u*(1-u)
      }
      points.push([sx,sy,Math.cos(lat)*Math.sin(lon),Math.sin(lat)])
    }
    const marking=vertical?[0,2,4,6].includes(index):[0,2,5].includes(index)
    lines.push({points,marking})
  }
  let last=-1,width=0,height=0,wasStill
  return (bounds,h,still)=>{
    const p=clamp((.95*h-bounds.top)/(1.58*h))
    const live=p>0&&p<1&&!still&&!!ctx
    const resized=width!==innerWidth||height!==h
    if(last===p&&still===wasStill&&(!live||!resized))return
    last=p;wasStill=still
    const reveal=still?1:ramp(.45,.70,p)
    const arrival=still?1:ramp(.78,.96,p)
    scene.style.setProperty('--map-zoom',still?1:1+(innerWidth<700 ? .32 : .82)*ramp(.57,.89,p))
    scene.style.setProperty('--map-reveal',reveal)
    scene.style.setProperty('--map-arrival',arrival)
    menu.inert=arrival===0
    canvas.hidden=!live
    if(!live)return
    if(resized){
      width=innerWidth;height=h
      const ratio=Math.min(devicePixelRatio,1.35)
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
      ctx.setTransform(ratio,0,0,ratio,0,0)
    }
    const source=court.getScreenCTM()
    if(!source)return
    const rect=globe.getBoundingClientRect()
    const gx=rect.left+rect.width*275/551, gy=rect.top+rect.height*286/598
    const fold=ramp(.12,.64,p),spread=ramp(.03,.34,p)
    const fade=ramp(0,.08,p)*(1-ramp(.72,.98,p))
    ctx.clearRect(0,0,width,height)
    ctx.fillStyle='rgba(4,11,14,'+(.78*ramp(.08,.29,p)*(1-ramp(.46,.75,p)))+')'
    ctx.fillRect(0,0,width,height)
    for(const {points,marking} of lines){
      ctx.globalAlpha=fade*(marking?.89:.55*ramp(.12,.31,p))
      ctx.strokeStyle='rgb('+Math.round(mix(237,103,fold))+',220,'+Math.round(mix(190,228,fold))+')'
      ctx.lineWidth=marking?1.4:1
      ctx.beginPath()
      points.forEach(([sx,sy,dx,dy],i)=>{
        const x=source.a*sx+source.c*sy+source.e
        const y=source.b*sx+source.d*sy+source.f
        const planeX=mix(x,width*(.1+.8*sx/420),spread)
        const planeY=mix(y,height*(.27+.44*sy/280),spread)
        const px=mix(planeX,gx+dx*rect.width*217/551,fold)
        const py=mix(planeY,gy+dy*rect.height*217/598,fold)
        if(i===0)ctx.moveTo(px,py)
        else ctx.lineTo(px,py)
      })
      ctx.stroke()
    }
    const eye=document.querySelector('.shot-net').getScreenCTM()
    if(eye&&p<.89){
      const stretch=ramp(.025,.65,p)
      ctx.globalAlpha=ramp(0,.09,p)*(1-ramp(.68,.89,p))
      ctx.strokeStyle='rgb('+Math.round(mix(238,114,stretch))+',228,212)'
      ctx.lineWidth=2
      ctx.beginPath()
      for(let side=0;side<2;side++){
        for(let j=0;j<=steps;j++){
          const u=side?1-j/steps:j/steps
          const lat=(u-.5)*Math.PI
          const sx=462+(side?-1:1)*10*(1-Math.abs(2*u-1))
          const sy=192+22*u
          const x=mix(eye.a*sx+eye.c*sy+eye.e,gx+Math.cos(lat)*.5*rect.width*217/551,stretch)
          const y=mix(eye.b*sx+eye.d*sy+eye.f,gy+Math.sin(lat)*rect.height*217/598,stretch)
          if(side===0&&j===0)ctx.moveTo(x,y)
          else ctx.lineTo(x,y)
        }
      }
      ctx.closePath();ctx.stroke()
    }
    const focus=ramp(.45,.71,p)
    const tx=rect.left+rect.width*osintLock.x,ty=rect.top+rect.height*osintLock.y
    ctx.globalAlpha=focus*(1-ramp(.86,1,p))
    ctx.strokeStyle='#ffd29a'
    const radius=mix(48,7,ramp(.54,.85,p))
    ctx.beginPath();ctx.arc(tx,ty,radius,0,2*Math.PI);ctx.stroke()
    ctx.fillStyle='#ffe1ac';ctx.fillRect(tx-1.5,ty-1.5,3,3)
    ctx.globalAlpha=1
  }
}
