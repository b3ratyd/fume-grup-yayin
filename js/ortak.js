// Üst menü, alt bilgi ve kategori listesi: beş sayfa için tek kaynak.

const KATEGORILER = [
  { kod: 'kabin', ad: 'Duş Kabinleri', baslik: 'Duş Kabinleri', sayfa: 'dus-kabinleri.html', adres: 'dus-kabinleri.html', gorsel: 'images/urun/surgulu-siyah-seffaf.jpg' },
  { kod: 'banyo', ad: 'Duş Aksesuarları', baslik: 'Duş Aksesuarları', sayfa: 'banyo.html', adres: 'banyo.html', gorsel: 'images/urun/lavabo-altin-duz.jpg' },
  { kod: 'mutfak', ad: 'Mutfak Ürünleri', baslik: 'Mutfak', sayfa: 'mutfak.html', adres: 'mutfak.html#urunler', gorsel: 'images/urun/tencere-bakir-duz.jpg' },
  { kod: 'mutfak', ad: 'Mutfak Aksesuarları', baslik: 'Mutfak', sayfa: 'mutfak.html', adres: 'mutfak.html#aksesuar', gorsel: 'images/urun/kesme-mese-duz.jpg' },
  { kod: 'salon', ad: 'Salon Ürünleri', baslik: 'Salon', sayfa: 'salon.html', adres: 'salon.html#urunler', gorsel: 'images/urun/koltuk-petrol-duz.jpg' },
  { kod: 'salon', ad: 'Salon Aksesuarları', baslik: 'Salon', sayfa: 'salon.html', adres: 'salon.html#aksesuar', gorsel: 'images/urun/sehpa-ceviz-ahsap.jpg' }
];

// Ürün verisi (js/urunler.js) için ortak yardımcılar
const secenekler = (urun, alan) => (typeof urun[alan] === 'string' ? KATALOG.setler[urun[alan]] : urun[alan]);
const gorselYolu = (urun, renk, desen) => `images/urun/${urun}-${renk}-${desen}.jpg`;

// Ölçü kutusu: − / + düğmeli (ürün sayfası ve 3D)
const olcuKutusu = (ad, az, cok, deger, ek) => `<div class="olcu-kutusu"><span>${ad}</span><div><button type="button" data-adim="-5" aria-label="${ad} azalt">−</button><input type="number" inputmode="numeric" min="${az}" max="${cok}" value="${deger}" aria-label="${ad} (cm)" ${ek}><i>cm</i><button type="button" data-adim="5" aria-label="${ad} artır">+</button></div><small>${az} – ${cok} cm</small></div>`;

document.addEventListener('click', (olay) => {
  const d = olay.target.closest('[data-adim]');
  if (!d) return;
  const g = d.parentElement.querySelector('input');
  g.value = Math.max(Number(g.min), Math.min(Number(g.max), (Number(g.value) || Number(g.min)) + Number(d.dataset.adim)));
  g.dispatchEvent(new Event('input', { bubbles: true }));
  g.dispatchEvent(new Event('change', { bubbles: true }));
});

function urunKarti(u) {
  const renkler = secenekler(u, 'renkler');
  return `<a class="urun" href="urun.html?id=${u.id}"${u.tip ? ` data-tip="${u.tip}"` : ''}>
    <div class="cerceve"><img src="${gorselYolu(u.id, ...u.varsayilan)}" alt="" loading="lazy"></div>
    <h3>${u.ad}</h3><p>${u.aciklama}</p>
    <span class="noktalar">${renkler.map((r) => `<i style="background:${r.hex}"></i>`).join('')}<em>${renkler.length} renk · ${secenekler(u, 'desenler').length} desen</em></span>
    <span class="incele">Renk, desen ve ölçü seçin →</span>
  </a>`;
}

// ÖRNEK iletişim bilgileri. Yayına almadan önce gerçekleriyle değiştirin.
const ILETISIM = {
  telefon: '0 (242) 000 00 00',
  eposta: 'info@fumegrup.example',
  adres: 'Fener Mahallesi, Örnek Caddesi No: 12, Muratpaşa / Antalya',
  saatler: 'Pazartesi – Cumartesi, 09.00 – 19.00'
};

