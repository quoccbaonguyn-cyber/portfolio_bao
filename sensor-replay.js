import event from './nexora-sample.json'

export function mountSensorReplay(){
  const demo=document.createElement('article')
  const payload=event.payload
  demo.className='sensor-replay'
  demo.innerHTML=`<div class="replay-stage"><div class="replay-inner">
    <small>NEXORA / Recorded in Ubuntu WSL</small><h2>From sensor to screen</h2>
    <div class="replay-panels">
      <div class="capture-panel"><small>01 / Linux sensor · v${payload.agent_version}</small>
        <h3>${event.event_type}</h3><time datetime="${event.observed_at}">${event.observed_at.slice(11,19)} UTC</time>
        <dl><dt>cpu_percent</dt><dd>${payload.cpu_percent}</dd><dt>memory_percent</dt><dd>${payload.memory_percent}</dd><dt>memory_used_mb</dt><dd>${payload.memory_used_mb}</dd></dl>
        <small>Event ID</small><code>${event.event_id}</code>
      </div>
      <div class="readout-panel"><small>02 / Endpoints monitor</small><h3>Host inspection</h3>
        <img loading="lazy" decoding="async" src="/art/nexora-readings.webp" alt="Current CPU ${payload.cpu_percent}%. Current RAM ${payload.memory_percent}% (${payload.memory_used_mb} MB).">
        <p>The same sample, rendered in NEXORA’s endpoint monitor.</p>
      </div></div></div></div>`
  document.querySelector('#portfolio-work').before(demo)
  let prior=-1
  return (height,still)=>{
    const y=demo.getBoundingClientRect().top
    const p=still?1:Math.max(0,Math.min(1,(height*.14-y)/(height*.57)))
    if(p===prior)return
    prior=p
    const reveal=p*p*(3-2*p)
    demo.style.setProperty('--readout',reveal)
  }
}
