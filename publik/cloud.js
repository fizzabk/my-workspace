/* Login dan sinkronisasi versi publik (Supabase). Data ditulis ke perangkat dulu, lalu antrean dikirim;
   kalau dua perangkat mengubah item yang sama, yang sampai ke server terakhir yang dipakai. */
window.CLOUD=(()=>{
const {url,key}=window.WS,$=i=>document.getElementById(i),SK='ws-sesi';
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}},del=k=>{try{localStorage.removeItem(k)}catch{}};
let ses=get(SK),app,mode='in',busy=null,again=false,timer,started=false,wait=0;
const K={d:()=>'ws-d-'+ses.uid,q:()=>'ws-q-'+ses.uid,c:()=>'ws-c-'+ses.uid};
class Err extends Error{constructor(s,m){super(m);this.s=s}}
async function api(path,{method='GET',body,token,headers}={}){
  let r;try{r=await fetch(url+path,{method,headers:{apikey:key,...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{}),...headers},body:body&&JSON.stringify(body)})}catch{throw new Err(0,'Tidak ada koneksi internet.')}
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch{}
  if(!r.ok)throw Object.assign(new Err(r.status,j?.msg||j?.message||j?.error_description||'Server menolak permintaan ini.'),{code:j?.error_code||j?.code});
  return j}
const keep=j=>{ses={uid:j.user.id,email:j.user.email,at:j.access_token,rt:j.refresh_token,exp:Date.now()+(+j.expires_in||3600)*1000};set(SK,ses)};
let ref=null;
async function token(){
  const l=get(SK);if(l&&ses&&l.uid===ses.uid)ses=l; // tab lain mungkin sudah memperbarui
  if(ses.exp-Date.now()>60000)return ses.at;
  return ref??=api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:ses.rt}}).then(j=>{keep(j);return ses.at}).finally(()=>ref=null)}
/* antrean: "koleksi/id" -> {v,n}; n membedakan perubahan baru yang masuk selagi mengirim */
function put(c,id,v){if(!ses)return;const q=get(K.q())||{};q[c+'/'+id]={v,n:Date.now()+Math.random()};if(!set(K.q(),q))app.toast('Penyimpanan HP penuh. Perubahan ini belum terkirim.');soon(600)}
const soon=ms=>{clearTimeout(timer);timer=setTimeout(sync,ms)};
const note=m=>app.stat(m);
async function sync(){
  if(!ses||!started)return;if(busy){again=true;return}
  const who=ses.uid;
  busy=(async()=>{
    const at=await token();if(ses?.uid!==who)return;
    for(;;){ // kirim
      const q=get(K.q())||{},ks=Object.keys(q);if(!ks.length)break;const part=[];let size=0;
      for(const k of ks){const z=JSON.stringify(q[k].v)?.length||0;if(part.length&&(part.length>=200||size+z>800000))break;part.push(k);size+=z}
      const row=k=>{const i=k.indexOf('/');return{c:k.slice(0,i),id:k.slice(i+1),v:q[k].v}},send=ks=>api('/rest/v1/item?on_conflict=uid,c,id',{method:'POST',token:at,headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:ks.map(row)});
      let bad=[];try{await send(part)}catch(e){if(![400,413,422].includes(e.s)||e.code==='54000')throw e;
        for(const k of part)try{await send([k])}catch(e){if(![400,413,422].includes(e.s)||e.code==='54000')throw e;bad.push(k)}} // satu item cacat tidak boleh menahan yang lain
      if(ses?.uid!==who)return;const n=get(K.q())||{};part.forEach(k=>{if(n[k]?.n===q[k].n)delete n[k]});set(K.q(),n);
      if(bad.length)app.toast(`${bad.length} item ditolak server, mungkin terlalu besar. Isinya tetap ada di perangkat ini.`)}
    const cur=get(K.c());let from=cur?new Date(Date.parse(cur)-30000).toISOString():'1970-01-01T00:00:00Z',max=cur||'',rows=[]; // mundur 30 detik untuk kiriman yang baru selesai
    for(let o=0;;o+=1000){const p=await api(`/rest/v1/item?select=c,id,v,u&u=gte.${encodeURIComponent(from)}&order=u.asc,c.asc,id.asc&limit=1000&offset=${o}`,{token:at});rows.push(...p);if(p.length<1000)break}
    if(ses?.uid!==who)return;const q=get(K.q())||{},d=get(K.d())||{};
    rows.forEach(r=>{if(!max||Date.parse(r.u)>Date.parse(max))max=r.u});
    const ap=rows.filter(r=>!q[r.c+'/'+r.id]&&JSON.stringify(sort(d[r.c]?.[r.id]??null))!==JSON.stringify(sort(r.v)));
    if(ap.length)app.apply(ap.map(r=>[r.c,r.id,r.v]));if(max)set(K.c(),max);
    wait=0;note('Tersimpan di akun Anda.')
  })().catch(async e=>{
    if(!ses||ses.uid!==who)return;
    if([400,401,403].includes(e.s)&&/refresh|jwt|token|session/i.test((e.code||'')+' '+e.message)){if(e.s===401&&!e.retry&&ses.exp>Date.now()+60000){ses.exp=0;set(SK,ses);again=true;return}lock('Sesi berakhir. Masuk lagi untuk melanjutkan; data di perangkat ini aman.');return}
    wait=Math.min(300000,(wait||5000)*2);const n=Object.keys(get(K.q())||{}).length;
    note(e.s===0?(n?`Sedang offline. ${n} perubahan dikirim saat internet kembali.`:'Sedang offline. Data tetap bisa dipakai.'):`Belum bisa menyamakan data: ${e.message}`)
  }).finally(()=>{busy=null;if(ses&&started)soon(again?300:wait||30000);again=false});
  return busy}
