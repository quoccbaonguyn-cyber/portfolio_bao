export function createTunnelExit(){
  const source=document.querySelector('#infrastructure .art')
  const scene=document.querySelector('#network')
  const map=scene.querySelector('.topology svg')
  const routes=[...map.querySelectorAll('.routes path')]
  const nodes=[...map.querySelectorAll('ellipse')]
  routes.forEach(path=>path.setAttribute('pathLength','1'))
  const canvas=document.createElement('canvas')
  canvas.className='tunnel-exit'
  canvas.hidden=true
  canvas.setAttribute('aria-hidden','true')
  document.body.append(canvas)
  const ctx=canvas.getContext('2d')
  const clamp=t=>Math.max(0,Math.min(1,t))
  function ease(a,b,t){const n=clamp((t-a)/(b-a));return n*n*(3-2*n)}
  let previous=-1,w=0,h=0,lastStill
  return (bounds,height,still)=>{
    const p=still?1:clamp((height*.93-bounds.top)/(1.56*height))
    const live=p>0&&p<1&&!!ctx
    const resized=w!==innerWidth||h!==height
    if(previous===p&&lastStill===still&&(!live||!resized))return
    previous=p;lastStill=still
    const chase=ease(.05,.5,p),arrival=ease(.81,.98,p)
    scene.style.setProperty('--network-copy',arrival)
    scene.querySelector('.copy').inert=arrival===0
    source.style.setProperty('--exit-zoom',1+chase*1.35)
    source.style.setProperty('--exit-fade',1-ease(.12,.53,p))
    for(const [i,path] of routes.entries()){
      path.style.strokeDasharray='1'
      path.style.strokeDashoffset=1-ease(.50+i*.065,.83+i*.065,p)
    }
    nodes.forEach((node,i)=>{
      const step=[0,1,1,2,3,3,4,4][i]
      const alpha=ease(.46+.08*step,.53+.08*step,p)
      node.style.opacity=alpha
      node.nextElementSibling.style.opacity=alpha
    })
    canvas.hidden=!live
    if(!live)return
    if(resized){
      w=innerWidth;h=height
      const ratio=Math.min(devicePixelRatio,1.25)
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
      ctx.setTransform(ratio,0,0,ratio,0,0)
    }
    const rect=source.getBoundingClientRect(),matrix=map.getScreenCTM()
    if(!matrix)return
    const startX=rect.left+rect.width*270/551,startY=rect.top+rect.height*288/598
    const end=new DOMPoint(72,225).matrixTransform(matrix)
    const t=ease(.04,.5,p),arc=Math.sin(t*Math.PI)
    const x=startX+(end.x-startX)*t+w*.15*arc
    const y=startY+(end.y-startY)*t-h*.11*arc
    ctx.clearRect(0,0,w,h)
    ctx.globalAlpha=ease(0,.1,p)*(1-ease(.42,.60,p))
    for(let i=0;i<32;i++){
      const a=i*2.4,z=(i*.618+p*1.8)%1,r=Math.min(w,h)*(.02+z*z)
      const dx=Math.cos(a)*r,dy=Math.sin(a)*r
      ctx.strokeStyle=i%3?'#488a93':'#9cb7c1'
      ctx.beginPath();ctx.moveTo(x+dx,y+dy);ctx.lineTo(x+dx*1.19,y+dy*1.19);ctx.stroke()
    }
    ctx.globalAlpha=ease(0,.055,p)*(1-ease(.5,.62,p))
    ctx.save();ctx.translate(x,y);ctx.rotate(t*2.4)
    const size=3+arc*7
    ctx.fillStyle='#9af3df';ctx.fillRect(-size,-size*.5,size*2,size)
    ctx.restore();ctx.globalAlpha=1
  }
}
