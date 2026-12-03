/* Astro-Shree — Science section (#/science): "Kyun Karte Hain?" cards + lab experiments.
   Data lives in science-data.js (add a card = add one object, every card needs a real source). */
(function () {
  'use strict';
  const App = window.App; if (!App) return;
  const { $, $$, esc, T } = App;
  const CARDS = window.SCI_CARDS || [], EL = window.SCI_ELEMENTS || [];
  const LAB = { ok: ['✅', 'Science-backed', 'विज्ञान से समर्थित', 'sc-ok'], part: ['⚠️', 'Aanshik sach', 'आंशिक सच', 'sc-part'], myth: ['❌', 'Andhvishwas', 'अंधविश्वास', 'sc-myth'] };
  const labTxt = k => `${LAB[k][0]} ${T(LAB[k][1], LAB[k][2])}`;
  const alive = el => !!el && document.body.contains(el);
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fmt = d => App.fmtDate(d, { timeZone: undefined });
  const waShare = t => 'https://wa.me/?text=' + encodeURIComponent(t + '\n\n✨ Astro Shree: https://astro-shree.com/#/science');
  const sample = (a, n) => a.slice().sort(() => Math.random() - .5).slice(0, n);
  const cardText = c => ({ n: T(c.en[0], c.hi[0]), w: T(c.en[1], c.hi[1]) });

  /* ---------- moon helpers (real ephemeris from astronomy-engine, fallback = approximation) ---------- */
  const SYN = 29.530588853;
  function phaseDeg(d) {
    try { if (window.Astronomy && Astronomy.MoonPhase) return Astronomy.MoonPhase(d); } catch (e) { }
    let a = ((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % SYN; if (a < 0) a += SYN; return a / SYN * 360;
  }
  function nextPhase(deg, d) {
    try { const r = Astronomy.SearchMoonPhase(deg, d, 40); if (r) return r.date; } catch (e) { }
    const cur = phaseDeg(d); let diff = (deg - cur + 360) % 360; return new Date(d.getTime() + diff / 360 * SYN * 864e5);
  }
  const TN = [['Pratipada', 'प्रतिपदा'], ['Dwitiya', 'द्वितीया'], ['Tritiya', 'तृतीया'], ['Chaturthi', 'चतुर्थी'], ['Panchami', 'पंचमी'], ['Shashthi', 'षष्ठी'], ['Saptami', 'सप्तमी'], ['Ashtami', 'अष्टमी'], ['Navami', 'नवमी'], ['Dashami', 'दशमी'], ['Ekadashi', 'एकादशी'], ['Dwadashi', 'द्वादशी'], ['Trayodashi', 'त्रयोदशी'], ['Chaturdashi', 'चतुर्दशी']];
  function tithiText(d) {
    try {
      const J = window.Jyotish, city = (window.AS_CITIES || [])[0];
      const p = J.panchang(d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }), city.lat, city.lon, city.tz);
      return T(p.tithi.paksha, p.tithi.pakshaHi) + ' ' + T(p.tithi.en, p.tithi.hi);
    } catch (e) { }
    const t = Math.floor(phaseDeg(d) / 12) + 1, shukla = t <= 15, n = shukla ? t : t - 15;
    const nm = n === 15 ? (shukla ? ['Purnima', 'पूर्णिमा'] : ['Amavasya', 'अमावस्या']) : TN[n - 1];
    return T(shukla ? 'Shukla' : 'Krishna', shukla ? 'शुक्ल' : 'कृष्ण') + ' ' + T(nm[0], nm[1]);
  }
  function drawMoon(svg, deg, dark) {
    if (!svg) return; const ph = deg / 360, r = 44, k = Math.cos(2 * Math.PI * ph), rx = Math.abs(k) * r, wax = ph < .5;
    const o = wax ? 1 : 0, term = wax ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
    const d = `M50 6A${r} ${r} 0 0 ${o} 50 94A${rx.toFixed(2)} ${r} 0 0 ${term} 50 6Z`;
    svg.innerHTML = `<circle cx="50" cy="50" r="44" fill="#3a2f78" stroke="#6b5bb0"/><path d="${d}" fill="#f4efe6"/>`;
  }

  /* ---------- data ---------- */
  const CAT = [['Alkali metal', 'क्षार धातु'], ['Alkaline-earth metal', 'क्षारीय मृदा धातु'], ['Transition metal', 'संक्रमण धातु'], ['Lanthanide', 'लैंथेनाइड'], ['Actinide', 'एक्टिनाइड'], ['Post-transition metal', 'पोस्ट-ट्रांज़िशन धातु'], ['Metalloid', 'उपधातु'], ['Non-metal', 'अधातु'], ['Halogen', 'हैलोजन'], ['Noble gas', 'उत्कृष्ट गैस']];
  const PH = [['Solid', 'ठोस'], ['Gas', 'गैस'], ['Liquid', 'द्रव'], ['Unknown (too few atoms made)', 'अज्ञात (बहुत कम परमाणु बने)']];
  const PCOUNT = [0, 2, 8, 8, 18, 18, 32, 32];
  const LATIN = { Na: 'natrium', K: 'kalium', Fe: 'ferrum', Cu: 'cuprum', Ag: 'argentum', Au: 'aurum', Hg: 'hydrargyrum', Pb: 'plumbum', Sn: 'stannum', Sb: 'stibium', W: 'wolfram' };
  const PL = [ // en, hi, period (days), a (AU), colour, orbit radius px, dot radius
    ['Mercury', 'बुध', 87.969, .38710, '#9ca3af', 28, 3], ['Venus', 'शुक्र', 224.701, .72333, '#fbbf24', 46, 4], ['Earth', 'पृथ्वी', 365.256, 1, '#3b82f6', 64, 4.5], ['Mars', 'मंगल', 686.980, 1.52368, '#ef4444', 86, 3.5],
    ['Jupiter', 'गुरु', 4332.589, 5.20336, '#f59e0b', 116, 7], ['Saturn', 'शनि', 10759.22, 9.53707, '#d4a017', 142, 6], ['Uranus', 'अरुण', 30685.4, 19.1913, '#22d3ee', 166, 5], ['Neptune', 'वरुण', 60189, 30.0690, '#818cf8', 188, 5]];
  const GR = [['Earth', 'पृथ्वी', 9.80665], ['Moon', 'चंद्रमा', 1.62], ['Mars', 'मंगल', 3.71], ['Jupiter', 'गुरु', 24.79]];
  const FACTS = [
    ['Surya ki roshni Prithvi tak lagbhag 8 minute 20 second me pahunchti hai.', 'सूर्य की रोशनी पृथ्वी तक लगभग 8 मिनट 20 सेकंड में पहुँचती है।', 'NASA Sun facts'],
    ['Shukra par ek din (lagbhag 243 Prithvi din) uske ek saal (lagbhag 225 Prithvi din) se lamba hota hai.', 'शुक्र पर एक दिन (लगभग 243 पृथ्वी दिन) उसके एक साल (लगभग 225 पृथ्वी दिन) से लंबा होता है।', 'NASA Venus fact sheet'],
    ['Chandrama Prithvi se har saal lagbhag 3.8 cm door ja raha hai.', 'चंद्रमा पृथ्वी से हर साल लगभग 3.8 सेंटीमीटर दूर जा रहा है।', 'NASA: Apollo lunar laser ranging'],
    ['Shani ka ausat ghanatva pani se kam hai (lagbhag 0.69 g/cm³). Itna bada pani ka tub mile to wo tairta.', 'शनि का औसत घनत्व पानी से कम है (लगभग 0.69 g/cm³)। इतना बड़ा पानी का टब मिले तो वह तैरेगा।', 'NASA Saturn fact sheet'],
    ['Varun ne 1846 me khoj hone ke baad apna pehla poora chakkar 2011 me poora kiya.', 'वरुण ने 1846 में खोज के बाद अपना पहला पूरा चक्कर 2011 में पूरा किया।', 'NASA: Neptune (orbital period about 164.8 years)'],
    ['Bhoomadhya rekha par Prithvi ki ghoomne ki gati lagbhag 1,670 km/h hai.', 'भूमध्य रेखा पर पृथ्वी की घूमने की गति लगभग 1,670 किमी/घंटा है।', 'Hisaab: 40,075 km ÷ 23.93 ghante'],
    ['Guru par ek din sirf lagbhag 10 ghante (9 ghante 56 minute) ka hota hai.', 'गुरु पर एक दिन सिर्फ लगभग 10 घंटे (9 घंटे 56 मिनट) का होता है।', 'NASA Jupiter fact sheet'],
    ['Insaan ke sharir me lagbhag 37 lakh crore (37 trillion) cells hote hain.', 'इंसान के शरीर में लगभग 37 लाख करोड़ (37 ट्रिलियन) कोशिकाएँ होती हैं।', 'Bianconi et al. (2013), Annals of Human Biology'],
    ['Surya ke andar lagbhag 13 lakh Prithvi sama sakti hain.', 'सूर्य के अंदर लगभग 13 लाख पृथ्वी समा सकती हैं।', 'NASA Sun fact sheet'],
    ['Budh par ek saal 88 din ka hai, par Surya-uday se agle Surya-uday tak lagbhag 176 Prithvi din lagte hain.', 'बुध पर एक साल 88 दिन का है, पर सूर्योदय से अगले सूर्योदय तक लगभग 176 पृथ्वी दिन लगते हैं।', 'NASA Mercury fact sheet']];
  const RASHI = [['Mesh', 'मेष'], ['Vrish', 'वृषभ'], ['Mithun', 'मिथुन'], ['Kark', 'कर्क'], ['Singh', 'सिंह'], ['Kanya', 'कन्या'], ['Tula', 'तुला'], ['Vrishchik', 'वृश्चिक'], ['Dhanu', 'धनु'], ['Makar', 'मकर'], ['Kumbh', 'कुंभ'], ['Meen', 'मीन']];
  const BARNUM = ['Aap doosron se sarahna chahte hain, phir bhi kabhi khud par zyada sakht ho jaate hain. Aapme kuch khoobiyaan hain jinka poora use aapne abhi nahi kiya. Bahar se aap sambhale dikhte hain, par andar kabhi chinta rehti hai. Kabhi kabhi aap sochte hain ki sahi faisla liya ya nahi. Badlaav aapko pasand hai, par bandhan lage to aap ghabra jaate hain. Apni soch par aapko bharosa hai, par dil ki baat sabse khul kar kehna hamesha aasaan nahi lagta.',
    'आप दूसरों से सराहना चाहते हैं, फिर भी कभी खुद पर ज़्यादा सख़्त हो जाते हैं। आपमें कुछ खूबियाँ हैं जिनका पूरा उपयोग आपने अभी नहीं किया। बाहर से आप संभले हुए दिखते हैं, पर अंदर कभी चिंता रहती है। कभी-कभी आप सोचते हैं कि सही फैसला लिया या नहीं। बदलाव आपको पसंद है, पर बंधन लगे तो आप घबरा जाते हैं। अपनी सोच पर आपको भरोसा है, पर दिल की बात खुलकर कहना हमेशा आसान नहीं लगता।'];
  const CHECK = [[1, 'Iska koi proof ya study hai (link mil sakta hai)', 'इसका कोई प्रमाण या अध्ययन है (लिंक मिल सकता है)'], [1, 'Ise test kar sakte hain: galat nikle to maan lein', 'इसे परखा जा सकता है: गलत निकले तो मान लें'], [-1, 'Sirf wahi cases yaad hain jab ye sahi nikla (red flag)', 'सिर्फ वही मामले याद हैं जब यह सही निकला (रेड फ्लैग)'], [-1, 'Darr dikha kar paisa ya sauda becha ja raha hai (red flag)', 'डर दिखाकर पैसा या सौदा बेचा जा रहा है (रेड फ्लैग)'], [-1, 'Koi saadha kaaran bhi ho sakta hai: sanyog ya bias (red flag)', 'कोई सीधा कारण भी हो सकता है: संयोग या बायस (रेड फ्लैग)']];
  const HABITS = [['🌅', 'Subah 10-15 min dhoop ya Surya Namaskar', 'सुबह 10-15 मिनट धूप या सूर्य नमस्कार'], ['😴', 'Roz 7-9 ghante ki neend', 'रोज़ 7-9 घंटे की नींद'], ['🚶', '30 min chalna ya yoga', '30 मिनट चलना या योग'], ['🕉️', '5 min dheemi saans ya mantra jaap', '5 मिनट धीमी साँस या मंत्र जाप'], ['🍛', 'Samay par ghar ka khana', 'समय पर घर का खाना'], ['📵', 'Sone se 1 ghanta pehle screen band', 'सोने से 1 घंटा पहले स्क्रीन बंद']];
  const SOURCES = ['Forer, B. (1949). The fallacy of personal validation. Journal of Abnormal and Social Psychology. (1948 ke experiment me 39 students ne generic profile ko lagbhag 4.2/5 diya.)',
    'Cajochen et al. (2013). Evidence that the lunar cycle influences human sleep. Current Biology 23(15). (33 volunteers; baad ke bade datasets ki re-analysis me ye asar nahi mila. Science Advances 2021 ki field study me full moon se pehle ki raaton me thodi kam neend dikhi.)',
    'de Cabo & Mattson (2019). Effects of intermittent fasting on health, aging, and disease. NEJM.', 'Carlson, S. (1985). A double-blind test of astrology. Nature 318.', 'Zaccaro et al. (2018). How breath-control can change your life: a systematic review of slow breathing. Frontiers in Human Neuroscience 12:353.',
    'NASA Planetary Fact Sheets (orbital periods and distances); astronomy-engine (moon phase and tithi).', 'APA Dictionary of Psychology; Britannica: Barnum effect.'];
  const HI_NOTE = n => n;

  /* ---------- page ---------- */
  App.routes.science = function (v) {
    const today = new Date(), dayNo = Math.floor((today.getTime() - today.getTimezoneOffset() * 6e4) / 864e5), Ti = CARDS[dayNo % CARDS.length];
    const jump = [['today', T('Aaj ka Kyun', 'आज का क्यों')], ['cards', T('Kard', 'कार्ड')], ['tatva', T('Tatva & Periods', 'तत्व और पीरियड')], ['grah', T('Grah ki chaal', 'ग्रहों की चाल')], ['pend', T('Jhoola', 'झूला')], ['chand', T('Chandra', 'चंद्र')], ['saans', T('Saans', 'साँस')], ['react', T('Reaction', 'रिएक्शन')], ['facts', T('Facts', 'तथ्य')], ['barnum', 'Barnum'], ['quiz', 'Quiz'], ['check', T('Checkup', 'चेकअप')]];
    const tools = 13;
    v.innerHTML = `
    <section class="phead"><div class="wrap"><div class="sc-hero">
      <div><h1>${T('Kyun Karte Hain?', 'क्यों करते हैं?')}</h1>
        <p style="margin:0">${T('Parampara, vrat aur mannyataon ke peeche kya science hai, kya aadha sach hai, aur kya sirf andhvishwas. Har baat ke saath source, aur khud karke dekhne wale experiments.', 'परंपरा, व्रत और मान्यताओं के पीछे क्या विज्ञान है, क्या आधा सच है और क्या सिर्फ अंधविश्वास। हर बात के साथ स्रोत, और खुद करके देखने वाले प्रयोग।')}</p></div>
      <div class="sc-moonbox" aria-live="polite"><svg id="scMoon" viewBox="0 0 100 100" role="img" aria-label="${T('Aaj ka chandrama', 'आज का चंद्रमा')}"></svg><div class="t" id="scTithi"></div><small id="scTinfo"></small></div>
    </div>
    <div class="sc-trust"><span>🔬 ${T('Har kard par source', 'हर कार्ड पर स्रोत')}</span><span>🏷️ ${T('3 saaf label', '3 साफ लेबल')}</span><span>📚 ${CARDS.length} ${T('kard', 'कार्ड')}</span><span>🧪 ${tools} ${T('interactive tools', 'इंटरैक्टिव टूल')}</span><span>🙏 ${T('Parampara ka samman, saboot ki jaanch', 'परंपरा का सम्मान, सबूत की जाँच')}</span></div></div></section>

    <section class="sec-sm"><div class="wrap"><nav class="sc-nav" aria-label="${T('Section chuno', 'सेक्शन चुनें')}">${jump.map(j => `<a href="#/science" data-go="sc-${j[0]}">${j[1]}</a>`).join('')}</nav></div></section>

    <section class="sec-sm" id="sc-today"><div class="wrap"><div class="sc-today">
      <span class="sc-lab ${LAB[Ti.l][3]}" style="background:#fff">${labTxt(Ti.l)}</span>
      <h3>${T('Aaj ka Kyun?', 'आज का क्यों?')} ${Ti.e} ${esc(cardText(Ti).n)}</h3><p style="margin:0">${esc(cardText(Ti).w)}</p>
      <div class="sc-src" style="margin-top:8px">${T('Source', 'स्रोत')}: ${esc(Ti.s)}</div>
      <a class="btn btn-gold btn-sm" style="margin-top:14px" target="_blank" rel="noopener" href="${waShare(`${Ti.e} ${cardText(Ti).n}\n${labTxt(Ti.l)}\n${cardText(Ti).w}\n${T('Source', 'स्रोत')}: ${Ti.s}`)}">${T('WhatsApp par share karo', 'WhatsApp पर शेयर करें')}</a> <button type="button" class="btn btn-ghost btn-sm" style="margin-top:14px;background:transparent;color:#fff;border-color:#fbbf24" data-scimg="${CARDS.indexOf(Ti)}">📸 ${T('Instagram image banao', 'इंस्टाग्राम इमेज बनाओ')}</button></div></div></section>

    <section class="sec" id="sc-cards"><div class="wrap">
      <h2 class="sc-h">${T('Sach, aadha sach ya andhvishwas?', 'सच, आधा सच या अंधविश्वास?')}</h2>
      <p class="sc-sub">${T('Har kard ko kholo. Label research ke hisaab se lagaya gaya hai, bhavna ke hisaab se nahi.', 'हर कार्ड खोलें। लेबल रिसर्च के हिसाब से लगाया गया है, भावना के हिसाब से नहीं।')}</p>
      <div class="sc-chips" id="scChips"></div><div class="sc-chips"><input type="search" id="scQ" placeholder="${T('Kard khojo (jaise tulsi, chand)', 'कार्ड खोजें (जैसे तुलसी, चाँद)')}" aria-label="${T('Kard khojo', 'कार्ड खोजें')}" style="font:inherit;border-radius:10px;border:1px solid var(--line);padding:8px 12px;background:var(--card);color:var(--ink)"></div>
      <div class="sc-grid" id="scGrid"></div></div></section>

    <section class="sec-sm" style="padding-bottom:0"><div class="wrap"><h2 class="sc-h">🧪 ${T('Lab: khud karke dekho', 'लैब: खुद करके देखें')}</h2><p class="sc-sub">${T('Yahan padhna kam, karna zyada hai. Sab kuch aapke phone ya computer par chalta hai, kuch save ya bheja nahi jaata.', 'यहाँ पढ़ना कम, करना ज़्यादा है। सब कुछ आपके फोन या कंप्यूटर पर चलता है, कुछ सेव या भेजा नहीं जाता।')}</p></div></section>

    <section class="sec-sm" id="sc-tatva"><div class="wrap"><h2 class="sc-h">⚛️ ${T('Tatvon ki talika (Periodic Table) aur Periods', 'तत्वों की तालिका (पीरियडिक टेबल) और पीरियड')}</h2>
      <p class="sc-sub">${T('118 tatva. Table ki har <b>row ko period</b> kehte hain, har <b>column ko group</b>. Kisi bhi tatva ko tap karo.', '118 तत्व। तालिका की हर <b>पंक्ति को पीरियड</b> कहते हैं, हर <b>कॉलम को ग्रुप</b>। किसी भी तत्व पर टैप करें।')}</p>
      <div class="sc-box">
        <div class="sc-row"><input type="search" id="ptq" placeholder="${T('Naam, symbol ya number (Fe, gold, 79)', 'नाम, सिंबल या नंबर (Fe, gold, 79)')}" aria-label="${T('Tatva khojo', 'तत्व खोजें')}" size="28"><select id="ptp" aria-label="Period"></select><select id="ptc" aria-label="Category"></select></div>
        <div class="sc-ptw"><div class="sc-pt" id="pt" role="group" aria-label="Periodic table"></div></div>
        <div class="sc-lg" id="ptl" aria-hidden="true"></div>
        <div class="sc-det" aria-live="polite"><div class="sc-big" id="ptbig"></div><div id="ptd"></div></div>
        <div class="sc-note" id="ptn"></div></div>
      <div class="sc-box"><h3>${T('Symbol ka khel', 'सिंबल का खेल')}</h3><p class="sc-sub" style="margin-bottom:8px">${T('Naam dikhega. Sahi symbol chuno. Kuch symbol purane Latin naamon se aaye hain (jaise Au = aurum = sona).', 'नाम दिखेगा। सही सिंबल चुनें। कुछ सिंबल पुराने लैटिन नामों से आए हैं (जैसे Au = aurum = सोना)।')}</p><div id="sq"></div></div></div></section>

    <section class="sec-sm" id="sc-grah"><div class="wrap"><h2 class="sc-h">🪐 ${T('Grahon ki chaal: kaksha ka period', 'ग्रहों की चाल: कक्षा का पीरियड')}</h2>
      <p class="sc-sub">${T('Har grah Surya ka ek chakkar alag samay me lagata hai. Isi samay ko <b>kaksha ka period</b> kehte hain. Jitna door, utna dheema. Kaksha ka size asli anupaat me nahi hai, saaf dikhne ke liye barabar doori rakhi hai.', 'हर ग्रह सूर्य का एक चक्कर अलग समय में लगाता है। इसी समय को <b>कक्षा का पीरियड</b> कहते हैं। जितना दूर, उतना धीमा। कक्षाओं का आकार असली अनुपात में नहीं है, साफ दिखने के लिए बराबर दूरी रखी है।')}</p>
      <div class="sc-box"><div class="sc-2"><svg id="orb" class="sc-svg" viewBox="0 0 400 400" role="img" aria-label="${T('Grahon ki kaksha ka animation', 'ग्रहों की कक्षा का एनिमेशन')}"></svg>
        <div><div class="sc-row"><button class="btn btn-gold btn-sm" id="orbB"></button><select id="orbS" aria-label="Speed"><option value="30">${T('Dheema (30 din/sec)', 'धीमा (30 दिन/सेकंड)')}</option><option value="120" selected>${T('Normal (120 din/sec)', 'सामान्य (120 दिन/सेकंड)')}</option><option value="365.256">${T('Tez (1 saal/sec)', 'तेज़ (1 साल/सेकंड)')}</option><option value="3652.56">${T('Bahut tez (10 saal/sec)', 'बहुत तेज़ (10 साल/सेकंड)')}</option></select></div>
        <div class="sc-stat"><div><b id="orbD">0</b><small>${T('Prithvi ke saal beete', 'पृथ्वी के साल बीते')}</small></div><div><b id="orbN">0</b><small>${T('Shani ke chakkar', 'शनि के चक्कर')}</small></div></div>
        <p class="sc-src" style="margin-top:10px">${T('Bahut tez speed par andar ke grah jhilmilayenge, kyunki unke chakkar zyada hain.', 'बहुत तेज़ गति पर अंदर के ग्रह झिलमिलाएँगे, क्योंकि उनके चक्कर ज़्यादा हैं।')}</p></div></div>
        <div class="sc-tbl" style="margin-top:14px"><table class="sc-ptab" id="orbT"></table></div>
        <div class="sc-note"><b>${T('Kepler ka teesra niyam', 'केप्लर का तीसरा नियम')}:</b> ${T('T² ÷ a³ sabhi grahon ke liye lagbhag 1 aata hai (T = saal me period, a = Surya se doori, Prithvi-Surya doori ki unit me). Matlab period aur doori ek pakke hisaab se jude hain. Table ka aakhri column khud dekho.', 'T² ÷ a³ सभी ग्रहों के लिए लगभग 1 आता है (T = साल में पीरियड, a = सूर्य से दूरी, पृथ्वी-सूर्य दूरी की इकाई में)। यानी पीरियड और दूरी एक पक्के हिसाब से जुड़े हैं। तालिका का आखिरी कॉलम खुद देखें।')}</div></div>
      <div class="sc-box"><h3>${T('Aapki umar har grah par', 'आपकी उम्र हर ग्रह पर')}</h3><p class="sc-sub" style="margin-bottom:8px">${T('Janam ki tareekh daalo. Kaksha ke period se hisaab hoga ki aap kis grah par kitne “saal” ke ho. Tareekh kahin save ya bheji nahi jaati.', 'जन्म की तारीख डालें। कक्षा के पीरियड से हिसाब होगा कि आप किस ग्रह पर कितने “साल” के हैं। तारीख कहीं सेव या भेजी नहीं जाती।')}</p>
        <div class="sc-row"><label for="dob">${T('Janam tithi', 'जन्म तिथि')}:</label><input type="date" id="dob" max="${ymd(today)}"></div><div id="dobo" aria-live="polite"></div></div></div></section>

    <section class="sec-sm" id="sc-pend"><div class="wrap"><h2 class="sc-h">🕰️ ${T('Jhoole (pendulum) ka period', 'झूले (पेंडुलम) का पीरियड')}</h2>
      <p class="sc-sub">${T('Ek baar poora aage-peeche jhoolne me jo samay lagta hai wo <b>period</b> hai. Dhaage ki lambai badlo, aur dekho ki gravity badalne par kya hota hai.', 'एक बार पूरा आगे-पीछे झूलने में जो समय लगता है वह <b>पीरियड</b> है। धागे की लंबाई बदलें और देखें कि गुरुत्व बदलने पर क्या होता है।')}</p>
      <div class="sc-box"><div class="sc-2"><svg id="pdS" class="sc-svg" viewBox="0 0 300 320" role="img" aria-label="${T('Jhoole ka animation', 'झूले का एनिमेशन')}"></svg>
        <div><label for="pdL">${T('Dhaage ki lambai', 'धागे की लंबाई')}: <b id="pdLv"></b></label><input type="range" id="pdL" min="0.1" max="3" step="0.05" value="1">
        <div class="sc-row" style="margin-top:10px"><label for="pdG">${T('Jagah', 'जगह')}:</label><select id="pdG">${GR.map((g, i) => `<option value="${i}">${T(g[0], g[1])} (g = ${g[2]})</option>`).join('')}</select><button class="btn btn-gold btn-sm" id="pdB"></button></div>
        <div class="sc-stat"><div><b id="pdT"></b><small>${T('Period (second)', 'पीरियड (सेकंड)')}</small></div><div><b id="pdF"></b><small>${T('Jhoole / minute', 'झूले / मिनट')}</small></div></div></div></div>
        <div class="sc-note">${T('Formula: <b>T = 2π√(L ÷ g)</b>. Ye chhote jhoole (lagbhag 15° tak) par sahi baithta hai. Bob ka vazan formula me aata hi nahi, isliye bhaari ya halka bob, period wahi rehta hai. Prithvi par lagbhag 0.994 m ka dhaaga 2 second ka period deta hai (seconds pendulum).', 'सूत्र: <b>T = 2π√(L ÷ g)</b>। यह छोटे झूले (लगभग 15° तक) पर सही बैठता है। बॉब का वज़न सूत्र में आता ही नहीं, इसलिए भारी या हल्का बॉब, पीरियड वही रहता है। पृथ्वी पर लगभग 0.994 मीटर का धागा 2 सेकंड का पीरियड देता है (सेकंड्स पेंडुलम)।')}</div>
        <div class="sc-note"><b>${T('Ghar par karo', 'घर पर करें')}:</b> ${T('dhaage me koi chhota patthar baandho. Lambai naapo. 10 jhoole ka samay stopwatch se naapo aur 10 se baanto. Phir yahan wahi lambai daal kar milao.', 'धागे में कोई छोटा पत्थर बाँधें। लंबाई नापें। 10 झूलों का समय स्टॉपवॉच से नापें और 10 से भाग दें। फिर यहाँ वही लंबाई डालकर मिलाएँ।')}</div></div></div></section>

    <section class="sec-sm" id="sc-chand"><div class="wrap"><h2 class="sc-h">🌙 ${T('Chandra ke do periods aur tithi calculator', 'चंद्र के दो पीरियड और तिथि कैलकुलेटर')}</h2>
      <p class="sc-sub">${T('Koi bhi tareekh chuno, Chandra ka aakar aur tithi dekho. Chandra ki sthiti asli khagol hisaab (astronomy-engine) se aati hai. Tithi ka samay sthaan ke hisaab se Panchang se thoda alag ho sakta hai.', 'कोई भी तारीख चुनें, चंद्र का आकार और तिथि देखें। चंद्र की स्थिति असली खगोल गणना (astronomy-engine) से आती है। तिथि का समय स्थान के हिसाब से पंचांग से थोड़ा अलग हो सकता है।')}</p>
      <div class="sc-box"><div class="sc-2"><div style="text-align:center"><svg id="cmoon" viewBox="0 0 100 100" style="width:160px;height:160px" role="img" aria-label="${T('Chuni hui tareekh ka Chandra', 'चुनी हुई तारीख का चंद्र')}"></svg></div>
        <div><div class="sc-row"><label for="cd">${T('Tareekh', 'तारीख')}:</label><input type="date" id="cd" value="${ymd(today)}" min="1900-01-01" max="2100-12-31"></div><div id="ct" style="font-family:var(--fh);font-size:1.5rem" aria-live="polite"></div></div></div>
        <div class="sc-stat" id="cs"></div><div class="sc-note" id="cp"></div></div></div></section>

    <section class="sec-sm" id="sc-saans"><div class="wrap"><h2 class="sc-h">🫁 ${T('Dheemi saans ka experiment', 'धीमी साँस का प्रयोग')}</h2>
      <p class="sc-sub">${T('Mantra jaap ya pranayama me saans dheemi hoti hai. Research me 10 se kam saans/minute wali dheemi saans se aaram aur heart-rate variability me badlav ke sanket mile hain. Ye ilaaj nahi hai, bas aaram ka tareeka hai.', 'मंत्र जाप या प्राणायाम में साँस धीमी होती है। रिसर्च में 10 से कम साँस/मिनट वाली धीमी साँस से आराम और हार्ट-रेट वेरिएबिलिटी में बदलाव के संकेत मिले हैं। यह इलाज नहीं है, बस आराम का तरीका है।')}</p>
      <div class="sc-box" style="text-align:center"><div class="sc-row" style="justify-content:center"><label for="brP">Pace:</label><select id="brP"><option value="5,5">${T('5 sec andar, 5 sec bahar (6 saans/min)', '5 सेकंड अंदर, 5 बाहर (6 साँस/मिनट)')}</option><option value="4,6">${T('4 sec andar, 6 sec bahar (6 saans/min)', '4 सेकंड अंदर, 6 बाहर (6 साँस/मिनट)')}</option><option value="4,4">${T('4 sec andar, 4 sec bahar (7.5 saans/min)', '4 सेकंड अंदर, 4 बाहर (7.5 साँस/मिनट)')}</option></select><button class="btn btn-gold btn-sm" id="brB">${T('Shuru karo', 'शुरू करें')}</button></div>
        <div class="sc-brc" id="brC" aria-hidden="true"><span id="brT">${T('Taiyaar', 'तैयार')}</span></div>
        <div class="sc-stat" style="max-width:340px;margin:0 auto"><div><b id="brN">0</b><small>${T('Saans poori', 'साँस पूरी')}</small></div><div><b id="brE">0:00</b><small>${T('Samay', 'समय')}</small></div></div>
        <p class="sc-src" style="margin-top:10px">${T('1 se 3 minute kaafi hain. Chakkar aaye ya takleef ho to saans normal kar lein. Dama, dil ya BP ki dikkat me doctor se poochein. Aaram mile to wahi theek, koi “chamatkar” nahi.', '1 से 3 मिनट काफी हैं। चक्कर आए या तकलीफ हो तो साँस सामान्य कर लें। दमा, दिल या बीपी की दिक्कत में डॉक्टर से पूछें। आराम मिले तो वही ठीक, कोई “चमत्कार” नहीं।')}</p></div></div></section>

    <section class="sec-sm" id="sc-react"><div class="wrap"><h2 class="sc-h">⚡ ${T('Apna reaction time naapo', 'अपना रिएक्शन टाइम नापें')}</h2>
      <p class="sc-sub">${T('Button laal ho to ruko. Hara hote hi turant dabao. Aam taur par 200 se 300 millisecond ke beech aata hai, par ye aapke device aur screen par bhi nirbhar hai.', 'बटन लाल हो तो रुकें। हरा होते ही तुरंत दबाएँ। आम तौर पर 200 से 300 मिलीसेकंड के बीच आता है, पर यह आपके डिवाइस और स्क्रीन पर भी निर्भर है।')}</p>
      <div class="sc-box"><button class="sc-rx idle" id="rxB">${T('Shuru karne ke liye dabao', 'शुरू करने के लिए दबाएँ')}</button>
        <div class="sc-stat"><div><b id="rxL">-</b><small>${T('Pichhla (ms)', 'पिछला (ms)')}</small></div><div><b id="rxBest">-</b><small>${T('Sabse tez (ms)', 'सबसे तेज़ (ms)')}</small></div><div><b id="rxAvg">-</b><small>${T('Pichhle 5 ka average', 'पिछले 5 का औसत')}</small></div></div></div></div></section>

    <section class="sec-sm" id="sc-facts"><div class="wrap"><h2 class="sc-h">🤯 ${T('Kya aapko pata hai?', 'क्या आपको पता है?')}</h2><div class="sc-today"><div class="sc-fx" id="fxT"></div><div class="sc-src" id="fxS" style="margin-top:6px"></div><button class="btn btn-gold btn-sm" id="fxB" style="margin-top:14px">${T('Agla fact', 'अगला तथ्य')}</button></div></div></section>

    <section class="sec" id="sc-barnum"><div class="wrap"><h2 class="sc-h">${T('Ye reading aapko kaisi lagi? (Barnum Test)', 'यह रीडिंग आपको कैसी लगी? (बार्नम टेस्ट)')}</h2>
      <p class="sc-sub">${T('Apni rashi chuno, aapke liye “personal reading” aayegi. Phir 1 se 5 tak rate karo ki ye kitni sahi hai.', 'अपनी राशि चुनें, आपके लिए “पर्सनल रीडिंग” आएगी। फिर 1 से 5 तक रेट करें कि यह कितनी सही है।')}</p>
      <div class="sc-box"><div class="sc-row"><select id="rashi" aria-label="${T('Rashi', 'राशि')}">${RASHI.map(r => `<option value="${r[0]}">${T(r[0], r[1])}</option>`).join('')}</select><button class="btn btn-gold btn-sm" id="go">${T('Meri reading dikhao', 'मेरी रीडिंग दिखाएँ')}</button></div>
        <div id="rd" class="sc-hid"><div class="sc-read">${T(BARNUM[0], BARNUM[1])}</div><div>${T('Kitni sahi lagi? (1 = bilkul nahi, 5 = ekdum meri baat)', 'कितनी सही लगी? (1 = बिलकुल नहीं, 5 = एकदम मेरी बात)')}</div><div class="sc-rate" id="rate"></div></div><div id="rv" class="sc-reveal sc-hid"></div></div></div></section>

    <section class="sec-sm" id="sc-quiz"><div class="wrap"><h2 class="sc-h">${T('Quiz: Sach ya andhvishwas?', 'क्विज़: सच या अंधविश्वास?')}</h2><p class="sc-sub">${T('5 sawal, har baar naye. Socho, phir tap karo.', '5 सवाल, हर बार नए। सोचें, फिर टैप करें।')}</p><div class="sc-box" id="qz"></div></div></section>

    <section class="sec-sm" id="sc-check"><div class="wrap"><h2 class="sc-h">${T('Science Checkup: koi bhi baat khud jaancho', 'साइंस चेकअप: कोई भी बात खुद जाँचें')}</h2><p class="sc-sub">${T('Koi viral post, WhatsApp forward ya dukaan ka daava aaye to ye 5 sawal tick karo.', 'कोई वायरल पोस्ट, WhatsApp फॉरवर्ड या दुकान का दावा आए तो ये 5 सवाल टिक करें।')}</p><div class="sc-box" id="ck"></div><div class="sc-reveal" id="cv"></div></div></section>

    <section class="sec-sm" id="sc-routine"><div class="wrap"><h2 class="sc-h">${T('Meri dincharya ka Science Score', 'मेरी दिनचर्या का साइंस स्कोर')}</h2><p class="sc-sub">${T('Hamari kai purani aadatein aaj ke research se bhi milti hain. Dekho aapki routine me kitni hain.', 'हमारी कई पुरानी आदतें आज की रिसर्च से भी मिलती हैं। देखें आपकी रूटीन में कितनी हैं।')}</p><div class="sc-box" id="hb"></div><div class="sc-bar"><i id="hbar"></i></div><div id="hmsg" style="font-weight:700">0 / 6</div><p class="sc-src">${T('Ye aam wellness jaankari hai, medical salah nahi.', 'यह आम वेलनेस जानकारी है, मेडिकल सलाह नहीं।')}</p></div></section>

    <section class="sec-sm" id="sc-sky"><div class="wrap"><h2 class="sc-h">${T('Aasmaan ka asli khagol aur jyotish ki vyakhya', 'आसमान का असली खगोल और ज्योतिष की व्याख्या')}</h2><p class="sc-sub">${T('Grah, nakshatra aur Rahu-Ketu asli khagol me bhi hain. Unka matlab nikalna parampara ka hissa hai, jise science ne prove nahi kiya.', 'ग्रह, नक्षत्र और राहु-केतु असली खगोल में भी हैं। उनका मतलब निकालना परंपरा का हिस्सा है, जिसे विज्ञान ने सिद्ध नहीं किया।')}</p>
      <div class="sc-tbl"><table><tr><th>${T('Cheez', 'चीज़')}</th><th>${T('Khagol (measure ho sakta hai)', 'खगोल (नापा जा सकता है)')}</th><th>${T('Jyotish me', 'ज्योतिष में')}</th></tr>
      <tr><td>${T('Tithi', 'तिथि')}</td><td>${T('Surya aur Chandra ke beech ka kon. Har 12° badhne par ek tithi.', 'सूर्य और चंद्र के बीच का कोण। हर 12° बढ़ने पर एक तिथि।')}</td><td>${T('Shubh-ashubh samay ka aadhar', 'शुभ-अशुभ समय का आधार')}</td></tr>
      <tr><td>${T('Rahu-Ketu', 'राहु-केतु')}</td><td>${T('Chandra ki kaksha jahan Surya ke raste ko kaatti hai (lunar nodes). Grahan inhi ke paas hota hai. Ye koi thos grah nahi hain.', 'चंद्र की कक्षा जहाँ सूर्य के रास्ते को काटती है (लूनर नोड्स)। ग्रहण इन्हीं के पास होता है। ये कोई ठोस ग्रह नहीं हैं।')}</td><td>${T('Chhaya grah', 'छाया ग्रह')}</td></tr>
      <tr><td>${T('Shani, Sade Sati', 'शनि, साढ़े साती')}</td><td>${T('Shani ko Surya ka ek chakkar lagbhag 29.5 saal lagta hai, yaani ek rashi me lagbhag 2.5 saal.', 'शनि को सूर्य का एक चक्कर लगभग 29.5 साल लगता है, यानी एक राशि में लगभग 2.5 साल।')}</td><td>${T('Sade Sati: saadhe saat saal ka daur', 'साढ़े साती: साढ़े सात साल का दौर')}</td></tr>
      <tr><td>${T('Mercury retrograde', 'मर्करी रेट्रोग्रेड')}</td><td>${T('Buddh peeche nahi jaata. Prithvi ki gati se aisa dikhta hai. Saal me lagbhag 3 baar, har baar kareeb 3 hafte.', 'बुध पीछे नहीं जाता। पृथ्वी की गति से ऐसा दिखता है। साल में लगभग 3 बार, हर बार करीब 3 हफ्ते।')}</td><td>${T('Sanchar aur faislon me rukawat ka daur', 'संचार और फैसलों में रुकावट का दौर')}</td></tr></table></div></div></section>

    <section class="sec-sm" id="sc-tools"><div class="wrap"><h2 class="sc-h">${T('Tarot aur Numerology: bhavishyavani nahi, khud ko dekhne ka aaina', 'टैरो और न्यूमरोलॉजी: भविष्यवाणी नहीं, खुद को देखने का आईना')}</h2>
      <div class="grid g2"><div class="sc-box"><h3>${T('Tarot kaise kaam karta hai', 'टैरो कैसे काम करता है')}</h3><p style="margin:0" class="muted">${T('Kard random hote hain. Unki tasveer me hum apni soch dekhte hain (projection). Isliye ye sawal poochne aur uljhan sulajhane ka acha tareeka ho sakta hai, par future pakka nahi batata.', 'कार्ड रैंडम होते हैं। उनकी तस्वीर में हम अपनी सोच देखते हैं (प्रोजेक्शन)। इसलिए यह सवाल पूछने और उलझन सुलझाने का अच्छा तरीका हो सकता है, पर भविष्य पक्का नहीं बताता।')}</p></div>
        <div class="sc-box"><h3>${T('Numerology aur Lo Shu', 'न्यूमरोलॉजी और लो शू')}</h3><p style="margin:0" class="muted">${T('Ank aur grid dekh kar hum patterns dhoondhte hain, aur dimaag har jagah pattern dhoondhne me tez hai (pattern-seeking). Ise personality par sochne ka khel samjho, vigyan nahi.', 'अंक और ग्रिड देखकर हम पैटर्न ढूँढते हैं, और दिमाग हर जगह पैटर्न ढूँढने में तेज़ है (पैटर्न-सीकिंग)। इसे पर्सनैलिटी पर सोचने का खेल समझें, विज्ञान नहीं।')}</p></div></div>
      <div class="sc-note"><b>${T('Hamari imandari', 'हमारी ईमानदारी')}:</b> ${T('Astro-Shree ki readings guidance aur self-reflection ke liye hain. Double-blind test (Carlson, Nature 1985) me astrologers kundli se personality match karne me sanyog se zyada sahi nahi nikle. Isliye bade faisle (health, paisa, shaadi) hamesha jaankar logon aur experts ki salah se lein.', 'एस्ट्रो-श्री की रीडिंग्स मार्गदर्शन और आत्म-चिंतन के लिए हैं। डबल-ब्लाइंड टेस्ट (Carlson, Nature 1985) में ज्योतिषी कुंडली से पर्सनैलिटी मिलाने में संयोग से ज़्यादा सही नहीं निकले। इसलिए बड़े फैसले (स्वास्थ्य, पैसा, शादी) हमेशा जानकार लोगों और विशेषज्ञों की सलाह से लें।')}</div></div></section>

    <section class="sec-sm" id="sc-src"><div class="wrap"><h2 class="sc-h">${T('Sources', 'स्रोत')}</h2><ul class="muted small" style="padding-left:20px">${SOURCES.map(s => `<li style="margin:6px 0">${esc(s)}</li>`).join('')}</ul>
      <p class="sc-src" style="margin-top:12px">${T('Har kard ka apna source kard ke andar likha hai. Health wale kard sirf jaankari ke liye hain, ilaaj ya medical salah nahi. Apni sehat ke faisle ke liye doctor se poochein. Chandra aur tithi ka hisaab astronomy-engine se hai.', 'हर कार्ड का अपना स्रोत कार्ड के अंदर लिखा है। स्वास्थ्य वाले कार्ड सिर्फ जानकारी के लिए हैं, इलाज या मेडिकल सलाह नहीं। अपनी सेहत के फैसले के लिए डॉक्टर से पूछें। चंद्र और तिथि की गणना astronomy-engine से है।')}</p></div></section>`;

    initPage(v);
  };

  /* ---------- behaviour ---------- */
  function initPage(v) {
    const on = (sel, ev, fn) => { const e = $(sel, v); if (e) e.addEventListener(ev, fn); return e; };
    $$('[data-go]', v).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = document.getElementById(a.dataset.go); if (t) t.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); }));

    /* hero moon (today) */
    const now = new Date(), deg = phaseDeg(now);
    drawMoon($('#scMoon', v), deg);
    $('#scTithi', v).textContent = tithiText(now);
    $('#scTinfo', v).textContent = T(`Surya-Chandra kon lagbhag ${Math.round(deg)}°, roshan hissa lagbhag ${Math.round((1 - Math.cos(deg * Math.PI / 180)) / 2 * 100)}%.`, `सूर्य-चंद्र कोण लगभग ${Math.round(deg)}°, रोशन हिस्सा लगभग ${Math.round((1 - Math.cos(deg * Math.PI / 180)) / 2 * 100)}%।`);

    /* cards */
    let cur = 'all', q = '';
    const chips = $('#scChips', v), grid = $('#scGrid', v);
    function drawCards() {
      chips.innerHTML = [['all', 'Sab', 'सभी'], ['ok', ...LAB.ok.slice(1, 3)], ['part', ...LAB.part.slice(1, 3)], ['myth', ...LAB.myth.slice(1, 3)]].map(a => `<button type="button" class="sc-chip" data-f="${a[0]}" aria-pressed="${cur === a[0]}">${a[0] === 'all' ? '' : LAB[a[0]][0] + ' '}${T(a[1], a[2])}</button>`).join('');
      $$('.sc-chip', chips).forEach(b => b.onclick = () => { cur = b.dataset.f; drawCards(); });
      const list = CARDS.filter(c => (cur === 'all' || c.l === cur) && (!q || (c.en[0] + ' ' + c.hi[0] + ' ' + c.en[1] + ' ' + c.s).toLowerCase().includes(q)));
      grid.innerHTML = list.length ? list.map(c => { const t = cardText(c); return `<details class="sc-card"><summary><span class="n">${c.e} ${esc(t.n)}</span><span class="sc-lab ${LAB[c.l][3]}">${labTxt(c.l)}</span></summary><p>${esc(t.w)}</p><div class="sc-src">${T('Source', 'स्रोत')}: ${esc(c.s)}</div><button type="button" class="sc-img" data-scimg="${CARDS.indexOf(c)}">📸 ${T('Image banao', 'इमेज बनाओ')}</button> <a class="sc-share" target="_blank" rel="noopener" href="${waShare(`${c.e} ${t.n}\n${labTxt(c.l)}\n${t.w}\n${T('Source', 'स्रोत')}: ${c.s}`)}">${T('WhatsApp par share', 'WhatsApp पर शेयर')}</a></details>`; }).join('') : `<p class="muted">${T('Kuch nahi mila.', 'कुछ नहीं मिला।')}</p>`;
    }
    drawCards();
    on('#scQ', 'input', e => { q = e.target.value.trim().toLowerCase(); drawCards(); });

    /* periodic table */
    const pt = $('#pt', v), ptq = $('#ptq', v), ptp = $('#ptp', v), ptc = $('#ptc', v);
    ptp.innerHTML = `<option value="0">${T('Sab period', 'सभी पीरियड')}</option>` + [1, 2, 3, 4, 5, 6, 7].map(p => `<option value="${p}">Period ${p}</option>`).join('');
    ptc.innerHTML = `<option value="-1">${T('Sab category', 'सभी श्रेणी')}</option>` + CAT.map((c, i) => `<option value="${i}">${T(c[0], c[1])}</option>`).join('');
    pt.innerHTML = EL.map(e => {
      const z = e[0], g = e[5]; let r = e[4], c = g;
      if (g === 0) { r = z <= 71 ? 9 : 10; c = 3 + (z <= 71 ? z - 57 : z - 89); }
      return `<button type="button" class="sc-el sc${e[6]}" data-z="${z}" style="grid-row:${r};grid-column:${c}${g === 0 && c >= 3 && r === 9 ? ';margin-top:10px' : ''}${r === 10 ? '' : ''}" aria-pressed="false" aria-label="${e[2]}, ${e[1]}, ${T('atomic number', 'परमाणु क्रमांक')} ${z}"><i>${z}</i><b>${e[1]}</b></button>`;
    }).join('') + `<div class="sc-fnote" style="grid-row:6">57–71</div><div class="sc-fnote" style="grid-row:7">89–103</div>`;
    $('#ptl', v).innerHTML = CAT.map((c, i) => `<span style="--k:${['#e6c8f0', '#f0cfc4', '#c4daf0', '#bfe8e3', '#e6e6b8', '#cfe0f0', '#efdcb8', '#c4ecd2', '#f0c4dc', '#d6c8f0'][i]}">${T(c[0], c[1])}</span>`).join('');
    let selZ = 26;
    function showEl(z) {
      selZ = z; const e = EL[z - 1]; $$('.sc-el', pt).forEach(b => b.setAttribute('aria-pressed', +b.dataset.z === z));
      const big = $('#ptbig', v); big.className = 'sc-big sc' + e[6]; big.innerHTML = `<i>${z}</i><b>${e[1]}</b><small>${e[2]}</small><small>${e[3]}</small>`;
      const grp = e[5] ? `${T('Group', 'ग्रुप')} ${e[5]}` : T('f-block (Lanthanide/Actinide)', 'f-ब्लॉक (लैंथेनाइड/एक्टिनाइड)');
      $('#ptd', v).innerHTML = `<h3 style="margin:0 0 4px">${e[2]} (${e[1]})</h3>
        <div>${T('Category', 'श्रेणी')}: <b>${T(CAT[e[6]][0], CAT[e[6]][1])}</b> · ${T('Avastha', 'अवस्था')}: <b>${T(PH[e[7]][0], PH[e[7]][1])}</b></div>
        <div>${T('Period', 'पीरियड')}: <b>${e[4]}</b> · ${grp} · ${T('Parmanu bhaar', 'परमाणु भार')}: <b>${e[3]}</b></div>
        <div class="sc-shell" title="${e[4]} electron shells" aria-label="${e[4]} electron shells">${Array.from({ length: 7 }, (_, i) => `<span class="${i < e[4] ? 'on' : ''}"></span>`).join('')}</div>
        <div class="sc-src">${T(`Period ${e[4]} = is atom me lagbhag ${e[4]} electron shell (kaksha).`, `पीरियड ${e[4]} = इस परमाणु में लगभग ${e[4]} इलेक्ट्रॉन शेल (कक्षा)।`)}</div>
        ${LATIN[e[1]] ? `<div class="sc-src">${T('Symbol Latin naam se: ', 'सिंबल लैटिन नाम से: ')}<b>${LATIN[e[1]]}</b></div>` : ''}
        ${e[8] ? `<div class="sc-src">${T('Prakriti me bahut kam ya nahi, mukhyatah lab me banaya gaya.', 'प्रकृति में बहुत कम या नहीं, मुख्यतः लैब में बनाया गया।')}</div>` : ''}
        ${e[9] ? `<p style="margin:8px 0 0">${T(e[9], '')}</p>` : ''}`;
      if (!e[9] || App.lang !== 'hi') return;
    }
    function filterEl() {
      const s = ptq.value.trim().toLowerCase(), p = +ptp.value, c = +ptc.value;
      $$('.sc-el', pt).forEach(b => { const e = EL[+b.dataset.z - 1]; const ok = (!s || e[2].toLowerCase().includes(s) || e[1].toLowerCase() === s || String(e[0]) === s) && (!p || e[4] === p) && (c < 0 || e[6] === c); b.classList.toggle('dim', !ok); });
      const note = $('#ptn', v);
      if (p) { const f = EL.filter(e => e[4] === p); note.innerHTML = T(`<b>Period ${p}</b> me ${PCOUNT[p]} tatva hain (${f[0][1]} se ${f[f.length - 1][1]} tak). Left se right chalo to dhatu se non-metal aur aakhir me noble gas aati hai. Isi row ke har atom me ${p} electron shell hain.`, `<b>पीरियड ${p}</b> में ${PCOUNT[p]} तत्व हैं (${f[0][1]} से ${f[f.length - 1][1]} तक)। बाएँ से दाएँ चलें तो धातु से अधातु और आखिर में उत्कृष्ट गैस आती है। इसी पंक्ति के हर परमाणु में ${p} इलेक्ट्रॉन शेल हैं।`); }
      else note.innerHTML = T('<b>Period</b> = table ki row (1 se 7). <b>Group</b> = column (1 se 18). Ek hi group ke tatva aapas me milte-julte swabhav rakhte hain, jaise group 18 ki noble gases kisi se jaldi pratikriya nahi karti. Period dropdown se ek row chun kar dekho.', '<b>पीरियड</b> = तालिका की पंक्ति (1 से 7)। <b>ग्रुप</b> = कॉलम (1 से 18)। एक ही ग्रुप के तत्व आपस में मिलते-जुलते स्वभाव रखते हैं, जैसे ग्रुप 18 की उत्कृष्ट गैसें किसी से जल्दी प्रतिक्रिया नहीं करतीं। पीरियड ड्रॉपडाउन से एक पंक्ति चुनकर देखें।');
    }
    pt.addEventListener('click', e => { const b = e.target.closest('.sc-el'); if (b) showEl(+b.dataset.z); });
    [ptq, ptp, ptc].forEach(x => x.addEventListener('input', filterEl)); showEl(26); filterEl();

    /* symbol game */
    const sq = $('#sq', v); let sqS = 0, sqN = 0;
    function symQ() {
      const pool = EL.slice(0, 54), t = pool[Math.floor(Math.random() * pool.length)], opts = sample(pool.filter(x => x[1] !== t[1]), 3).concat([t]).sort(() => Math.random() - .5);
      sq.innerHTML = `<div class="sc-src">${T('Sahi', 'सही')} ${sqS} / ${sqN}</div><div style="font-size:1.4rem;margin:6px 0">${T('Symbol batao', 'सिंबल बताएँ')}: <b>${t[2]}</b></div><div class="sc-opts">${opts.map(o => `<button type="button" data-s="${o[1]}">${o[1]}</button>`).join('')}</div><div id="sqf" style="margin-top:10px"></div>`;
      $$('.sc-opts button', sq).forEach(b => b.onclick = () => { sqN++; const ok = b.dataset.s === t[1]; if (ok) sqS++; $$('.sc-opts button', sq).forEach(x => x.disabled = true); $('#sqf', sq).innerHTML = `<b class="${ok ? 'sc-ok' : 'sc-myth'}">${ok ? T('Sahi!', 'सही!') : T('Sahi jawab', 'सही उत्तर') + ': ' + t[1]}</b>${LATIN[t[1]] ? ' · ' + LATIN[t[1]] : ''} <button type="button" class="btn btn-gold btn-sm" id="sqn">${T('Agla', 'अगला')}</button>`; $('#sqn', sq).onclick = symQ; });
    }
    symQ();

    /* planets */
    const orb = $('#orb', v), TY = 365.256;
    orb.innerHTML = `<rect width="400" height="400" rx="18" fill="#120b2e"/>` + PL.map(p => `<circle cx="200" cy="200" r="${p[5]}" fill="none" stroke="#4c3a8a" stroke-width="1"/>`).join('') + `<circle cx="200" cy="200" r="9" fill="#fbbf24"/>` + PL.map((p, i) => `<circle id="pl${i}" cx="${200 + p[5]}" cy="200" r="${p[6]}" fill="${p[4]}"><title>${T(p[0], p[1])}</title></circle>`).join('');
    $('#orbT', v).innerHTML = `<tr><th>${T('Grah', 'ग्रह')}</th><th>${T('Period (din)', 'पीरियड (दिन)')}</th><th>${T('Period (saal)', 'पीरियड (साल)')}</th><th>a (AU)</th><th>T² ÷ a³</th><th>${T('Chakkar abhi tak', 'चक्कर अभी तक')}</th></tr>` + PL.map((p, i) => { const ty = p[2] / TY; return `<tr><td><span class="sc-sw" style="background:${p[4]}"></span>${T(p[0], p[1])}</td><td>${p[2].toLocaleString('en-IN')}</td><td>${ty.toFixed(ty < 1 ? 3 : 2)}</td><td>${p[3]}</td><td>${(ty * ty / Math.pow(p[3], 3)).toFixed(3)}</td><td id="orc${i}">0</td></tr>`; }).join('');
    let sim = 0, run = !reduced(), spd = 120, last = 0; const orbB = $('#orbB', v);
    const setOrbB = () => orbB.textContent = run ? T('⏸ Roko', '⏸ रोकें') : T('▶ Chalao', '▶ चलाएँ');
    setOrbB(); orbB.onclick = () => { run = !run; setOrbB(); }; $('#orbS', v).onchange = e => spd = +e.target.value;
    function paintOrb() {
      PL.forEach((p, i) => { const a = 2 * Math.PI * sim / p[2], c = $('#pl' + i, orb); if (c) { c.setAttribute('cx', (200 + p[5] * Math.cos(a)).toFixed(2)); c.setAttribute('cy', (200 - p[5] * Math.sin(a)).toFixed(2)); } const t = $('#orc' + i, v); if (t) t.textContent = (sim / p[2]).toFixed(sim / p[2] < 10 ? 2 : 1); });
      $('#orbD', v).textContent = (sim / TY).toFixed(1); $('#orbN', v).textContent = (sim / PL[5][2]).toFixed(2);
    }
    paintOrb();
    function orbLoop(t) { if (!alive(orb)) return; if (run) { sim += (t - (last || t)) / 1000 * spd; paintOrb(); } last = t; requestAnimationFrame(orbLoop); }
    requestAnimationFrame(orbLoop);
    on('#dob', 'change', e => {
      const out = $('#dobo', v), d = new Date(e.target.value + 'T12:00:00'); if (isNaN(d) || d > new Date()) { out.innerHTML = ''; return; }
      const days = (Date.now() - d) / 864e5, nx = Tp => new Date(d.getTime() + Math.ceil(days / Tp) * Tp * 864e5), sat = new Date(d.getTime() + PL[5][2] * 864e5), jup = nx(PL[4][2]);
      out.innerHTML = `<div class="sc-tbl"><table class="sc-ptab"><tr><th>${T('Grah', 'ग्रह')}</th><th>${T('Aapki umar wahan', 'आपकी उम्र वहाँ')}</th></tr>${PL.map(p => `<tr><td><span class="sc-sw" style="background:${p[4]}"></span>${T(p[0], p[1])}</td><td>${(days / p[2]).toFixed(p[2] < 400 ? 1 : 2)} ${T('saal', 'साल')}</td></tr>`).join('')}</table></div>
      <div class="sc-note">${sat < new Date() ? T(`Shani ne Surya ka aapke janam ke baad pehla poora chakkar <b>${fmt(sat)}</b> ko poora kiya.`, `शनि ने आपके जन्म के बाद सूर्य का पहला पूरा चक्कर <b>${fmt(sat)}</b> को पूरा किया।`) : T(`Shani ka aapke janam ke baad pehla poora chakkar <b>${fmt(sat)}</b> ko poora hoga.`, `शनि का आपके जन्म के बाद पहला पूरा चक्कर <b>${fmt(sat)}</b> को पूरा होगा।`)} ${T(`Guru ka agla chakkar poora hone ki tareekh: <b>${fmt(jup)}</b>.`, `गुरु का अगला चक्कर पूरा होने की तारीख: <b>${fmt(jup)}</b>।`)}</div>`;
    });

    /* pendulum */
    const pdS = $('#pdS', v), pdL = $('#pdL', v), pdG = $('#pdG', v), pdB = $('#pdB', v); let pdRun = !reduced(), phi = 0, pLast = 0;
    pdS.innerHTML = `<rect width="300" height="320" rx="14" fill="#120b2e"/><line x1="110" y1="24" x2="190" y2="24" stroke="#a78bfa" stroke-width="4" stroke-linecap="round"/><line id="pdR" x1="150" y1="24" x2="150" y2="110" stroke="#e9d5ff" stroke-width="2"/><circle id="pdBob" cx="150" cy="110" r="14" fill="#fbbf24" stroke="#f97316" stroke-width="2"/>`;
    const gv = () => GR[+pdG.value][2], Tp = () => 2 * Math.PI * Math.sqrt(+pdL.value / gv());
    const setPdB = () => pdB.textContent = pdRun ? T('⏸ Roko', '⏸ रोकें') : T('▶ Chalao', '▶ चलाएँ');
    function paintPd(th) { const Lp = 30 + (+pdL.value) * 80, x = 150 + Lp * Math.sin(th), y = 24 + Lp * Math.cos(th); $('#pdR', v).setAttribute('x2', x); $('#pdR', v).setAttribute('y2', y); $('#pdBob', v).setAttribute('cx', x); $('#pdBob', v).setAttribute('cy', y); }
    function pdStats() { const t = Tp(); $('#pdLv', v).textContent = (+pdL.value).toFixed(2) + ' m'; $('#pdT', v).textContent = t.toFixed(2); $('#pdF', v).textContent = (60 / t).toFixed(1); paintPd(.2 * Math.cos(phi)); }
    pdL.oninput = pdStats; pdG.onchange = pdStats; pdB.onclick = () => { pdRun = !pdRun; setPdB(); }; setPdB(); pdStats();
    function pdLoop(t) { if (!alive(pdS)) return; if (pdRun) { phi += 2 * Math.PI * ((t - (pLast || t)) / 1000) / Tp(); paintPd(.2 * Math.cos(phi)); } pLast = t; requestAnimationFrame(pdLoop); }
    requestAnimationFrame(pdLoop);

    /* moon calculator */
    function moonCalc() {
      const val = $('#cd', v).value; if (!val) return; const [y, m, d] = val.split('-').map(Number), dt = new Date(y, m - 1, d, 12, 0), deg = phaseDeg(dt);
      drawMoon($('#cmoon', v), deg); $('#ct', v).textContent = tithiText(dt);
      const np = nextPhase(180, dt), nn = nextPhase(0, dt), ill = Math.round((1 - Math.cos(deg * Math.PI / 180)) / 2 * 100), syn = 1 / (1 / 27.321661 - 1 / 365.256363);
      $('#cs', v).innerHTML = `<div><b>${Math.round(deg)}°</b><small>${T('Surya-Chandra kon', 'सूर्य-चंद्र कोण')}</small></div><div><b>${ill}%</b><small>${T('Roshan hissa', 'रोशन हिस्सा')}</small></div><div><b>${fmt(np)}</b><small>${T('Agli Purnima', 'अगली पूर्णिमा')}</small></div><div><b>${fmt(nn)}</b><small>${T('Agli Amavasya', 'अगली अमावस्या')}</small></div>`;
      $('#cp', v).innerHTML = T(`<b>Chandra ke do periods:</b> Prithvi ke tarom ke hisaab se Chandra ka ek chakkar <b>27.32 din</b> (nakshatra wala period, 27 nakshatra). Par is dauran Prithvi bhi Surya ke gird aage badh chuki hoti hai, isliye Chandra ko wapas Surya-Prithvi ki seedh me aane (ek tithi chakra, Amavasya se Amavasya) me <b>${syn.toFixed(2)} din</b> lagte hain. Hisaab: 1 ÷ (1/27.32 − 1/365.26) = ${syn.toFixed(2)}. Isliye har tithi ka average samay lagbhag ${(syn / 30).toFixed(2)} din hai.`, `<b>चंद्र के दो पीरियड:</b> तारों के हिसाब से चंद्र का एक चक्कर <b>27.32 दिन</b> (नक्षत्र वाला पीरियड, 27 नक्षत्र)। पर इस दौरान पृथ्वी भी सूर्य के गिर्द आगे बढ़ चुकी होती है, इसलिए चंद्र को फिर सूर्य-पृथ्वी की सीध में आने (एक तिथि चक्र, अमावस्या से अमावस्या) में <b>${syn.toFixed(2)} दिन</b> लगते हैं। हिसाब: 1 ÷ (1/27.32 − 1/365.26) = ${syn.toFixed(2)}। इसलिए हर तिथि का औसत समय लगभग ${(syn / 30).toFixed(2)} दिन है।`);
    }
    on('#cd', 'input', moonCalc); moonCalc();

    /* breathing pacer */
    const brB = $('#brB', v), brC = $('#brC', v), brT = $('#brT', v); let brOn = false, brCount = 0, brStart = 0, brTimer = null, brClock = null;
    function brStop() { brOn = false; clearTimeout(brTimer); clearInterval(brClock); brB.textContent = T('Shuru karo', 'शुरू करें'); brC.classList.remove('in'); brT.textContent = T('Taiyaar', 'तैयार'); }
    function brCycle() {
      if (!brOn || !alive(brC)) { clearInterval(brClock); return; }
      const [a, b] = $('#brP', v).value.split(',').map(Number);
      brC.style.transitionDuration = a + 's'; brC.classList.add('in'); brT.textContent = T('Saans lo', 'साँस लें');
      brTimer = setTimeout(() => { if (!brOn) return; brC.style.transitionDuration = b + 's'; brC.classList.remove('in'); brT.textContent = T('Saans chhodo', 'साँस छोड़ें');
        brTimer = setTimeout(() => { brCount++; $('#brN', v).textContent = brCount; brCycle(); }, b * 1000); }, a * 1000);
    }
    brB.onclick = () => { if (brOn) { brStop(); return; } brOn = true; brCount = 0; $('#brN', v).textContent = 0; brStart = Date.now(); brB.textContent = T('Roko', 'रोकें'); brClock = setInterval(() => { if (!alive(brC)) { clearInterval(brClock); brOn = false; clearTimeout(brTimer); return; } const s = Math.floor((Date.now() - brStart) / 1000); $('#brE', v).textContent = Math.floor(s / 60) + ':' + pad(s % 60); }, 500); brCycle(); };

    /* reaction */
    const rx = $('#rxB', v); let rxS = 'idle', rxT = 0, rxTm = null; const rxAll = [];
    function rxSet(s, txt) { rxS = s; rx.className = 'sc-rx ' + s; rx.textContent = txt; }
    rx.onclick = () => {
      if (rxS === 'idle') { rxSet('wait', T('Ruko... hara hone ka intezaar', 'रुकें... हरा होने का इंतज़ार')); rxTm = setTimeout(() => { if (!alive(rx)) return; rxSet('go', T('ABHI DABAO!', 'अभी दबाएँ!')); rxT = performance.now(); }, 1500 + Math.random() * 2500); }
      else if (rxS === 'wait') { clearTimeout(rxTm); rxSet('idle', T('Bahut jaldi! Dobara koshish karo', 'बहुत जल्दी! फिर कोशिश करें')); }
      else { const ms = Math.round(performance.now() - rxT); rxAll.push(ms); const l5 = rxAll.slice(-5); $('#rxL', v).textContent = ms; $('#rxBest', v).textContent = Math.min(...rxAll); $('#rxAvg', v).textContent = Math.round(l5.reduce((a, b) => a + b, 0) / l5.length); rxSet('idle', `${ms} ms. ${T('Dobara?', 'फिर से?')}`); }
    };

    /* facts */
    let fi = Math.floor(Math.random() * FACTS.length);
    const showFact = () => { const f = FACTS[fi % FACTS.length]; $('#fxT', v).textContent = T(f[0], f[1]); $('#fxS', v).textContent = T('Source', 'स्रोत') + ': ' + f[2]; };
    showFact(); on('#fxB', 'click', () => { fi++; showFact(); });

    /* barnum */
    const rate = $('#rate', v), rv = $('#rv', v), rd = $('#rd', v);
    for (let i = 1; i <= 5; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = i; b.setAttribute('aria-label', 'Rating ' + i); b.onclick = () => {
      const o = RASHI[(RASHI.findIndex(r => r[0] === $('#rashi', v).value) + 3) % 12]; rv.innerHTML = T(`<b>Aapne ${i}/5 diya.</b> Ab sach: ye wahi paragraph hai jo <b>har rashi</b> ko dikhaya jaata hai. ${o[0]} rashi walon ko bhi bilkul yahi mila. Forer ke 1948 experiment me students ne aisi hi generic reading ko lagbhag 4.2/5 diya tha. Is asar ko Barnum (ya Forer) effect kehte hain: vague, thodi tareef wali baatein hum apne par laga lete hain.<br><br><b>Isse seekh:</b> koi bhi reading, mere ya kisi aur ki, tabhi bharose layak hai jab wo aapko aisi baat bataye jo sirf aap par lagu ho aur jise jaanch sakein.`, `<b>आपने ${i}/5 दिया।</b> अब सच: यह वही पैराग्राफ है जो <b>हर राशि</b> को दिखाया जाता है। ${o[1]} राशि वालों को भी बिलकुल यही मिला। फोरर के 1948 के प्रयोग में छात्रों ने ऐसी ही सामान्य रीडिंग को लगभग 4.2/5 दिया था। इस असर को बार्नम (या फोरर) इफेक्ट कहते हैं: अस्पष्ट, थोड़ी तारीफ वाली बातें हम अपने ऊपर लगा लेते हैं।<br><br><b>इससे सीख:</b> कोई भी रीडिंग, मेरी या किसी और की, तभी भरोसे लायक है जब वह आपको ऐसी बात बताए जो सिर्फ आप पर लागू हो और जिसे जाँचा जा सके।`); rv.classList.remove('sc-hid'); }; rate.appendChild(b); }
    on('#go', 'click', () => { rd.classList.remove('sc-hid'); rv.classList.add('sc-hid'); });

    /* quiz */
    const Q = sample(CARDS, 5), qz = $('#qz', v); let qi = 0, sc = 0;
    function showQ() {
      if (qi >= Q.length) { qz.innerHTML = `<h3 style="font-size:1.6rem">${T('Score', 'स्कोर')}: ${sc}/${Q.length}</h3><p class="muted">${T('Ab upar ke kard khol kar baaki sab bhi dekhein.', 'अब ऊपर के कार्ड खोलकर बाकी सब भी देखें।')}</p><button type="button" class="btn btn-gold btn-sm" id="re">${T('Dobara khelo', 'फिर से खेलें')}</button>`; $('#re', qz).onclick = () => { Q.splice(0, 5, ...sample(CARDS, 5)); qi = 0; sc = 0; showQ(); }; return; }
      const c = Q[qi], t = cardText(c);
      qz.innerHTML = `<div class="sc-src">${T('Sawal', 'सवाल')} ${qi + 1} / ${Q.length}</div><h3 style="margin:8px 0">${c.e} “${esc(t.n)}”</h3><div class="sc-opts" id="op"></div><div id="fb" style="margin-top:12px"></div>`;
      ['ok', 'part', 'myth'].forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = labTxt(k); b.onclick = () => { const right = k === c.l; if (right) sc++; $$('#op button', qz).forEach(x => x.disabled = true); $('#fb', qz).innerHTML = `<b class="${LAB[c.l][3]}">${right ? T('Sahi!', 'सही!') : T('Sahi jawab', 'सही उत्तर') + ': ' + labTxt(c.l)}</b><p style="margin:6px 0 10px">${esc(t.w)}</p><button type="button" class="btn btn-gold btn-sm" id="nx">${T('Agla', 'अगला')}</button>`; $('#nx', qz).onclick = () => { qi++; showQ(); }; }; $('#op', qz).appendChild(b); });
    }
    showQ();

    /* checkup */
    const ck = $('#ck', v), cv = $('#cv', v), cvDef = T('Tick karo, verdict yahan dikhega.', 'टिक करें, फैसला यहाँ दिखेगा।'); cv.textContent = cvDef;
    CHECK.forEach(c => { const l = document.createElement('label'); l.className = 'sc-hb'; l.innerHTML = `<input type="checkbox"><span>${T(c[1], c[2])}</span>`; l.firstChild.onchange = () => { let s = 0, n = 0; $$('input', ck).forEach((x, j) => { if (x.checked) { s += CHECK[j][0]; n++; } }); cv.innerHTML = !n ? cvDef : s >= 2 ? `<b class="sc-ok">✅ ${T('Bharose layak lag raha hai.', 'भरोसे लायक लग रहा है।')}</b> ${T('Phir bhi original source khud kholkar dekho.', 'फिर भी मूल स्रोत खुद खोलकर देखें।')}` : s >= 0 ? `<b class="sc-part">⚠️ ${T('Adhoora.', 'अधूरा।')}</b> ${T('Aur saboot dhoondho, tab tak pakka na maano.', 'और सबूत ढूँढें, तब तक पक्का न मानें।')}` : `<b class="sc-myth">❌ ${T('Red flags.', 'रेड फ्लैग।')}</b> ${T('Is par paisa ya bade faisle mat lo.', 'इस पर पैसा या बड़े फैसले न लें।')}`; }; ck.appendChild(l); });

    /* habits */
    const hb = $('#hb', v);
    HABITS.forEach(h => { const l = document.createElement('label'); l.className = 'sc-hb'; l.innerHTML = `<input type="checkbox"><span>${h[0]} ${T(h[1], h[2])}</span>`; l.firstChild.onchange = () => { const n = $$('input:checked', hb).length; $('#hbar', v).style.width = (n / 6 * 100) + '%'; $('#hmsg', v).textContent = n + ' / 6. ' + (n <= 2 ? T('Ek chhoti aadat se shuruaat karo.', 'एक छोटी आदत से शुरुआत करें।') : n <= 4 ? T('Accha chal raha hai!', 'अच्छा चल रहा है!') : T('Shandar routine!', 'शानदार रूटीन!')); }; hb.appendChild(l); });
  }
})();
