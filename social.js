(()=>{
 const panel=document.createElement('details')
 panel.className='panel'
 panel.innerHTML=`
 <summary style="font-weight:750;padding:10px 0">Panel de redes</summary>
 <p id="asset"></p><button id="chooseAsset">Elegir video</button>
 <div style="display:flex;gap:5px;margin:16px 0" id="networks">
 <button>YouTube</button><button>TikTok</button><button>Facebook</button></div>
 <div>
 <button id="channel">Conectar mi canal</button>
 <p id="stats"></p>
 <label>Título<input id="socialTitle" maxlength="100"></label>
 <label>Descripción<textarea rows="4" id="socialDesc"></textarea></label>
 <label>Visibilidad<select id="privacy"><option value="private">Privado</option><option value="unlisted">No listado</option><option value="public">Público</option></select></label>
 <label>Público infantil<select id="kids"><option value="">Seleccionar…</option><option value="yes">Creado para niños</option><option value="no">No creado para niños</option></select></label>
 <button class="go" id="uploadYT" disabled>Revisar y subir original</button>
 <progress hidden id="meter" style="width:100%"></progress>
 <p role="status" id="ytMsg"></p><div id="receipt"></div>
 <a href="https://studio.youtube.com/" target="_blank" rel="noreferrer">Abrir YouTube Studio ↗</a>
 </div>
 <div hidden>
 <label>Texto y hashtags<textarea rows="4" id="socialTik"></textarea></label>
 <button id="copyTik">Copiar texto</button>
 <button class="go" id="shareTik">Compartir original</button>
 <p id="tikMsg" role="status">Elige TikTok en Compartir y termina la publicación en la app.</p>
 <a href="https://www.tiktok.com/tiktokstudio/upload" target="_blank" rel="noreferrer">Abrir TikTok Studio ↗</a>
 </div>
 <div hidden>
 <label>Texto del Reel<textarea rows="4" id="socialFB"></textarea></label>
 <button class="go" id="goMeta">Conectar página, subir o programar</button>
 <button id="goComments">Gestionar comentarios</button>
 <a href="https://business.facebook.com/latest/insights" target="_blank" rel="noreferrer">Estadísticas en Meta ↗</a>
 </div>`
 document.querySelector('section').prepend(panel)
 const jump=document.createElement('button')
 jump.textContent='Abrir panel de redes'
 $('saveOriginal').after(jump)
 jump.onclick=()=>{tab(0);panel.open=true;refresh()}
 const nets=$('networks')
 function select(n){
   Array.from(nets.children).forEach((b,i)=>{
     b.classList.toggle('go',i===n)
     b.setAttribute('aria-pressed',i===n)
     panel.children[i+4].hidden=i!==n
     b.style.cssText='padding:10px 2px;min-width:0;flex:1;font-size:14px'
   })
 }
 Array.from(nets.children).forEach((b,i)=>b.onclick=()=>select(i))
 select(0)
 const fields={socialTitle:'ytTitle',socialDesc:'ytDesc',socialTik:'ttText',socialFB:'topic'}
 for(const [a,b] of Object.entries(fields))$(a).oninput=()=>{$(b).value=$(a).value;$(b).dispatchEvent(new Event('input',{bubbles:true}))}
 function refresh(){
   $('asset').textContent=source?source.name+' · '+(source.size/1048576).toFixed(1)+' MB · original':'Elige un video o impórtalo desde Crear.'
   for(const [a,b] of Object.entries(fields))$(a).value=$(b).value
 }
 panel.ontoggle=refresh
 window.addEventListener('clip-source',()=>{
   $('privacy').value='private';$('kids').value=''
   setTimeout(refresh,0)
 })
 $('chooseAsset').onclick=()=>$('file').click()
 $('goMeta').onclick=()=>{tab(3);$('metaApp').closest('.panel').scrollIntoView()}
 $('goComments').onclick=()=>tab(4)
 $('copyTik').onclick=async()=>{
   try{await navigator.clipboard.writeText($('socialTik').value);$('tikMsg').textContent='Texto copiado. Pégalo en TikTok.'}
   catch{$('socialTik').select();$('tikMsg').textContent='Copia el texto seleccionado.'}
 }
 $('shareTik').onclick=async()=>{
   const file=source
   if(!file)return $('tikMsg').textContent='Elige un video primero.'
   try{
     if(navigator.canShare?.({files:[file]})){
       await navigator.share({files:[file]})
       $('tikMsg').textContent='Verifica en TikTok si completaste la publicación.'
     }else{
       const a=document.createElement('a')
       a.download=file.name;a.href=URL.createObjectURL(file);a.click()
       setTimeout(()=>URL.revokeObjectURL(a.href),60000)
       $('tikMsg').textContent='Sube el archivo descargado desde TikTok Studio.'
     }
   }catch{$('tikMsg').textContent='No se completó el envío.'}
 }
 let token,name
 const connect=$('channel'),upload=$('uploadYT'),meter=$('meter')
 const say=t=>$('ytMsg').textContent=t
 connect.onclick=async()=>{
   connect.disabled=upload.disabled=true
   token=null;$('stats').textContent=''
   try{
     const key=await window.authorizeChannel()
     if(!key)throw Error()
     const res=await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',{headers:{Authorization:'Bearer '+key}})
     if(!res.ok)throw Error()
     const ch=(await res.json()).items?.[0]
     if(!ch)return say('Esta cuenta no tiene un canal disponible.')
     token=key;name=ch.snippet.title
     const st=ch.statistics
     $('stats').textContent=name+' · '+(st.hiddenSubscriberCount?'':st.subscriberCount+' suscriptores · ')+st.viewCount+' vistas · '+st.videoCount+' videos'
     connect.textContent='Renovar conexión'
     upload.disabled=false;say('Canal conectado.')
   }catch{say('No se pudo conectar. Revisa las ventanas emergentes, el consentimiento de Google y YouTube Data API v3.')}
   finally{connect.disabled=false}
 }
 upload.onclick=async()=>{
   const file=source,title=$('socialTitle').value.trim(),description=$('socialDesc').value,privacyStatus=$('privacy').value,kids=$('kids').value
   if(!file?.size||!token||!title||!kids)return say('Selecciona el video, completa el título e indica si es para niños.')
   if(!confirm([name,file.name,title,$('privacy').selectedOptions[0].textContent,$('kids').selectedOptions[0].textContent,'¿Subir el original a YouTube?'].join('\n')))return
   upload.disabled=connect.disabled=true
   say('Preparando envío. Mantén abierta la app.')
   try{
     const type=file.type||'application/octet-stream'
     const res=await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',{
       method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','X-Upload-Content-Type':type,'X-Upload-Content-Length':String(file.size)},
       body:JSON.stringify({snippet:{title,description},status:{privacyStatus,selfDeclaredMadeForKids:kids==='yes'}})
     })
     if(res.status===401){token=null;return say('Renueva la conexión con YouTube.')}
     if(!res.ok)return say('YouTube rechazó el inicio de carga ('+res.status+'). Revisa los permisos, el texto y la cuota.')
     const url=new URL(res.headers.get('Location'))
     if(url.protocol!=='https:'||!url.hostname.endsWith('.googleapis.com'))throw Error()
     meter.hidden=false;meter.value=0
     const video=await new Promise((resolve,reject)=>{
       const req=new XMLHttpRequest()
       req.open('PUT',url.href);req.responseType='json'
       req.setRequestHeader('Content-Type',type)
       req.upload.onprogress=e=>{meter.value=e.loaded/file.size;say('Enviando '+file.name+' · '+Math.round(meter.value*100)+' %')}
       req.onload=()=>req.status>=200&&req.status<300&&req.response?.id?resolve(req.response):reject()
       req.onerror=req.onabort=reject
       req.send(file)
     })
     const a=document.createElement('a')
     a.textContent=title+' · '+(video.status?.privacyStatus||'revisar visibilidad')
     a.href='https://youtu.be/'+encodeURIComponent(video.id);a.target='_blank';a.rel='noreferrer'
     $('receipt').prepend(a,document.createElement('br'))
     say('YouTube recibió el video. Revisa el procesamiento en Studio.')
   }catch{say('Sin confirmación. Comprueba YouTube Studio antes de repetir.')}
   finally{meter.hidden=true;connect.disabled=false;upload.disabled=!token}
 }
 refresh()
})()
