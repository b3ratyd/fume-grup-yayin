// Ürün sayfası: renk, desen ve ölçü seçimi; önce / sonra karşılaştırması.
(() => {
  const al = (kimlik) => document.getElementById(kimlik);
  const adres = new URLSearchParams(location.search);
  const urun = KATALOG.urunler.find((u) => u.id === adres.get('id'));
  if (!urun) {
    al('urun-yok').hidden = false;
    return;
  }

  const renkler = secenekler(urun, 'renkler');
  const desenler = secenekler(urun, 'desenler');
  const bul = (liste, kimlik, varsayilan) => liste.find((x) => x.id === kimlik) || liste.find((x) => x.id === varsayilan);
  const secim = {
    renk: bul(renkler, adres.get('renk'), urun.varsayilan[0]),
    desen: bul(desenler, adres.get('desen'), urun.varsayilan[1]),
    olcu: urun.olculer[0],
    ozel: false
  };

  const kategori = KATEGORILER.find((k) => k.kod === urun.kategori);
  document.title = `${urun.ad} · Füme Grup`;
  al('urun-detay').hidden = false;
  if (urun.kategori === 'kabin') { al('uc-boyut-bag').hidden = false; al('uc-boyut-bag').href = `banyo-3d.html?model=${urun.id}`; }
  al('yol-kategori').textContent = kategori.baslik;
  al('yol-kategori').href = kategori.sayfa;
  al('yol-urun').textContent = urun.ad;
  al('urun-adi').textContent = urun.ad;
  al('urun-aciklama').textContent = urun.aciklama;
  al('renk-baslik').textContent = urun.renkAdi;
  al('desen-baslik').textContent = urun.desenAdi;

  // ---- boyama: nötr görsel × (1 − maske × (1 − renk))
  const onbellek = new Map();
  function resim(yol) {
    if (!onbellek.has(yol)) {
      onbellek.set(yol, new Promise((tamam, hata) => {
        const img = new Image();
        img.onload = () => tamam(img);
        img.onerror = hata;
        img.src = yol;
      }));
    }
    return onbellek.get(yol);
  }

  // Dosyadan açılan sayfada da çalışsın diye piksel okunmaz; yalnızca karışım kipleri kullanılır.
  function boyaliCiz(tuval, notr, maske, hex) {
    const { width: g, height: y } = tuval;
    const katman = document.createElement('canvas');
    katman.width = g;
    katman.height = y;
    const k = katman.getContext('2d');
    k.drawImage(maske, 0, 0, g, y);
    k.globalCompositeOperation = 'multiply';
    k.fillStyle = `rgb(${[1, 3, 5].map((i) => 255 - parseInt(hex.slice(i, i + 2), 16)).join(',')})`;
    k.fillRect(0, 0, g, y);
    k.globalCompositeOperation = 'difference';
    k.fillStyle = '#ffffff';
    k.fillRect(0, 0, g, y);

    const c = tuval.getContext('2d');
    c.globalCompositeOperation = 'source-over';
    c.drawImage(notr, 0, 0, g, y);
    c.globalCompositeOperation = 'multiply';
    c.drawImage(katman, 0, 0);
    c.globalCompositeOperation = 'source-over';
  }

  /** Görseli hazırlar; döndürdüğü işlev tuvale çizer. */
  async function hazirla(klasor, ad, renk) {
    try {
      const [notr, maske] = await Promise.all([resim(`images/${klasor}/notr/${ad}.jpg`), resim(`images/${klasor}/maske/${ad}.jpg`)]);
      return (tuval) => boyaliCiz(tuval, notr, maske, renk.hex);
    } catch {
      return null;
    }
  }

  // ---- ana görsel ve önce / sonra
  const onizleme = al('onizleme');
  const surgu = onizleme.querySelector('input');
  const tarif = (s) => `${s.renk.ad}, ${s.desen.ad}`;
  let gosterilen = null;
  let istek = 0;

  async function gorseliGuncelle() {
    const yeni = { renk: secim.renk, desen: secim.desen };
    const sira = ++istek;
    if (gosterilen && yeni.renk === gosterilen.renk && yeni.desen === gosterilen.desen) return;
    const eski = gosterilen || yeni;
    const [onceCiz, sonraCiz] = await Promise.all([eski, yeni].map((s) => hazirla('urun', `${urun.id}-${s.desen.id}`, s.renk)));
    if (sira !== istek) return;
    if (!onceCiz || !sonraCiz) {
      al('karsilastir-notu').textContent = 'Görsel yüklenemedi.';
      return;
    }
    onceCiz(al('onceki-gorsel'));
    sonraCiz(al('sonraki-gorsel'));
    al('sonraki-gorsel').setAttribute('aria-label', `${urun.ad}: ${tarif(yeni)}`);
    al('onceki-gorsel').setAttribute('aria-label', `Önceki seçim: ${tarif(eski)}`);
    if (gosterilen) {
      al('karsilastir-notu').textContent = `Önce: ${tarif(eski)} · Sonra: ${tarif(yeni)}`;
      onizleme.classList.remove('tekil');
      surgu.value = 50;
      surgu.dispatchEvent(new Event('input'));
    }
    gosterilen = yeni;
  }

  // ---- desen küçük resimleri ve diğer görünümler seçilen renge boyanır
  let renkSirasi = 0;
  async function kucukleriBoya() {
    const sira = ++renkSirasi;
    const renk = secim.renk;
    const isler = [
      ...[...al('desenler').querySelectorAll('canvas')].map((t) => ['urun', `${urun.id}-${t.dataset.ad}`, t]),
      ...[...al('gorunumler').querySelectorAll('canvas')].map((t) => ['gorunum', t.dataset.ad, t])
    ];
    for (const [klasor, ad, tuval] of isler) {
      const ciz = await hazirla(klasor, ad, renk);
      if (sira !== renkSirasi) return;
      if (ciz) ciz(tuval);
    }
  }

  // ---- ölçü
  const olcuMetni = (o) => `${o.join(' × ')} cm`;

  let insanBoyu = 170;
  try { insanBoyu = Number(localStorage.getItem('fume-boy')) || 170; } catch { /* yoksay */ }

  function ciz(olcu) {
    const [g, y, d] = olcu;
    const oran = Math.min(200 / g, 170 / Math.max(y, insanBoyu));
    const en = g * oran;
    const boy = y * oran;
    const insan = insanBoyu * oran;
    const taban = 16 + Math.max(boy, insan);
    const x = 70;
    const sag = x + en;
    const ust = taban - boy;
    const ix = sag + 24 + insan * 0.16;
    const genislik = ix + insan * 0.16 + 40;
    al('olcu-cizimi').innerHTML = `
      <svg viewBox="0 0 ${genislik} ${taban + 46}" width="${genislik}" role="img" aria-label="Ölçü çizimi: ${urun.eksen.map((e, i) => `${e} ${olcu[i]} santimetre`).join(', ')}; yanında ${insanBoyu} santimetre boyunda insan">
        <rect class="govde" x="${x}" y="${ust}" width="${en}" height="${boy}"/>
        <path class="ok-cizgi" d="M${x} ${taban + 14}H${sag}M${x} ${taban + 8}v12M${sag} ${taban + 8}v12M${x - 14} ${ust}V${taban}M${x - 20} ${ust}h12M${x - 20} ${taban}h12"/>
        <path class="zemin" d="M${x - 24} ${taban}H${genislik}"/>
        <g class="insan" transform="translate(${ix} ${taban - insan}) scale(${insan / 170})">
          <circle cx="0" cy="13" r="11.5"/>
          <path d="M-7 26C-18 28 -22 34 -23 44L-26 84C-26 89 -20 89 -19 84L-15 52L-14 78L-12 90L-13 166C-13 171 -4 171 -4 166L-1.5 100H1.5L4 166C4 171 13 171 13 166L12 90L14 78L15 52L19 84C20 89 26 89 26 84L23 44C22 34 18 28 7 26Z"/>
        </g>
        <text x="${x + en / 2}" y="${taban + 34}" text-anchor="middle">${g} cm</text>
        <text x="${x - 22}" y="${ust + boy / 2 + 5}" text-anchor="end">${y} cm</text>
        <text x="${ix}" y="${taban + 34}" text-anchor="middle">${insanBoyu} cm</text>
      </svg>
      <label class="boy-girisi">Sizin boyunuz (cm)<input type="number" min="100" max="220" value="${insanBoyu}"></label>
      <p class="boy-neden">Figür, ölçünün boyunuza göre nasıl duracağını gösterir.${urun.kategori === 'kabin' ? (y >= insanBoyu ? ` Kabin boyunuzdan ${y - insanBoyu} cm yüksek.` : ` Kabin boyunuzdan ${insanBoyu - y} cm alçak.`) : ''}</p> × ${urun.eksen[1].toLocaleLowerCase('tr')}${d ? ` · ${urun.eksen[2]}: ${d} cm` : ''}</figcaption>`;
  }

  al('olcu-cizimi').addEventListener('change', (olay) => {
    insanBoyu = Math.max(100, Math.min(220, Number(olay.target.value) || 170));
    try { localStorage.setItem('fume-boy', insanBoyu); } catch { /* yoksay */ }
    if (secim.olcu) ciz(secim.olcu);
  });

  function olculeriKur() {
    const kutu = al('olculer');
    kutu.hidden = true; // ölçüyü müşteri girer
    al('ozel-olcu').hidden = false;
    al('ozel-olcu').innerHTML = urun.ozel.map(([az, cok], i) => olcuKutusu(urun.eksen[i], az, cok, urun.olculer[0][i], `data-i="${i}"`)).join('');
    al('ozel-olcu').addEventListener('input', ozelOku);
    // hazır ölçü seçilince kutular dolar
    kutu.addEventListener('click', (olay) => {
      const dugme = olay.target.closest('button');
      if (!dugme) return;
      const o = urun.olculer[Number(dugme.dataset.sira)];
      al('ozel-olcu').querySelectorAll('input').forEach((g, i) => { g.value = o[i]; });
      ozelOku();
    });
  }

  function ozelOku() {
    const girisler = [...al('ozel-olcu').querySelectorAll('input')];
    const hatali = girisler.map((g, i) => {
      const [az, cok] = urun.ozel[i];
      const deger = Number(g.value);
      const yanlis = g.value === '' || deger < az || deger > cok;
      g.setAttribute('aria-invalid', String(yanlis));
      return yanlis ? `${urun.eksen[i]} ${az} ile ${cok} cm arasında olmalı.` : '';
    }).filter(Boolean);
    al('olcu-hatasi').hidden = !hatali.length;
    al('olcu-hatasi').textContent = hatali.join(' ');
    secim.olcu = hatali.length ? null : girisler.map((g) => Number(g.value));
    const hazir = urun.olculer.findIndex((o) => girisler.every((g, i) => Number(g.value) === o[i]));
    secim.ozel = hazir < 0;
    al('olculer').querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-pressed', String(i === hazir)));
    yaz();
  }

  // ---- renk ve desen
  function secenekleriKur() {
    al('renkler').innerHTML = renkler.map((r) => `
      <button type="button" data-id="${r.id}" title="${r.ad}" aria-label="${r.ad}"><i style="background:${r.hex}"></i></button>`).join('');
    al('desenler').innerHTML = desenler.map((d) => `
      <button type="button" data-id="${d.id}"><canvas width="240" height="240" data-ad="${d.id}" aria-hidden="true"></canvas><span>${d.ad}</span></button>`).join('');
    if (urun.gorunumler?.length) {
      al('gorunum-bolumu').hidden = false;
      al('gorunumler').innerHTML = urun.gorunumler.map((g, i) =>
        `<canvas width="1400" height="1050" data-ad="${g}" role="img" aria-label="${urun.ad}, görünüm ${i + 1}"></canvas>`).join('');
    }
    al('renkler').addEventListener('click', (olay) => sec(olay, 'renk', renkler));
    al('desenler').addEventListener('click', (olay) => sec(olay, 'desen', desenler));
  }

  function sec(olay, alan, liste) {
    const dugme = olay.target.closest('button');
    if (!dugme) return;
    const yeni = liste.find((x) => x.id === dugme.dataset.id);
    if (yeni === secim[alan]) return;
    secim[alan] = yeni;
    yaz();
    gorseliGuncelle();
    if (alan === 'renk') kucukleriBoya();
  }

  // ---- ekrana yaz
  function ozet() {
    return [urun.ad, `${urun.renkAdi}: ${secim.renk.ad}`, `${urun.desenAdi}: ${secim.desen.ad}`,
      secim.olcu ? `Ölçü: ${olcuMetni(secim.olcu)}${secim.ozel ? ' (özel)' : ''}` : 'Ölçü: geçerli bir değer girin'].join(' · ');
  }

  function yaz() {
    al('renk-secili').textContent = secim.renk.ad;
    al('desen-secili').textContent = secim.desen.ad;
    al('olcu-secili').textContent = secim.olcu ? olcuMetni(secim.olcu) : '–';
    al('renkler').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === secim.renk.id)));
    al('desenler').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === secim.desen.id)));
    if (secim.olcu) ciz(secim.olcu);
    al('ozet-metni').textContent = ozet();
    al('kopyala').disabled = !secim.olcu;
    try {
      history.replaceState(null, '', `?id=${urun.id}&renk=${secim.renk.id}&desen=${secim.desen.id}${location.hash}`);
    } catch { /* bazı tarayıcılar dosyadan açılan sayfada adresi değiştirmez */ }
  }

  al('kopyala').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(ozet());
      al('kopyala').textContent = 'Kopyalandı';
    } catch {
      al('kopyala').textContent = 'Kopyalanamadı';
    }
    setTimeout(() => { al('kopyala').textContent = 'Seçimi kopyala'; }, 2000);
  });

  secenekleriKur();
  olculeriKur();
  yaz();
  // ölçü bulucudan gelindiyse o ölçüyü doldur
  if (urun.ozel && adres.get('en') && adres.get('boy')) {
    const g = al('ozel-olcu').querySelectorAll('input');
    g[0].value = adres.get('en'); g[1].value = adres.get('boy'); ozelOku();
  }
  gorseliGuncelle();
  kucukleriBoya();

  const benzer = KATALOG.urunler.filter((u) => u.kategori === urun.kategori && u.id !== urun.id).slice(0, 3);
  if (benzer.length) {
    al('benzer-bolumu').hidden = false;
    al('benzer').innerHTML = benzer.map(urunKarti).join('');
  }
})();
