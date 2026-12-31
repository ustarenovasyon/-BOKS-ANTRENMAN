/** Native file saving is available only in the packaged Android main frame. */
export function isAndroidApp() {return typeof window!=='undefined'&&typeof window['BoxAndroid']?.postMessage==='function';}
let sequence=0;
export async function saveJsonFile(json,filename) {
 if(!isAndroidApp()) {
  const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));const anchor=document.createElement('a');anchor.href=url;anchor.download=filename;anchor.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);return;
 }
 const bridge=window['BoxAndroid'],id=`save-${++sequence}`;
 return new Promise((resolve,reject)=>{
  const previous=bridge.onmessage;
  bridge.onmessage=event=>{
   let reply;try{reply=JSON.parse(event.data);}catch{return;}
   if(reply.id!==id){previous?.(event);return;}bridge.onmessage=previous;
   if(reply.ok)resolve(undefined);else reject(new Error(reply.error||'Dosya kaydedilemedi.'));
  };
  bridge.postMessage(JSON.stringify({id,operation:'exportBackup',json,filename}));
 });
}

export async function saveDocxFile(bytes,filename) {
 if(!isAndroidApp()) {
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download=filename;anchor.click();window.setTimeout(()=>URL.revokeObjectURL(url),30000);return;
 }
 if(!(bytes instanceof Uint8Array)||bytes.length<4||bytes.length>50*1024*1024)throw new Error('Word dosyası boyutu desteklenmiyor.');
 let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
 const base64=btoa(binary),bridge=window['BoxAndroid'],id=`docx-${++sequence}`;
 return new Promise((resolve,reject)=>{
  const previous=bridge.onmessage;
  bridge.onmessage=event=>{
   let reply;try{reply=JSON.parse(event.data);}catch{return;}
   if(reply.id!==id){previous?.(event);return;}bridge.onmessage=previous;
   if(reply.ok)resolve(undefined);else reject(new Error(reply.error||'Word dosyası kaydedilemedi.'));
  };
  bridge.postMessage(JSON.stringify({id,operation:'exportDocx',base64,filename}));
 });
}