(() => {
  let sayfa = document.body.dataset.sayfa;
  if (sayfa === 'urun') {
    const kimlik = new URLSearchParams(location.search).get('id');
    sayfa = KATALOG.urunler.find((u) => u.id === kimlik)?.kategori || sayfa;
  }
  const urunSayfasi = KATEGORILER.some((k) => k.kod === sayfa);

  const simge = (yol) => `<svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><path d="${yol}"/></svg>`;
  const SIMGE = {
    urun: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    ilham: 'M12 3C9 7 6 10.5 6 14a6 6 0 0 0 12 0c0-3.500-3-7-6-11z',
    referans: 'M4 21V5h10v16M14 10h6v11M2 21h20M7 9h4M7 13h4M7 17h4',
    hakkimizda: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.500v.5',
    iletisim: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z'
  };

  const logo = `<a class="logo" href="index.html" aria-label="Füme Grup ana sayfa">
    <svg viewBox="20 8 160 192" fill="none" stroke-linecap="round" aria-hidden="true"><path d="M28 196V36Q28 16 48 16H100V40" stroke="#0f3d5c" stroke-width="14"/><path d="M42 80C42 54 68 40 100 40S158 54 158 80Z" fill="#0f3d5c"/><path class="yagmur" d="M60 98V122M60 140V152M80 98V106M80 124V164M80 182V190M100 98V134M100 152V178M120 98V106M120 124V164M120 182V190M140 98V122M140 140V152" stroke="#27a9d1" stroke-width="10"/></svg>
    <span><b>FÜME</b> GRUP</span></a>`;

  const ust = document.getElementById('ust');
  if (ust) {
    ust.innerHTML = `
    <div class="ust-satir">
      ${logo}
      <button type="button" class="hamburger" aria-expanded="false" aria-controls="ana-menu"><span></span><span></span><span></span><em>Menü</em></button>
      <button type="button" class="liste-dugmesi" data-liste-ac>Teklif listem <b id="liste-sayisi">0</b></button>
      <nav id="ana-menu" class="ana-menu" aria-label="Ana menü">
        <button type="button" class="menu-oge${urunSayfasi ? ' etkin' : ''}" id="urun-dugmesi" aria-expanded="false" aria-controls="urun-paneli">${simge(SIMGE.urun)}Ürünler<svg class="ok" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 5l5 5 5-5"/></svg></button>
        <div id="urun-paneli" class="urun-paneli" hidden>
          ${KATEGORILER.map((k) => `<a href="${k.adres}"><img src="${k.gorsel}" alt=""><span>${k.ad}</span></a>`).join('')}
        </div>
        <a class="menu-oge" href="banyo-3d.html">${simge(SIMGE.ilham)}3D Tasarım</a>
        <a class="menu-oge" href="index.html#referans">${simge(SIMGE.referans)}Referanslar</a>
        <a class="menu-oge" href="index.html#hakkimizda">${simge(SIMGE.hakkimizda)}Hakkımızda</a>
        <a class="menu-oge" href="#iletisim">${simge(SIMGE.iletisim)}İletişim</a>
      </nav>
    </div>`;
  }

  const alt = document.getElementById('alt');
  if (alt) {
    alt.innerHTML = `
    <div id="iletisim" class="iletisim">
      <div class="iletisim-baslik">
        <p class="ust-yazi">Bize ulaşın</p>
        <h2>Ölçünüzü <b>birlikte</b> alalım</h2>
        <p class="ornek-notu">Aşağıdaki iletişim bilgileri örnektir.</p>
        <button type="button" class="dugme beyaz" data-liste-ac>Teklif isteyin</button>
      </div>
      <dl class="iletisim-liste">
        <div><dt>Telefon</dt><dd>${ILETISIM.telefon}</dd></div>
        <div><dt>E-posta</dt><dd>${ILETISIM.eposta}</dd></div>
        <div><dt>Adres</dt><dd>${ILETISIM.adres}</dd></div>
        <div><dt>Çalışma saatleri</dt><dd>${ILETISIM.saatler}</dd></div>
      </dl>
    </div>
    <div class="alt-sutunlar">
      <div>${logo}<p>Duşakabin · Mutfak · Salon</p></div>
      <nav aria-label="Kategoriler"><h3>Kategoriler</h3>${KATEGORILER.map((k) => `<a href="${k.adres}">${k.ad}</a>`).join('')}</nav>
      <nav aria-label="Kurumsal"><h3>Kurumsal</h3><a href="index.html#hakkimizda">Hakkımızda</a><a href="index.html#referans">Referanslar</a><a href="index.html#ilham">İlham</a><a href="katalog.html">Katalog</a></nav>
      <nav aria-label="Yardım"><h3>Yardım</h3><a href="index.html#surec">Nasıl çalışıyoruz?</a><a href="banyo-3d.html">3D tasarım</a><a href="#iletisim">İletişim</a></nav>
    </div>
    <div class="telif">© 2026 Füme Grup · Görseller temsilidir.</div>`;
  }

  // Kategori sayfalarının altındaki "Diğer kategoriler"
  const diger = document.getElementById('diger-kategoriler');
  if (diger) {
    diger.innerHTML = KATEGORILER.filter((k) => k.kod !== sayfa)
      .map((k) => `<a class="karo" href="${k.adres}"><img src="${k.gorsel}" alt="" loading="lazy"><span>${k.ad}</span></a>`)
      .join('');
  }
})();

