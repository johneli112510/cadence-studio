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
