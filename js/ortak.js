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
  telefon: '0 (000) 000 00 00',
  eposta: 'info@example.com',
  adres: 'Örnek Mahallesi, Deneme Caddesi No: 1, Antalya',
  saatler: 'Pazartesi – Cumartesi, 09.00 – 18.00'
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
      <nav id="ana-menu" class="ana-menu" aria-label="Ana menü">
        <button type="button" class="menu-oge${urunSayfasi ? ' etkin' : ''}" id="urun-dugmesi" aria-expanded="false" aria-controls="urun-paneli">${simge(SIMGE.urun)}Ürünler<svg class="ok" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 5l5 5 5-5"/></svg></button>
        <div id="urun-paneli" class="urun-paneli" hidden>
          ${KATEGORILER.map((k) => `<a href="${k.adres}"><img src="${k.gorsel}" alt=""><span>${k.ad}</span></a>`).join('')}
        </div>
        <a class="menu-oge" href="index.html#ilham">${simge(SIMGE.ilham)}İlham</a>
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
      <nav aria-label="Yardım"><h3>Yardım</h3><a href="index.html#surec">Nasıl çalışıyoruz?</a><a href="dus-kabinleri.html#cam">Cam seçimi</a><a href="#iletisim">İletişim</a></nav>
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
