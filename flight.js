const clamp=value=>Math.max(0,Math.min(1,value))
function ease(start,end,value){
  const t=clamp((value-start)/(end-start))
  return t*t*(3-2*t)
}

export function createFlight(){
  const canvas=document.createElement('canvas')
  canvas.className='packet-flight'
  canvas.setAttribute('aria-hidden','true')
  document.body.append(canvas)
  const ctx=canvas.getContext('2d')
  const section=document.querySelector('#nexora')
  const copy=section.querySelector('.copy')
  const glyph=copy.querySelector('.core-x')
  const topology=document.querySelector('.topology svg')
  const source=topology.createSVGPoint()
  source.x=475
  source.y=174
  let lastSequence=-1,lastStill
  let width=0,height=0,startX=0,startY=0,last=-1
  const rails=Array.from({length:8},(_,i)=>{
    const angle=Math.PI*(i+.5)/4
    return [Math.cos(angle),Math.sin(angle)]
  })
  return (bounds,viewport,still)=>{
    const sequence=still?1:clamp((viewport*.83-bounds.top)/(viewport*2.53))
    const p=clamp(sequence/.60)
    const live=sequence>0&&sequence<1
    const resize=width!==innerWidth||height!==viewport
    if(lastSequence===sequence&&lastStill===still&&(!live||!resize))return
    lastSequence=sequence;lastStill=still
    const text=ease(.89,.99,sequence)
    section.style.setProperty('--cross',ease(.86,.98,sequence))
    section.style.setProperty('--seam',ease(.92,.96,sequence))
    section.style.setProperty('--arrival',text)
    section.style.setProperty('--penetration',ease(.32,.81,p))
    copy.inert=text===0
    if(live&&p<1&&(resize||last<=0||last===1||p<.12)){
      const matrix=topology.getScreenCTM()
      if(matrix){
        const origin=source.matrixTransform(matrix)
        startX=origin.x
        startY=Math.min(viewport*.8,Math.max(viewport*.22,origin.y))
      }
    }
    last=p
    canvas.hidden=!live||!ctx
    if(!live||!ctx)return
    if(resize){
      width=innerWidth;height=viewport
      const ratio=Math.min(devicePixelRatio,1.35)
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
      ctx.setTransform(ratio,0,0,ratio,0,0)
    }
    ctx.clearRect(0,0,width,height)
    const fade=ease(.01,.17,p)*(1-ease(.48,.78,p))
    ctx.fillStyle='rgba(4,7,10,'+fade+')'
    ctx.fillRect(0,0,width,height)
    const lock=ease(0,.27,p)
    const aim=ease(.35,.76,p)
    const mobile=width<=height
    const x=startX+(width*.5-startX)*lock+(mobile?.04:.26)*width*aim
    const y=startY+(height*.49-startY)*lock-height*.07*aim
    const tint=ease(.22,.58,p)
    const rgb=[Math.round(104+148*tint),Math.round(220-133*tint),Math.round(200-146*tint)].join(',')
    const travel=p*1.8+p*p*3.4
    const radius=Math.min(width,height)*.38
    const envelope=ease(.04,.19,p)*(1-ease(.57,.78,p))
    ctx.lineWidth=1
    for(let i=0;i<13;i++){
      const depth=(i/13+travel)%1
      const r=radius*.055/(1.03-depth)
      const bend=Math.sin((1-depth)*4-p*7)*width*.065*(1-depth)
      ctx.strokeStyle='rgba('+rgb+','+(envelope*depth*.75)+')'
      ctx.beginPath()
      rails.forEach(([dx,dy],j)=>{
        const rx=x+bend+dx*r*1.18,ry=y+dy*r
        if(j===0)ctx.moveTo(rx,ry)
        else ctx.lineTo(rx,ry)
      })
      ctx.closePath();ctx.stroke()
      if(i%2===0){
        const [dx,dy]=rails[i%8]
        ctx.beginPath();ctx.moveTo(x+bend+dx*r*1.18,y+dy*r)
        ctx.lineTo(x+bend+dx*r*1.55,y+dy*r*1.31);ctx.stroke()
      }
    }
    const intensity=ease(0,.05,p)*(1-ease(.77,.82,p))
    const size=4+7*Math.sin(Math.PI*lock)
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4+lock*Math.PI)
    ctx.globalAlpha=intensity
    ctx.fillStyle='rgb('+rgb+')';ctx.fillRect(-size,-size,size*2,size*2)
    ctx.fillStyle='#fff2d4';ctx.fillRect(-size*.45,-size*.45,size*.9,size*.9)
    ctx.restore()
    if(sequence<.46)return
    const coreX=width*(mobile?.54:.76),coreY=height*.42
    const bankHeight=height*(mobile?.64:.81)
    const trace=ease(.47,.66,sequence)
    const pulseFade=1-ease(.68,.78,sequence)
    ctx.save()
    for(const side of [-1,1]){
      for(let lane=0;lane<3;lane++){
        const branch=clamp(trace*1.22-lane*.075)
        const points=[[coreX,coreY],[coreX,coreY+(bankHeight-coreY)*.53],
          [coreX+side*width*.085,bankHeight-lane*7],
          [coreX+side*width*(side<0?.64:.37),bankHeight+height*(.09-lane*.035)]]
        const path=new Path2D()
        path.moveTo(...points[0])
        let length=0
        for(let i=1;i<points.length;i++){
          path.lineTo(...points[i])
          length+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])
        }
        ctx.strokeStyle='#ff4439';ctx.lineWidth=2
        ctx.globalAlpha=.52*pulseFade
        ctx.setLineDash([length,length]);ctx.lineDashOffset=length*(1-branch);ctx.stroke(path)
        ctx.strokeStyle='#ffd0b3';ctx.globalAlpha=pulseFade*ease(0,.09,branch)
        ctx.setLineDash([length*.065,length*2]);ctx.lineDashOffset=-length*branch;ctx.stroke(path)
      }
    }
    ctx.restore()
    const matrix=glyph.getScreenCTM()
    if(!matrix)return
    const from=new DOMPoint(5,3).matrixTransform(matrix)
    const to=new DOMPoint(55,69).matrixTransform(matrix)
    const morph=ease(.73,.93,sequence)
    const blend=(a,b)=>a+(b-a)*morph
    ctx.save()
    ctx.globalAlpha=ease(.46,.53,sequence)*(1-ease(.93,.97,sequence))
    ctx.strokeStyle='#ff6351';ctx.lineCap='butt'
    ctx.lineWidth=blend(2.5,6*Math.abs(matrix.a))
    ctx.beginPath()
    ctx.moveTo(blend(coreX,from.x),blend(coreY-height*.13,from.y))
    ctx.lineTo(blend(coreX,to.x),blend(coreY+height*.13,to.y))
    ctx.stroke();ctx.restore()
  }
}

