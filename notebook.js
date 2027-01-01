import {figure, labArt, workArt} from './illustration.js'
export const notebooks = {
  work: {
    title: 'Other builds',
    items: [
      ['Smart Travel', 'Full-stack MVP', 'I connected a Java Spring Boot backend and PostgreSQL database to a travel recommendation service built with Python and Gemini. I resolved an issue with chatbot conversation storage. The MVP shipped without an admin page.'],
      ['Cart & checkout', 'VNPay Sandbox', 'I built the shopping cart and integrated the sandbox payment flow, including the IPN callback that reports a payment result to the store.'],
      ['RTSP / RTP streaming', 'Python · Client and server', 'I built a video client that can seek through a stream. On the server side I worked on packet handling and video delivery.'],
      ['Thủ Đức waste management', 'Completed · C++23', 'I finished the object-oriented backend for a waste management system for Thủ Đức.'],
      ['Smart Tourism System', 'Computational Thinking · Team project', 'Our team coordinated the coursework through Trello and Google Meet.'],
      ['On my shortlist', 'Project ideas', 'I’m considering a small intrusion detection system or a network scanner for my next networking project.']
    ]
  },
  labs: {
    title: 'Network labs',
    items: [
      ['Lab 1 · Internet Routing', 'IRL-0265 · Submission file available', 'I built a miniature Internet in GNS3 with Cisco IOS and configured static routes, RIPv2, OSPF and BGP.'],
      ['Lab 2 · SDN Overlay with OVN', 'CP1–CP4 passed · CP5 unfinished', 'I built a software-defined overlay on Ubuntu virtual machines in VirtualBox using OVN, OpenFlow and Geneve.'],
      ['Lab 3 · Network Automation', 'DA3-0819 · Complete', 'I automated network deployment and recovery using Docker, FRRouting, OSPF, Python and Netmiko. The deliverables include code, backups, screenshots for Parts A–D and a PDF report.'],
      ['OpenFlow SDN Lab', '24120265 · Submission file available', 'I analyzed OpenFlow 1.0 flows and the POX l2_learning component in Mininet with Open vSwitch. The submission file is 24120265.pdf.'],
      ['Lab 5 · Routing Internet', 'MMTNC · Project and report available', 'I configured inter-network routing with Cisco IOS in GNS3. The .gns3project file and Lab5_Report.pdf are stored on Drive.'],
      ['BIND9 DNS Demo', 'Group 13 · Complete', 'Our group deployed primary and secondary DNS servers and demonstrated zone transfers and troubleshooting. We used VirtualBox, Ubuntu 26.04, BIND9, Nginx, SSH PTY and Playwright. The demo includes two OVA images, configuration files, screenshots and video.'],
      ['Traffic Policing & Traffic Shaping', 'QoS · Report and slides available', 'I studied traffic conditioning under the DiffServ architecture (RFC 2475). The project includes a .docx report and a .pptx slide deck.'],
      ['Applied Linux Infrastructure', 'Linux practicum · Complete', 'I built a two-VM deployment in a GCP VPC with an Nginx TLS reverse proxy, UFW, SSH ED25519 keys, fail2ban, Flask and PostgreSQL. I automated backups with rsync. The project includes a repository, scripts, tests and a demo.']
    ]
  },
  desk: {
    title: 'At my desk',
    items: [
      ['Code & analysis', 'Languages and libraries', 'I work with C++23, C, Python, TypeScript, React, SQL, MATLAB and R. I prefer clean implementations with descriptive names and no inline comments.'],
      ['Windows to Ubuntu', 'Development environment', 'I run Windows 11 with Ubuntu under WSL. My Linux workspace is /home/quoccbaonguyen. I use Docker Desktop for containers, plus VMware Workstation and VirtualBox for virtual machines.'],
      ['My machines', 'Hardware', 'My Lenovo ThinkBook 16 G6+ has an Intel Core Ultra 7 155H and 16 GB of DDR5-5600 memory. I also use a Dell Inspiron.'],
      ['Editor to browser', 'Tools and customization', 'I use VS Code, Antigravity IDE, GitHub Codespaces and OBS Studio. In my browser I prefer Stylus for custom themes and Tampermonkey for user scripts. My palette is charcoal and deep red.'],
      ['AI workflow', 'Design, development and testing', 'Gemini, Claude, Google AI Studio and NotebookLM are part of my workflow. I use OpenDesign through MCP, Google Stitch for interface work and Playwright for browser testing.']
    ]
  },
  study: {
    title: 'Field notes',
    items: [
      ['Computer Networks & Telecommunications', 'HCMUS · Standard program', 'My coursework spans computer networks, object-oriented programming, data structures and algorithms, databases and computational thinking. I study Linux independently alongside the degree.'],
      ['Following a packet', 'TryHackMe', 'My practice includes Pre-Security, Linux fundamentals, Wireshark and network services. Packet captures let me compare a protocol diagram with the traffic actually crossing a connection.'],
      ['CTF practice', 'Pwn · Crypto · OSINT', 'Alongside the six archive topics, I practice Pwn. My open-source investigation toolkit includes Maigret, Sherlock and the awesome-osint-arsenal collection.'],
      ['Google Cybersecurity', 'GCC × HCMUS-VNU', 'I completed Course 1 of the Google Cybersecurity Professional Certificate through GCC × HCMUS-VNU.']
    ]
  }
}

export function renderNotebook(key) {
  const {title, items} = notebooks[key]
  const navigation = Object.entries(notebooks).map(([id, book]) =>
    `<button data-open="${id}" aria-current="${key === id ? 'page' : 'false'}">${book.title}</button>`
  ).join('')
  const art = key === 'labs' ? labArt : key === 'work' ? workArt : null
  const entries = items.map(([name, context, description], index) =>
    `<details class="note" ${index === 0 ? 'open' : ''}><summary><small>${context}</small><strong>${name}</strong></summary>${art ? figure(art[index]) : ''}<p>${description}</p></details>`
  ).join('')
  return `<nav class="book-nav" aria-label="Personal archive">${navigation}</nav><h2>${title}</h2>${entries}`
}
