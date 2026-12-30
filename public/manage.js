let batch=[],activeTransfer,busy=false
function cancelBatch(){
 activeTransfer?.abort();activeTransfer=null;batch=[];busy=false
}
function prepareBatch(input){
 batch=Array.from(input.files,file=>({file,id:crypto.randomUUID().replaceAll('-','')}))
 const list=$('#batch');list.replaceChildren()
 batch.forEach((row,i)=>{
  const stem=row.file.name.replace(/\.pdf$/i,'').replaceAll('_',' ').trim()
  const bits=stem.split(/\s+[-–—]\s+/)
  const composer=bits.length>1?bits.shift():''
  const el=row.el=document.createElement('div')
  el.style.cssText='border-top:1px solid #ddd;padding:12px 0'
  el.innerHTML=`<small></small><div class=filters><label>Title<input required maxlength=100></label><label>Composer<input maxlength=80></label></div><progress max=100 value=0 aria-label="Upload progress"></progress> <span role=status>Queued</span> <button type=button>Remove</button>`
  el.querySelector('small').textContent=row.file.name
  const fields=el.querySelectorAll('input')
  fields[0].value=bits.join(' – ').slice(0,100);fields[1].value=composer.slice(0,80)
  el.querySelector('button').onclick=()=>{batch=batch.filter(x=>x!==row);el.remove();updateBatch()}
  list.append(el)
 })
 updateBatch()
}
function updateBatch(){
 const pending=batch.filter(x=>!x.done)
 $('#sendBatch').textContent=(pending.some(x=>x.failed)?'Retry failed':'Upload scores')+' ('+pending.length+')'
 $('#sendBatch').disabled=!pending.length
}
async function pagesOf(file){
 if(file.size>90*1048576||!(await file.slice(0,5).text()).startsWith('%PDF-'))throw Error('Select a PDF up to 90 MiB.')
 const pdf=await pdfEngine(),task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
 try{return (await task.promise).numPages}finally{await task.destroy()}
}
const metaFields=['course','level','period','style','part']
function metadata(prefix,title,composer){
 const m={title:title.trim(),composer:composer.trim()}
 if(!m.title)throw Error('Enter a title.')
 metaFields.forEach((field,i)=>m[field]=+$('#'+prefix+'clpgv'[i]).value)
 return m
}
function transfer(id,priv,meta,file,old,progress){
 return new Promise((resolve,reject)=>{
  const xhr=activeTransfer=new XMLHttpRequest()
  xhr.open(!meta?'DELETE':file?'PUT':'PATCH',scorePath(priv)+'?id='+id)
  xhr.setRequestHeader('Authorization','Bearer '+libraryKey)
  if(old){
   xhr.setRequestHeader('If-Match',old.etag)
   xhr.setRequestHeader('X-Revision',old.revision)
  }
  if(meta){
   xhr.setRequestHeader('X-Score',encodeURIComponent(JSON.stringify(meta)))
   xhr.setRequestHeader('X-Publish',priv?'no':'yes')
  }
  if(file)xhr.setRequestHeader('Content-Type','application/pdf')
  xhr.responseType='json'
  xhr.upload.onprogress=e=>{if(progress&&e.lengthComputable)progress.value=Math.min(99,100*e.loaded/e.total)}
  xhr.onload=()=>xhr.status===200&&(xhr.response?.saved||xhr.response?.deleted)?resolve():reject(Error(xhr.response?.error||'Could not save.'))
  xhr.onerror=xhr.onabort=()=>reject(Error('Transfer interrupted.'))
  xhr.onloadend=()=>{if(activeTransfer===xhr)activeTransfer=null}
  xhr.send(file||null)
 })
}
async function uploadScore(e){
 e.preventDefault()
 if(busy)return
 const form=e.target,priv=!$('#publishScore').checked,epoch=scoreEpoch
 const pending=batch.filter(row=>!row.done)
 if(!pending.length||(!priv&&!confirm('Publish '+pending.length+' PDFs for approved members to download?')))return
 busy=true
 const controls=Array.from(form.querySelectorAll('input,select,button')).filter(x=>!x.disabled)
 controls.forEach(x=>x.disabled=true)
 for(const row of pending){
  if(epoch!==scoreEpoch)return
  const [title,composer]=row.el.querySelectorAll('input'),status=row.el.querySelector('span'),progress=row.el.querySelector('progress')
  try{
   status.textContent='Checking…';progress.value=0
   const meta=metadata('u',title.value,composer.value)
   meta.pages=await pagesOf(row.file)
   if(epoch!==scoreEpoch)return
   status.textContent='Uploading…'
   await transfer(row.id,priv,meta,row.file,null,progress)
   row.done=true;row.file=null;progress.value=100;status.textContent=priv?'Saved privately':'Published'
   row.el.querySelector('button').hidden=true
  }catch(err){row.failed=true;status.textContent=err.message}
 }
 if(epoch!==scoreEpoch)return
 controls.forEach(x=>x.disabled=false)
 batch.filter(x=>x.done).forEach(x=>x.el.querySelectorAll('input').forEach(f=>f.disabled=true))
 const failed=batch.filter(x=>!x.done).length
 if(!failed){form.reset();$('#publishScore').checked=false;$('#batch').replaceChildren();batch=[]}
 updateBatch()
 message((pending.length-failed)+' saved · '+failed+' failed')
 for(const sel of document.querySelectorAll('.scores section:first-of-type select'))sel.value=-1
 $('#sq').value=''
 await loadScores()
 if(epoch===scoreEpoch)busy=false
}
function manager(i,b){
 return `<details style="margin:16px 0" ontoggle="if(this.open)fillEditor(this,${i})"><summary>Manage score</summary><div></div></details>`
}
function fillEditor(el,i){
 const box=el.querySelector('div'),b=scores[i],prefix='edit'+i
 if(box.children.length)return
 box.innerHTML=`<form onsubmit="event.preventDefault();manageScore(this,${i})">
 <label>Title<input required name=workTitle maxlength=100></label><label>Composer<input name=composer maxlength=80></label>
 <div class=filters>${[names,levels,periods,styles,parts].map((v,k)=>selectScore(prefix+'clpgv'[k],['Instrument','Level','Period','Style','Voice part'][k],v,b[metaFields[k]],false)).join('')}</div>
 <label>Replace PDF (optional)<input type=file name=replacement accept=".pdf,application/pdf"></label>
 <label><input type=checkbox name=publish ${b.private?'':'checked'}> Members · I have permission to share</label>
 <button class=primary>Save changes</button> <button type=button onclick="manageScore(this.form,${i},true)">Delete score</button><p role=status></p></form>`
 const f=box.querySelector('form')
 f.elements.workTitle.value=b.title;f.elements.composer.value=b.composer||''
}
async function manageScore(f,i,remove=false){
 const b=scores[i],epoch=scoreEpoch,priv=remove?b.private:!f.elements.publish.checked
 const file=remove?null:f.elements.replacement.files[0],status=f.querySelector('p')
 if(busy){status.textContent='Wait for the current transfer.';return}
 if(remove&&!confirm('Permanently delete “'+b.title+'” from R2? This cannot be undone.'))return
 if(file&&!confirm('Replace the original PDF? Keep a backup first.'))return
 if(!remove&&!priv&&(b.private||file)&&!confirm('Publish this PDF for approved members to download?'))return
 busy=true;status.textContent='Saving…'
 try{
  const meta=remove?null:metadata('edit'+i,f.elements.workTitle.value,f.elements.composer.value)
  if(meta)meta.pages=file?await pagesOf(file):b.pages
  if(epoch!==scoreEpoch)return
  await transfer(b.id,priv,meta,file,b)
  if(epoch!==scoreEpoch)return
  releasePDF();await loadScores()
  if(epoch===scoreEpoch)message(remove?'Score deleted.':priv?'Private score saved.':'Member score saved.')
 }catch(err){status.textContent=err.message}
 finally{if(epoch===scoreEpoch)busy=false}
}
