(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const tabs = [...document.querySelectorAll('.tab[data-tab]')];
  const panels = [...document.querySelectorAll('.panel[id^="panel-"]')];
  let active = 'link';
  let lastValue = '';
  let imageObjectUrl = '';

  function setStatus(message, error = false) {
    const status = $('status');
    status.textContent = message;
    status.classList.toggle('error', error);
  }

  function switchTab(name) {
    if (!['link', 'text', 'image'].includes(name)) return;
    active = name;
    tabs.forEach(tab => {
      const selected = tab.dataset.tab === name;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });
    panels.forEach(panel => panel.classList.toggle('active', panel.id === `panel-${name}`));
    setStatus('أدخل المحتوى ثم اضغط إنشاء QR CODE.');
  }

  tabs.forEach(tab => {
    tab.type = 'button';
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  $('sizeSelect')?.addEventListener('change', () => {
    $('dimensions').textContent = `${$('sizeSelect').value} × ${$('sizeSelect').value} PX`;
  });

  $('imageFile')?.addEventListener('change', event => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setStatus('نوع الملف غير مدعوم. اختار PNG أو JPG أو WEBP.', true);
      event.target.value = '';
      return;
    }
    if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
    imageObjectUrl = URL.createObjectURL(file);
    $('imagePreview').src = imageObjectUrl;
    $('imageName').textContent = file.name;
    $('imagePreviewWrap').classList.remove('hidden');
    setStatus('تم اختيار الصورة للمعاينة. أدخل رابطها العام لإنشاء QR يفتحها للآخرين.');
  });

  function getValue() {
    if (active === 'link') {
      const value = $('linkInput').value.trim();
      if (!/^https?:\/\//i.test(value)) {
        throw new Error('اكتب رابطاً صحيحاً يبدأ بـ https:// أو http://');
      }
      try { new URL(value); } catch { throw new Error('الرابط غير صحيح. راجعه وحاول مرة تانية.'); }
      return value;
    }
    if (active === 'text') {
      const value = $('textInput').value.trim();
      if (!value) throw new Error('اكتب النص الذي تريد تحويله.');
      return value;
    }
    const value = $('imageUrl').value.trim();
    if (!/^https?:\/\//i.test(value)) {
      throw new Error('ارفع الصورة إلى استضافة صور وانسخ رابطها العام في خانة رابط الصورة.');
    }
    try { new URL(value); } catch { throw new Error('رابط الصورة غير صحيح.'); }
    return value;
  }

  function generate() {
    try {
      if (typeof window.QRCode !== 'function') {
        throw new Error('مكتبة إنشاء QR لم يتم تحميلها. تأكد من الإنترنت، ثم حدّث الصفحة.');
      }
      const value = getValue();
      const size = Number($('sizeSelect').value) || 512;
      const margin = Number($('marginSelect').value) || 4;
      const target = $('qrcode');
      target.replaceChildren();
      $('qrPlaceholder').classList.add('hidden');
      target.classList.remove('hidden');
      new window.QRCode(target, {
        text: value,
        width: size,
        height: size,
        colorDark: '#111111',
        colorLight: '#ffffff',
        correctLevel: window.QRCode.CorrectLevel.M
      });
      // Add a quiet white border around the generated symbol.
      target.style.padding = `${Math.max(4, margin * 2)}px`;
      lastValue = value;
      $('downloadBtn').disabled = false;
      setStatus('تم إنشاء QR Code بنجاح. تقدر تحمّله دلوقتي.');
    } catch (error) {
      setStatus(error.message || 'حصل خطأ أثناء إنشاء QR Code.', true);
    }
  }

  $('generateBtn')?.addEventListener('click', generate);

  $('downloadBtn')?.addEventListener('click', () => {
    if (!lastValue) return;
    const canvas = $('qrcode').querySelector('canvas');
    const img = $('qrcode').querySelector('img');
    let url = '';
    if (canvas) url = canvas.toDataURL('image/png');
    else if (img && img.complete) url = img.src;
    if (!url) {
      setStatus('استنى لحظة لحد ما الرمز يجهز، وبعدها جرّب التحميل.', true);
      return;
    }
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qr-code-studio.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  // Prevent the app from silently starting on a hidden or mismatched tab.
  switchTab('link');
})();