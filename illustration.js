const path = (d, cls='') => `<path class="${cls}" d="${d}"/>`
const box = (x,y,w,h) => `<rect class="housing" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`
const dot = (x,y,r=5) => `<circle class="point" cx="${x}" cy="${y}" r="${r}"/>`
const label = (x,y,text) => `<text x="${x}" y="${y}">${text}</text>`
const many = (count, draw) => Array.from({length:count},(_,i)=>draw(i)).join('')
const travel = (d, delay=0) => `<circle class="runner" r="4" style="offset-path:path('${d}');animation-delay:-${delay}s"/>`
const circuit = d => path(d)+travel(d)
const rack = (x,y) => many(3,i=>box(x,y+i*15,65,12)+dot(x+52,y+i*15+6,2))
const route='M39 118L108 59L194 111L282 52'
const overlay='M51 68C105 9 220 9 273 68'
const shots='M39 140Q132 -55 242 76Q250 90 246 122'
const drawings={
  routing: path('M39 118L133 145L194 111L246 145L282 52')+circuit(route)+[[39,118],[108,59],[194,111],[282,52],[133,145],[246,145]].map(([x,y])=>dot(x,y)).join('')+label(38,43,'AS 01')+label(222,105,'AS 02'),
  overlay: box(20,56,86,84)+box(209,56,86,84)+path('M62 118H254','dashed')+path(overlay)+travel(overlay)+label(33,90,'VM 01')+label(222,90,'VM 02')+label(122,142,'GENEVE'),
  automate: rack(221,48)+box(25,50,81,53)+label(39,82,'>_ RUN')+circuit('M107 65H218')+circuit('M221 89H167V134H67V104')+label(109,159,'RESTORE'),
  flow: box(18,51,96,74)+label(33,94,'SWITCH')+many(3,i=>box(210,32+i*46,79,30)+label(220,51+i*46,'PORT '+(i+1)))+circuit('M114 88H161V47H207')+path('M161 88H207M161 88V139H207','dashed'),
  peering: many(2,i=>`<ellipse cx="${78+i*166}" cy="87" rx="56" ry="48"/>`)+circuit('M41 89L80 66L120 92L197 92L240 65L275 90')+dot(120,92)+dot(197,92)+label(59,155,'GNS3')+label(206,155,'CISCO IOS'),
  dns: rack(24,62)+rack(231,62)+many(3,i=>travel('M91 84H228',i))+path('M90 84H229','dashed')+label(19,139,'PRIMARY')+label(215,139,'SECONDARY')+label(124,64,'ZONE'),
  qos: path('M18 58H115L158 84H292M18 131H116L158 103H292')+many(8,i=>box(28+9*i,83+(i%3)*7,5,8))+many(4,i=>travel('M165 94H293',i*.8))+label(23,155,'BURST')+label(215,155,'SHAPED'),
  proxy: box(23,37,98,53)+label(35,68,'NGINX TLS')+box(200,37,91,53)+label(218,69,'FLASK')+circuit('M121 63H197')+circuit('M245 91V133H99')+label(30,138,'BACKUP'),
  osint: many(3,i=>`<circle cx="158" cy="91" r="${20+i*20}"/>`)+path('M158 91L215 69','radar')+dot(183,76)+dot(128,114)+label(21,154,'SOURCE MATCH'),
  web: box(19,42,98,84)+path('M20 60H116')+rack(226,53)+circuit('M118 72H222')+circuit('M225 97H121')+label(132,52,'HTTPS'),
  crypto: many(7,i=>box(28+39*i,59,30,47)+label(36+39*i,88,'A7C91F0'[i]))+path('M29 124H293','signal')+label(95,151,'SIGNED MESSAGE'),
  reverse: box(127,24,64,27)+box(36,104,72,35)+box(209,104,72,35)+circuit('M159 51V78H72V102')+path('M159 78H245V103')+label(133,44,'ENTRY')+label(49,126,'FN_A')+label(220,126,'FN_B'),
  linux: box(25,25,268,124)+label(42,54,'PID    PROCESS')+label(42,83,'001    systemd')+label(42,108,'238    sensor')+path('M43 126H59','signal'),
  packets: many(5,i=>box(27+54*i,67,43,35)+label(37+54*i,90,'0'+(i+1)))+circuit('M33 121H283')+label(30,43,'PACKET CAPTURE'),
  travel: path('M20 48L82 30L151 58L232 31L299 56V134L232 110L151 139L82 111L20 134Z')+circuit('M50 97Q82 44 130 92T253 64')+dot(253,64),
  cart: path('M39 49H60L75 110H161L178 63H63')+dot(85,125)+dot(151,125)+box(218,57,74,52)+label(229,88,'VNPAY')+circuit('M167 112H194V85H215'),
  stream: many(4,i=>box(22+74*i,52,62,49)+path(`M${43+74*i} 65l16 12-16 12z`))+circuit('M24 130H294')+label(22,157,'SEEK'),
  waste: many(3,i=>path(`M${39+i*35} 82h24l-3 33h-18z`))+path('M179 95H236V61H189V95M236 75H259L276 94V104H237')+dot(203,108)+dot(263,108)+circuit('M49 138H265'),
  tourism: many(3,i=>box(25+94*i,36,81,100)+label(32+94*i,59,['PLAN','BUILD','DONE'][i]))+circuit('M48 88H254'),
  ids: path('M18 104H69L79 92L90 109L102 100H145L161 44L174 125L190 95H299','signal')+label(27,146,'NETWORK MONITOR'),
  court: path('M236 29H268V77H238M226 77H256L249 96H235Z')+path(shots,'dashed')+travel(shots)+path('M20 151H295')+label(23,40,'SHOT ARC'),
  sensor: rack(24,65)+circuit('M91 85H137L146 72L156 104L168 48L182 85H292')+label(114,139,'ENDPOINT TELEMETRY')
}
export function figure(key){
  return `<div class="illustration" aria-hidden="true"><svg viewBox="0 0 320 180">${drawings[key]}</svg></div>`
}
export const labArt=['routing','overlay','automate','flow','peering','dns','qos','proxy']
export const workArt=['travel','cart','stream','waste','tourism','ids']
export const topicArt=['osint','web','crypto','reverse','linux','packets']
