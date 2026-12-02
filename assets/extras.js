/* Astro-Shree extras: science promo, "Kyun?" strips, photos everywhere, name avatar, share-image maker */
(function () {
  'use strict';
  const App = window.App; if (!App) return;
  const lang = () => (document.body.classList.contains('hi') ? 'hi' : 'en');
  const T = (en, hi) => (lang() === 'hi' ? hi : en);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const G = i => `images/games/game-${i}.jpg`;
  const AV = 'images/manasvi.jpg';
  const SMALL = [6, 8, 1, 3, 5];               // non-solo photos used as decorative circles
  const LAB = { ok: ['✅', 'Science-backed', 'विज्ञान से समर्थित', 'sc-ok'], part: ['⚠️', 'Aanshik sach', 'आंशिक सच', 'sc-part'], myth: ['❌', 'Andhvishwas', 'अंधविश्वास', 'sc-myth'] };
  const labTxt = k => T(LAB[k][1], LAB[k][2]);
  const hash = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const curRoute = () => (location.hash.replace(/^#\/?/, '').split('/')[0] || '');

  /* ---- 1. phead gets a round darshan photo ---- */
  const oldPhead = App.phead;
  App.phead = function (title, sub) {
    const html = oldPhead(title, sub);
    const i = SMALL[hash(curRoute()) % SMALL.length];
    return html.replace('<div class="wrap">', `<div class="wrap"><img class="ph-pic" src="${G(i)}" alt="" loading="lazy">`);
  };

  /* ---- 2. "Kyun?" lines — honest, with label ---- */
  const WHY = {
    kundli: ['part', 'Kundli kyun banate hain?', 'कुंडली क्यों बनाते हैं?', 'Janam ke samay grahon ki asli sthiti ka nakshe — ye position-hisaab khagol-vigyan hai, bilkul pakka. Par us position ka aapke jeevan par asar vigyan se siddh nahi hai — ise sochne-samajhne ka margdarshan maano.', 'जन्म के समय ग्रहों की असली स्थिति का नक्शा — यह स्थिति-गणना खगोल-विज्ञान है, बिल्कुल पक्की। पर उसका जीवन पर असर विज्ञान से सिद्ध नहीं है — इसे सोचने-समझने का मार्गदर्शन मानें।'],
    milan: ['part', 'Gun milan kyun?', 'गुण मिलान क्यों?', 'Parampara me do logon ke swabhav aur pariwar-mel ko 8 kasautiyon (36 ank) par aankne ka tareeka. Vaigyanik pramaan nahi — ise achchi baatcheet shuru karne ka bahana samjho, faisla nahi.', 'परंपरा में दो लोगों के स्वभाव और परिवार-मेल को 8 कसौटियों (36 अंक) पर आँकने का तरीका। वैज्ञानिक प्रमाण नहीं — इसे अच्छी बातचीत शुरू करने का बहाना समझें, फ़ैसला नहीं।'],
    panchang: ['ok', 'Panchang kyun dekhte hain?', 'पंचांग क्यों देखते हैं?', 'Tithi = Surya-Chandra ke beech ka kon (har 12° = 1 tithi). Nakshatra = Chandra ka 27 hisson me sthan. Ye sab asli khagol gananaa hai — Chandra ka chakkar 27.32 din, tithi-chakra 29.53 din. Science page par live calculator dekho.', 'तिथि = सूर्य-चंद्र के बीच का कोण (हर 12° = 1 तिथि)। नक्षत्र = चंद्र का 27 हिस्सों में स्थान। यह सब असली खगोल गणना है — चंद्र का चक्कर 27.32 दिन, तिथि-चक्र 29.53 दिन। साइंस पेज पर लाइव कैलकुलेटर देखें।'],
    rashifal: ['part', 'Rashifal kyun padhte hain?', 'राशिफल क्यों पढ़ते हैं?', 'Chandra ki rashi ke aadhar par din ka mood-guide. Dhyan rakho: aam baatein sabko apni lagti hain (Barnum effect). Isliye ise margdarshan ki tarah padho, pakki bhavishyavani ki tarah nahi — Science page par Barnum test khud try karo.', 'चंद्र की राशि के आधार पर दिन का मूड-गाइड। ध्यान रहे: आम बातें सबको अपनी लगती हैं (बार्नम इफ़ेक्ट)। इसलिए इसे मार्गदर्शन की तरह पढ़ें, पक्की भविष्यवाणी की तरह नहीं — साइंस पेज पर बार्नम टेस्ट खुद आज़माएँ।'],
    numerology: ['part', 'Ank kyun jodte hain?', 'अंक क्यों जोड़ते हैं?', 'Insaan ko sankhyaon me pattern dhoondhna pasand hai. Ank-jyotish ka vaigyanik pramaan nahi, par ye khud ko dekhne ka ek aaina ban sakta hai.', 'इंसान को संख्याओं में पैटर्न ढूँढना पसंद है। अंक-ज्योतिष का वैज्ञानिक प्रमाण नहीं, पर यह खुद को देखने का एक आईना बन सकता है।'],
    tarot: ['part', 'Tarot kyun?', 'टैरो क्यों?', 'Random card + aapki apni vyakhya = sochne ka aaina. Ye bhavishya nahi batata; aapke andar ki baat bahar laata hai.', 'रैंडम कार्ड + आपकी अपनी व्याख्या = सोचने का आईना। यह भविष्य नहीं बताता; आपके अंदर की बात बाहर लाता है।'],
    games: ['ok', 'Diya, mantra, saans — kyun?', 'दीया, मंत्र, साँस — क्यों?', 'Ek cheez par dhyan, dheemi saans, roz ka chhota niyam — ye teeno man shaant karne ke jaane-maane tareeke hain. Science page par breathing pacer aur reaction test khud try karo.', 'एक चीज़ पर ध्यान, धीमी साँस, रोज़ का छोटा नियम — ये तीनों मन शांत करने के जाने-माने तरीके हैं। साइंस पेज पर ब्रीदिंग पेसर और रिएक्शन टेस्ट खुद आज़माएँ।'],
    vrat: ['part', 'Vrat / Ekadashi kyun?', 'व्रत / एकादशी क्यों?', 'Ekadashi = Chandra ki 11vi tithi (khagol se pakki). Halka khana aur anushasan kuch logon ko achchha lagta hai; par vrat sab ke liye theek nahi — bimari, pregnancy ya dawa me doctor se poochho.', 'एकादशी = चंद्र की 11वीं तिथि (खगोल से पक्की)। हल्का खाना और अनुशासन कुछ लोगों को अच्छा लगता है; पर व्रत सबके लिए ठीक नहीं — बीमारी, गर्भावस्था या दवा में डॉक्टर से पूछें।'],
    chat: ['part', 'Shree AI kyun?', 'श्री AI क्यों?', 'Apne sawaal seedhe poochhne ka asaan tareeka. AI galti kar sakta hai aur ye doctor/vakeel ki salah nahi hai — zaroori faisle sochkar lo.', 'अपने सवाल सीधे पूछने का आसान तरीका। AI गलती कर सकता है और यह डॉक्टर/वकील की सलाह नहीं है — ज़रूरी फ़ैसले सोचकर लें।'],
    seva: ['part', 'Personal reading kyun?', 'पर्सनल रीडिंग क्यों?', 'Koi dhyan se sunne wala ho aur baat saaf shabdon me kahe — ye khud ek kism ki counselling ka anubhav hai. Hum bhavishya ki guarantee nahi dete; margdarshan dete hain.', 'कोई ध्यान से सुनने वाला हो और बात साफ़ शब्दों में कहे — यह खुद एक तरह की काउंसलिंग का अनुभव है। हम भविष्य की गारंटी नहीं देते; मार्गदर्शन देते हैं।'],
    blessings: ['ok', 'Darshan kyun?', 'दर्शन क्यों?', 'Shraddha aur shaanti ka ek pal — roz kuch der shaant baithna man ke liye achchha mana jata hai. Aur ye sabse badi baat: ye aapko achchha lagta hai.', 'श्रद्धा और शांति का एक पल — रोज़ कुछ देर शांत बैठना मन के लिए अच्छा माना जाता है। और सबसे बड़ी बात: यह आपको अच्छा लगता है।']
  };
  function whyStrip(name) {
    const w = WHY[name]; if (!w) return '';
    return `<section class="sec-sm xwhy no-print"><div class="wrap"><div class="xwhy-box"><div class="xwhy-ic">🔬</div><div class="xwhy-tx"><span class="sc-lab ${LAB[w[0]][3]}">${LAB[w[0]][0]} ${labTxt(w[0])}</span><h3>${T(w[1], w[2])}</h3><p>${T(w[3], w[4])}</p></div><a class="btn btn-violet btn-sm" href="#/science">${T('Aur Kyun? dekho', 'और क्यों? देखें')} →</a></div></div></section>`;
  }

  /* ---- 3. photo band at the bottom of pages ---- */
  function band(name) {
    const a = hash(name) % 2 ? [6, 8] : [8, 6];
    return `<section class="sec-sm xband no-print"><div class="wrap"><div class="xband-g"><figure><img src="${G(a[0])}" alt="" loading="lazy"></figure><figure><img src="${G(a[1])}" alt="" loading="lazy" style="object-position:50% 30%"></figure><div class="xband-t"><span>🙏</span><b>${T('Guru kripa se, shraddha ke saath', 'गुरु कृपा से, श्रद्धा के साथ')}</b><a href="#/blessings">${T('Poora Darshan', 'पूरा दर्शन')} →</a></div></div></div></section>`;
  }

  /* ---- 4. home: science promo + darshan gallery + about portrait ---- */
  function sciPromo() {
    const C = window.SCI_CARDS || [], EL = window.SCI_ELEMENTS || []; if (!C.length) return '';
    const d = Math.floor(Date.now() / 864e5), pick = [0, 1, 2].map(k => (d * 3 + k) % C.length);
    const cards = pick.map(i => { const c = C[i]; return `<article class="xs-card"><div class="xs-top"><span class="xs-e">${c.e}</span><span class="sc-lab ${LAB[c.l][3]}">${LAB[c.l][0]} ${labTxt(c.l)}</span></div><h3>${esc(T(c.en[0], c.hi[0]))}</h3><p>${esc(T(c.en[1], c.hi[1]))}</p><div class="xs-src">${T('Source', 'स्रोत')}: ${esc(c.s)}</div><button type="button" class="xs-img" data-scimg="${i}">📸 ${T('Share image', 'शेयर इमेज')}</button></article>`; }).join('');
    return `<section class="sec xsci"><div class="wrap"><div class="center"><span class="kicker">🔬 ${T('NEW · Only on Astro-Shree', 'नया · सिर्फ़ एस्ट्रो-श्री पर')}</span><h2 class="title">${T('Kyun Karte Hain? Parampara ke peeche ka vigyan', 'क्यों करते हैं? परंपरा के पीछे का विज्ञान')}</h2><p class="sub">${T('Tulsi, grahan, vrat, tilak, Shani… har baat par saaf bataya — kya vigyan se pakka hai, kya aanshik, kya andhvishwas. Har card par asli source.', 'तुलसी, ग्रहण, व्रत, तिलक, शनि… हर बात पर साफ़ बताया — क्या विज्ञान से पक्का है, क्या आंशिक, क्या अंधविश्वास। हर कार्ड पर असली स्रोत।')}</p></div>
      <div class="xs-stats"><span><b>${C.length}</b> ${T('Kyun cards', 'क्यों कार्ड')}</span><span><b>${EL.length || 118}</b> ${T('Tatva (periodic table)', 'तत्व (आवर्त सारणी)')}</span><span><b>7</b> ${T('Lab experiments', 'लैब प्रयोग')}</span><span><b>100%</b> ${T('source par', 'स्रोत सहित')}</span></div>
      <div class="grid g3 xs-grid">${cards}</div>
      <div class="center" style="margin-top:22px"><a class="btn btn-gold btn-lg" href="#/science">🔬 ${T('Open Science Lab', 'साइंस लैब खोलें')} →</a></div></div></section>`;
  }
  function gallery() {
    return `<section class="sec xgal"><div class="wrap"><div class="center"><span class="kicker">🙏 ${T('Divine Darshan', 'दिव्य दर्शन')}</span><h2 class="title">${T('Blessings that guide this seva', 'जिनके आशीर्वाद से यह सेवा चलती है')}</h2></div><div class="xgal-row">${[6, 8, 1, 5, 3, 4].map(i => `<img src="${G(i)}" alt="" loading="lazy">`).join('')}</div><div class="center"><a class="btn btn-ghost btn-sm" href="#/blessings">${T('See all', 'सब देखें')} →</a></div></div></section>`;
  }
  function homePost(v) {
    const hero = v.querySelector('.hero-cta');
    if (hero && !v.querySelector('.xnew')) hero.insertAdjacentHTML('afterend', `<a class="xnew" href="#/science">🔬 <b>${T('NEW', 'नया')}</b> ${T('Kyun karte hain? Parampara ke peeche ka vigyan', 'क्यों करते हैं? परंपरा के पीछे का विज्ञान')} →</a>`);
    const offers = v.querySelector('.sec.offers');
    if (offers && !v.querySelector('.xsci')) offers.insertAdjacentHTML('beforebegin', sciPromo());
    const about = v.querySelector('.about2')?.closest('section');
    if (about && !v.querySelector('.xgal')) about.insertAdjacentHTML('beforebegin', gallery());
  }

  /* ---- 5. name -> avatar + about portrait ---- */
  const NAME = /(Manasvi Bharadwaj|मानसवी भारद्वाज)/;
  function avatarize(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (NAME.test(n.nodeValue) && !n.parentElement.closest('.who,script,style,textarea,.about2,title,option') ? 1 : 3) });
    const hits = []; while (w.nextNode()) hits.push(w.currentNode);
    hits.forEach(n => {
      const m = n.nodeValue.match(NAME), i = m.index, f = document.createDocumentFragment();
      f.append(n.nodeValue.slice(0, i));
      const s = document.createElement('span'); s.className = 'who'; s.innerHTML = `<img src="${AV}" alt="" loading="lazy">${esc(m[0])}`; f.append(s);
      f.append(n.nodeValue.slice(i + m[0].length)); n.replaceWith(f);
    });
  }
  function aboutPhoto(v) {
    const e = v.querySelector('.about-emblem'); if (!e) return;
    const p = document.createElement('div'); p.className = 'about-photo'; p.innerHTML = `<img src="${G(7)}" alt="Manasvi Bharadwaj"><span>🙏</span>`; e.replaceWith(p);
  }

  /* ---- 6. wrap every route ---- */
  const SKIP_BAND = new Set(['', 'blessings', 'games', 'privacy', 'terms', 'my', 'vault']);
  Object.keys(App.routes).forEach(name => {
    const orig = App.routes[name]; if (orig.__x) return;
    const fn = function (v, rest) {
      const r = orig.apply(this, arguments);
      try {
        if (name === '') homePost(v);
        if (name === 'science') aboutPhoto(v);
        if (name === '') aboutPhoto(v);
        if (WHY[name]) v.insertAdjacentHTML('beforeend', whyStrip(name));
        if (!SKIP_BAND.has(name) || name === 'games') v.insertAdjacentHTML('beforeend', band(name));
        avatarize(document.body);
        footStrip();
      } catch (e) { console.error('extras', e); }
      return r;
    };
    fn.__x = 1; App.routes[name] = fn;
  });
  function footStrip() {
    const f = document.getElementById('foot'); if (!f || f.querySelector('.xfoot')) return;
    f.insertAdjacentHTML('afterbegin', `<div class="xfoot">${[6, 8, 1, 5, 3, 4, 2, 7].map(i => `<img src="${G(i)}" alt="" loading="lazy">`).join('')}</div>`);
  }

  /* ---- 7. share-image maker (canvas, works offline, bilingual) ---- */
  function wrap(ctx, text, maxW) {
    const words = String(text).split(/\s+/), lines = []; let line = '';
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line); return lines;
  }
  async function makeImage(i) {
    const c = (window.SCI_CARDS || [])[i]; if (!c) return;
    try { await Promise.all([document.fonts.load('800 60px Poppins'), document.fonts.load('600 40px "Noto Sans Devanagari"'), document.fonts.load('600 40px Poppins')]); } catch (e) { }
    const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a1260'); g.addColorStop(1, '#0f0a2a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const rg = x.createRadialGradient(W * .8, 120, 20, W * .8, 120, 520); rg.addColorStop(0, 'rgba(245,158,11,.35)'); rg.addColorStop(1, 'rgba(245,158,11,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H);
    const FF = 'Poppins,"Noto Sans Devanagari",sans-serif'; x.textBaseline = 'alphabetic';
    x.fillStyle = '#fbbf24'; x.font = `700 34px ${FF}`; x.fillText('🔬  ' + T('KYUN KARTE HAIN?', 'क्यों करते हैं?'), 70, 120);
    x.font = '170px serif'; x.fillText(c.e, 70, 340);
    x.fillStyle = '#fff'; x.font = `800 66px ${FF}`; let y = 450; wrap(x, T(c.en[0], c.hi[0]), W - 140).slice(0, 3).forEach(l => { x.fillText(l, 70, y); y += 82; });
    const col = { ok: '#16a34a', part: '#f59e0b', myth: '#dc2626' }[c.l]; const lt = LAB[c.l][0] + ' ' + labTxt(c.l);
    x.font = `700 32px ${FF}`; const pw = x.measureText(lt).width + 56; y += 6; x.fillStyle = col; x.beginPath(); x.roundRect(70, y, pw, 58, 29); x.fill(); x.fillStyle = '#fff'; x.fillText(lt, 98, y + 41); y += 120;
    let fs = 44, lines; const body = T(c.en[1], c.hi[1]), maxY = H - 250;
    for (; fs >= 28; fs -= 2) { x.font = `500 ${fs}px ${FF}`; lines = wrap(x, body, W - 140); if (y + lines.length * (fs * 1.5) < maxY) break; }
    x.fillStyle = '#e9e3ff'; x.font = `500 ${fs}px ${FF}`; lines.forEach(l => { x.fillText(l, 70, y); y += fs * 1.5; });
    x.fillStyle = '#a78bfa'; x.font = `500 28px ${FF}`; wrap(x, T('Source', 'स्रोत') + ': ' + c.s, W - 140).slice(0, 2).forEach((l, k) => x.fillText(l, 70, H - 190 + k * 38));
    x.fillStyle = 'rgba(255,255,255,.15)'; x.fillRect(70, H - 130, W - 140, 2);
    x.fillStyle = '#fbbf24'; x.font = `800 40px ${FF}`; x.fillText('ASTRO-SHREE', 70, H - 66);
    x.fillStyle = '#fff'; x.font = `600 30px ${FF}`; const u = 'astro-shree.com/#/science', uw = x.measureText(u).width; x.fillText(u, W - 70 - uw, H - 66);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png')); const file = new File([blob], 'astro-shree-kyun-' + (i + 1) + '.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: 'https://astro-shree.com/#/science' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  App.shareImage = makeImage;
  document.addEventListener('click', e => { const b = e.target.closest('[data-scimg]'); if (b) { e.preventDefault(); e.stopPropagation(); b.disabled = true; makeImage(+b.dataset.scimg).finally(() => { b.disabled = false; }); } });

  /* ---- 8. engagement tracking (anonymous, no personal data) ---- */
  const L = (act, id) => { try { App.log && App.log('science', { meta: { act, id: String(id || '').slice(0, 60) } }); } catch (e) { } };
  document.addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('sc-card') && d.open) L('card', (d.querySelector('.n') || {}).textContent); }, true);
  document.addEventListener('click', e => {
    const t = e.target; if (!t.closest) return;
    const im = t.closest('[data-scimg]'); if (im) { const c = (window.SCI_CARDS || [])[+im.dataset.scimg]; L('img', c && c.en[0]); return; }
    if (t.closest('.sc-share') || (t.closest('a[href*="wa.me"]') && curRoute() === 'science')) { L('wa', curRoute()); return; }
    if (t.closest('.xnew,.xsci a.btn')) { L('home_promo'); return; }
    if (t.closest('.xwhy a')) { L('why_click', curRoute()); return; }
    if (curRoute() === 'science') { const s = t.closest('section[id]'); if (s && t.closest('button,select,input,.pt-cell,[data-go]')) L('tool', s.id); }
  });
  window.addEventListener('hashchange', () => { if (curRoute() === 'science') L('open', 'science'); });
  if (curRoute() === 'science') setTimeout(() => L('open', 'science'), 500);
})();
