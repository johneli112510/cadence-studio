import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {fingers,shapes,recorder,saxKeys,diagram}=Function(readFileSync('public/lab.js','utf8').replace('return {open,button,diagram}','return {fingers,shapes,recorder,saxKeys,diagram}')+';return mainStudio')()
test('36 high G chord shapes have every required pitch',()=>{
 shapes.forEach((row,q)=>row.forEach((shape,r)=>{
 const hand=fingers[q][r];assert.equal(hand.length,4);assert.equal(hand.replace(/[1-4]/g,"x"),shape.replace(/[1-5]/g,"x"))
 const intervals=[67,60,64,69].map((n,i)=>(n+Number(shape[i])-r)%12)
 assert.deepEqual(new Set(intervals),new Set([[0,4,7],[0,3,7],[0,4,7,10]][q]),shape)
 }))
})
test('wind diagrams cover all selectable notes',()=>{
 assert.equal(recorder.length,25)
 for(let m=58;m<=89;m++)assert.equal(diagram(10,m).includes('Octave key on'),m>=74)
 for(let m=60;m<=84;m++)assert.equal(diagram(11,m).match(/aria-label/g).length,8)
 assert.equal(saxKeys(73)[0],'')
 assert.equal(saxKeys(74)[0],'123456')
 assert.equal(recorder[5],'T123467')
})
test('studio metronome clamps BPM and toggles pulse safely',()=>{
 const state={bpm:60}
 let saved=0,ticks=0
 const els={
  '#bpmDown':{onclick:null},
  '#bpmUp':{onclick:null},
  '#labBpm':{textContent:''},
  '#pulseToggle':{onclick:null,textContent:'',attrs:{},setAttribute(k,v){this.attrs[k]=v}}
 }
 const mod=Function('state','save','audio','tone','$',
  readFileSync('public/lab.js','utf8').replace('return {open,button,diagram}','return {tempoBar,bindTempo,stopPulse}')+';return mainStudio'
 )(state,()=>{saved++},()=>{},()=>{ticks++},sel=>els[sel]||null)
 assert.match(mod.tempoBar(),/60 BPM/)
 mod.bindTempo()
 els['#bpmDown'].onclick()
 els['#bpmDown'].onclick()
 els['#bpmDown'].onclick()
 els['#bpmDown'].onclick()
 els['#bpmDown'].onclick()
 assert.equal(state.bpm,40)
 assert.equal(els['#labBpm'].textContent,'40 BPM')
 assert.equal(saved,5)
 els['#pulseToggle'].onclick()
 assert.equal(els['#pulseToggle'].textContent,'Stop click')
 assert.equal(els['#pulseToggle'].attrs['aria-pressed'],'true')
 assert.equal(ticks,1)
 mod.stopPulse()
 assert.equal(els['#pulseToggle'].textContent,'Metronome')
 assert.equal(els['#pulseToggle'].attrs['aria-pressed'],'false')
})

