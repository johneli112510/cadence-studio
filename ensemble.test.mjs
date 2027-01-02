import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {onRequest} from './functions/api/books.js'
import {workspace} from './workspace.js'
const script=f=>readFileSync(new URL('./public/'+f+'.js',import.meta.url),'utf8')
const {courseBookSlot,editionPages}=Function('window',script('cloud')+';return {courseBookSlot,editionPages}')({addEventListener(){}})
const {concertPitch,ukeOpen,ukeShapes}=Function(script('stringclass')+';return {concertPitch,ukeOpen,ukeShapes}')()
test('Edition names including original upload spellings',()=>{
 for(const [name,slot,pages] of [['Essentiall Elements UKELELE',13,50],['Essential Elements Ukulele',13,50],['Essential Elements ALTO SAXOPHONE',14,49],['Essential Elements RECORDER',15,33],['Essential Elements Viola',11,48],["O'CONOR Method Cello Book 1",12,44]]){
  assert.equal(courseBookSlot(name+'.pdf'),slot)
  assert.equal(editionPages[slot],pages)
 }
 assert.equal(courseBookSlot('Other.pdf'),undefined)
})
test('Written C4 and high G ukulele tuning',()=>{
 assert.equal(concertPitch(10,60),51)
 assert.equal(concertPitch(11,60),72)
 assert.deepEqual(ukeOpen,[67,60,64,69])
 for(const shape of Object.values(ukeShapes))assert.match(shape,/^[0-4]{4}$/)
})
test('Book slots respect assigned access and reject unsupported IDs',async()=>{
 const env={BOOKS:{get:async()=>({body:'%PDF-',size:5,httpEtag:'"fixture"'})}}
 const get=(id,policy)=>onRequest({env,policy,request:new Request('https://local/api/books?id='+id)})
 for(const id of ['13','14','15']){
  assert.equal((await get(id,{books:[id]})).status,200)
  assert.equal((await get(id,{books:['12']})).status,403)
 }
 assert.equal((await get('16',{})).status,400)
})
test('New lesson boundary and cross-account denial',async()=>{
 const db={prepare:()=>({run:async()=>{},bind(){return this},first:async()=>null})}
 const get=(id,who)=>workspace(new Request('https://local/api/workspace?item=done/'+id,{headers:{'X-Cadence-Account':who}}),{WORKSPACE:db},'student')
 assert.equal((await get(575,'other')).status,403)
 assert.equal((await get(575,'student')).status,404)
 assert.equal((await get(576,'student')).status,400)
})
test('Semester sync accepts term 47, rejects 48 and blocks other accounts',async()=>{
 const db={prepare:()=>({run:async()=>{},bind(){return this},first:async()=>null})}
 const read=(term,who)=>workspace(new Request('https://local/api/workspace?item=terms/'+term+'/best',{headers:{'X-Cadence-Account':who}}),{WORKSPACE:db},'student')
 assert.equal((await read(47,'other')).status,403)
 assert.equal((await read(47,'student')).status,404)
 assert.equal((await read(48,'student')).status,400)
})
