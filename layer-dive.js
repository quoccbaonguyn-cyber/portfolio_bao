export const osintLock={x:313/551,y:188/598}
const clamp=t=>Math.max(0,Math.min(1,t))
const mix=(a,b,t)=>a+(b-a)*t
function range(a,b,t){
  const v=clamp((t-a)/(b-a))
  return v*v*(3-2*v)
}

export function createLayerDive(){
  const globe=document.querySelector('#intelligence .art')
  const section=document.querySelector('#deconstruction')
  const art=section.querySelector('.art')
  const rows=section.querySelector('.rows')
  const stage=document.createElement('canvas')
  stage.className='layer-dive'
  stage.setAttribute('aria-hidden','true')
  stage.hidden=true
  document.body.append(stage)
  const ctx=stage.getContext('2d')
  let previous=-1, lastStill, width=0, height=0
  return (bounds,viewport,still)=>{
    const p=clamp((viewport*.93-bounds.top)/(viewport*1.58))
    const live=p>0&&p<1&&!still&&!!ctx
    const resize=width!==innerWidth||height!==viewport
    if(p===previous&&still===lastStill&&(!live||!resize))return
    previous=p
    lastStill=still
    const dive=still?0:range(0,.42,p)
    const split=range(.34,.79,p)
    const content=still?1:range(.80,.97,p)
    globe.style.setProperty('--dive-scale',1+dive*(innerWidth<700 ? .65 : 2.6))
    section.style.setProperty('--layers-visible',still?1:range(.62,.88,p))
    section.style.setProperty('--layers-copy',content)
    rows.inert=content===0
    stage.hidden=!live
    if(!live)return
    if(resize){
      width=innerWidth;height=viewport
      const ratio=Math.min(devicePixelRatio,1.35)
      stage.width=Math.round(width*ratio);stage.height=Math.round(height*ratio)
      ctx.setTransform(ratio,0,0,ratio,0,0)
    }
    const source=globe.getBoundingClientRect(), dest=art.getBoundingClientRect()
    const startX=source.left+source.width*osintLock.x
    const startY=source.top+source.height*osintLock.y
    const cx=mix(startX,dest.left+dest.width*.5,split)
    const cy=mix(startY,dest.top+dest.height*284/598,split)
    const unit=mix(6+Math.min(width,height)*.35*dive,dest.width*220/551,split)
    const depth=dest.height*64/598*split
    const tilt=range(.18,.68,p)
    const envelope=range(0,.13,p)*(1-range(.74,.93,p))
    ctx.clearRect(0,0,width,height)
    ctx.fillStyle='rgba(5,6,14,'+(.93*range(.07,.37,p)*(1-range(.59,.85,p)))+')'
    ctx.fillRect(0,0,width,height)
    ctx.lineWidth=1
    for(let layer=5;layer>=0;layer--){
      const y=cy+(layer-2.5)*depth
      const half=unit*(1-.05*Math.sin(Math.PI*split)*layer)
      const vertical=mix(half,half*.38,tilt)
      function vertex(u,v){
        return [cx+half*mix(u,(u-v)*.5,tilt),y+vertical*mix(v,(u+v)*.5,tilt)]
      }
      ctx.globalAlpha=envelope*(layer===0?1:split*.85)
      ctx.beginPath()
      for(const [i,[u,v]] of [[-1,-1],[1,-1],[1,1],[-1,1]].entries()){
        const [x,y]=vertex(u,v)
        if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)
      }
      ctx.closePath()
      ctx.fillStyle='rgba(48,28,83,'+(.36*split)+')'
      ctx.fill();ctx.strokeStyle=layer%2?'#ae85fe':('rgb('+Math.round(mix(100,202,tilt))+','+Math.round(mix(227,149,tilt))+',251)');ctx.stroke()
      ctx.globalAlpha*=.52
      ctx.beginPath()
      for(let n=1;n<8;n++){
        const v=n/4-1
        ctx.moveTo(...vertex(-1,v));ctx.lineTo(...vertex(1,v))
        ctx.moveTo(...vertex(v,-1));ctx.lineTo(...vertex(v,1))
      }
      ctx.stroke()
      ctx.fillStyle='#e9c9ff'
      for(let k=0;k<5;k++){
        const [x,py]=vertex(((k+layer)%7-3)/4,((k*3+layer)%7-3)/4)
        ctx.fillRect(x-1,py-1,2,2)
      }
    }
    ctx.globalAlpha=range(0,.04,p)*(1-range(.20,.42,p))
    ctx.strokeStyle='#ffd29a'
    ctx.beginPath();ctx.arc(startX,startY,5+dive*37,0,2*Math.PI);ctx.stroke()
    ctx.globalAlpha=1
  }
}
