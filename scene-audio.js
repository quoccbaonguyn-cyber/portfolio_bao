const clamp=n=>Math.max(0,Math.min(1,n))
function swell(p,start,peak,end){
  return clamp((p-start)/(peak-start))*clamp((end-p)/(end-peak))
}

export function sceneAudio(button){
  const track=new Audio()
  track.loop=true
  let context,bus,bass,tone,enabled=false,version=0,last,bassLevel=0,lastRim=0
  const buffers={},playing=new Set()
  const gates=[{at:.79,reset:.53},{at:.845,reset:.53},{at:.47,reset:.18}]
  const lock={at:.85,reset:.40}
  const layers=Array.from({length:6},(_,i)=>({at:.35+i*.083,reset:.17}))
  let lastTick=-1
  function ping(hz,end,duration,level,when){
    const osc=context.createOscillator(),gain=context.createGain()
    osc.type='sine';osc.frequency.setValueAtTime(hz,when)
    osc.frequency.exponentialRampToValueAtTime(end,when+duration)
    gain.gain.setValueAtTime(.0001,when)
    gain.gain.exponentialRampToValueAtTime(level,when+.004)
    gain.gain.exponentialRampToValueAtTime(.0001,when+duration)
    osc.connect(gain);gain.connect(bus);playing.add(osc)
    osc.onended=()=>{playing.delete(osc);osc.disconnect();gain.disconnect()}
    osc.start(when);osc.stop(when+duration+.005)
  }
  function initialize(){
    context=new AudioContext()
    bus=context.createGain()
    bus.connect(context.destination)
    const music=context.createGain()
    music.gain.value=.48
    music.connect(bus)
    context.createMediaElementSource(track).connect(music)
    bass=context.createGain();bass.gain.value=0;bass.connect(bus)
    tone=context.createOscillator();tone.type='triangle';tone.frequency.value=61
    tone.connect(bass);tone.start()
    track.src='/night.mp3'
  }
  function state(value){
    enabled=value
    button.setAttribute('aria-pressed',String(value))
    button.querySelector('span').textContent=value?'Sound on':'Sound off'
  }
  function stop(){
    ++version;state(false)
    if(!context)return
    track.pause()
    for(const source of playing)source.stop()
    playing.clear()
    bus.gain.cancelScheduledValues(context.currentTime);bus.gain.value=0
    bass.gain.cancelScheduledValues(context.currentTime);bass.gain.value=0
    context.suspend().catch(()=>{})
  }
  button.onclick=async()=>{
    if(enabled)return stop()
    const id=++version
    state(true)
    try{
      if(!context)initialize()
      bus.gain.value=1
      bass.gain.value=bassLevel*.13
      await Promise.all([context.resume(),track.play(),...['rim','net'].map(async name=>{
        if(buffers[name])return
        const res=await fetch('/audio/'+name+'.wav')
        if(!res.ok)throw Error('Missing sound')
        buffers[name]=await context.decodeAudioData(await res.arrayBuffer())
      })])
      if(id!==version)return
    }catch{if(id===version)stop()}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&enabled)stop()})
  function crossed(gate,old,value){
    if(value<gate.reset)gate.armed=true
    if(old>=gate.at||value<gate.at||!gate.armed)return false
    gate.armed=false
    const now=performance.now()
    if(now-(gate.time??-Infinity)<2000)return false
    gate.time=now
    return true
  }
  function hit(name,level,when){
    if(!buffers[name])return
    const source=context.createBufferSource(),gain=context.createGain()
    source.buffer=buffers[name];gain.gain.value=level
    source.connect(gain);gain.connect(bus);playing.add(source)
    source.onended=()=>{playing.delete(source);source.disconnect();gain.disconnect()}
    source.start(when)
  }
  return (shot,tunnel,core,map,split)=>{
    const prior=last
    last=[shot,tunnel,core,map,split]
    bassLevel=Math.max(swell(tunnel,.2,.76,1),swell(core,.055,.38,.47))
    if(!enabled||!context||!prior){
      lock.armed=map<lock.at
      layers.forEach(g=>{g.armed=split<g.at})
      gates.forEach((g,i)=>{g.armed=(i===2?core:shot)<g.at})
      return
    }
    const now=context.currentTime
    bass.gain.setTargetAtTime(.13*bassLevel,now,.055)
    tone.frequency.setTargetAtTime(58+bassLevel*24,now,.09)
    if(crossed(lock,prior[3],map)&&map<=1){
      ping(650,1070,.078,.11,now)
      ping(1320,1320,.11,.08,now+.085)
    }
    layers.forEach((gate,i)=>{
      if(crossed(gate,prior[4],split)&&split<=1){
        lastTick=Math.max(now,lastTick+.036)
        ping(1650+i*130,430+i*37,.041,.11,lastTick)
      }
    })
    const rim=crossed(gates[0],prior[0],shot)
    const net=crossed(gates[1],prior[0],shot)
    if(rim&&shot<1){lastRim=now;hit('rim',.48,now)}
    if(net&&shot<1)hit('net',.39,Math.max(now,lastRim+.115))
    if(crossed(gates[2],prior[2],core)&&core<.8){
      bus.gain.cancelScheduledValues(now)
      bus.gain.setValueAtTime(bus.gain.value,now)
      bus.gain.linearRampToValueAtTime(0,now+.035)
      bus.gain.setValueAtTime(0,now+.42)
      bus.gain.linearRampToValueAtTime(1,now+.73)
    }
  }
}
