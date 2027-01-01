export function enableAtmosphere(){
  const frames=[...document.querySelectorAll('.chapter-frame')]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const surface=document.createElement('canvas')
  surface.className='atmosphere'
  surface.setAttribute('aria-hidden','true')
  const dialog=document.querySelector('dialog')
  let frame,raf=0,last=0,x=.5,y=.5,aimX=x,aimY=y,impulse=0,stamp=-10000
  let tailX=x,tailY=y,dirX=1,dirY=0,held=false
  document.body.append(surface)
  const gl=surface.getContext('webgl',{alpha:true,antialias:false,depth:false,premultipliedAlpha:false})
  const tones=['.83 .88 1','.79 .83 .88','.21 .88 .86','.69 .48 .96','.35 .71 .92','.37 .82 .70','.88 .28 .30'].map(rgb=>rgb.split(' ').map(Number))
  let program,uniforms
  if(gl){
    program=gl.createProgram()
    for(const [type,src] of [
      [gl.VERTEX_SHADER,'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}'],
      [gl.FRAGMENT_SHADER,`precision mediump float;
       uniform vec2 res,hand,tail,heading;
       uniform vec3 tint;uniform vec2 modes;
       uniform float time,energy;
       float lattice(vec2 q,float scale,float feather){
         vec2 d=abs(fract(q*scale+.5)-.5);
         return 1.-smoothstep(0.,feather*scale,min(d.x,d.y));
       }
       void main(){
         vec2 uv=gl_FragCoord.xy/res,aspect=vec2(res.x/res.y,1.);
         vec2 delta=(uv-hand)*aspect,back=(uv-tail)*aspect;
         vec2 axis=normalize(heading+vec2(.0001,0.)),side=vec2(-axis.y,axis.x);
         vec2 drift=(hand-tail)*aspect;
         float along=clamp(dot(back,drift)/max(.0001,dot(drift,drift)),0.,1.);
         float distanceToWake=length(back-along*drift);
         float pressure=energy*exp(-24.*length(delta));
         vec2 p=(uv-.5)*aspect*3.;
         p-=delta/(length(delta)+.024)*pressure*1.12;
         for(int i=0;i<2;i++){
           float signSide=i==0?-1.:1.;
           vec2 v=back-axis*.018-side*signSide*.067;
           float angle=signSide*energy*3.7*exp(-76.*dot(v,v));
           float c=cos(angle),s=sin(angle);
           p+=3.*(mat2(c,s,-s,c)*v-v);
         }
         p+=.62*vec2(sin(p.y*2.+time+.4*cos(p.x)),cos(p.x*1.6-time*.8));
         float fold=sin(p.x*2.7+p.y*1.8+1.8*sin(p.y*2.1-time)+time*.53);
         float bands=pow(.5+.5*cos(15.*fold+p.y),4.);
         float veil=.32+.68*pow(.5+.5*sin(p.x+p.y+fold),2.);
         float edge=energy*exp(-26.*abs(distanceToWake-.075));
         float alpha=(.055+.25*bands)*veil+edge*(.08+.18*bands);
         alpha*=1.-.9*min(1.,energy)*exp(-37.*distanceToWake);
         vec3 ink=tint;
         if(modes.x>0.){
           vec2 chart=(uv-.5)*aspect;
           float opening=(1.-smoothstep(.04,.19,distanceToWake))*min(energy,1.);
           float pixel=1.25/res.y;
           float grid=.34*lattice(chart,32.,pixel)+.66*lattice(chart,8.,pixel*1.35);
           vec2 node=abs(fract(chart*8.+.5)-.5);
           float pins=1.-smoothstep(.014,.036,length(node));
           float mist=(.04+.18*bands)*veil*(1.-opening);
           float detail=opening*(.34*grid+.27*pins);
           ink=mix(ink,mix(vec3(.26,.52,.55),vec3(.59,.96,.92),detail/max(.001,mist+detail)),modes.x);
           alpha=mix(alpha,mist+detail,modes.x);
         }
         if(modes.y>0.){
           vec2 q=(uv-.5)*aspect;
           float wake=energy*exp(-10.*distanceToWake);
           float depthMask=exp(-2.4*abs(q.x));
           float sum=0.;
           vec3 light=vec3(0.);
           for(int i=0;i<5;i++){
             float z=float(i)/4.;
             float bend=.085*sin(5.*q.x+time*.65+z*.64)
                       +.045*sin(9.*q.x-time*.34+z)
                       +.15*(p.y*.32-q.y)*wake;
             float sheet=q.y-.23*q.x-bend-(z-.5)*(.23+.14*wake);
             float lip=exp(-abs(sheet)*(137.-32.*z));
             float silk=exp(-abs(sheet+.021)*33.);
             float twist=dot(back,side)+.065*sin(15.*dot(back,axis)+z*2.)-(z-.5)*.15;
             float pulled=exp(-abs(twist)*95.)*exp(-9.*length(back))*energy;
             float weight=(lip*(.24+.23*wake)+silk*.10)*depthMask+.36*pulled;
             light+=mix(vec3(.30,.19,.55),vec3(.80,.66,.98),z)*weight;
             sum+=weight;
           }
           ink=mix(ink,(light+.035*veil*tint)/max(sum+.035*veil,.001),modes.y);
           alpha=mix(alpha,sum+.035*veil,modes.y);
         }
         float local=min(1.,energy)*exp(-6.*distanceToWake);
         gl_FragColor=vec4(ink,min(.49,alpha*(.23+1.62*local)));
       }`]
    ]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src);gl.compileShader(shader);gl.attachShader(program,shader);gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(gl.getProgramParameter(program,gl.LINK_STATUS)){
      gl.useProgram(program)
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
      const pos=gl.getAttribLocation(program,'pos')
      gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
      uniforms=Object.fromEntries(['res','hand','tail','heading','tint','time','energy','modes'].map(k=>[k,gl.getUniformLocation(program,k)]))
    }
  }
  function render(t){
    raf=0
    if(!frame||document.hidden||dialog.open||reduced.matches)return
    if(t-last>=32){
      last=t
      x+=(aimX-x)*.62;y+=(aimY-y)*.62
      tailX+=(x-tailX)*.16;tailY+=(y-tailY)*.16
      const age=Math.min(4,(t-stamp)/1000)
      const strength=impulse*(held?1:Math.exp(-age*2.1))
      if(uniforms){
        const w=Math.min(720,Math.round(innerWidth*.46)),h=Math.max(1,Math.round(w*innerHeight/innerWidth))
        if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h;gl.viewport(0,0,w,h)}
        gl.uniform2f(uniforms.res,w,h);gl.uniform2f(uniforms.hand,x,1-y)
        gl.uniform1f(uniforms.time,t*.00015%400);gl.uniform1f(uniforms.energy,strength);gl.uniform2f(uniforms.tail,tailX,1-tailY);gl.uniform2f(uniforms.heading,dirX,dirY)
        gl.drawArrays(gl.TRIANGLES,0,3)
      }else{
        const center=`${x*100}% ${y*100}%`
        const id=frame.parentElement.id
        surface.style.maskImage=id==='intelligence'?`radial-gradient(circle at ${center},#000 2%,transparent 23%)`:''
        if(id==='intelligence'){
          const line=`rgba(126,210,205,${strength*.32}) 1px,transparent 1px`
          surface.style.background=`linear-gradient(90deg,${line}) 0 0/27px 27px,linear-gradient(${line}) 0 0/27px 27px`
        }else if(id==='deconstruction'){
          surface.style.background=`repeating-radial-gradient(ellipse at ${center},transparent 4%,rgba(163,126,202,${.08+.15*strength}) 6%,transparent 9%)`
        }else{
          surface.style.background=`radial-gradient(ellipse at ${center},transparent 4%,rgba(127,144,160,${.19*strength}) 10%,transparent 21%)`
        }
      }
    }
    raf=requestAnimationFrame(render)
  }
  function wake(){if(!raf)raf=requestAnimationFrame(render)}
  function select(){
    const height=innerHeight
    const weights=frames.map(node=>{
      const rect=node.getBoundingClientRect()
      return Math.max(0,Math.min(height,rect.bottom)-Math.max(0,rect.top))/height
    })
    let uncovered=1
    for(let i=weights.length-1;i>=0;i--){
      weights[i]=Math.min(uncovered,weights[i])
      uncovered-=weights[i]
    }
    const visible=1-uncovered-weights[weights.length-1]
    frame=visible>.001?frames[weights.slice(0,-1).indexOf(Math.max(...weights.slice(0,-1)))]:null
    surface.hidden=!frame||reduced.matches
    surface.style.opacity=String(Math.max(0,visible))
    if(frame&&uniforms){
      const rgb=[0,0,0]
      tones.forEach((tone,i)=>tone.forEach((value,k)=>{rgb[k]+=value*weights[i]/visible}))
      gl.uniform3fv(uniforms.tint,rgb)
      gl.uniform2f(uniforms.modes,weights[2]/visible,weights[3]/visible)
    }
    wake()
  }
  function react(px,py,power){
    const dx=px-aimX*innerWidth,dy=aimY*innerHeight-py
    const len=Math.hypot(dx,dy)
    if(performance.now()-stamp>1200){x=tailX=px/innerWidth;y=tailY=py/innerHeight}
    if(len>1){dirX+=.45*(dx/len-dirX);dirY+=.45*(dy/len-dirY)}
    aimX=px/innerWidth;aimY=py/innerHeight;impulse=power;stamp=performance.now();wake()
  }
  function release(){if(held){held=false;stamp=performance.now()}}
  addEventListener('pointermove',e=>{if(e.pointerType!=='touch')react(e.clientX,e.clientY,1)},{passive:true})
  addEventListener('pointerdown',e=>{held=true;react(e.clientX,e.clientY,1.25)},{passive:true})
  addEventListener('pointerup',release,{passive:true})
  addEventListener('pointercancel',release,{passive:true})
  addEventListener('touchmove',e=>{const t=e.touches[0];if(t){held=true;react(t.clientX,t.clientY,1.2)}},{passive:true})
  addEventListener('touchend',release,{passive:true})
  addEventListener('touchcancel',release,{passive:true})
  addEventListener('blur',release)
  addEventListener('scroll',select,{passive:true})
  addEventListener('resize',select)
  dialog.addEventListener('close',select)
  document.addEventListener('visibilitychange',select)
  reduced.addEventListener('change',()=>{surface.hidden=reduced.matches||!frame;wake()})
  select()
}
