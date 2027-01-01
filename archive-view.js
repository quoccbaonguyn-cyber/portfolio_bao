import {figure} from './illustration.js'
import {notebooks} from './notebook.js'

export function archiveView(titles, inline=false){
  const chapters=titles.map((title,i)=>`<button data-scene="${i}"><small>0${i+1}</small>${title}<span aria-hidden="true">↗</span></button>`).join('')
  const terms=['Git','OSINT','Kali','Docker','Python','Bash','Linux','Nmap','Burp Suite','LLMs','OWASP','Recon','Exploit','Bug bounty']
  const items=terms.map(term=>`<li>${term}</li>`).join('')
  const ticker=`<div class="practice-ticker"><div class="practice-track"><ul aria-label="Security tools and practice">${items}</ul><ul aria-hidden="true">${items}</ul></div></div>`
  const cards=[
    ['NEXORA','Linux endpoint security','I lead the architecture and build the Linux sensor. It collects process telemetry and buffers events on disk.','sensor','project'],
    ['Smart Travel','Full-stack MVP',notebooks.work.items[0][2],'travel','work']
  ].map(([name,type,note,art,key])=>`<article class="build-file"><button class="flip" aria-expanded="false" aria-label="Show details for ${name}"><span class="flip-inner"><span class="face front">${figure(art)}<small>${type}</small><strong>${name} <i>↻</i></strong></span><span class="face back" aria-hidden="true"><strong>${name}</strong><span>${note}</span></span></span></button><button class="file-link" data-open="${key}">Open project notes ↗</button></article>`).join('')
  const collection=`${ticker}<div class="archive-counts"><button data-open="labs"><b>${notebooks.labs.items.length}</b>Network labs</button><button data-scene="2"><b>6</b>CTF fields</button><button data-open="study"><b>1</b>Google course completed</button></div>
  <h3>Selected work</h3><div class="build-grid">${cards}</div>
  <h3>Lab &amp; project notes</h3><nav class="archive-links"><button data-open="labs">Network lab records ↗</button><button data-open="study">Security field notes ↗</button><button data-open="project">NEXORA architecture ↗</button></nav>`
  if(inline)return `<div class="archive-home inline-collection" id="portfolio-work"><h2>Work &amp; practice</h2>${collection}</div>`
  return `<div class="archive-home"><small>James Nguyen / HCMUS</small><h2>Field archive<span>.</span></h2>
  <nav class="chapter-index" aria-label="Jump to chapter">${chapters}</nav>
  ${collection}
  <nav class="archive-links" aria-label="More from the archive"><button data-open="os">BAO OS terminal ↗</button><button data-open="study">Field notes ↗</button><button data-scene="7">Contact ↗</button></nav></div>`
}
