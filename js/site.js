// Sayfa davranışları: menü, filtre, cam seçimi, karşılaştırma, referanslar.

// Menü: "Ürünler" paneli ve telefon menüsü
const urunDugmesi = document.getElementById('urun-dugmesi');
const urunPaneli = document.getElementById('urun-paneli');
const hamburger = document.querySelector('.hamburger');
const anaMenu = document.getElementById('ana-menu');

function paneliAyarla(acik) {
  if (!urunDugmesi) return;
  urunPaneli.hidden = !acik;
  urunDugmesi.setAttribute('aria-expanded', String(acik));
}

function menuyuAyarla(acik) {
  if (!hamburger) return;
  anaMenu.classList.toggle('acik', acik);
  hamburger.setAttribute('aria-expanded', String(acik));
  if (!acik) paneliAyarla(false);
}

if (urunDugmesi) {
  urunDugmesi.addEventListener('click', () => paneliAyarla(urunPaneli.hidden));
  hamburger.addEventListener('click', () => menuyuAyarla(!anaMenu.classList.contains('acik')));
  document.addEventListener('click', (olay) => {
    if (!olay.target.closest('#ust')) menuyuAyarla(false), paneliAyarla(false);
    else if (olay.target.closest('a')) menuyuAyarla(false), paneliAyarla(false);
  });
  document.addEventListener('keydown', (olay) => {
    if (olay.key !== 'Escape') return;
    if (!urunPaneli.hidden) { paneliAyarla(false); urunDugmesi.focus(); }
    else if (anaMenu.classList.contains('acik')) { menuyuAyarla(false); hamburger.focus(); }
  });
}

// Kategori sayfalarındaki ürün kartları
document.querySelectorAll('[data-liste]').forEach((liste) => {
  liste.innerHTML = KATALOG.urunler
    .filter((u) => u.kategori === liste.dataset.liste && (!liste.dataset.grup || u.grup === liste.dataset.grup))
    .map(urunKarti)
    .join('');
});

// Katalog sayfası: bütün ürünler, seçenekler ve ölçüler
const katalogListesi = document.getElementById('katalog-listesi');
if (katalogListesi) {
  const bolumler = KATEGORILER.filter((k, i) => KATEGORILER.findIndex((x) => x.kod === k.kod) === i);
  document.getElementById('katalog-dizin').innerHTML = bolumler.map((k) => `<a href="#katalog-${k.kod}">${k.baslik}</a>`).join('');
  katalogListesi.innerHTML = bolumler.map((k) => {
    const urunler = KATALOG.urunler.filter((u) => u.kategori === k.kod);
    return `<section class="bolum katalog-bolumu" id="katalog-${k.kod}">
      <h2>${k.baslik} <b>(${urunler.length})</b></h2>
      ${urunler.map((u) => `<article class="katalog-urun">
        <a href="urun.html?id=${u.id}"><img src="${gorselYolu(u.id, ...u.varsayilan)}" alt="${u.ad}"></a>
        <div>
          <h3><a href="urun.html?id=${u.id}">${u.ad}</a></h3>
          <p>${u.aciklama}</p>
          <dl>
            <dt>${u.renkAdi}</dt><dd class="katalog-renkler">${secenekler(u, 'renkler').map((r) => `<span><i style="background:${r.hex}"></i>${r.ad}</span>`).join('')}</dd>
            <dt>${u.desenAdi}</dt><dd>${secenekler(u, 'desenler').map((d) => d.ad).join(', ')}</dd>
            <dt>Ölçüler (cm)</dt><dd>${u.olculer.map((o) => o.join(' × ')).join(' · ')}${u.ozel ? ' · özel ölçü' : ''}<br><small>${u.eksen.join(' × ')}</small></dd>
          </dl>
        </div>
      </article>`).join('')}
    </section>`;
  }).join('');
}

// Ana sayfa: öne çıkanlar ve ölçüye göre kabin bulucu
document.querySelectorAll('[data-onecikan]').forEach((kutu) => {
  kutu.innerHTML = kutu.dataset.onecikan.split(',').map((id) => KATALOG.urunler.find((u) => u.id === id)).filter(Boolean).map(urunKarti).join('');
});
const bulucu = document.getElementById('olcu-bulucu');
if (bulucu) {
  bulucu.addEventListener('submit', (olay) => {
    olay.preventDefault();
    const en = Number(bulucu.en.value), boy = Number(bulucu.boy.value);
    const uyan = KATALOG.urunler.filter((u) => u.kategori === 'kabin' && u.ozel && en >= u.ozel[0][0] && en <= u.ozel[0][1] && boy >= u.ozel[1][0] && boy <= u.ozel[1][1]);
    document.getElementById('bulucu-durum').textContent = uyan.length ? `${en} × ${boy} cm için ${uyan.length} model uygun. Kesin ölçü için keşif gerekir.` : `${en} × ${boy} cm için hazır model aralığı yok; özel çözüm için bize ulaşın.`;
    document.getElementById('bulucu-liste').innerHTML = uyan.map(urunKarti).join('').replace(/urun\.html\?id=(\w+)/g, `urun.html?id=$1&en=${en}&boy=${boy}`);
  });
}

// Duş kabinlerini açılış tipine göre süz
document.querySelectorAll('.filtre').forEach((d) => {
  d.addEventListener('click', () => {
    const tip = d.dataset.filtre;
    document.querySelectorAll('.filtre').forEach((x) => x.setAttribute('aria-pressed', String(x === d)));
    document.querySelectorAll('[data-tip]').forEach((k) => {
      k.hidden = tip !== 'all' && k.dataset.tip !== tip;
    });
  });
});

// Seçilen cam tipinin görselini göster
document.querySelectorAll('.cam').forEach((d) => {
  d.addEventListener('click', () => {
    document.querySelectorAll('.cam').forEach((x) => x.setAttribute('aria-pressed', String(x === d)));
    document.querySelectorAll('[data-cam-gorsel]').forEach((g) => {
      g.hidden = g.dataset.camGorsel !== d.dataset.cam;
    });
    document.getElementById('cam-adi').textContent = d.dataset.ad;
    document.getElementById('cam-metni').textContent = d.dataset.metin;
  });
});

// Füme / şeffaf cam karşılaştırma sürgüsü
document.querySelectorAll('.karsilastir').forEach((kutu) => {
  const surgu = kutu.querySelector('input[type="range"]');
  const uygula = () => kutu.style.setProperty('--oran', surgu.value + '%');
  surgu.addEventListener('input', uygula);
  uygula();
});

// Referans projeler: ok düğmeleriyle kaydırma
const serit = document.getElementById('referans-seridi');
if (serit) {
  document.querySelectorAll('[data-kaydir]').forEach((d) => {
    d.addEventListener('click', () => {
      const kart = serit.querySelector('article');
      serit.scrollBy({ left: Number(d.dataset.kaydir) * (kart.offsetWidth + 24), behavior: 'smooth' });
    });
  });
}
