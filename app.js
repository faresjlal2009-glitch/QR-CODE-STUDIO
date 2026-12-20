const tabs=[...document.querySelectorAll('.tab')],panels=[...document.querySelectorAll('.panel')];
let active='link',lastValue='',qr=null;
const $=id=>document.getElementById(id);
tabs.forEach(btn=>btn.addEventListener('click',()=>{active=btn.dataset.tab;tabs.forEach(t=>t.classList.toggle('active',t===btn));panels.forEach(p=>p.classList.toggle('active',p.id==='panel-'+active));$('status').textContent='أدخل المحتوى ثم اضغط إنشاء QR CODE.';$('status').classList.remove('error')}));
$('sizeSelect').addEventListener('change',()=>{$('dimensions').textContent=$('sizeSelect').value+' × '+$('sizeSelect').value+' PX'});
$('imageFile').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(!/^image\\/(png|jpeg|webp)$/.test(f.type)){setStatus('نوع الملف غير مدعوم. اختار PNG أو JPG أو WEBP.',true);return}const u=URL.createObjectURL(f);$('imagePreview').src=u;$('imageName').textContent=f.name;$('imagePreviewWrap').classList.remove('hidden')});
function setStatus(msg,error=false){$('status').textContent=msg;$('status').classList.toggle('error',error)}
function getValue(){if(active==='link'){const v=$('linkInput').value.trim();if(!/^https?:\\/\\//i.test(v))throw Error('اكتب رابطاً صحيحاً يبدأ بـ https:// أو http://');return v}
if(active==='text'){const v=$('textInput').value.trim();if(!v)throw Error('اكتب النص الذي تريد تحويله.');return v}
const v=$('imageUrl').value.trim();if(!/^https?:\\/\\//i.test(v))throw Error('ارفع الصورة إلى استضافة صور وانسخ رابطها العام في الخانة.');return v}
function generate(){try{if(typeof QRCode==='undefined')throw Error('تعذر تحميل أداة إنشاء QR. تأكد من اتصال الإنترنت ثم حدّث الصفحة.');const value=getValue();$('qrcode').innerHTML='';$('qrPlaceholder').classList.add('hidden');$('qrcode').classList.remove('hidden');const size=Number($('sizeSelect').value);qr=new QRCode($('qrcode'),{text:value,width:size,height:size,colorDark:'#111111',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.H});lastValue=value;$('downloadBtn').disabled=false;setStatus('تم إنشاء QR Code بنجاح. يمكنك تحميله الآن.')}catch(e){setStatus(e.message,true)}}
$('generateBtn').addEventListener('click',generate);
$('downloadBtn').addEventListener('click',()=>{if(!lastValue)return;const canvas=$('qrcode').querySelector('canvas');const img=$('qrcode').querySelector('img');let url=canvas?canvas.toDataURL('image/png'):img?.src;if(!url){setStatus('تعذر تجهيز الصورة للتحميل.',true);return}const a=document.createElement('a');a.href=url;a.download='qr-code-studio.png';document.body.appendChild(a);a.click();a.remove()});
