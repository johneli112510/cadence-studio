import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const js=readFileSync(new URL('./public/drumstudio.js',import.meta.url),'utf8')
const {drumMark,drumBar,drumLinks,drumStudies,drumLabels}=Function('window',js+';return {drumMark,drumBar,drumLinks,drumStudies,drumLabels}')({})
assert.equal(drumLinks.length,48)
for(const index of drumLinks)assert.ok(drumStudies[index])
for(const index of drumStudies.keys()){
 const {steps,beats,unit}=drumBar(index)
 assert.ok(Number.isInteger(beats))
 assert.equal(steps.length,beats*unit)
 const notes=steps.flatMap((s,i)=>s.pads.map(pad=>({pad,at:i*150})))
 assert.ok(notes.every(n=>drumLabels[n.pad]))
 assert.equal(drumMark(notes,notes,60).score,100)
 assert.equal(drumMark(notes,[],60).score,0)
 assert.equal(drumMark(notes,notes.slice(1),60).missed,1)
 assert.equal(drumMark(notes,[...notes,notes[0]],60).extra,1)
 assert.equal(drumMark(notes,notes.map(n=>({...n,at:n.at+25})),60).mean,25)
}
assert.equal(drumMark([{pad:'S',at:0}],[{pad:'H',at:0}],60).correct,0)
assert.equal(drumMark([{pad:'S',at:0}],[{pad:'S',at:61}],60).correct,0)