// ---------- Teklif listesi: seçimler bu cihazda saklanır, sunucuya gitmez
(() => {
  let liste = [];
  try { liste = JSON.parse(localStorage.getItem('fume-teklif')) || []; } catch { /* saklama kapalıysa liste yalnızca bu sayfada kalır */ }
  const kutu = document.createElement('dialog');
  kutu.className = 'teklif';
  kutu.innerHTML = `<div class="teklif-baslik"><h2>Teklif <b>isteyin</b></h2><button type="button" data-kapat aria-label="Kapat">×</button></div>
    <ol class="adimlar-serit"><li>Ürün seçin</li><li>Bilgilerinizi yazın</li><li>Talebi gönderin</li></ol>
    <h3>Seçtikleriniz</h3>
    <ol class="secilen"></ol><p class="teklif-bos">Henüz ürün eklemediniz. İsterseniz ürünsüz de talep oluşturabilirsiniz.</p>
    <button type="button" class="metin-dugmesi" data-temizle>Listeyi temizle</button>
    <form class="teklif-form">
      <label>Ad soyad*<input name="ad" autocomplete="name" required></label>
      <label>Telefon*<input name="tel" type="tel" autocomplete="tel" required pattern="[0-9 ()+\\-]{10,}" title="En az 10 rakam"></label>
      <label>E-posta<input name="eposta" type="email" autocomplete="email"></label>
      <label>İl / ilçe*<input name="il" autocomplete="address-level2" required></label>
      <label class="genis">Notunuz (ölçü, montaj, uygun zaman)<textarea name="not" rows="3"></textarea></label>
      <label class="genis onay"><input type="checkbox" required> Bilgilerimin teklif hazırlamak için kullanılmasını onaylıyorum.</label>
      <button type="submit" class="dugme genis">Talebi oluştur</button>
    </form>
    <div class="teklif-sonuc" hidden>
      <p><b>Talebiniz hazır.</b> Henüz gönderilmedi; aşağıdaki düğmelerden biriyle bize iletin.</p>
      <textarea rows="8" readonly></textarea>
      <div class="dugme-sirasi"><a class="dugme" data-eposta>E-posta ile gönder</a><button type="button" class="dugme cizgili" data-kopyala>Metni kopyala</button></div>
    </div>
    <p class="kucuk">İletişim bilgileri ve onay metni şu an örnektir.</p>`;
  document.body.append(kutu);
  function ciz() {
    const ol = kutu.querySelector('.secilen');
    ol.innerHTML = '';
    liste.forEach((metin, i) => {
      const li = document.createElement('li'), s = document.createElement('span'), d = document.createElement('button');
      s.textContent = metin;
      d.type = 'button'; d.dataset.sil = i; d.textContent = 'Kaldır';
      li.append(s, d); ol.append(li);
    });
    kutu.querySelector('.teklif-bos').hidden = liste.length > 0;
    kutu.querySelector('[data-temizle]').hidden = !liste.length;
    const sayi = document.getElementById('liste-sayisi');
    if (sayi) sayi.textContent = liste.length;
    try { localStorage.setItem('fume-teklif', JSON.stringify(liste)); } catch { /* yoksay */ }
  }
  document.addEventListener('click', (o) => {
    const ekle = o.target.closest('[data-ekle]');
    if (ekle) {
      document.querySelectorAll(ekle.dataset.ekle).forEach((e) => { const m = e.textContent.trim(); if (m && !liste.includes(m)) liste.push(m); });
      ciz();
    }
    const baglanti = o.target.closest('a.dugme[href="#iletisim"]');
    if (baglanti) o.preventDefault();
    if (ekle || baglanti || o.target.closest('[data-liste-ac]')) { if (!kutu.open) kutu.showModal(); }
  });
  kutu.addEventListener('click', async (o) => {
    if (o.target === kutu || o.target.closest('[data-kapat]')) kutu.close();
    else if (o.target.dataset.sil !== undefined) { liste.splice(Number(o.target.dataset.sil), 1); ciz(); }
    else if (o.target.closest('[data-temizle]')) { liste = []; ciz(); }
    else if (o.target.closest('[data-kopyala]')) {
      const d = o.target.closest('[data-kopyala]'), alan = kutu.querySelector('.teklif-sonuc textarea');
      try { await navigator.clipboard.writeText(alan.value); d.textContent = 'Kopyalandı'; }
      catch { alan.select(); d.textContent = 'Metni seçtim, kopyalayın'; }
      setTimeout(() => { d.textContent = 'Metni kopyala'; }, 2500);
    }
  });
  // sunucu yok: talep metni hazırlanır, müşteri e-posta ya da kopyalama ile iletir
  kutu.querySelector('form').addEventListener('submit', (o) => {
    o.preventDefault();
    const f = o.target.elements;
    const metin = ['Füme Grup teklif talebi', `Ad soyad: ${f.ad.value}`, `Telefon: ${f.tel.value}`, f.eposta.value && `E-posta: ${f.eposta.value}`, `İl / ilçe: ${f.il.value}`, f.not.value && `Not: ${f.not.value}`,
      liste.length ? 'Ürünler:\n' + liste.map((m, i) => `${i + 1}. ${m}`).join('\n') : 'Ürün: henüz seçilmedi'].filter(Boolean).join('\n');
    const sonuc = kutu.querySelector('.teklif-sonuc');
    sonuc.hidden = false;
    sonuc.querySelector('textarea').value = metin;
    sonuc.querySelector('[data-eposta]').href = `mailto:${ILETISIM.eposta}?subject=${encodeURIComponent('Teklif talebi')}&body=${encodeURIComponent(metin)}`;
    sonuc.scrollIntoView({ behavior: 'smooth' });
  });
  ciz();
})();
