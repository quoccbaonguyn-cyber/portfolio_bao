import {sceneAudio} from './scene-audio.js'
import {archiveView} from './archive-view.js'
import {figure, labArt, topicArt} from './illustration.js'
import {notebooks, renderNotebook} from './notebook.js'
import {motion,jump,titles} from './motion.js'
const $=s=>document.querySelector(s)
const modal=$('dialog'), panel=$('#panel')
const intro=$('#intro')
try{
  if(sessionStorage.terminalIntro || scrollY || location.hash)intro.remove()
  sessionStorage.terminalIntro='1'
}catch{}
if(intro.isConnected&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const alphabet='01·⌁:/<>λΔ'
  const rain=intro.querySelector('.matrix-rain')
  for(let i=0;i<24;i++){
    const column=document.createElement('i')
    column.textContent=Array.from({length:22},(_,j)=>alphabet[(i*7+j*j+j)%alphabet.length]).join(' ')
    column.style.setProperty('--delay',-(i*137%950)+'ms')
    rain.append(column)
  }
}
$('#copy-email').onclick=async event=>{
  const button=event.currentTarget
  const email=$('#contact a[href^="mailto:"]').href.slice(7)
  try{await navigator.clipboard.writeText(email);button.textContent='Email copied'}
  catch{button.textContent=email}
}
intro.addEventListener('animationend',e=>{if(e.target===intro)intro.remove()})
addEventListener('scroll',()=>intro.remove(),{once:true})
addEventListener('pointerdown',()=>intro.remove(),{once:true})
const topics=[
  'How can I tell whether two public clues point to the same place? I compare maps, timestamps and source context before trusting a match.',
  'I study the boundary between a browser and a server in CTF labs, with a focus on sessions, permissions and how applications handle input.',
  'I’m interested in how encryption keeps information private and how signatures help verify who sent a message.',
  'I like tracing a program from its visible behavior back to its structure, one function at a time.',
  'Linux is where I explore processes, permissions and system logs. Those same signals show up in my work on NEXORA.',
  'I follow the journey of a packet, from a DNS lookup to a connection and the response that comes back.'
]
const links=[
  '', // TODO: link OSINT writeup/repo
  '', // TODO: link Web Exploitation writeup/repo
  '', // TODO: link Cryptography writeup/repo
  '', // TODO: link Reverse Engineering writeup/repo
  '', // TODO: link Linux writeup/repo
  '', // TODO: link Networking writeup/repo
]
const names=[]
document.querySelectorAll('[data-topic]').forEach((btn,i)=>{
  btn.dataset.num='0'+(i+1)
  names.push(btn.textContent)
})
for(const section of document.querySelectorAll('main > section')){
  const frame=document.createElement('div')
  frame.className='chapter-frame'
  frame.append(...section.childNodes)
  section.append(frame)
}
const network=$('#network')
const labButton=document.createElement('button')
labButton.className='link'
labButton.setAttribute('aria-controls','lab-index')
labButton.setAttribute('aria-expanded','false')
labButton.textContent='Explore network labs (8) ↓'
network.querySelector('.copy').append(labButton)
const labs=document.createElement('div')
labs.id='lab-index'
labs.hidden=true
labs.innerHTML='<h3 tabindex="-1">Network labs</h3>'+notebooks.labs.items.map(([name,status,description],i)=>
  `<details class="note"><summary><small>${status}</small><strong>${name}</strong></summary>${figure(labArt[i])}<p>${description}</p></details>`
).join('')+'<button class="link" id="close-labs">Close labs ↑</button>'
network.append(labs)
function toggleLabs(open){
  labs.hidden=!open
  labButton.setAttribute('aria-expanded',String(open))
  labButton.textContent=open?'Close network labs ↑':'Explore network labs (8) ↓'
  const target=open?labs.querySelector('h3'):labButton
  target.focus({preventScroll:true})
  ;(open?labs:network).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
}
labButton.onclick=()=>toggleLabs(labs.hidden)
$('#close-labs').onclick=()=>toggleLabs(false)
labs.addEventListener('toggle',event=>{
  if(event.target.open)for(const row of labs.querySelectorAll('details[open]'))if(row!==event.target)row.open=false
},true)
$('#nexora').insertAdjacentHTML('beforeend',archiveView(titles,true))
const pause=motion(sceneAudio($('#sound')))


