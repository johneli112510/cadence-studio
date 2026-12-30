export function mailReady(env){
 return Boolean(env.RESEND_API_KEY&&env.CADENCE_FROM)
}
export async function sendMail(env,to,subject,text){
 if(!mailReady(env)||!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(to))return false
 try{
  const response=await fetch('https://api.resend.com/emails',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
   headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({from:env.CADENCE_FROM,to:[to],subject:'Cadence · '+subject,text})
  })
  return response.ok&&!!(await response.json()).id
 }catch{return false}
}
export const approvalMail=(env,email)=>sendMail(env,email,'Access approved','Your Cadence student account has been approved. Return to the Cadence site where you registered and sign in with your email and password. If you did not request access, contact the academy owner.')
