import sharp from 'sharp'
import {mkdir, copyFile} from 'node:fs/promises'
await mkdir('public/art',{recursive:true})
// Atlas bounds exclude the concept's typesetting. All labels are live DOM text.
const sheets = {
  '01-identity-v2.3': [
    ['profile', 4, 88, 535, 680], ['scan',547,88,535,680], ['front',1091,88,535,680]
  ],
  '02-archive': [['court',4,65,534,731],['gate',1091,62,534,590]],
  '03-ctf-v2.3': [['world',4,125,551,598],['layers',566,125,551,598],['fiber',1128,125,551,598]]
}
for(const [sheet,regions] of Object.entries(sheets)){
  for(const [name,left,top,width,height] of regions){
    await sharp('concept-v2/'+sheet+'.png').extract({left,top,width,height})
      .webp({quality:94,smartSubsample:true}).toFile('public/art/'+name+'.webp')
  }
}
for(const [dir,name] of [['@fontsource/ibm-plex-mono','plex'],['@fontsource-variable/space-grotesk','space']])
  await copyFile('node_modules/'+dir+'/LICENSE','public/'+name+'-license.txt')
