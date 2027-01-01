// Scene-local coordinates follow the illustration even as the camera tilts.
export function createFields(){
  const fields = [...document.querySelectorAll('.archive .art')].map(art=>{
    const canvas=document.createElement('canvas')
    canvas.width=551
    canvas.height=598
    art.append(canvas)
    return canvas.getContext('2d')
  })
  function orbit(ctx,t){
    // Project rotating meridians onto the visible surface of the globe.
    for(let j=0;j<32;j++){
      const longitude=t*.19+j*Math.PI/16
      for(let k=-11;k<12;k++){
        const lat=k*.12
        const ring=Math.cos(lat)
        const z=ring*Math.cos(longitude)
        if(z<0)continue
        const x=ring*Math.sin(longitude),y=Math.sin(lat)
        const r=217/(1.05-z*.12)
        ctx.globalAlpha=.7*z
        ctx.fillStyle=(j+k)%7?'#89fff4':'#ffbd53'
        ctx.fillRect(275+x*r,286+y*r,1+z,1+z)
      }
    }
    ctx.globalAlpha=.85
    ctx.strokeStyle='#ffd27c'
    for(const [x,y] of [[106,220],[176,338],[313,188],[432,245]]){
      const f=(t*.58+x*.18)%1
      ctx.globalAlpha=1-f
      ctx.beginPath();ctx.arc(x,y,3+f*16,0,7);ctx.stroke()
    }
  }
  function layers(ctx,t){
    for(let i=0;i<6;i++){
      const y=124+i*64
      const f=(t*.23+i/6)%1
      ctx.strokeStyle=i%2?'#8eeaff':'#df95ff'
      ctx.beginPath()
      for(let k=0;k<39;k++){
        const u=(f+k/200)*4%4
        const x=220*(Math.abs(u-2)-1)
        const dy=82*(Math.abs((u+1)%4-2)-1)
        ctx.lineTo(276+x,y+dy)
      }
      ctx.stroke()
    }
    for(let j=0;j<46;j++){
      const y=140+((j*151+t*(46+j%5*6))%320)
      const x=137+(j*73)%275
      ctx.fillStyle=j%6?'#a6dcff':'#ff8f60'
      ctx.globalAlpha=.4+.4*Math.cos(y/27)
      ctx.fillRect(x,y,2,7)
    }
  }
  function tunnel(ctx,t){
    for(let i=0;i<90;i++){
      const a=i*2.4
      const z=(i*.436+t*.47)%1
      const r=25+z*z*450
      const dx=Math.cos(a),dy=Math.sin(a)
      ctx.globalAlpha=Math.sin(z*Math.PI)*.75
      ctx.strokeStyle=['#fd5050','#f5ad34','#55eeff'][i%3]
      ctx.beginPath()
      ctx.moveTo(270+r*dx,288+r*dy)
      ctx.lineTo(270+r*dx*1.17,288+r*dy*1.17)
      ctx.stroke()
    }
  }
  const painters=[orbit,layers,tunnel]
  let last
  return (index,t,pos)=>{
    const c=fields[index-2]
    if(c!==last)last?.clearRect(0,0,551,598)
    last=c
    if(!c)return
    c.clearRect(0,0,551,598)
    c.globalAlpha=1
    painters[index-2](c,t/1000+pos*2)
  }
}