const sort=v=>Array.isArray(v)?v.map(sort):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sort(v[k])])):v; // jsonb mengubah urutan kunci
/* gerbang */
const TXT={in:['Masuk','Masuk','Daftar akun baru'],up:['Daftar','Buat akun','Sudah punya akun'],lost:['Lupa kata sandi','Kirim tautan','Kembali masuk'],pw:['Kata sandi baru','Simpan kata sandi','']};
function show(m,info){mode=m;const t=TXT[m];$('gate').hidden=false;$('akH').textContent=t[0];$('akB').textContent=t[1];$('akS').textContent=t[2];$('akS').hidden=m==='pw';$('akL').hidden=m!=='in';$('akEl').hidden=m==='pw';$('akE').required=m!=='pw';$('akPl').hidden=m==='lost';$('akP').required=m!=='lost';$('akP').autocomplete=m==='in'?'current-password':'new-password';$('akPt').textContent=m==='in'?'Kata sandi':'Kata sandi (minimal 8 karakter)';$('akP').value='';$('akM').hidden=true;$('akI').hidden=!info;$('akI').textContent=info||'';document.querySelectorAll('header.bar,.hero,main,#fab').forEach(e=>e.inert=true)}
function lock(info){started=false;clearTimeout(timer);show('in',info);if(ses)$('akE').value=ses.email||''}
const MSG={invalid_credentials:'Email atau kata sandi salah.',email_not_confirmed:'Email belum dikonfirmasi. Buka tautan yang kami kirim ke email Anda.',weak_password:'Kata sandi terlalu mudah ditebak. Coba yang lebih panjang.',over_email_send_rate_limit:'Terlalu banyak permintaan. Coba lagi beberapa menit lagi.',over_request_rate_limit:'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',user_already_exists:'Email ini sudah terdaftar. Silakan masuk.',email_exists:'Email ini sudah terdaftar. Silakan masuk.',same_password:'Pakai kata sandi yang berbeda dari sebelumnya.',signup_disabled:'Pendaftaran sedang ditutup.'};
const here=()=>encodeURIComponent(location.origin+location.pathname);
async function enter(j){const old=get(SK);if(old&&old.uid!==j.user.id&&Object.keys(get('ws-q-'+old.uid)||{}).length&&!confirm(`Akun ${old.email} masih punya perubahan yang belum terkirim di perangkat ini. Tetap ganti akun?`))return;keep(j);begin()}
function begin(){$('gate').hidden=true;document.querySelectorAll('header.bar,.hero,main,#fab').forEach(e=>e.inert=false);started=true;app.open(K.d());app.start('Menyamakan data…');sync()}
$('akF').onsubmit=async e=>{e.preventDefault();const b=$('akB'),email=$('akE').value.trim(),password=$('akP').value;b.disabled=true;$('akM').hidden=true;
  try{
    if(mode==='in')await enter(await api('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}}));
    else if(mode==='up'){const j=await api('/auth/v1/signup?redirect_to='+here(),{method:'POST',body:{email,password}});if(j.access_token)await enter(j);else show('in',`Kami mengirim tautan konfirmasi ke ${email}. Buka tautannya, lalu masuk di sini.`)}
    else if(mode==='lost'){await api('/auth/v1/recover?redirect_to='+here(),{method:'POST',body:{email}});show('in',`Kalau ${email} terdaftar, tautan untuk membuat kata sandi baru sudah dikirim.`)}
    else{await api('/auth/v1/user',{method:'PUT',token:await token(),body:{password}});begin();app.toast('Kata sandi baru tersimpan.')}
  }catch(x){$('akM').textContent=MSG[x.code]||x.message;$('akM').hidden=false}finally{b.disabled=false}};
$('akS').onclick=()=>show(mode==='in'?'up':'in');$('akL').onclick=()=>show('lost');
const bye=()=>{started=false;clearTimeout(timer);[K.d(),K.q(),K.c(),SK].forEach(del);ses=null;location.hash='';location.reload()};
function account(){$('akU').textContent=ses.email;$('akK').value='';$('akZ').disabled=true;$('akD').showModal()}
$('akX').onclick=()=>$('akD').close();$('akK').oninput=()=>$('akZ').disabled=$('akK').value.trim()!=='HAPUS';
$('akO').onclick=async()=>{app.flush();await busy;await sync();const n=Object.keys(get(K.q())||{}).length;if(n&&!confirm(`${n} perubahan belum terkirim dan akan hilang dari perangkat ini. Tetap keluar?`))return;try{await api('/auth/v1/logout?scope=local',{method:'POST',token:await token()})}catch{}bye()};
$('akZ').onclick=async()=>{$('akZ').disabled=true;try{await api('/rest/v1/rpc/hapus_akun',{method:'POST',token:await token(),body:{}});bye()}catch(x){$('akD').close();app.toast('Akun belum terhapus: '+x.message)}};
async function boot(a){app=a;
  const h=new URLSearchParams(location.hash.slice(1));
  if(h.get('access_token')||h.get('error_description')){history.replaceState(null,'',location.pathname);
    if(h.get('error_description')){show('in','Tautan itu sudah tidak berlaku. Minta tautan baru.');return}
    try{const user=await api('/auth/v1/user',{token:h.get('access_token')});
      // tautan dari orang lain tidak boleh diam-diam mengganti akun yang sedang dipakai
      if(ses&&ses.uid!==user.id&&!confirm(`Masuk sebagai ${user.email}?`)){begin();return}
      keep({user,access_token:h.get('access_token'),refresh_token:h.get('refresh_token'),expires_in:h.get('expires_in')});if(h.get('type')==='recovery'){show('pw');return}
    }catch{show('in','Tautan itu sudah tidak berlaku. Minta tautan baru.');return}}
  ses?begin():show('in')}
addEventListener('online',()=>{wait=0;soon(100)});document.addEventListener('visibilitychange',()=>{if(!started)return;if(document.hidden){clearTimeout(timer);sync()}else soon(50)});
addEventListener('storage',e=>{if(!started||!ses)return;if(e.key===K.d()&&e.newValue)app.reload();else if(e.key===SK&&!e.newValue)location.reload()});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
return{boot,put,account}
})();