const commands={
  whoami:'Nguyễn Quốc Bảo / James Nguyen\nQuy Nhon — Ho Chi Minh City, Vietnam',
  education:'HCMUS · Computer Networks and Telecommunications · Standard program',
  skills:'C++23 · C · Python · TypeScript · React\nSQL · MATLAB · R · Java · JavaScript · C#\nLinux · Windows CMD',
  personal:'Basketball after class. I train in the gym to stay strong on the court.',
  projects:'NEXORA · Project owner\nSmart Travel · VNPay checkout · RTSP/RTP streaming\nThu Duc waste management · Smart Tourism System',
  help:'whoami · skills · education · personal · projects · clear · exit\nHint: try “overtime”.',
  overtime:'       .---.\n      /     \\\n      |  +  |    00:01\n      \\     /    One more shot.\n       `---´\n\nYou found overtime.'
}
function terminal(){
  panel.innerHTML='<small>BAO OS / Personal archive</small><h2>Terminal</h2><pre id="log" aria-live="polite"></pre><form><label for="command">guest@bao:~$</label><input id="command" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="48"><button aria-label="Run command">↵</button></form><div class="commands"></div>'
  const log=$('#log'),input=$('#command')
  const history=[]
  let cursor=0
  input.onkeydown=e=>{
    if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return
    e.preventDefault()
    cursor=Math.max(0,Math.min(history.length,cursor+(e.key==='ArrowUp'?-1:1)))
    input.value=history[cursor]||''
  }
  function run(value){
    const key=value.trim().toLowerCase()
    if(!key)return
    history.push(key)
    cursor=history.length
    if(key==='exit')return modal.close()
    if(key==='clear')log.textContent=''
    else log.textContent+='> '+key+'\n'+(Object.hasOwn(commands,key)?commands[key]:'Unknown command. Try help.')+'\n\n'
    log.scrollTop=log.scrollHeight
    input.value=''
  }
  for(const key of ['whoami','education','skills','personal','projects','help','clear']){
    const b=document.createElement('button')
    b.textContent=key
    b.onclick=()=>run(key)
    $('.commands').append(b)
  }
  $('form').onsubmit=e=>{e.preventDefault();run(input.value)}
  run('skills')
}
function openPanel(type){
  if(type==='os')terminal()
  else if(Object.hasOwn(notebooks,type))panel.innerHTML=renderNotebook(type)
  else if(type==='nav')panel.innerHTML=archiveView(titles)
  else if(type==='project'){
    panel.innerHTML=`
    <small>Project Owner / Linux endpoint security</small>
    <h2>NEXORA</h2>
    <p>I lead system architecture and frontend direction for NEXORA, an agentic AI cybersecurity framework. I maintain the repository and its automated CI.</p>
    <p>The Linux sensor collects process and resource data with Python 3.10+ and psutil. It runs under a hardened systemd service, spools events to disk and uses read-only MCP enrichment.</p>
    <a class="link" href="https://github.com/quoccbaonguyn-cyber/NEXORA" target="_blank" rel="noopener">NEXORA on GitHub ↗</a>
    <div class="monitor">
      <small>CPU usage / sample incident</small>
      <svg viewBox="0 0 500 88" aria-hidden="true">
        <path d="M0 24H500" stroke="#d79d42" stroke-dasharray="4 6"/>
        <path class="trace" fill="none" stroke="#ffc355" stroke-width="2" d="M0 70L22 68 33 70 46 64 72 70 91 72 120 65 142 68 168 66 189 71 220 62 249 68 269 50 275 54 284 8 293 40 301 34 318 54 337 60 347 69 387 66 421 71 446 63 457 69 500 68"/>
        <circle cx="284" cy="8" r="4" fill="#ffc355"/>
      </svg>
      <div class="steps"><button>01 Detect</button><button>02 Investigate</button><button>03 Review</button></div>
      <p aria-live="polite"></p>
    </div>
    <small>Python · PostgreSQL · React · TypeScript · Docker</small>`
    const notes=[
      'A Linux agent reports a CPU spike. The detection engine flags a deviation from the endpoint’s usual behavior.',
      'An analyst checks the incident against process activity and resource history to see whether the workload was expected.',
      'If the change is expected to persist, the analyst can propose a new baseline. An administrator reviews it before it takes effect.'
    ]
    const buttons=panel.querySelectorAll('.steps button')
    const select=i=>{
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
      $('.monitor p').textContent=notes[i]
    }
    buttons.forEach((b,i)=>b.onclick=()=>select(i))
    select(0)
  }
  else panel.innerHTML=figure(topicArt[+type])+'<small>CTF Archive / 0'+(+type+1)+'</small><h2>'+names[type]+'</h2><p>'+topics[type]+'</p>'+(links[+type]?'<a class="link" href="'+links[+type]+'" target="_blank" rel="noopener">View writeup ↗</a>':'')+'<button class="link" data-topic="'+((+type+1)%6)+'">Next field →</button>'
  pause(true)
  document.documentElement.style.overflow='hidden'
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  $('#close').focus({preventScroll:true})
}
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{
  document.documentElement.style.overflow=''
  pause(false)
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.classList.contains('flip')){
    const open=b.getAttribute('aria-expanded')!=='true'
    b.setAttribute('aria-expanded',String(open))
    b.querySelector('.front').setAttribute('aria-hidden',String(open))
    b.querySelector('.back').setAttribute('aria-hidden',String(!open))
    b.setAttribute('aria-label',(open?'Hide':'Show')+' details for '+b.querySelector('.back strong').textContent)
    return
  }
  const {scene,topic,open}=b.dataset
  if(scene!==undefined){
    if(modal.open)modal.close()
    requestAnimationFrame(()=>jump(+scene))
  }else if(topic!==undefined || open)openPanel(topic??open)
})
