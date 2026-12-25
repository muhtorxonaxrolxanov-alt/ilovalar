/* Yordam: o'ng tepada doimiy sozlamalar va ? tugmasi; ? har bir ekrandagi joylarni birma-bir ko'rsatib tushuntiradi.
 * Ilova yig'ilganda: window.YAPP="tr" + shu fayl. Tugmalar matni yoki selektori bo'yicha topiladi;
 * ekranda yo'q tugma o'tkazib yuboriladi. */
(function () {
  if (window.__yordam) return; window.__yordam = 1;
  var D = {
    /* ---------- Jarvis (shaxsiy yordamchi, telefon + kompyuter) ---------- */
    jv: { t: '🔵 Jarvis', i: 'Shaxsiy ovozli yordamchingiz. Telefondan gapirasiz yoki yozasiz — kompyuter yoqiq bo\'lsa buyruq kompyuterdagi Jarvis\'ga boradi (Claude bajaradi, kompyuterda dastur va saytlarni ochadi), kompyuter o\'chiq bo\'lsa javobni bulutdagi AI (Gemini) beradi. Javobni ovoz bilan o\'qib beradi.', s: [
      { sel: '#mic', h: '🎤 Gapirish', d: 'Bosing va gapiring (o\'zbekcha). Gapirib bo\'lgach o\'zi yuboradi. Birinchi marta telefon mikrofonga ruxsat so\'raydi — «Ruxsat berish» ni bosing.' },
      { sel: '#t', h: '⌨️ Yozish', d: 'Buyruqni yozib ➤ ni bosing. Masalan: «soat nechchi», «YouTube\'ni och», «Google\'da elektr narxi qidir», «ertangi ish rejamni yoz» yoki istalgan savol.' },
      { sel: '#rej', h: '🔄 Qayerda bajariladi', d: '🟢 — kompyuter yoqiq va ulangan, ⚪ — o\'chiq. Bosing: Avto (kompyuter bo\'lsa unda, bo\'lmasa bulutda), 🖥 Kompyuter (faqat kompyuterda), 📱 Telefon (telefonda: saytlar telefonda ochiladi, javob bulutdan).' },
      { sel: '#ctl', h: '🖥 Kompyuterni boshqarish', d: 'Kompyuter ulangan bo\'lsa chiqadi. 📸 Ekranni ko\'rish — kompyuter ekranining hozirgi rasmi keladi (bosib kattalashtirasiz). 🔒 Qulflash — kompyuter qulflanadi. ⏻ O\'chirish — 1 daqiqadan keyin o\'chadi. ✋ Bekor qilish — o\'chirishni to\'xtatadi.' },
      { sel: '#wake', h: '👂 Doim tinglash', d: 'Yoqilsa, ilova ochiq turganda «Jarvis, …» deb chaqirsangiz o\'zi eshitadi. Telefon ekrani o\'chsa tinglash to\'xtaydi.' },
      { sel: '#agl', h: '🤖 Agentlar', d: 'AI Agentlar jamoasi — kosmosdagi 3D ofis: 8 ta agent (Direktor, Strateg, Ssenarist, Progrevchi, Montajer, Dizayner, Targetolog, Yuklovchi). Vazifa berasiz, Direktor uni bo\'lib beradi.' },
      { sel: '#gear', h: '⚙ Ovoz va suhbat', d: '🗣 Jarvis ovozi: «Erkak — chuqur», «Erkak — do\'stona» yoki «Ayol — iliq» — bossangiz o\'sha ovozda gapirib beradi (tirik odam ovozi, internet kerak). 💬 Suhbat rejimi (yoqiq): javobdan keyin Jarvis o\'zi yana tinglaydi — tugmani bosmasdan odam bilan gaplashgandek davom etasiz; «rahmat», «bo\'ldi» yoki «xayr» desangiz to\'xtaydi, jim tursangiz ham to\'xtaydi. 🔊/🔇 — ovozli javobni yoqish/o\'chirish.' },
      { sel: '#kir', h: '⚠️ Kirish', d: 'Kompyuterdagi Claude hisobiga kirilmagan. «Kirish» ni bossangiz kompyuterda kirish sahifasi ochiladi — kompyuter oldida bir marta kirasiz.' }] },
    'jv-j': { t: '🏢 AI Agentlar jamoasi', i: 'Vazifa berasiz — Direktor uni agentlarga bo\'lib beradi, ular bir vaqtda 3 tadan ishlaydi, oxirida Direktor xulosa yozadi. Kompyuter yoqiq bo\'lsa kompyuterdagi Claude bajaradi, o\'chiq bo\'lsa bulutda (☁️ belgisi).', s: [
      { sel: '[data-go="brief"]', h: '📋 Briefing — vazifa', d: 'Bosing, nima kerakligini yozing yoki 🎤 bilan ayting va «Yuborish» ni bosing. Masalan: «Elektrik xizmatim uchun Instagram\'da 1 oylik reklama kampaniyasi». Tayyor misollarni bossangiz ham bo\'ladi. Kamera Direktor xonasiga o\'tadi — u vazifani agentlarga bo\'lib beradi.' },
      { sel: '#cv', h: '🏢 3D ofis', d: 'Kosmosdagi ofis: har xonada bitta agent-robot ishlaydi. Barmoq bilan surib aylantirasiz, ikki barmoq bilan (kompyuterda g\'ildirak bilan) yaqinlashtirasiz. Xonani bossangiz — kamera o\'sha xonaga kiradi. Robot ishlayotganda boshini qimirlatib yozadi, ekranlari miltillaydi.' },
      { sel: '.pill', h: '🏷 Agent yorlig\'i', d: 'Xona ustidagi nom. Oxiridagi nuqta — holat: kulrang — bo\'sh, ko\'k — navbatda, sariq (miltillaydi) — ishlayapti, yashil — tayyor, qizil — xato. Bossangiz — o\'sha xonaga kirasiz.' },
      { sel: '#bar', h: '⬇️ Pastki panel', d: '«Ofis» — umumiy ko\'rinish. «📋 Briefing» — jamoaga vazifa berish (yozasiz yoki 🎤 bilan aytasiz). «🔻 Voronka» — hamma vazifalar va har agent holati, natijani «ochish». Keyin har bir agent nomi — bossangiz o\'sha xonaga kirasiz.' },
      { sel: '#dash', h: '📊 Bugun', d: 'Bugun nechta ish bajarildi, hozir nechtasi ishlayapti va navbatda, jami vazifalar, bitta ishga o\'rtacha vaqt va xatolar soni.' },
      { sel: '.acard', h: '🧑‍💼 Agent kartasi', d: 'Xonaga kirganda chiqadi: agent nechta ish bajargani, o\'rtacha vaqti, bugungi ishlari va hozir nima qilayotgani. «Kabinetni ochish» — agentning to\'liq sahifasi: samaradorlik (o\'rtacha vaqt, necha foiz bajarildi, eng tezi), hozirgi ishi, qobiliyatlari va barcha ishlari (Dizaynerda — tayyor post rasmlari). Ishni bossangiz — to\'liq natija, «📋 Nusxa» bilan nusxalaysiz.' },
      { sel: '#pcs', h: '🟢 Kompyuter holati', d: '🟢 — kompyuter ulangan, vazifani Claude bajaradi. ⚪ — o\'chiq, vazifa bulutda bajariladi va kompyuter yoqilganda unga ham o\'tadi.' },
      { sel: '[data-f]', h: '📄 Natija', d: 'Agent yozgan to\'liq natijani ochadi (matn, reja, ssenariy).' },
      { sel: '#jvl', h: '🔵 Jarvis', d: 'Ovozli yordamchiga qaytish.' }] },
    /* ---------- Nonvoyxona: rahbar ---------- */
    tr: { t: '🥖 Nonvoyxona — rahbar', i: 'Nonvoyxonaning hamma hisob-kitobi: do\'konlarga berilgan non, pul, nasiya, mashina, kassa, hodimlar va hisobot. ↔ Barmoq bilan yonga suring: o‘ngdan chapga — keyingi bo‘lim, chapdan o‘ngga — oldingi bo‘lim; bo‘limi yo‘q ichki oynada — bir qadam orqaga. «Orqaga» tugmasi ham har safar bitta qadam qaytaradi. ⟳ Tepadan pastga tortsangiz — ma‘lumot serverdan yangilanadi, turgan joyingiz o‘zgarmaydi. ✕ Yarim ekran oynani yopsangiz («Yopish», «✕» yoki tashqarisini bosish) — bitta qadam orqaga: oldingi oyna qaytadi, bosh menyuga chiqib ketmaydi.', s: [
      { x: 'Do\'konlar', h: '🏪 Do\'konlar', d: 'Har bir do\'konga qancha non berildi, qancha qaytdi, qancha pul olindi yoki nasiya qoldi — shu yerda yoziladi. Do\'konni bossangiz, uning to\'liq hisobi chiqadi.' },
      { x: 'Olma', h: '🍏 Olma do\'koni', d: 'Xalq Retail (Olma) buyurtmalari. Excel faylni tashlaysiz — ilova o\'zi «berish kerak / berildi / qoldi» deb hisoblaydi. Har do’kon yonida 📅 sana turadi: «berish kerak» — qaysi kun uchun, «berildi» — qaysi kuni nechta berilgan (bugun, kecha yoki 18.11 kabi).' },
      { sel: '.trk_b', h: '🚚 Mashinada qolgan nonlar', d: 'Har katak — bitta non turi: katta raqam hozir mashinada nechta borligi. Pastida Olmaga nechta kerakligi («kerak 390») yoki yetmasa «⚠️ 50 ta kam» qizil yoziladi. Bossangiz Mashina oynasi ochiladi.' },
      { sel: '#ol_t', h: '📦 Jami berildi', d: 'Kun, Hafta, Oy yoki Yil tanlanadi — shu vaqtda Olmaga jami va har nondan nechta berilgani chiqadi. Ustiga bossangiz do\'konlar, summa va boshqa davrlar ko\'rinadi.' },
      { sel: '#dk_del', h: "🗑 Do'konni o'chirish", d: "Do'kon kerak bo'lmasa: do'konni oching → pastdagi «⚙️ Telefon, Telegram, joylashuv, o'chirish» bo'limini oching → «🗑 Do'konni o'chirish» → «OK». Qarzi bo'lsa, qizil yozuvda summasi ko'rinadi — o'chirishdan oldin tekshiring. Do'kon faqat ro'yxatdan yo'qoladi: eski berilgan non, pul va hisobotlar saqlanadi. Xato o'chirsangiz, «➕ Yangi do'kon» ga aynan shu nomni yozing — do'kon hamma yozuvlari bilan qaytadi. Ikkinchi telefonda ham o'zi o'chadi." },
      { sel: '#dk_p', h: '💰 Olingan pul', d: "Do'kondan olingan pulni shu katakka faqat raqam bilan yozing (masalan 25000), yonidagi tanlovda 💵 Naqd yoki 💳 Karta ni belgilang va «✅ Hammasini saqlash» ni bosing. Non bermagan bo'lsangiz ham bo'ladi: non kataklarini bo'sh qoldirib, faqat pulni yozasiz — pul do'konning qarzidan ayriladi." },
      { sel: '#dk_p', h: '💚 Haq (ortiqcha olingan pul)', d: "Do'kon qarzidan ko'p pul bersa (masalan qarz 100 000, olingan 150 000), ortig'i «haq» bo'lib yoziladi: do'kon oynasida «💚 Haqqi: 50 000», ro'yxatda yashil «haq 50 000». Keyingi safar non berilganda puli avval shu haqdan ayriladi, haq tugasa qarz yoziladi." },
      { sel: '#dk_fix', h: "✏️ Adashib yozilganni tuzatish / o'chirish", d: "Shu do'konga yozilgan hamma narsa kunma-kun, soati bilan chiqadi: berilgan non, qaytgan non, olingan pul. Xato qatorni bosing → sonini yoki summasini to'g'rilab «✅ Saqlash», yoki «O'chirish» → «OK». Olingan pul o'chirilsa yoki kamaytirilsa, o'sha pul yana do'konning qarziga qaytadi." },
      { sel: '#dk_retd', h: '↩ Qaytgan non bor', d: "Do'kon non qaytarsa, shu yozuvni bosing — ochiladi va har nondan nechta qaytganini yozasiz. Qaytmagan bo'lsa ochmang. Do'konchi «Sherin patir» botidagi «📅 Oylik hisobot» va «📆 Yillik hisobot» tugmalarida berilgan, qaytgan non, to'lov va qarzini ko'radi." },
      { sel: '#sp_ask', h: '✈️ Xabar yuborilsinmi?', d: "Do'konchi hali «Sherin patir» botiga ulanmagan bo'lsa chiqadi. «📨 Havolani yuborish» ni bossangiz, uning Telegram chati ochiladi va bot havolasi yozilgan bo'ladi — faqat «Yuborish» ni bosasiz. Do'konchi START va «Raqamni ulashish» ni bosgach, har nasiya va to'lov xabari o'zi boradi." },
      { sel: '#dk_tg', h: "📞 Do'kon telefoni va «Sherin patir» boti", d: "Do'konchining raqamini yozing (+998 90 123 45 67). Non nasiyaga berilganda va qarz to'langanda shu raqamga «Sherin patir» botidan xabar boradi: nechta non, summa, to'lov va qolgan qarz. Holat: ✅ ulangan yoki ⏳ hali ulanmagan — unda «Ulanish havolasini yuborish» ni bosing." },
      { sel: '#tan_res', h: '💰 Tannarx natijasi', d: "Har bir non uchun: 1 dona necha so'mga tushadi, sotuv narxi va 1 donadan foyda (yashil — foyda, qizil — zarar). Pastdagi raqamlarni yozganingiz sari darhol yangilanadi. Sozlamalar → 💰 Tannarx." },
      { sel: '#tan_box', h: "💰 Tannarx — nima yoziladi", d: "1) 1 qop undan nechta non chiqishi (masalan 150). 2) Retseptdagi har mahsulot narxi — o'sha birlikda (1 kg tuz — 3 000). Un 1 qop narxi. 3) 1 qop uchun gaz, o'tin, svet, hodimlar qop haqi. 4) Oylik ijara va boshqa oylik xarajat hamda oyiga taxminan necha qop — ular har qopga bo'lib qo'shiladi. Faqat raqam yozing, bo'sh joysiz." },
      { sel: '#olm_past', h: "⏰ O'tgan kunlardan belgilanmagan", d: "Kecha yoki 2-3 kun oldingi buyurtmaga ✓ bosish esdan chiqqan bo'lsa, u bugungi vazifaga qo'shilmaydi — shu yerda turadi. Berilgan bo'lsa ✓ bosing (o'sha kuni berildi deb yoziladi), berilmagan bo'lsa ✗ bosing — «Haqiqatan ham bermadingizmi?» deb so'raydi va «Berilmadi» ro'yxatiga o'tadi. 3 kundan keyin ilova o'zi «berildi» qiladi." },
      { sel: '#olm_yoq', h: "❌ Berilmadi ro'yxati", d: "Oxirgi 14 kunda non berilmagan buyurtmalar. Adashib qo'shgan bo'lsangiz ↩️ ni bosing — buyurtma yana belgilanmaganlar qatoriga qaytadi." },
      { sel: '#olm_tno', h: '❌ Bugun bermayman', d: "Shu do'konga bugun non bermasangiz bosing. Tasdiqlagach, bugungi buyurtma vazifadan chiqadi va «Berilmadi» ro'yxatiga yoziladi." },
      { sel: '#olm_pshop', h: "⏰ Shu do'konning o'tgan kundagi buyurtmasi", d: "Bu do'konga oldingi kun buyurtmasi belgilanmay qolgan. Berilgan bo'lsa ✓, berilmagan bo'lsa ✗." },
      { sel: '#og_sum', h: '🚚 Guruhlarga qancha non kerak', d: 'Olma oynasining tepasida har guruh (1-bo\'lim, 2-bo\'lim) uchun hali qancha non berilishi kerakligi: jami, non turlari bo\'yicha va nechta do\'kon qolgani. Non berilgan sari kamayadi.' },
      { x: 'berilgan — sonini', h: '✏️ Berilgan — sonini o’zgartirish', d: 'Olma do’koniga oxirgi marta berilgan non (bugun yoki o’tgan kun — ilova o’zi «berildi» qilgan bo’lsa ham, sanasi yoziladi). Ko’p yoki kam yozilgan bo’lsa, sonini to’g’rilab «💾 Saqlash» ni bosing. 0 yozsangiz, o’sha non o’chadi. Toshkent va Namangan ilovasida bir xil.' },
      { x: 'Yopish', h: '✖ Yopish', d: 'Oynadagi «Yopish» bitta qadam orqaga qaytaradi: masalan do’kon oynasidan — do’konlar ro’yxatiga; oyna ichidan boshqa oyna ochilgan bo’lsa — oldingisiga (yozganlaringiz saqlanadi); eng birinchisida — oyna yopiladi. Oynaning tashqarisini yoki telefonning «Orqaga» tugmasini bossangiz ham shunday. Hodim ilovasida ham bir xil.' },
      { x: 'Adashib berilgan', h: '↩️ Adashib berilgan', d: 'Non boshqa do’konga adashib «berildi» qilingan bo’lsa, shu tugmani bosing: bugungi berilganlar bekor bo’ladi va buyurtma yana «berish kerak» ro’yxatiga qaytadi.' },
      { x: 'Namangan', h: '🏭 Namangan', d: 'Namangan ilovasi xuddi shu ilovaning o’zi, tugmalari ham, ishlashi ham bir xil. Farqi bitta: Namangan ma’lumoti Toshkent ilovasiga boradi va shu yerda (Hisobot → 🏭 Namangan) ko’rinadi. Non nomlari (Patir, Lepeshka…) Namangan’da ham Toshkentdagidek chiqadi. Hech narsa ulash shart emas: ilova Namangan bilan o‘zi ulanadi, kod so‘ralmaydi.' },
      { x: 'Mashina', h: '🚚 Mashina', d: 'Mashinaga nechta non yuklandi, do\'konlarga nechtasi berildi va mashinada nechtasi qoldi. Yetmasa ogohlantiradi. Yuklash yozilmay non berilsa, qoldiq minus bo\'ladi (masalan −50); keyin 100 ta yuklansa, 50 ta bor bo\'lib ko\'rinadi. Ikki nonvoyxona bo\'lsa, yuklashdan oldin qaysi nonvoyxonadan olinganini bosing: 1- va 2-nonvoyxona nonlari alohida jami bilan turadi. Tepadagi tugmalar — mashinada nechta non borligi: chapda boshqa non turlari (bo\'lsa), o\'rtada patir, o\'ngda yopgan non. Ustiga bossangiz shu non hisobotlari chiqadi: yuklandi / berildi / tushirildi / mashinada, qaysi vaqtda qaysi nonvoyxonadan yuklangani va qayerga tushirilgani (🗑 — o\'chirish); pastida hamma nonlar bo\'yicha 📊 Hisobot, 🚚 Yuklangan, 📥 Tushirilgan. Yozuvlar serverga boradi: boshqa telefondagi rahbar ilovasida ham 20–30 soniyada ko\'rinadi; internet bo\'lmasa keyin o\'zi yuboriladi.' },
      { sel: '#dk_loc', h: '📍 Do\'kon lokatsiyasi', d: 'Har do\'konning o\'z joyi. Oddiy do\'kon: do\'kon oynasida, telefon raqami ostida kiritiladi — do\'konda turib «📌 Shu yerdaman»ni bosasiz (telefon ruxsat so\'rasa, ruxsat bering) yoki Google/Yandex xaritadan nusxalangan havolani, «41.31, 69.24» ko\'rinishidagi sonni yoki oddiy manzilni yozasiz. Katakni bo\'shatsangiz — o\'chadi. Olma do\'koni: ko\'pining aniq nuqtasi ilovada tayyor turadi (Olma rasmiy ro\'yxatidan); yo\'g\'i yozuvi bo\'yicha qidiriladi («≈» — taxminiy), «✏️ Aniq lokatsiyani kiritish»dan aniq joyini qo\'ysangiz, o\'sha ishlatiladi. Ro\'yxatdagi 📍 ni bossangiz — shu do\'konga ilova ichida yo\'l ochiladi (nuqtasi yo\'q bo\'lsa — kiritish oynasi). Lokatsiya boshqa rahbar telefonida ham ko\'rinadi.' },
      { x: 'Ruxsatlar', h: '🔐 Ruxsatlar', d: 'Sozlamalar → «🔐 Ruxsatlar»: 📍 Joylashuv, 🎤 Mikrofon, 🔔 Bildirishnoma — ✅ berilgan yoki «Ruxsat berish» tugmasi. «✅ Hammasiga ruxsat berish» — birdaniga so\'raydi. Android ilova birinchi ochilganda ham o\'zi so\'raydi. Oldin rad etilgan bo\'lsa, telefon sozlamalari ochiladi: Ruxsatlar → Joylashuv → Ruxsat. «Yangi versiya kerak» chiqsa — yuklab, ustidan o\'rnating, ma\'lumot o\'chmaydi.' },
      { x: 'Do\'konlar joylashuvi', h: '📍 Do\'konlar joylashuvi', d: 'Sozlamalar → «📍 Do\'konlar joylashuvi»: hamma do\'kon bitta ro\'yxatda (Olma va boshqalar). ✅ — lokatsiyasi bor, ⚪ — yo\'q (ular tepada turadi). Do\'konni bossangiz, kiritish joyi ochiladi: xarita havolasi, «41.31, 69.24» yoki manzil yozasiz, yoki do\'konda turib «📌 Shu yerdaman» bosasiz — darhol saqlanadi va ikkinchi telefonga ham boradi. 🗑 — kiritganingizni o\'chiradi. Tepada qidiruv bor.' },
      { x: 'Olma tarqatish tartibi', h: '🚚 Olma tarqatish tartibi', d: 'Non qaysi do\'konga qaysi navbatda tarqatilishi: 1-bo\'lim, 2-bo\'lim va hokazo — har biri alohida guruh. Sozlamalar → «🚚 Olma tarqatish tartibi». Do\'konning raqamini tanlasangiz yoki ▲▼ bossangiz, o\'rni o\'zgaradi; o\'ngdagi ro\'yxatdan boshqa borishga o\'tkaziladi; «➕ Yangi borish» — yangi guruh; nomini ustiga yozib o\'zgartirasiz; 🗑 — guruhni o\'chiradi (do\'konlari «Boshqalar»ga o\'tadi). O\'zgarish darhol saqlanadi va ikkinchi rahbar telefonida ham ko\'rinadi. Olma ro\'yxati va «🚗 Ketdikmi?» shu tartibda chiqadi. ✓ bosilsa, do\'kon o\'z joyida «✅ berildi» bo\'ladi, ekran siljimaydi.' },
      { sel: '#go_btn', h: '🚗 Joylashuv bo\'yicha ketdikmi?', d: 'Olma ro\'yxatining eng pastida. Bossangiz 1-bo\'lim yoki 2-bo\'lim tanlanadi. Bo\'limni bossangiz, Yandex Xarita ilovasi darhol ochiladi: berilmagan do\'konlar ketma-ket belgilangan bo\'ladi. Tanlangan guruhning non BERILMAGAN do\'konlari Yandex xaritasida siz turgan joydan boshlab, siz belgilagan tartibda ketma-ket ko\'rinadi, pastida ro\'yxati turadi. Tepada katta qilib hozir boradigan do\'kon raqami, nomi va qancha non kerakligi turadi (Yandexdagi raqam bilan bir xil). «▶️ Yandex\'da yo\'lni boshlash» — Yandex ilovasi hamma do\'kon bilan ochiladi; uning ustida kichik oyna turadi: do\'kon, non soni va «✓ Berildi» (bossangiz keyingisi chiqadi; barmoq bilan surib joyini o\'zgartirasiz, matnini bossangiz ilovaga qaytadi, ✕ — yopadi). Buning uchun yangi ilova (4.2) va «🪟 Boshqa ilova ustida» ruxsati kerak (Sozlamalar → 🔐 Ruxsatlar). Do\'konga non tashlagach ✓ bosasiz: do\'kon xaritadan va ro\'yxatdan chiqadi, qizil belgi keyingisiga o\'tadi. Qatorning 📍 belgisi — faqat shu do\'konning o\'z yo\'li; 📌 — nuqtasi yo\'q, bosib belgilaysiz. Tartib Sozlamalar → «🚚 Olma tarqatish tartibi»da o\'zgaradi.' },
      { sel: '#pk_ok', h: '📌 Joyni belgilash', d: '«📌 Shu yerdaman» bosilganda Telegramdagidek xarita ochiladi: ko\'k nuqta — siz turgan joy, o\'rtadagi 📍 — belgilanadigan joy. Xaritani surib, 📍 uchini do\'kon ustiga keltiring va «✅ Shu joyni belgilash»ni bosing. 🎯 — o\'zingiz turgan joyga qaytaradi.' },
      { sel: '#nv_box', h: '🚗 Ilova ichida yo\'l', d: 'Do\'kon yonidagi 📍 bosilsa, faqat shu do\'konga yo\'l ochiladi — boshqa ilova kerak emas. Ko\'k chiziq — ko\'chalar bo\'ylab marshrut (o\'tilgan qismi kulrang), qizil mashina — siz, yurganingizda o\'zi yuradi. Tepada keyingi burilish, qolgan masofa va vaqt. Yo\'ldan chiqsangiz, marshrut qayta quriladi. Yetib borganda «🏁 Yetib keldingiz!» va «✓ Berildi» tugmasi chiqadi: bossangiz, non berilgan bo\'ladi. GPS adashsa «🏁 Yetib keldim»ni o\'zingiz bosasiz. «🎯 Men» — xarita sizga qaytadi, «🗺 Butun yo\'l» — hammasi ko\'rinadi, ✏️ — joylashuvni o\'zgartirish. Yo\'l chizish uchun internet kerak.' },
      { sel: '#dk_tg', h: '📞 Do\'kon telefoni', d: 'Har bir do\'kon oynasida, «Hammasini saqlash» tugmasi ustida. Raqamni yozasiz (masalan 90 123 45 67) — u botga yuboriladi. Keyin «✈️ Ulanish havolasini yuborish»ni bosib, do\'konchiga havolani jo\'nating: do\'konchi havolani ochib START, so\'ng «Raqamni ulashish»ni bir marta bosadi (Telegram qoidasi: bot birinchi yoza olmaydi). Shundan keyin non NASIYAGA berilganda do\'konchiga Telegramdan darhol xabar boradi: qaysi non nechta, jami summa va umumiy qarzi. Naqd yoki karta bilan to\'liq to\'langanda xabar bormaydi. ✅ — ulangan, ⏳ — hali ulanmagan, 🔕 — do\'konchi o\'chirib qo\'ygan.' },
      { x: 'Kun oxiri vaqti', h: '⏰ Kun oxiri vaqti', d: 'Xohlagan vaqtni qo\'ying: soat va daqiqa (masalan 21:35). Ilova ochiq turganda shu vaqtda kun oxiri eslatmasi chiqadi.' },
      { x: 'Tushirib qo\'yildi', h: '📥 Mashinadan tushirib qo\'yildi', d: 'Mashinadagi non nonvoyxonaga tushirilganda yozasiz: 1) qaysi nonvoyxonaga tushirildi; 2) non turi; 3) soni (faqat raqam). Tugmani bossangiz, o\'sha son «Mashinada»dan ayriladi va tepadagi «📥 Tushirilgan» ichida qaysi nonvoyxonaga tushirilgani vaqti bilan turadi. Mashinadagidan ko\'p yozsangiz, ilova avval so\'raydi. Xato bo\'lsa 🗑 bosing — non mashinaga qaytadi.' },
      { sel: '#kar_t', h: '💳 Karta savdosi', d: "Nonvoyxonada kartaga tushgan pul. Telegramdagi @CardXabarBot (Uzcard) yoki bank ilovasi (Click, Payme) xabarlaridan, yoki bank SMS idan o'zi olinadi (xabar kelgan telefonda ilova bo'lsa yetarli — summa serverga boradi, boshqa shahardagi rahbar ilovasida ham ko'rinadi): faqat KARTAGA TUSHGAN pul (pokupka, oplata, to'lov va balans hisoblanmaydi). Birinchi marta: bosing → «🔗 Ulash — SMS ga ruxsat berish» → Ruxsat berish. Ruxsat oynasi chiqmasa: ⚙️ Telefon sozlamalari → tepada o'ngdagi ⋮ → «Cheklangan sozlamalarga ruxsat berish» → Ruxsatlar → SMS → Ruxsat berish. Kartaga SMS-xabarnoma yoqilgan bo'lishi shart." },
      { sel: '#st_t', h: '📊 Statistika', d: "Bosh sahifaning eng pastida. Bosing — nonvoyxona ishi grafik va jadvalda ko'rinadi. Tepada: Kunlik (oxirgi 30 kun) / Haftalik (12 hafta) / Oylik (12 oy) / Yillik (5 yil). Ostidagi tugmalar — nimani ko'rish: 💰 Daromad (so'm), 🛒 Sotilgan non (dona, qaytgani ayirilgan), 🔥 Yopilgan non (hamirchi/yopuvchi yozgani), ↩️ Qaytgan non, 💸 Xarajat. Har ustun ustida aniq son yoziladi; baland ustun — o'sha davr ko'p. Grafik o'ngga-chapga suriladi. Ustunni (yoki jadval qatorini) bossangiz — o'sha kun/hafta/oy batafsil: jami raqamlar va har non turi bo'yicha yopildi/sotildi/qaytdi/so'm. Pastdagi 📋 Jadval — hamma davrlar raqamlari (eng yangisi tepada)." },
      { sel: '#kar_tot', h: '💳 Kartaga tushgan — jami', d: "Tepadagi Bugun / Hafta / Oy / Yil bo'yicha kartaga tushgan pul va nechta tushum. Pastda kunlar bo'yicha ro'yxat: vaqti, summasi, karta oxirgi 4 raqami. Qatorni bossangiz — bank SMS matni. ✕ — savdo bo'lmagan tushumni (masalan, uydan o'tkazilgan pul) hisobdan chiqaradi. «➕ Qo'lda yozish» — faqat raqam, masalan 25000. «💳 Kartalar» — nonvoyxonaga aloqasi yo'q kartani o'chirib qo'ying. «🔄 Hozir tekshirish» — yangi SMS larni darhol o'qiydi (o'zi ham ilova ochilganda o'qiydi)." },
      { x: 'Kassa', h: '💵 Kassa', d: 'Kun davomida kassadan olingan pullarni yozasiz. Kechqurun ilova kassa to\'g\'ri, kam yoki ortiqchaligini o\'zi hisoblaydi. Tepadagi kichik tugmalar: 💸 Olingan — har bir olingan pul va uni bekor qilish; 🧮 Hisob — kassada qancha bo‘lishi kerak; 📅 Kunlar — oxirgi 30 kun; 🏭 Filial — qaysi nonvoyxona.' },
      { x: 'Hodimlar', h: '👷 Hodimlar', d: 'Hodimlar ro\'yxati. Ismini bossangiz — lavozimi, haqi (qop / kunlik / oylik), topgani, olgani, qolgani va davomati chiqadi; shu yerda 💵 Pul berish, ✏️ Tahrirlash, 📋 Davomat yozish, O\'chirish.' },
      { sel: '#hd_add', h: '➕ Hodim qo\'shish', d: 'Ismi, lavozimi, nonvoyxonasi va haqini qanday olishi (🥣 Qopiga, 📅 Kunlik, 🗓 Oylik — bir nechtasini ham tanlash mumkin). Oylikda ertalab keladigan va kechqurun ketadigan vaqti yoziladi: kech kelsa yoki erta ketsa, kam ishlagan daqiqasi oyligidan o\'zi ayriladi (faqat rahbarda ko\'rinadi). Kirish kodi — hodim Sizning raqamingiz va shu kod bilan kiradi.' },
      { sel: '#om_bx', h: '📦 Ombordagi mahsulotlar', d: 'Har mahsulotning hozirgi qoldig\'i. Mahsulotni bossangiz — kun va soat bo\'yicha hamma tushirilganlari, kim tushirgani chiqadi. Kirimni bosib sonini to\'g\'rilash yoki o\'chirish, «✏️ Mahsulotni tahrirlash» bilan qoldiqni o\'zgartirish yoki mahsulotni o\'chirish mumkin. Hodim o\'chira olmaydi.' },
      { x: 'Ma\'lumotlarni tahrirlash', h: '✏️ Ma\'lumotlarni tahrirlash', d: 'Har bo\'lim alohida. 🏪 Do\'konlar → do\'konni bosing → soat bo\'yicha berilgan non, qaytgan non va olingan pul chiqadi → qatorni bosib sonini, summasini o\'zgartirasiz yoki o\'chirasiz. Olingan pul kamaytirilsa, farqi yana qarzga qaytadi. 📦 Ombor ham shu yerda.' },
      { x: 'Xarajat', h: '🧾 Xarajat', d: 'Kunlik xarajatlar: un, gaz, svet va boshqalar. Hisobotda foydadan ayriladi.' },
      { x: 'Non turlari', h: '🍞 Non turlari', d: 'Qanday nonlar yopilishi, narxi va retsepti (1 qop un uchun nima kerak).' },
      { x: 'Hisobot', h: '📊 Hisobot', d: 'Kun, hafta, oy bo\'yicha jami: berilgan non, olingan pul, nasiya, xarajat va foyda.' },
      { sel: '.pxl', h: '🎬 Jonli sahna', d: 'Nonvoyxonaning bugungi holati: omborga nima kirdi, hamirchi necha qop qildi, tandirda necha non yopildi, do\'konlarga qancha ketdi. Hodimlar yozgan zahoti shu yer o\'zgaradi.' },
      { sel: '#fab', h: '🎤 Ovozli yordamchi', d: 'Bosing va gapiring: «Anorga 15 ta patir berildi». Yordamchi nima qilishini ko\'rsatadi, «Ha» desangiz bajaradi.' },
      { sel: '#gear', h: '⚙ Sozlamalar', d: 'Nonvoyxona nomi, bildirishnomalar, ko\'rinish va boshqa sozlamalar.' }] },
    /* ---------- Nonvoyxona: hodim ---------- */
    th: { t: '🥖 Nonvoyxona — hodim', i: 'Hodim ilovasi: hamirchi, yopuvchi yoki sotuvchi ishini yozadi. Yozganlaringiz rahbarga o\'zi boradi. ↔ Barmoq bilan yonga suring: o‘ngdan chapga — keyingi bo‘lim, chapdan o‘ngga — oldingi bo‘lim; bo‘limi yo‘q ichki oynada — bir qadam orqaga. «Orqaga» tugmasi ham har safar bitta qadam qaytaradi. ⟳ Tepadan pastga tortsangiz — ma‘lumot serverdan yangilanadi, turgan joyingiz o‘zgarmaydi. ✕ Yarim ekran oynani yopsangiz («Yopish», «✕» yoki tashqarisini bosish) — bitta qadam orqaga: oldingi oyna qaytadi, bosh menyuga chiqib ketmaydi.', s: [
      { sel: '#ph', h: '📱 Rahbar raqami', d: 'Birinchi marta: rahbaringizning telefon raqamini yozing (o\'zingiznikini emas).' },
      { sel: '#cd2', h: '🔑 Kod', d: 'Rahbar Sizga bergan shaxsiy kodni yozing va «Kirish» ni bosing.' },
      { x: 'Hamir', h: '🥣 Hamir', d: 'Hamirchi: nechta qop hamir qilganingizni yozasiz. Vazifa bajarilsa salyut chiqadi.' },
      { x: 'tandir', h: '🔥 Tandirlar', d: 'Yopuvchi: har tandirda nechta non yopilganini yozasiz (1-tandir, 2-tandir…).' },
      { sel: '#om_new', h: '➕ Yangi mahsulot qo‘shish', d: 'Omborda yo‘q mahsulotni qo‘shadi. Bosilsa oyna ochiladi: nomi, birligi (kg, litr, dona) va hozirgi miqdori (raqam), keyin «Qo‘shish».' },
      { x: 'Davomat', h: '📋 Davomat', d: 'Faqat oylik ishlaydigan hodimlar. Ismini bosib, kelgan va ketgan vaqtini yozasiz (🕒 Hozir — hozirgi vaqtni qo\'yadi) yoki «❌ Kelmadi». O\'tgan kun uchun sanani almashtiring.' },
      { x: 'Yuborish', h: '📤 Yuborish', d: 'Internet bo\'lmasa yozuvlar telefonda saqlanadi. Internet kelganda o\'zi yoki shu tugma bilan rahbarga ketadi.' }] },
    /* ---------- Hisob-kitob ---------- */
    'hk-i': { t: '⚡ Hisob-kitob', i: 'Usta uchun: obyektlar, qilingan ishlar, olingan pul, shogirtlar va hisobot. ↔ Barmoq bilan yonga suring: o‘ngdan chapga — keyingi bo‘lim, chapdan o‘ngga — oldingi bo‘lim; bo‘limi yo‘q ichki oynada — bir qadam orqaga. «Orqaga» tugmasi ham har safar bitta qadam qaytaradi. ⟳ Tepadan pastga tortsangiz — ma‘lumot serverdan yangilanadi, turgan joyingiz o‘zgarmaydi. ✕ Yarim ekran oynani yopsangiz («Yopish», «✕» yoki tashqarisini bosish) — bitta qadam orqaga: oldingi oyna qaytadi, bosh menyuga chiqib ketmaydi.', s: [
      { x: 'Shit sxemasi', h: '📐 Shit sxemasi', d: 'Shitni haqiqiy avtomatlar bilan yig\'ib, narxini hisoblaydi.' },
      { x: 'Santexnika', h: '🚿 Santexnika sxemasi', d: 'Qozonxona, kollektor va quvurlar bilan sxema va narx.' },
      { x: 'Hisob-kitob', h: '🧾 Hisob-kitob', d: 'Asosiy bo\'lim: obyektlar, ishlar, pullar, shogirtlar.' },
      { sel: '#payb', h: '💳 To\'lov', d: 'Obunani uzaytirish: tarifni tanlab, kartaga o\'tkazasiz va chek rasmini yuborasiz.' },
      { sel: '#prof', h: '👤 Profil', d: 'Sohangiz, parolni o\'zgartirish va ilovadan chiqish.' }] },
    'hk-h': { t: '🧾 Hisob-kitob', i: 'Obyektlar, shogirtlar va hisobot. Hamma yozuv bulutga o\'zi saqlanadi. ↔ Barmoq bilan yonga suring: o‘ngdan chapga — keyingi bo‘lim, chapdan o‘ngga — oldingi bo‘lim; bo‘limi yo‘q ichki oynada — bir qadam orqaga. «Orqaga» tugmasi ham har safar bitta qadam qaytaradi. ⟳ Tepadan pastga tortsangiz — ma‘lumot serverdan yangilanadi, turgan joyingiz o‘zgarmaydi. ✕ Yarim ekran oynani yopsangiz («Yopish», «✕» yoki tashqarisini bosish) — bitta qadam orqaga: oldingi oyna qaytadi, bosh menyuga chiqib ketmaydi.', s: [
      { sel: '#hkuib', h: '📢 E‘lon', d: 'Ilova egasining e‘loni (tepada). O‘qib bo‘lgach chapdagi ✕ ni bosing — shu e‘lon boshqa chiqmaydi. Ilova ranglari va foni ham ba‘zan ega tomonidan hamma uchun yangilanadi; o‘zingiz tanlagan rang (⚙ → Ko‘rinish) baribir ustun turadi.' },
      { sel: '#t1', h: '🏗 Obyektlar', d: 'Ish qilayotgan joylaringiz. Obyektni bossangiz: qilingan ishlar va olingan pullar.' },
      { sel: '#oq', h: '🔍 Qidiruv', d: 'Obyektni nomi, mijoz ismi yoki raqami bo\'yicha tez topish.' },
      { sel: '#addBtn', h: '➕ Qo\'shish', d: 'Yangi obyekt (yoki Shogirtlar bo\'limida — yangi shogird) qo\'shish.' },
      { sel: '#hkSum', h: '💼 Obyekt hisobi', d: 'Tepada katta: jami summa, olingan pul va qolgan pul. Pastda bo‘limlar — 🔧 Ishlar, 💵 Olingan pullar, 🛒 Bozorlik, 💸 O‘z xarajatlarim: bir bossangiz ochiladi, yana bossangiz yopiladi.' },
      { sel: '[data-a="plus"]', h: '＋ Qo‘shish', d: 'Obyekt ichida pastdagi ＋ ni bosing: 🔧 Ish (🔌 Tochka, ⚡ Shit yig‘ish, 🛠 Boshqa ish — nechta va bittasi necha pul), 🛒 Bozorlik (mijoz to‘laydi — mijoz hisobiga qo‘shiladi), 💸 O‘z xarajatim (🍽 Obed, 🛍 Bozordan o‘zimga, 🚕 Yo‘l, 🧱 Material, 📦 Boshqa — mijozga ko‘rinmaydi).' },
      { sel: '[data-a="client"]', h: '👁 Mijozga ko‘rsatish', d: 'Mijoz ko‘radigan qisqa hisob: tepada jami summa, olingan va qolgan pul katta; pastda olingan pullar (sana, nima uchun), ishlar jadvali (nomi, soni, narxi, jami), bozorlik ro‘yxati va oxirida jami hisob-kitob. «Ulashish» endi mijozga HAVOLA va qisqa yozuv yuboradi.' },
      { sel: '[data-a="mt"]', h: '🏠 Montaj, shit, 3D · mijoz sahifasi', d: 'Mijoz sahifasida «🔊 Hisob-kitobni ovoz bilan tushuntirish» tugmasi bor: mijoz bossa, o‘zbekcha ovoz har bo‘limni (ishlar, bozorlik, obed, olingan pullar, jami hisob-kitob, qolgan) summalarni aytmasdan tushuntiradi, gapirilayotgan qism sariq ramkada belgilanadi, ro‘yxat ochilmaydi — «ustiga bossangiz ochiladi» deydi. Tugma mijoz e’tiborini tortish uchun yonib, qimirlab turadi. Sahifa ranglari «60/30/10» qoidasida: 60% och fon, 30% to‘q ko‘k (sarlavha, matn), 10% to‘q sariq — faqat bosiladigan asosiy tugmalar va «Qolgan» pul, shuning uchun mijoz nimani bosishni darhol ko‘radi. «Usta haqida» bo‘limida mijoz «📩 Ustaga murojaat» (ish turini tanlab, Telegram yoki SMS orqali sizga tayyor xabar yuboradi) va «📤 Ustani tanishlarga tavsiya qilish» (faqat ismingiz va raqamingiz ketadi) tugmalarini ko‘radi. Bu yerda: ⚡ shit rasmi — 🤖 avtomatlarni o‘zi topadi, siz faqat qaysi avtomat qayerga ketganini yozasiz; 📐 shit sxemasi (3D); 🧱 xonalar — har devorni rasmga olib, 4 burchagini belgilaysiz va kabel yo‘lini barmoq bilan chizasiz (o‘lchamlar sm da o‘zi chiqadi, 3D xona yig‘iladi); 📝 kelishuv; 👷 men haqimda — rasmlar va 🎬 videolar (telefondan 20 MB gacha yoki YouTube/Instagram havolasi). «📤 Mijozga yuborish» — mijozga bitta havola va qisqa yozuv ketadi. Havola darhol 💰 Hisob-kitob bo‘limida ochiladi (bozorlik ro‘yxati qisqa, bosilsa ochiladi); 🏠 3D va montaj — avval ro‘yxat: ⚡ Shit va xonalar, bosilganda devor rasmlari o‘lchamlari bilan, eng pastda 3D; 👷 Usta haqida — rasmlar va videolar. Havola bir marta yuboriladi: keyin ilovada nima o‘zgartirsangiz (pul, ish, kabel), mijozning sahifasi o‘zi yangilanadi.' },
      { sel: '[data-a="mt"]', h: '📐 Uy chizmasi → 3D', d: '«🏠 Montaj» ichida «📐 Uy chizmasi → 3D» → «+ Yangi chizma». ✏️ Chizish — barmoqni bosib, surib, qo‘yib yuborsangiz bitta devor chiziladi; keyingisini oldingisining uchidan boshlang — burchaklar o‘zi ulanadi, 90° o‘zi tekislanadi, ichki devorni devor o‘rtasidan boshlasa bo‘ladi. Ikki barmoq — surish/kattalashtirish. 🚪 Eshik / 🪟 Deraza — devor ustiga bosing, eni, bo‘yi, poldan balandligini yozasiz. 🧱 Rigel — ustun, shiftdagi to‘sin yoki burchakda chiqib turgan joy: devor yonini bosing, eni, devordan chiqishi (masalan 5 sm), bo‘yi, poldan balandligi. 📏 O‘lchash — ilova devorlarni birma-bir to‘q sariq qilib ko‘rsatadi: xona ichidan burchakdan burchakkacha o‘lchab sm da yozasiz (5 yoki 412,5 ham bo‘ladi), qalinligini ham (bo‘sh qolsa umumiy) → chizma o‘lchovlarga qarab o‘zi to‘g‘rilanadi, devor qalinligi burchaklarda hisobga olinadi, kichik do‘ngliklar ham aniq chiqadi; oxirida shift balandligi. Shiftdan o‘tgan to‘sin — 🧱 Rigel da barmoq bilan bir devordan ikkinchisigacha chizasiz, eni va shiftdan qancha pastga tushganini yozasiz. 📷 Rasm — devorni bosing (devor rasmi) yoki xona o‘rtasini bosing (shift/patalok rasmi) → «📷 Kamera» yoki «🖼 Galereya» → sxemadagi 1–4 raqamli burchaklarni rasmda belgilaysiz → rasm to‘g‘rilanib 3D ga yopishadi. Uzun devor/shift (masalan 6 m) bitta rasmga sig‘masa — 2–3 bo‘lib oling: chegaraga belgi qo‘yib, «chetidan … gacha» ni yozasiz (↔ — devorning boshqa tomoni). 〰 Kabel — devorni yoki xona o‘rtasini (shift) bosing: kabel turini tanlab, burilish nuqtalarini bosasiz (to‘g‘ri chiziqqa, chetga o‘zi yopishadi), «✓ Kabel tugadi»; 🔌 rozetka, 💡 viklyuchatel, 🔆 chiroq, 📦 quti joyini bosasiz. Har bo‘lak uzunligi sm da, jami kabel turi bo‘yicha metrda (+10% zaxira), 3D da rangli chiziq. 📱 Kamera bilan o‘lchash (✏️ Chizish ichida) — Chrome’da kamera ochiladi: pol burchaklarini birma-bir «➕ Burchak», «✓ Xona yopildi», keyin shift burchagiga qarab «✓ Balandlik» → «📋 Nusxalash», ilovaga qaytib «📥 Kamera natijasini qo‘yish» — xona o‘lchamlari bilan o‘zi chiziladi (aniqlik ±1–3 sm, kerak bo‘lsa 📏 bilan tuzatasiz). 📋 Hisobot — har xona: maydoni, har devor o‘lchami, eshik/derazalar, rasmlar, to‘sinlar, kabellar uzunligi. Yopiq xonalar o‘zi topiladi (maydoni m² da). 🧊 3D — devorlar (har birining qalinligi), eshik, deraza, rigellar, devor rasmlari, parket pol va shift; ⬜ shiftni ko‘rsatish, 🚶 ichidan ko‘rish. ✋ Tanlash — devor/nuqta/eshikni tuzatish yoki o‘chirish. ↶ — oxirgi ishni qaytarish.' },
      { sel: '[data-a="mt"]', h: '🚶 3D ichida yurib kabel chizish', d: 'Uy chizmasida «🧊 3D» → «🚶 Ichiga kirish · kabel chizish». O‘ngdagi doira bilan xona ichida yurasiz (kompyuterda W A S D), ekranni surib atrofga qaraysiz; devordan o‘tib ketmaysiz, eshikdan o‘tasiz. Chapdagi panel: 👁 ko‘rish rejimi — oddiy, 🧱 qora suvoq (g‘isht, beton — kabel qayerdan yurishini ko‘rish uchun) yoki ✨ golografik (kabellar yorqin). 〰 kabel turini tanlang (3×2.5, 3×1.5, internet…) va devor yoki shiftni bosing — har bosgan joy nuqta bo‘ladi, chiziq o‘zi to‘g‘ri (gorizontal/vertikal) tekislanadi, uzunligi metrda yozilib boradi. Boshqa devorni bossangiz kabel burchakdan, shiftni bossangiz devor tepasidan ulanib davom etadi. «✓ Kabelni tugatish» — tugatadi. 🔌 — rozetka (o‘zi ~30 sm ga), viklyuchatel (~90 sm), chiroq, quti qo‘yish. ↶ — oxirgisini bekor qilish, ⤢ — butun ekran, 🦅 — tepadan ko‘rish. Hammasi chizmaga saqlanadi va hisobotdagi jami kabelga qo‘shiladi.' },
      { sel: '[data-a="mt"]', h: '📱 AR: devorga qaratib xona, kabel va mijoz uchun QR', d: 'Obyekt → «🎥 3D skan · 🏠 Montaj…» → «+ Yangi chizma» (yoki chizma) → «📡 Skan» → «📱 AR: devorga qaratib xona + kabel». Chrome‘da kamera ochiladi (Android, «Google Play Services for AR» kerak). 1) Polga qarating → «✓ Pol». 2) Har devorga to‘g‘ri qarab «➕ Devor» — 4 ta devor bosilsa to‘rtburchak xona o‘lchami bilan chiqadi. 3) Shift burchagiga qarab «✓ Balandlik». 4) «〰 Kabel» → nuqtama-nuqta «➕ Nuqta» (tik/yotiq o‘zi to‘g‘rilanadi, devordan shiftga o‘tsa burchakdan aylanadi), «🔌» rozetka/viklyuchatel, «📌 QR joyi» (QR yopishtiriladigan joy, masalan shit yonida) → «💾 Saqlash» → «📋 Ilovaga o‘tkazish». Ilovaga qaytib «📥 AR natijasini qo‘yish» — xona 3D da kabellari bilan. «🔳 Mijoz uchun QR» → chop etib belgilangan joyga yopishtiring. Mijoz QR ni skanerlab, QR ga qaratadi — kabellar devorda haqiqiy joyida ko‘rinadi, yaqinlashsa «Kabelgacha 12 sm» deb ogohlantiradi.' },
      { sel: '[data-a="mt"]', h: '🎥 Xonani video bilan skanerlash (ilovaning o‘zida)', d: '«📐 Uy chizmasi» → «📡 Skan» → «🎥 Xonani video bilan skanerlash». Kamera video rejimida ochiladi (● REC). Xona o‘rtasida turib telefonni tik ushlang va sekin atrofga aylaning — ilova videodan kadrlarni o‘zi oladi, oq nuqtalar yashil bo‘ladi. Keyin tepaga (shift) va pastga (pol) qarab yana aylaning. «✓ Tayyor» bosing. Xona chizilmagan bo‘lsa, eni-bo‘yi-balandligini so‘raydi; bir nechta xona bo‘lsa — qaysi xonada turganingizni. Shundan keyin 3D xona devorlari, rigellari, poli va shifti haqiqiy rasm bilan chiqadi; «🚶 Ichiga kirish» bilan ichida yurib kabel, rozetka chizasiz. Rasm devorga to‘g‘ri tushmasa — 3D pastida «↻ Burish» ni surib eshik/derazani joyiga keltiring, «Kamera balandligi» — telefonni qancha balandda ushlagansiz.' },
      { sel: '[data-a="mt"]', h: '📡 Obyektni skanerlab, haqiqiy 3D da montaj', d: 'Yangi obyektga borganda: telefonga bepul «Scaniverse» ilovasini o‘rnating → «+» → Mesh rejimi, Area/Large → xona bo‘ylab sekin aylanib pol, devorlar, rigellar va shiftni suratga oling → Process → Share/Export → GLB. Keyin «📐 Uy chizmasi» → «📡 Skan» → «📥 Skan faylini qo‘yish» → «🧊 Ochish · montaj». Xona haqiqiy rasmi bilan 3D bo‘lib chiqadi: tepadan qo‘g‘irchoq uydek (shifti ochiq) ko‘rasiz, 🚶 bilan ichiga kirib yurasiz. 〰 — kabel turini tanlab, kabel o‘tadigan joylarni bosasiz (tik/yotiq o‘zi tekislanadi, uzunligi metrda), 🔌 — rozetka/viklyuchatel/chiroq (poldan balandligi o‘zi yoziladi), 📏 — ikki nuqta orasini o‘lchash (rigel, oraliq), ↻ — skan yotib qolsa tik qilish, ↶ — bekor qilish. Kabellar hisobotdagi jami kabelga qo‘shiladi.' },
      { sel: '#wkSum', h: '👷 Shogirdlar jami', d: 'Hamma shogird: jami ishlagani, bergan pulingiz va berishingiz kerak bo‘lgan pul.' },
      { sel: '.card.wk', h: '👷 Shogird kartochkasi', d: 'Har shogird: ishlagani, berganingiz, berishingiz kerak — katta. «💰 Bergan pullarim» va «📅 Ish kunlari» — bosganda ochiladi.' },
      { sel: '[data-a="addrecv"]', h: '💵 Olingan pul', d: 'Mijozdan olingan pulni yozasiz (nima uchunligini ham yozsa bo‘ladi, masalan: avans). Keyin mijozga chek yuborish taklif qilinadi.' },
      { sel: '#t5', h: '📅 Reja', d: 'Ishlaringizni oldindan rejalaysiz va eslatma olasiz. «+ Reja / eslatma» ni bosing: nima ish, qaysi kuni, kunning qaysi vaqtida (Ertalab 09:00, Tushgacha 11:00, Tushdan keyin 14:00, Kechqurun 18:00 yoki aniq soat), qaysi obyektda (ro’yxatdan tanlanadi) va qachon eslatsin — o’sha kuni 1 soat oldin, 1 kun oldin (kechqurun 19:00 da), 2 yoki 3 kun oldin. Android ilovada eslatma ilova yopiq bo’lsa ham telefonning o’zida — ekran tepasida, ovoz va titrash bilan chiqadi (budilnikdek; telefon o’chib-yonsa ham saqlanadi). Brauzerda ochilgan bo’lsa — Telegramga keladi (@muhtorxon_hisob_bot). «Takrorlansin» — har kuni yoki har hafta. Ishni qilib bo’lgach ⬜ ni bosing — ✅ bo’ladi.' },
      { sel: '[data-rm="plan"]', h: '🗓 Ertangi kunni rejalash', d: 'Kechqurun ertangi ishlarni birma-bir yozib chiqasiz: sana o’zi ertaga bo’ladi. Har biriga vaqt va obyekt tanlang. Ertasi kuni har ishdan 1 soat oldin Telegramga «⏰ Bugun — …» xabari keladi.' },
      { sel: '[data-rm="v"]', h: 'Bugun · Ertaga · Keyingi · Bajarilgan', d: 'Rejalarni ko’rish: «Bugun» — bugungi ishlar (o’tib ketgan, bajarilmaganlari ham tepada qizil sarlavha bilan), «Ertaga» — ertangi, «Keyingi» — 30 kungacha kun-kun bo’lib, «Bajarilgan» — oxirgi 7 kunda ✅ qilinganlar. Ishni bosing — tahrirlash yoki 🗑 o’chirish.' },
      { sel: '#t4', h: '💸 Xarajatlar', d: 'Rasxodlaringizni yozib borasiz. Obyektni (yoki «📦 Umumiy») bosing, turini tanlang — 🧱 Material, 🚕 Yo’l, 🍽 Ovqat, 🔧 Asbob, 👷 Usta, 📦 Boshqa — summani yozib «Saqlash». Xarajat obyekt sahifasida, Hisobotda va «O’zimga qolgan»da hisoblanadi. Mijozga ko’rsatiladigan hisobda chiqmaydi.' },
      { sel: '#t4', h: '🧾 Kim beradi?', d: 'Obyektga har qanday xarajat yoki bozorlik yozganingizdan keyin ilova so‘raydi: «🧾 Mijoz beradi» yoki «💼 O‘zimdan». «Mijoz beradi» ni bossangiz, summa mijoz to‘laydigan pulga qo‘shiladi va mijozga ko‘rsatiladigan hisobda chiqadi — nima uchunligi bilan: masalan «🍽 Obed uchun — 40 000 so‘m», «🚕 Yo‘l (transport) uchun — 30 000 so‘m» (mijoz sahifasi, xabar matni va rasmda alohida «💸 Xarajatlar» bo‘limi). «O‘zimdan» — o‘z xarajatingiz, mijozga ko‘rinmaydi. Keyin o‘zgartirmoqchi bo‘lsangiz, yozuv ostidagi «🧾 / 💼 ⇄» tugmasini bosing.' },
      { sel: '.bzbig', h: '🛒 Bozordan olingan tovarlar', d: 'Bozordan material olsangiz shu yerga yozasiz. Bosing → «📷 Rasmga olish» (chek, nakladnoy yoki qo‘lda yozilgan qog‘oz) — sun’iy intellekt rasmni o‘qib, har bir tovarni nomi, soni va 1 dona narxi bilan ro‘yxat qiladi, summani o‘zi hisoblaydi (10–30 soniya). «🖼 Rasm tanlash» — galereyadagi rasm (bir nechtasini birdan tanlasa bo‘ladi). «✍️ Matndan» — har qatorga bitta tovar yozasiz, masalan «rozetka 5 ta 25 ming». Ro‘yxatni tekshiring: noto‘g‘ri bo‘lsa katakni bosib to‘g‘rilang, «✕» — qatorni o‘chirish, «+ Qator qo‘shish» — qo‘lda qo‘shish. Narxi yozilmagan tovar qizil ramkada. Oxirida «✓ Saqlash». Olingan rasm ham saqlanadi: mijozga yuborilgan havolada bozorlik ro‘yxati tagida «📷 Haqiqiy rasmi» chiqadi — mijoz bossa, siz rasmga olgan ro‘yxatni ko‘radi. Keraksiz rasmni «✕» bilan olib tashlaysiz.' },
      { sel: '.bzmz', h: '🏠 Mijoz to‘laydi', d: 'Belgi qo‘yilgan bo‘lsa (odatda shunday), bozor ro‘yxati uy egasiga yuboriladigan hisobda («Mijozga ko‘rsatish», rasm va matn) alohida «🛒 Bozordan olingan tovarlar» bo‘limi bo‘lib chiqadi: har bir tovar, soni, narxi va «Bozor jami». Bu summa «Jami narx» va «Qolgan pul»ga qo‘shiladi. Belgini olib tashlasangiz — faqat o‘zingizning xarajatingiz bo‘lib qoladi.' },
      { sel: '[data-ecat]', h: '⚡ Tez yozish', d: 'Turini bosing — oyna o’sha tur bilan ochiladi, faqat summani yozasiz. Noto’g’ri yozilganini ✕ bilan o’chirasiz.' },
      { sel: '#t2', h: '👷 Shogirtlar', d: 'Shogirtlar: kunlik haqi, ishlagan kunlari, berilgan pul va qarz. «📤 Ilovaga taklif» bilan shogirdga havola yuborasiz.' },
      { sel: '[data-cinv]', h: '📤 Ilovaga taklif', d: 'Shogirdga havola yuboradi. U havolani ochib, parol qo\'yadi va obyektlaringizda «ishladim» deb yoza oladi.' },
      { sel: '[data-cinv]', h: '🔔 Shogirdga kunlik eslatma', d: 'Shogird bir kuni ish kunini ilovaga yozmasa, kechqurun soat 20:00 dan keyin bot unga Telegramda «ishlagan kuningizni yozmadingiz» deb yozadi. Buning uchun shogird o‘z ilovasida «✈️ Botga ulanish» ni bosib, botda «📱 Raqamni ulashish» ni bosadi (bir marta).' },
      { sel: '#t3', h: '📊 Hisobot', d: 'Jami olingan pul, mijozlardan qolgan qarz, shogirtlarga berilgan pul va qarz, obyektlar bo\'yicha shogirdlar.' },
      { sel: '[data-a="gear"]', h: '⚙ Sozlamalar', d: 'Profil, ilova nomi va belgisi, ko\'rinish, zaxira nusxa.' }] },
    'hk-sg': { t: '👷 Shogird', i: 'Ustangizning obyektlarida ishlagan kunlaringizni yozasiz. Ustangiz ham ko\'radi. ↔ Barmoq bilan yonga suring: o‘ngdan chapga — keyingi bo‘lim, chapdan o‘ngga — oldingi bo‘lim; bo‘limi yo‘q ichki oynada — bir qadam orqaga. «Orqaga» tugmasi ham har safar bitta qadam qaytaradi. ⟳ Tepadan pastga tortsangiz — ma‘lumot serverdan yangilanadi, turgan joyingiz o‘zgarmaydi. ✕ Yarim ekran oynani yopsangiz («Yopish», «✕» yoki tashqarisini bosish) — bitta qadam orqaga: oldingi oyna qaytadi, bosh menyuga chiqib ketmaydi.', s: [
      { sel: '#sgSum', h: '💼 Hisobim', d: 'Tepada: jami ishlagan pulingiz, olgan pulingiz va olishingiz kerak bo‘lgan pul.' },
      { sel: '#fP', h: '💰 Olgan pullarim', d: 'Bir bossangiz ro‘yxat ochiladi, yana bossangiz yopiladi.' },
      { sel: '#fD', h: '📅 Ish kunlarim', d: 'Qaysi kuni qaysi obyektda necha kun ishlaganingiz. Bir bossangiz ochiladi, yana bossangiz yopiladi.' },
      { sel: '#sgW', h: '🏗 Ishladim', d: 'Bosing → obyektni tanlang → 0.5, 0.75 yoki 1 kun → «✅ Ishladim». Kunlik haqingiz shu yerda ko‘rinadi. Bir kunda bitta obyektga bir marta yoziladi; boshqa obyektda ham ishlasangiz (masalan 0.5 + 0.5) — kun jami 1 dan oshmaydi.' },
      { sel: '#sgTg', h: '🔔 Eslatma olish', d: '«✈️ Botga ulanish» → botda «📱 Raqamni ulashish». Shundan keyin ish kuningizni yozishni unutsangiz, kechqurun Telegramga eslatma keladi. Bu tugma ⚙ Sozlamalar → Akkaunt‘da ham bor.' },
      { sel: '#pulb', h: '💸 Pul oldim', d: 'Ustangizdan pul olsangiz, summani yozasiz — darhol hisobingizga qo‘shiladi.' },
      { sel: '#yrdg', h: '⚙ Sozlamalar', d: 'Fon rangi, yozuv kattaligi va akkaunt.' }] },
    gate: { t: '🔐 Kirish', i: 'Birinchi marta «Ro\'yxatdan o\'tish», keyingi safar «Kirish» (raqam va parol). ↔ Barmoq bilan yonga suring: o‘ngdan chapga — keyingi bo‘lim, chapdan o‘ngga — oldingi bo‘lim; bo‘limi yo‘q ichki oynada — bir qadam orqaga. «Orqaga» tugmasi ham har safar bitta qadam qaytaradi. ⟳ Tepadan pastga tortsangiz — ma‘lumot serverdan yangilanadi, turgan joyingiz o‘zgarmaydi. ✕ Yarim ekran oynani yopsangiz («Yopish», «✕» yoki tashqarisini bosish) — bitta qadam orqaga: oldingi oyna qaytadi, bosh menyuga chiqib ketmaydi.', s: [
      { sel: '#tL', h: 'Kirish', d: 'Oldin ro\'yxatdan o\'tgan bo\'lsangiz: telefon raqam va parol.' },
      { sel: '#tR', h: 'Ro\'yxatdan o\'tish', d: 'Birinchi marta shu yerni bosing.' },
      { sel: '#forgot', h: 'Parolni unutdim', d: 'Telegramga kod keladi, u bilan yangi parol qo\'yasiz.' },
      { sel: '#toJoin', h: '🤝 Taklif kodi', d: 'Ustangiz taklif qilgan bo\'lsa, shu yerga taklif kodini yozasiz.' },
      { sel: '#rp1', h: '🛡 Parol kuchi', d: 'Parol yozayotganda ostidagi chiziq rangi kuchini ko\'rsatadi: qizil — juda oddiy, sariq — zaif, yashil — kuchli. 1234, 0000, telefon raqamingiz kabi oddiy parol bilan tugmani bossangiz — u «otib tashlanadi». Eng yaxshisi 3–4 so\'zli parol: masalan «oq mushuk 7 olma».' }] },
    /* ---------- Elektr Do'kon ---------- */
    em: { t: '💡 Elektr Do\'kon', i: 'Tovarlarni ko\'rib, savatchaga solib, buyurtma berasiz. Do\'kon manzilingizga olib boradi. 🤖 Do‘kon botida: «📱 Raqamni yuborish» tugmasini bosasiz (qo‘lda yozilgan raqam o‘tmaydi), birinchi marta bot ismingiz, do‘kon nomi, 📍 joylashuvingiz va manzilingizni so‘raydi — keyin «🛒 Do‘konni ochish». ↔ Barmoq bilan yonga suring: o‘ngdan chapga — keyingi bo‘lim, chapdan o‘ngga — oldingi bo‘lim; bo‘limi yo‘q ichki oynada — bir qadam orqaga. «Orqaga» tugmasi ham har safar bitta qadam qaytaradi. ⟳ Tepadan pastga tortsangiz — ma‘lumot serverdan yangilanadi, turgan joyingiz o‘zgarmaydi. ✕ Yarim ekran oynani yopsangiz («Yopish», «✕» yoki tashqarisini bosish) — bitta qadam orqaga: oldingi oyna qaytadi, bosh menyuga chiqib ketmaydi. 💬 Botda «Sotuvchiga murojaat» yoki «✍️ Javob yozish» bosilsa, avval «yozasizmi?» deb so‘raydi: ✅ Ha yoki ❌ Bekor qilish (bossangiz tugmalar yo‘qoladi). 1 daqiqada tasdiqlamasangiz yoki yozmasangiz o‘zi bekor bo‘ladi. Tugma bosmay yozsangiz — bot o‘zi javob beradi.', s: [
      { x: 'Ro\'yxatdan o\'tish', h: 'Ro\'yxatdan o\'tish', d: 'Birinchi marta: raqam va parol. Bepul.' },
      { x: 'Kirish', h: 'Kirish', d: 'Keyingi safar: raqam va parol. Parolni unutsangiz — kod bilan tiklanadi.' },
      { sel: 'input[type=search],input[placeholder*="idir"]', h: '🔍 Qidiruv', d: 'Tovar nomini yozing (masalan «kabel»). Xato yozsangiz ham topadi.' },
      { sel: '.add', h: '➕ Savatga', d: 'Tovar yonidagi shu tugma uni savatchaga soladi. Yana bossangiz soni ko\'payadi. «Tanlash ›» yozilgan tovarning turi yoki o\'lchami (masalan 100W, 150W) bir nechta: ichiga kirib keraklisini tanlaysiz, rasmi tepada chiqadi.' },
      { sel: '[data-act="openCart"]', h: '🛒 Savatcha', d: 'Tanlangan tovarlar. To\'lov turini tanlab, «Buyurtma berish» ni bosasiz.' },
      { x: 'Buyurtmalarim', h: '📦 Buyurtmalarim', d: 'Buyurtmangiz qayerdaligi: qabul qilindi → yo\'lda → yetib keldi.' },
      { x: 'Hisobim', h: '💳 Hisobim', d: 'Qarzingiz va to\'lovlaringiz.' },
      { x: 'Profil', h: '👤 Profil', d: 'Manzilingiz, xaritadagi joyingiz, parol.' },
      { sel: '.btn.pri,.add', h: '🟧 To‘q sariq = asosiy tugma', d: 'Ilovada to‘q sariq rang faqat eng kerakli tugmalarda (Savatga, Buyurtma berish, Kirish). Qolgani oq va to‘q ko‘k — ko‘z charchamaydi, kerakli tugma darhol ko‘rinadi. Rasmlar ham endi oldindan yuklanadi — ilova tez ochiladi.' }] },
    es: { t: '🧾 Do\'kon Sotuvchi', i: 'Buyurtmalarni qabul qilish, yetkazish, mijozlar, tovarlar va hisobot. ↔ Barmoq bilan yonga suring: o‘ngdan chapga — keyingi bo‘lim, chapdan o‘ngga — oldingi bo‘lim; bo‘limi yo‘q ichki oynada — bir qadam orqaga. «Orqaga» tugmasi ham har safar bitta qadam qaytaradi. ⟳ Tepadan pastga tortsangiz — ma‘lumot serverdan yangilanadi, turgan joyingiz o‘zgarmaydi. ✕ Yarim ekran oynani yopsangiz («Yopish», «✕» yoki tashqarisini bosish) — bitta qadam orqaga: oldingi oyna qaytadi, bosh menyuga chiqib ketmaydi. 💬 Botda mijozga «✍️ Javob yozish», «🎤 Ovozli javob» yoki «📨 Mijozlarga yozish» bosilsa, avval «yozasizmi?» deb so‘raydi: ✅ Ha yoki ❌ Bekor qilish. 1 daqiqada tasdiqlamasangiz yoki yozmasangiz o‘zi bekor bo‘ladi; tugma bosmay yozganingiz mijozga ketmaydi.', s: [
      { x: 'Buyurtmalar', h: '📦 Buyurtmalar', d: 'Yangi buyurtmalar. Ketma-ket: Qabul qilish → Yo\'lga chiqdim → Yetkazildi → Chek.' },
      { x: 'Mijozlar', h: '👥 Mijozlar', d: 'Mijozlar ro\'yxati, qarzlari, to\'lovlari. Mijozni bossangiz — to\'liq hisobi.' },
      { x: 'Tovarlar', h: '📦 Tovarlar', d: 'Tovar qo\'shish va tahrirlash: narx, rasm, video, aksiya.' },
      { x: 'Hisobot', h: '📊 Hisobot', d: 'Savdo, foyda, xarajat, eng ko\'p sotilganlar.' },
      { x: 'Yangi', h: '🆕 Buyurtma holatlari', d: 'Yangi → Qabul qilingan → Yo\'lda → Yetkazilgan. Bosib, shu holatdagi buyurtmalarni ko\'rasiz.' },
      { sel: '[data-act*="set"],[aria-label*="ozlama"]', h: '⚙ Sozlamalar', d: 'Do\'kon nomi, logo, karta raqami, printer, Telegram xabar.' },
       { sel: '#egaBox', h: '🤖 Botda boshqarish', d: "Do‘kon botiga o‘z raqamingiz bilan kirsangiz, pastda tugmalar chiqadi: 🆕 Yangi buyurtmalar, ✅ Bajarilganlar, 👥 Foydalanuvchilar (narxni yashirish, bloklash, o‘chirish), 📊 Hisobot, 💰 Qarzdorlar, ➕ Tovar qo‘shish. Tovar qo‘shish: rasm yuborasiz → «Shunday qo‘y» yoki «Tuzatib qo‘y» → bot nomi, narxi, bo‘limi va boshqasini ketma-ket so‘raydi → «Ilovaga joylash». 🎤 Ovozli xabar ham tushunadi: «bugungi hisobot», «Alining qarzi qancha», «lampa narxini 27 ming qil» — o‘zgartirishdan oldin tasdiq so‘raydi. Har qanday savolga javob beradi: internetdan qidiradi (manbalari bilan), «rasm chiz: …» desangiz noldan chizadi, izohli rasm yuborsangiz tahlil qiladi; kurs, ob-havo, hisob-kitobni o‘zi hisoblaydi." },
       { sel: '#sherikBox', h: '🤝 Sheriklar', d: "Sherikning raqamini yozib «➕ Sherik qo‘shish» ni bosasiz. U o‘z raqami bilan kirsa (ilovada yoki do‘kon botida) — sotuvchi ilovasi ochiladi: buyurtma, tovar, mijozlarni boshqaradi. Egalik sizda qoladi: do‘konni topshirish va sheriklarni faqat siz boshqarasiz. «O‘chirish» bosilsa — u darhol chiqib ketadi." },
       { sel: '#egaBox', h: '📱 Ilovani botdan o‘zgartirish', d: "Botga yozing yoki ovoz bilan ayting: «katalogni 3 qator qil», «aksiyalarni yashir», «tepaga e‘lon qo‘y: bugun chegirma», «tugma rangini ko‘k qil», «Savatga yozuvini Olish qil», «arzonidan boshlab ko‘rsat», «ish vaqtini 9 dan 20 gacha qil». Bot nima o‘zgarishini ko‘rsatadi — ✅ bossangiz mijoz ilovasida o‘zgaradi. Yoqmasa: «oldingi holatiga qaytar». Butunlay yangi funksiya so‘rasangiz — dasturchi navbatiga yoziladi. Buyurtmaning tovar rasmlari: «1004 buyurtma rasmini tashla», «oxirgi buyurtma» yoki buyurtma kartasidagi «🖼 Tovar rasmlari»; yangi buyurtma kelganda rasmlari ham o‘zi keladi." },
      { sel: '#egaBox', h: '👑 Do‘kon egasi', d: "Do‘konni (tovarlari, mijozlari bilan) boshqa odamga topshirish: raqamini yozib «Topshirish» ni bosasiz. U do‘kon botida «✅ Qabul qilaman» bosadi yoki siz yuborgan havolani ochib raqamini yuboradi — shundan keyin do‘kon uniki, siz boshqaruvdan chiqasiz. Bot har kimni raqamidan taniydi: egasiga «🧑‍💼 Boshqaruv», mijozga «🛒 Do‘kon» ochiladi." },
      { sel: '#qeslat', h: '🔔 Qarzdorlarga eslatma', d: "Yoqsangiz, har dushanba soat 10:00 da bot qarzi bor har bir mijozga o‘zi yozadi: «… do‘konidagi qarzingiz: X so‘m», karta raqamingiz va telefoningiz bilan. Faqat botga raqamini ulashgan mijozlarga boradi (Telegramdagi «🛒 Do‘kon» orqali kirganlar). Necha kishiga yuborilgani sizga Telegramda yoziladi. «Hozir yuborish» — kutmasdan darhol." },
      { sel: '#tgkan', h: '📢 Telegram kanal → tovarlar', d: "Kanalingizga botni admin qilsangiz, kanalga qo‘ygan har bir tovar posti (rasm + nomi + narxi) katalogda O‘ZI paydo bo‘ladi: 1-qator — nomi, keyingi qator — narxi («85 000 so‘m»), #bo‘lim — ixtiyoriy. Bir nechta rasm (albom) — bitta tovar. Postni tahrirlasangiz narx ham yangilanadi. Post tagiga «🛒 Buyurtma berish» tugmasi qo‘shiladi. Mijozlar botdagi «🛒 Do‘kon» tugmasidan ilova o‘rnatmasdan, Telegramning o‘zida buyurtma beradi: raqamini bir marta «Ulashish» qiladi, parol yo‘q." }] },
    /* ---------- Hamyon (kunlik xarajatlar) ---------- */
    'hk-sx': { t: '📐 Shit sxemasi', i: 'Shitni telefonda yig‘asiz: dinreyka, avtomat, UZO, UKK, nol shina — hammasini xohlagan joyga qo‘yasiz va simlarni ulaysiz. Ilova tekshiradi, keyin rasmini chiqarib shit eshigiga yopishtirasiz va shunga qarab yig‘asiz.', s: [
      { sel: '#bRow', h: '＋Dinreyka', d: 'Bossangiz «Nechta dinreyka?» chiqadi — 1 dan 6 gacha sonini o‘zingiz tanlaysiz. Qurilma turgan dinreykani olib tashlab bo‘lmaydi (avval qurilmani olib tashlang).' },
      { sel: '#strip', h: '➕ Bitta bosish', d: 'Pastdagi ro‘yxatda qurilmani bir marta bossangiz, u eng tepadagi dinreykadan boshlab chapdan o‘ngga joylashadi, joy tugasa keyingi dinreykaga tushadi. Qurilmani bosishingiz bilan u belgilanadi — barmoqni qo‘ymasdan u yoqqa-bu yoqqa sursangiz bo‘ladi (🔒 ochiq bo‘lsa).' },
      { sel: '#mEdit', h: '✏ Yig‘ish', d: 'Pastdagi ro‘yxatdan qurilmani tanlab dinreykaning istalgan joyiga qo‘ying. «UKK / nol shina» bo‘limida UKK bloklari va dinreykaga o‘rnatiladigan nol shinalar bor — ularni ham xohlagan joyga qo‘yasiz. Simni klemmadan klemmaga tortib ulaysiz.' },
      { sel: '#mTest', h: '⚡ Tekshiruv', d: 'Ilova sxemani tekshiradi: qisqa tutashuv, ingichka sim, ulanmagan klemma. Avtomatlarni yoqib-o‘chirib, tok qayerga borishini ko‘rasiz.' },
      { sel: '#mOut', h: '🖨 Chiqarish', d: 'Sxema yig‘ilib, tekshiruvdan o‘tgach bosing. A4 varaq tayyorlanadi: sxema rasmi, qurilmalar ro‘yxati va QR kod. «🖨 Printerdan chiqarish» yoki «📤 Rasm sifatida yuborish». Varaqni shit eshigining ichiga yopishtiring va shunga qarab yig‘ing.' },
      { sel: '#mOut', h: '🔳 QR kod — 3D', d: 'Varaqdagi QR kodni istalgan telefon kamerasi bilan skaner qilsa, ilovasiz ham shitning haqiqiy 3D ko‘rinishi ochiladi. Mijozga yoki shogirdga ko‘rsatish uchun.' },
      { sel: '#mOut', h: '✅ Yig‘ish ro‘yxati', d: '«Chiqarish» oynasida. Har bir qurilma (qaysi qator, nechanchi joy) va har bir sim ro‘yxati. Bajarganingizni belgilab borasiz — hammasi tugasa ilova aytadi.' },
      { sel: '#b3d', h: '🧊 3D', d: 'Shitning haqiqiy 3D ko‘rinishi: avtomatlar asl shaklida, «+» vintlar va kabel teshiklari bilan. Sim aynan klemma teshigiga kiradi, faza taroq tishi ham o‘sha teshikka — taroq oldinda, sim orqada. UKK va nol shinaga sim tepadagi/pastdagi teshikdan kiradi. Simlar yonma-yon yuradi. Qurilmalar haqiqiydek, brendsiz: avtomatda ko‘rsatkich qizil — yoqiq, yashil — o‘chiq; UZO’da to‘q sariq TEST tugmasi va bitta keng tutqich, difavtomatda ikkita tutqich; kuchlanish relesida qora ekran va 4 tugma (tepada IN, pastda OUT). Kontaktor, УЗИП, vaqt relesi, faza nazorati, taymer, rozetka, chiroq, rubilnik ham haqiqiy ko‘rinishda. UKK’ni bossangiz — «Qopqoq rangi»: sariq, yashil, qizil, ko‘k. Har qurilma pastida DIN-reyka ilgagi. «Nol shina 207» (2x7, N + PE; kattasi 2x10, 2x12, 2x15) qidiruvda «2x» deb toping. Bir barmoq — aylantirish, ikki barmoq — kattalashtirish va surish. Simni bossangiz — qayerdan qayerga borishi chiqadi. «Rentgen» — qurilmalar shaffof, «Faqat simlar» — faqat simlar.' },
      { sel: '#bImg', h: '🖼 Rasm', d: 'Faqat sxemaning rasmini yuboradi.' },
      { sel: '#strip', h: '🧩 Har qurilma bittadan', d: 'Ro‘yxatda har tur bittadan turadi (1 qutbli avtomat, 2 qutbli…). Qo‘yganingizdan keyin ilova so‘raydi: necha amper, xarakteristika (B/C/D), mA, seriya; kontaktorda qutblar (2 yoki 4) va g‘altak kuchlanishi 12/24/230 V; rubilnik, hisoblagich, shinalarda — qaysi biri. Keyin ham qurilmani tanlab «⚙ Nominal / turi» ni bossangiz o‘zgartirasiz.' },
      { sel: '#strip', h: '🧯 Ognetushitel va rele', d: '«UKK / nol shina» bo‘limida. Ognetushitel avtomat o‘lchamida, tepasi va pastidan sezgich simi chiqadi — hech qayerga ulanmaydi, yong‘inni sezib o‘zi o‘chiradi. Kuchlanish relesi ham shitga qo‘yiladi. 📦 belgili narsalar — kabel, izolenta kabi materiallar: ular shitga qo‘yilmaydi, bossangiz tushuntiradi va xarid ro‘yxatiga qo‘shasiz.' },
      { sel: '#zoom', h: '🔍 Kattalashtirish', d: 'Ikki barmoq bilan cho‘zing yoki − / + tugmalarini bosing — xohlagancha kattalashtirib-kichraytirasiz. ⤢ tugmasi maydonni butun ekranga yoyadi (ro‘yxat yashirinadi), yana bossangiz qaytadi.' },
      { sel: '#b3d', h: '⚡ 3D da yoqib-o‘chirish', d: '3D oynada avtomat ustiga bosing — o‘chadi yoki yonadi, simlarda tok oqishi yuguradi. Simlar avtomat orqasidan, dinreyka ortidan yuradi va bir-biriga tegmaydi.' },
      { sel: '#bLock', h: '🔒 Qulf', d: 'Sxema tayyor bo‘lsa bosing: qurilmalar tasodifan surilmaydi, simlar o‘zgarmaydi. Richagni yoqib-o‘chirish va tanlash ishlayveradi. Yana bossangiz qulf ochiladi.' },
      { sel: '#info', h: '⚡ Nominal va 🎨 Rang', d: 'Avtomat yoki UZO ustiga bosing. «⚡ Nominal» — amperini bir bosishda almashtirasiz (C16 → C25), simlar joyida qoladi. «🎨 Rang» — qurilma ostiga rangli belgi: liniyalarni (oshxona, yoritish, rozetka) ajratish uchun.' },
      { sel: '#bMore', h: '＋ Maxsus qurilma', d: '⋯ menyusida «＋ Maxsus qurilma». Ro‘yxatda yo‘q narsani (taymer, fotorele…) o‘zingiz yaratasiz: nomi, ekrandagi yozuvi, necha modul eni va narxi.' }] },
    hm: { t: '👛 Hamyon', i: 'Kunlik xarajat va kirimlaringizni yozib borasiz. Ilova hisobot beradi, limitdan oshsangiz yoki o\'tgan oydan ko\'p sarflasangiz ogohlantiradi. Telegram bot bilan ma\'lumot bir xil. ↔ Barmoq bilan yonga suring: o‘ngdan chapga — keyingi bo‘lim, chapdan o‘ngga — oldingi bo‘lim; bo‘limi yo‘q ichki oynada — bir qadam orqaga. «Orqaga» tugmasi ham har safar bitta qadam qaytaradi. ⟳ Tepadan pastga tortsangiz — ma‘lumot serverdan yangilanadi, turgan joyingiz o‘zgarmaydi. ✕ Yarim ekran oynani yopsangiz («Yopish», «✕» yoki tashqarisini bosish) — bitta qadam orqaga: oldingi oyna qaytadi, bosh menyuga chiqib ketmaydi.', s: [
      { sel: '.hero', h: '💰 Shu oy', d: 'Katta raqam — shu oyda jami qancha sarflaganingiz. Pastida: «Bugun» — bugungi xarajat, «Kirim» — shu oy tushgan pul, «Qoldiq» — kirim minus xarajat (minus bo\'lsa, kirimdan ko\'p sarflagansiz). Oq chiziq — oylik limitdan qanchasi ishlatilgani.' },
      { sel: '.alert', h: '⚠️ Ogohlantirish', d: 'Sariq — limitning 80% idan oshdi. Qizil — limitdan oshib ketdi. 📈 — o\'tgan oyning shu kunigacha bo\'lgandan ko\'p sarflayapsiz.' },
      { sel: '.day', h: '📅 Kun', d: 'Yozuvlar kunlar bo\'yicha guruhlangan. O\'ngdagi raqam — shu kungi jami xarajat.' },
      { sel: '.it', h: '🧾 Yozuv', d: 'Bitta xarajat yoki kirim: chapda turkum belgisi, o\'rtada turkum va izoh, o\'ngda summa (qizil «−» — xarajat, yashil «+» — kirim). Bossangiz — tahrirlaysiz yoki o\'chirasiz.' },
      { sel: '#mic', h: '🎤 Ovoz bilan yozish', d: 'Bosing va gapiring, masalan: «500 mingga zapchas oldim, 200 mingga zapravka qildim». Bitta gapda bir nechta xarajatni aytsa bo’ladi — har biri alohida yoziladi. Tugatgach yana bosing. Ovozsiz ham bo’ladi: shu oynaga matn bilan yozing. Birinchi marta ilova «Mikrofonga ruxsat berasizmi?» deb so’raydi — «Ruxsat berish» ni bosing, keyin 🎤 darhol yozadi. Ruxsat bergan bo’lsangiz ham ishlamasa: telefon Sozlamalar → Ilovalar → Chrome → Ruxsatlar → Mikrofon → Ruxsat.' },
      { sel: '#fab', h: '➕ Qo\'lda qo\'shish', d: 'Yangi yozuv: yuqorida «Xarajat» yoki «Kirim» ni tanlang → summani yozing (bo\'sh joysiz, masalan 25000) → turkumni bosing → izoh (ixtiyoriy) → sana (odatda bugun) → «Saqlash».' },
      { sel: '#am', h: '🔢 Summa', d: 'Faqat raqam, so\'mda. Uch xonadan ajratib o\'zi ko\'rsatadi: 25 000. «so\'m» deb yozish shart emas.' },
      { sel: '#cats', h: '🗂 Turkum', d: 'Pul nimaga ketganini tanlang. Izohga «non», «taksi», «benzin» deb yozsangiz, turkum o\'zi belgilanadi.' },
      { sel: '#vt', h: '✍️ Matn yoki ovoz', d: 'Har bir xarajatni vergul bilan ajrating: «bozorga 150 ming, taksiga 30 ming». «ming», «mln», «yarim million» deb yozsa ham tushunadi. «Abdullohga qarz berdim 50 ming» — Qarzlar bo\'limiga tushadi.' },
      { sel: '[data-p]', h: '🗓 Davr', d: 'Hisobotni qaysi davr uchun ko\'rish: Bugun, Hafta (dushanbadan), Oy (1-sanadan), O\'tgan oy yoki Yil.' },
      { sel: '.bars', h: '📊 Dinamika', d: 'Har ustun — bir kun (yilda — bir oy) xarajati. To\'qroq ustun — bugun.' },
      { sel: 'svg', h: '🍩 Turkumlar', d: 'Xarajat qaysi turkumlarga ketgani. Pastdagi ro\'yxatda foizi va oldingi davrga nisbatan o\'zgarishi. Turkumni bossangiz — ichidagi yozuvlar.' },
      { sel: '#lm', h: '📅 Oylik limit', d: 'Bir oyga qancha sarflashni rejalashtirasiz. Oshsa ilova va bot ogohlantiradi. Bo\'sh qoldirsangiz — limit yo\'q.' },
      { sel: '#ld', h: '☀️ Kunlik limit', d: 'Bir kunga qancha. Oshsa ogohlantiradi.' },
      { sel: '[data-lc]', h: '🗂 Turkum limiti', d: 'Har turkum uchun alohida oylik limit (masalan kafe uchun 300 000). Kerak bo\'lmasa bo\'sh qoldiring. Oxirida «Saqlash» ni bosing.' },
      { sel: '#nd', h: '🤝 Qarz yozish', d: '«Men berdim» — kimgadir qarz berdingiz (sizga qaytarishi kerak). «Men oldim» — Siz qarz oldingiz. Qaytarilganda qarzni bosib «✅ Qaytarildi» ni bosing.' },
      { sel: '#pay', h: '💳 To\'lov', d: 'Muddatni uzaytirish: tarifni tanlaysiz (haftalik, oylik, yillik), kartaga o\'tkazasiz va chek rasmini yuborasiz. Tasdiqlangach muddat o\'zi uzayadi.' },
      { sel: '#thm', h: '🌓 Rejim', d: '«Kunduzgi» — oq fon, «Tungi» — qora fon, «Avto» — kechasi o\'zi tungiga o\'tadi.' },
      { sel: '[data-ac]', h: '🎨 Rang', d: 'Ilovaning asosiy rangi (tugmalar, yuqoridagi karta).' },
      { sel: '[data-bg]', h: '🖼 Fon', d: 'Orqa fon rasmi. «O\'z rasmingizni fon qilish» bilan telefoningizdagi rasmni qo\'yasiz.' },
      { sel: '#csv', h: '📄 Excel', d: 'Hamma yozuvlarni Excel\'da ochiladigan fayl qilib yuklab beradi.' },
      { sel: '#out', h: '🚪 Chiqish', d: 'Ilovadan chiqish. Ma\'lumot o\'chmaydi — bulutda saqlanadi, qayta kirsangiz hammasi qaytadi.' }] }
  };
  /* Har ilova: sozlamalar qanday ochiladi, kirilganmi, ilovaning o'z ⚙ tugmasi (yashiriladi) */
  function gS() { try { return S; } catch (e) { return null; } }
  function clk(sel) { return function () { var e = document.querySelector(sel); if (e) e.click(); }; }
  function vis0(sel) { var e = document.querySelector(sel); return !!(e && e.getBoundingClientRect().width > 0); }
  var CFG = {
    jv: { hide: '#gear', on: function () { return true; }, set: function () { if (window.JV_SOZ) window.JV_SOZ(); }, gd: 'Jarvis ovozi (erkak/ayol), 💬 suhbat rejimi, buyruqlar qayerda bajarilishi (Avto / Kompyuter / Telefon), ovozli javob va telefonni uzish.' },
    'jv-j': { on: function () { return true; }, set: function () { location.href = './'; }, gd: 'Sozlamalar Jarvis sahifasida (⚙).' },
    tr: { hide: '#gear', on: function () { var s = gS(); return !!(s && s.tok); }, set: function () { go('set'); }, gd: 'Nonvoyxona nomi, filiallar, bildirishnomalar, ko\'rinish va boshqa sozlamalar. Har ekranda shu yerda turadi.' },
    th: { hide: '#gear', on: function () { var s = gS(); return !!(s && s.tok); }, set: function () { go('yub'); }, gd: 'Akaunt, ovoz, til va boshqa sozlamalar. Har ekranda shu yerda turadi.' },
    'hk-i': { on: function () { return !!document.getElementById('prof'); }, set: clk('#prof'), gd: 'Sozlamalar: raqamingiz va muddatingiz, 💳 To\'lov, 🆘 Yordam markazi, soha, parolni o\'zgartirish va ilovadan chiqish.' },
    'hk-h': { hide: '.top .gear', pad: '.top{padding-right:96px}', on: function () { return true; }, set: clk('[data-a="gear"]'), gd: 'Profil, ilova nomi va belgisi, ko\'rinish, zaxira nusxa. Har ekranda shu yerda turadi.' },
    'hk-sx': { pad: 'header{padding-right:48px}' },
    'hk-sg': { on: function () { return !!document.getElementById('sgBar'); }, set: clk('#tS'), gd: 'Fon rangi, yozuv kattaligi va akkaunt (yangilash, chiqish).' },
    em: { pad: '#topActions{margin-right:90px}', on: function () { var s = gS(); return !!(s && s.token); }, set: function () { var s = gS(); s.tab = 'profile'; s.view = null; render(); scrollTo(0, 0); }, gd: 'Profilingiz: ism, manzil, xaritadagi joyingiz, parol.' },
    hm: { hide: 'nav [data-tab=set]', pad: '.top{padding-right:96px}', on: function () { var s = gS(); return !!(s && s.rt); }, set: function () { go('set'); }, gd: 'Muddat va to\'lov, Telegram bot, ko\'rinish (kunduzgi/tungi, rang, fon), Excel va chiqish.' },
    es: { hide: '#topActions [data-k="settings"]', pad: '#topActions{margin-right:90px}', on: function () { var s = gS(); return !!(s && s.token); }, set: clk('#topActions [data-k="settings"]'), gd: 'Do\'kon nomi, logo, karta raqami, printer, Telegram xabar.' }
  };
  function key() {
    var a = window.YAPP || '';
    if (a === 'jv') return /jamoa/.test(location.pathname) ? 'jv-j' : 'jv';
    if (a === 'nr') return 'tr'; if (a === 'nh') return 'th';
    if (a === 'hk') { var p = location.pathname; if (/shogird/.test(p)) return 'hk-sg'; if (/gate/.test(p)) return 'gate'; if (/hisob\.html/.test(p)) return 'hk-h'; if (/(\/|index\.html)$/.test(p)) return 'hk-i'; if (/sxema/.test(p)) return 'hk-sx'; return 'hk-x'; }
    return a;
  }
  var K = key(), A = D[K] || { t: '❓ ' + (document.title || 'Yordam'), i: '', s: [] }, C = CFG[K] || {};
  var OWN = '#yrdb,#yrdg,#yrd';
  function shown(e) { if (!e || e.closest(OWN)) return false; var r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) return false;
    var s = getComputedStyle(e); if (s.visibility === 'hidden' || s.opacity === '0') return false;
    for (var p = e; p && p !== document.body; p = p.parentElement) { var q = getComputedStyle(p); if (q.display === 'none') return false; } return true; }
  function txt(e) { return (e.getAttribute('aria-label') || e.textContent || e.placeholder || e.title || e.value || '').replace(/\s+/g, ' ').trim(); }
  /* Ma'lum tugmalar (aniq tushuntirish) */
  function known() { var out = [];
    A.s.forEach(function (st) { var hit = null;
      if (st.sel) { var L = document.querySelectorAll(st.sel); for (var i = 0; i < L.length; i++) if (shown(L[i])) { hit = L[i]; break; } }
      else { var Q = document.querySelectorAll('button,a,[role=button],[data-act],[data-a],[onclick],.tile,label');
        for (var j = 0; j < Q.length; j++) { var e = Q[j]; if (!shown(e)) continue; var t = txt(e); if (t.indexOf(st.x) >= 0 && t.length < 90 && (!hit || t.length < txt(hit).length)) hit = e; } }
      if (hit) { out.push({ e: hit, h: st.h, d: st.d }); if (st.sel) [].forEach.call(document.querySelectorAll(st.sel), function (z) { if (z !== hit) out.push({ e: z, skip: 1 }); }); } }); return out; }
  /* Qolgan hamma joy: yozuvi va turiga qarab o'zi tushuntiradi */
  var KW = [
    [/saqla|^✓|^ok$|tasdiq/i, 'Yozganlaringizni saqlaydi.'], [/o'chir|o‘chir|🗑|^✕|^×/i, 'O\'chiradi. Oldin «Rostdan o\'chirasizmi?» deb so\'raladi.'],
    [/orqaga|^‹|^←|^⬅|^❮/i, 'Oldingi ekranga qaytaradi.'], [/qo'sh|qo‘sh|➕|^\+/i, 'Yangi yozuv qo\'shadi. Ochilgan oynani to\'ldirib, saqlaysiz.'],
    [/yubor|📤/i, 'Ma\'lumotni yuboradi.'], [/bekor|yopish/i, 'Hech narsani o\'zgartirmay yopadi.'], [/^kirish|kirish$/i, 'Ilovaga kiradi.'], [/chiqish/i, 'Ilovadan chiqadi.'],
    [/^(bugun|kecha|hafta|oy|o'tgan oy|yil|hammasi|davr)$/i, 'Qaysi kunlar hisobini ko\'rishni tanlaysiz. Pastdagi raqamlar shu davr bo\'yicha o\'zgaradi.'],
    [/nasiya|qarz/i, 'Qarzga berilgan, hali to\'lanmagan summa.'], [/to'l|to‘l|pul|so'm|kassa/i, 'Pul bilan bog\'liq: olingan, berilgan yoki to\'langan summa.'],
    [/excel|fayl|📎|yukla/i, 'Fayl tanlab yuklaysiz.'], [/tahrir|✏|o'zgartir/i, 'Yozuvni o\'zgartirasiz.'], [/qidir|🔍/i, 'Nom bo\'yicha tez topadi.'],
    [/ulash|telegram/i, 'Boshqalarga yuboradi (Telegram va boshqalar).'], [/chek|🧾/i, 'Chek chiqaradi yoki ko\'rsatadi.'], [/yangila|🔄|↻/i, 'Ma\'lumotni serverdan qayta oladi.'],
    [/ovoz|🎤|mikrofon/i, 'Ovoz bilan buyruq berasiz.'], [/hisobot|📊/i, 'Jami raqamlar: kun, hafta, oy bo\'yicha.'], [/sozlama|⚙/i, 'Sozlamalar.'],
    [/berildi|berish/i, 'Berilgan narsani belgilaysiz yoki yozasiz.'], [/qaytdi|qaytar/i, 'Qaytib kelgan narsani yozasiz.'], [/narx/i, 'Narxni ko\'rsatadi yoki o\'zgartiradi.'],
    [/📞|qo'ng'iroq/i, 'Qo\'ng\'iroq qiladi.'], [/yordamchi|🤖/i, 'Sun\'iy intellekt yordamchisi: yozing yoki gapiring, u ilovadagi ishni bajarib beradi (oldin so\'raydi).']];
  function nameOf(e) {
    if (e.labels && e.labels[0]) return txt(e.labels[0]);
    var p = e.previousElementSibling; if (p && /LABEL|SPAN|B|DIV|SMALL/.test(p.tagName) && txt(p).length < 50 && txt(p)) return txt(p);
    var par = e.parentElement; if (par && par.tagName === 'LABEL') { var t = (par.textContent || '').replace(/\s+/g, ' ').trim(); if (t && t.length < 60) return t; }
    return e.placeholder || e.getAttribute('aria-label') || e.title || e.name || '';
  }
  function describe(e) {
    var tg = e.tagName, ty = (e.type || '').toLowerCase();
    if (tg === 'SELECT') { var n = nameOf(e) || 'Tanlash'; return { h: '🔽 ' + n, d: 'Ro\'yxatdan birini tanlaysiz' + (e.options && e.options.length ? ': ' + [].slice.call(e.options, 0, 4).map(function (o) { return '«' + o.text.trim() + '»'; }).join(', ') + (e.options.length > 4 ? '…' : '') : '') + '.' }; }
    if (tg === 'TEXTAREA' || tg === 'INPUT') {
      var n2 = nameOf(e) || 'Katak';
      if (ty === 'checkbox' || ty === 'radio') return { h: '☑ ' + n2, d: 'Bossangiz belgilanadi (yoqiladi), yana bossangiz olib tashlanadi.' };
      if (ty === 'file') return { h: '📎 ' + n2, d: 'Telefoningizdan fayl yoki rasm tanlaysiz.' };
      if (ty === 'date' || ty === 'month') return { h: '📅 ' + n2, d: 'Sanani tanlaysiz.' };
      var ex = e.placeholder && e.placeholder !== n2 ? ' Masalan: «' + e.placeholder + '».' : '';
      var num = (ty === 'number' || ty === 'tel' || e.inputMode === 'numeric' || e.inputMode === 'decimal') ? ' Faqat raqam yoziladi.' : '';
      return { h: '✏️ ' + n2, d: 'Bu katakka «' + n2 + '» yoziladi.' + num + ex };
    }
    var t = txt(e), short = t.length > 40 ? t.slice(0, 40) + '…' : t, d = '';
    for (var i = 0; i < KW.length; i++) if (KW[i][0].test(t)) { d = KW[i][1]; break; }
    if (e.closest('nav,.nav,#nav,#navIn,.tabs,[role=tablist]')) d = 'Bo\'lim: «' + short + '». Bossangiz shu bo\'limga o\'tadi.' + (d ? ' ' + d : '');
    else if (!d) d = t.length > 40 ? 'Bu qator ma\'lumoti. Bossangiz batafsili ochiladi.' : 'Bossangiz «' + short + '» ochiladi yoki bajariladi.';
    return { h: short || '•', d: d };
  }
  function auto(skip) {
    var Q = document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,[data-act],[data-a],[onclick],[role=button],[role=tab]');
    var out = [], seen = {}, grp = {};
    for (var i = 0; i < Q.length && out.length < 40; i++) { var e = Q[i]; if (!shown(e)) continue;
      if (skip.some(function (k) { return k === e || k.contains(e) || e.contains(k); })) continue;
      if (out.some(function (o) { return o.e.contains(e) || e.contains(o.e); })) continue;
      if (!/INPUT|SELECT|TEXTAREA/.test(e.tagName) && !txt(e)) continue;
      var x = describe(e), sig = x.h.slice(0, 30); if (seen[sig]) continue; seen[sig] = 1;
      var g = (e.parentElement ? e.parentElement.tagName + e.parentElement.className : '') + '|' + e.tagName + e.className;
      grp[g] = (grp[g] || 0) + 1; if (grp[g] > 3 && !/INPUT|SELECT|TEXTAREA/.test(e.tagName)) continue;
      out.push({ e: e, h: x.h, d: x.d }); }
    return out;
  }
  function steps() {
    var K1 = known(), S1 = K1.filter(function (x) { return !x.skip; }), all = S1.concat(auto(K1.map(function (x) { return x.e; })));
    var g = document.getElementById('yrdg'); if (g && g.style.display !== 'none') all.push({ e: g, h: '⚙ Sozlamalar', d: C.gd || 'Sozlamalar.' });
    all.forEach(function (x) { var r = x.e.getBoundingClientRect(); x.y = x.e === g ? -1 : r.top + scrollY; x.x = r.left; });
    all.sort(function (a, b) { return Math.abs(a.y - b.y) < 8 ? a.x - b.x : a.y - b.y; });
    return all.slice(0, 18);
  }
  function screenName() { var H = document.querySelectorAll('h1,h2,h3,.title,.ttl'); for (var i = 0; i < H.length; i++) { var e = H[i]; if (shown(e) && txt(e) && txt(e).length < 50 && e.getBoundingClientRect().top < innerHeight * 0.5) return txt(e); } return ''; }
  var css = '#yrdg,#yrdb{position:fixed;top:calc(8px + env(safe-area-inset-top,0px));background:rgba(255,255,255,.88);color:#333;box-shadow:0 1px 4px rgba(0,0,0,.18);z-index:2147482000;width:38px;height:38px;border-radius:50%;border:1px solid rgba(127,127,127,.25);padding:0;line-height:36px;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#yrdb{right:8px;font-size:19px;font-weight:800}#yrdg{right:52px;font-size:20px}' +
    '@media(prefers-color-scheme:dark){#yrdg,#yrdb{background:rgba(40,44,52,.88);color:#ddd}}' +
    '#yrd{position:fixed;inset:0;z-index:2147483001}#yrd .sh{position:fixed;inset:0;background:rgba(0,0,0,.55)}#yrd .sp{position:fixed;border-radius:12px;box-shadow:0 0 0 9999px rgba(0,0,0,.55);transition:all .3s;border:3px solid #fbbf24;animation:yglow 1.2s ease-in-out infinite}@keyframes yglow{50%{border-color:#fff}}' +
    '#yrd .bb{position:fixed;left:12px;right:12px;max-width:460px;margin:0 auto;background:#fff;color:#14171f;border-radius:16px;padding:14px 14px 10px;box-shadow:0 10px 30px rgba(0,0,0,.4);font:16px/1.45 system-ui,sans-serif;transition:top .3s}' +
    '#yrd .bb b{display:block;font-size:18px;margin-bottom:4px}#yrd .bb .nv{display:flex;gap:8px;margin-top:10px}#yrd .bb button{flex:1;padding:11px 6px;border-radius:12px;border:0;font-size:15px;font-weight:700;background:#e5e7eb;color:#111}#yrd .bb button.p{background:#2563eb;color:#fff}#yrd .bb small{color:#6b7280}';
  var O = null;
  function close() { if (O) { O.remove(); O = null; } }
  function start() {
    close();
    var L = steps(), o = document.createElement('div'); O = o; o.id = 'yrd';
    o.innerHTML = '<div class="sh"></div><div class="sp" hidden></div><div class="bb" role="dialog"></div>'; document.body.appendChild(o);
    var sh = o.querySelector('.sh'), sp = o.querySelector('.sp'), bb = o.querySelector('.bb'), k = -1, nm = screenName();
    function nav(last) { return '<div class="nv"><button data-y="b">‹ Orqaga</button><button data-y="x">Yopish</button><button class="p" data-y="n">' + (last ? 'Tushundim' : 'Keyingi ›') + '</button></div>'; }
    function draw() {
      if (k < 0) { sh.hidden = false; sp.hidden = true; bb.style.top = '22%';
        bb.innerHTML = '<b>' + (nm ? '📍 ' + nm : A.t) + '</b>' + (nm ? A.t + '. ' : '') + (A.i || '') + '<br><br>' + (L.length ? 'Shu ekrandagi ' + L.length + ' ta joyni birma-bir ko\'rsatib, nima qilishini aytaman.' : 'Bu ekranda tugma yo\'q.') +
          '<div class="nv"><button data-y="x">Yopish</button>' + (L.length ? '<button class="p" data-y="n">Ko\'rsatish ›</button>' : '') + '</div>' +
          '<div class="nv"><button data-y="s" style="background:#fee2e2;color:#991b1b">🆘 Yordam markaziga yozish</button></div>' +
          '<div class="nv"><button data-y="d" style="background:transparent;color:#991b1b;font-weight:600;font-size:14px">🗑 Akkauntni o’chirish</button></div>'; if (window.yQulf && !/gate/.test(location.pathname)) bb.innerHTML = bb.innerHTML.replace('<div class="nv"><button data-y="d"', '<div class="nv"><button data-y="q" style="background:#dbeafe;color:#1e3a8a">🔒 Kirish qulfi (PIN / barmoq izi)</button></div><div class="nv"><button data-y="d"'); return; }
      var it = L[k]; sh.hidden = true; if (it.e !== document.getElementById('yrdg')) { var r0 = it.e.getBoundingClientRect(); if (r0.top < 60 || r0.bottom > innerHeight - 60) it.e.scrollIntoView({ block: 'center' }); }
      bb.innerHTML = '<b>' + it.h + '</b>' + it.d + nav(k >= L.length - 1) + '<small>' + (k + 1) + ' / ' + L.length + '</small>';
      setTimeout(function () { if (!O) return;
        var r = it.e.getBoundingClientRect(), pad = 5; sp.hidden = false;
        sp.style.left = (r.left - pad) + 'px'; sp.style.top = (r.top - pad) + 'px'; sp.style.width = (r.width + pad * 2) + 'px'; sp.style.height = (r.height + pad * 2) + 'px';
        var bh = bb.offsetHeight + 14, below = r.bottom + 12; bb.style.top = (below + bh < innerHeight ? below : Math.max(8, r.top - bh)) + 'px'; }, 60);
    }
    /* Ilovaning o'z tugma tutqichlariga (o'chirish tasdig'i va h.k.) bosish yetib bormasin */
    function h(ev) { ev.stopPropagation(); var b = ev.target.closest && ev.target.closest('[data-y]'); if (ev.type !== 'click') return; ev.preventDefault();
      if (!b) return; var y = b.getAttribute('data-y');
      if (y === 's') { close(); return window.yordamMarkaz(); }
      if (y === 'q') { close(); return window.yQulf(); }
      if (y === 'd') { close(); return (location.href = window.yordamMarkazUrl().replace('murojaat.html', 'ochirish.html')); }
      if (y === 'x') return close(); if (y === 'b') k = Math.max(-1, k - 1); if (y === 'n') { if (k >= L.length - 1) return close(); k++; } draw(); }
    ['click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function (t) { o.addEventListener(t, h, true); });
    draw();
  }
  function tick() {
    var g = document.getElementById('yrdg'), b = document.getElementById('yrdb'), on = false;
    if (C.set) { try { on = !!C.on(); } catch (e) { on = false; } }
    if (g) g.style.display = on ? '' : 'none';
  }
  function init() {
    if (document.getElementById('yrdb')) return;
    var st = document.createElement('style'); st.textContent = css + (C.hide ? C.hide + '{display:none!important}' : '') + (C.pad || ''); document.head.appendChild(st);
    var g = document.createElement('button'); g.id = 'yrdg'; g.type = 'button'; g.textContent = '⚙'; g.setAttribute('aria-label', 'Sozlamalar'); g.style.display = 'none';
    g.addEventListener('click', function (ev) { ev.stopPropagation(); goSet(); }, true);
    var b = document.createElement('button'); b.id = 'yrdb'; b.type = 'button'; b.textContent = '?'; b.setAttribute('aria-label', 'Yordam: bu ekran qanday ishlaydi');
    b.addEventListener('click', function (ev) { ev.stopPropagation(); start(); }, true);
    document.body.appendChild(g); document.body.appendChild(b);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && O) close(); });
    tick(); setInterval(tick, 800);
  }
  /* 2026-11-24: ⚙ — ochiq oynalar yopiladi, sozlamalar ustida hech narsa qolmaydi; sozlamalardan chiqilsa — asosiy ekran */
  function closeAll() { close(); try { if (window.nvCloseAll) window.nvCloseAll(); } catch (e) {}
    [].slice.call(document.querySelectorAll('dialog[open]')).forEach(function (d) { try { d.close(); } catch (e) {} });
    for (var i = 0; i < 8; i++) { var sh = document.getElementById('sheet'); if ((K === 'em' || K === 'es') && sh && !sh.hidden) { try { closeSheet(); } catch (e) { sh.hidden = true; } continue; }
      var ov = topOverlay(); if (!ov) break; var b = closeBtn(ov); if (b) b.click(); else if (/\bsh-bg\b|\bsheet\b|\bmodal\b|\bov\b/.test(ov.className || '')) ov.remove(); else break; } }
  function goSet() { try { closeAll(); } catch (e) {}
    if (NV) { try { var s = nvSnap(); s.tab = 'bosh'; ['SS', 'IW', 'ZKV', 'ZKE', 'EK', 'SS2'].forEach(function (k) { if (k in s) s[k] = ''; }); STK = []; window.SS = ''; if (typeof window.SS2 !== 'undefined') window.SS2 = ''; LAST = JSON.stringify(s); } catch (e) {} }
    try { C.set(); } catch (e) {} }
  /* ---------- Ochiq oynada orqa fon surilmasin (hamma ilova) ---------- */
  (function () { var sy = 0, ov = null, sc = null;
    document.addEventListener('touchstart', function (e) { ov = null; if (e.touches.length !== 1) return; sy = e.touches[0].clientY; sc = null;
      for (var q = e.target; q && q !== document.body && q.nodeType === 1; q = q.parentElement) { if (q.closest && q.closest(OWN)) return; var tg = q.tagName; if (tg === 'CANVAS' || tg === 'IFRAME') return; var st = getComputedStyle(q);
        if (!sc && /(auto|scroll)/.test(st.overflowY) && q.scrollHeight > q.clientHeight + 1) sc = q;
        if (st.position === 'fixed' || q.tagName === 'DIALOG') { var r = q.getBoundingClientRect(); if (r.width >= innerWidth * 0.6 && r.height >= innerHeight * 0.3) { ov = q; return; } } } }, { passive: true });
    document.addEventListener('touchmove', function (e) { if (!ov || e.touches.length !== 1) return; var dy = e.touches[0].clientY - sy; if (e.target && e.target.type === 'range') return;
      if (!sc) { if (e.cancelable) e.preventDefault(); return; }
      if ((dy > 0 && sc.scrollTop <= 0) || (dy < 0 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1)) { if (e.cancelable) e.preventDefault(); } }, { passive: false });
    document.addEventListener('wheel', function (e) { var sc = null; for (var q = e.target; q && q !== document.body && q.nodeType === 1; q = q.parentElement) { var st = getComputedStyle(q); if (!sc && /(auto|scroll)/.test(st.overflowY) && q.scrollHeight > q.clientHeight + 1) sc = q;
        if (st.position === 'fixed' || q.tagName === 'DIALOG') { var r = q.getBoundingClientRect(); if (r.width >= innerWidth * 0.6 && r.height >= innerHeight * 0.3 && (!sc || (e.deltaY < 0 && sc.scrollTop <= 0) || (e.deltaY > 0 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1))) e.preventDefault(); return; } } }, { passive: false }); })();
  /* ---------- Sozlamalar bo'lim-bo'lim (hamma ilova): sarlavha bosilsa ochiladi ---------- */
  (function () { var OPEN = {}, FC = document.createElement('style');
    FC.textContent = '.yfh{cursor:pointer!important;display:flex!important;align-items:center;gap:8px;border:1px solid rgba(127,127,127,.35);border-radius:14px;padding:13px 14px!important;margin:0 0 8px!important;font-size:17px!important;font-weight:700!important;text-transform:none!important;letter-spacing:0!important;user-select:none;-webkit-user-select:none}.yfh:after{content:"›";margin-left:auto;font-size:22px;line-height:1;opacity:.6;transition:transform .15s}.yfh.yo:after{transform:rotate(90deg)}.yfx{display:none!important}.tile>.yfh,.fr>.yfh:first-child{border:0;padding:4px 2px!important;margin:0!important}';
    document.head.appendChild(FC);
    function roots() { try {
      if (K === 'tr') return window.tab === 'set' && window.SS && !/^(acc|srv)$/.test(SS) ? [document.getElementById('app'), 'h2,h3', 1] : null;
      if (K === 'th') return window.tab === 'yub' && window.SS2 ? [document.getElementById('app'), 'h2,h3', 1] : null;
      if (K === 'hm') { var s = gS(); return s && s.tab === 'set' ? [document.getElementById('app'), 'h2', 0] : null; }
      if (K === 'es') { var s2 = gS(); return s2 && s2.tab === 'settings' ? [(document.querySelector('main') || document.querySelector('.lbl') && document.querySelector('.lbl').parentElement), '.lbl', 0] : null; }
      if (K === 'em') { var s3 = gS(); return s3 && s3.tab === 'profile' && !s3.view ? [document.querySelector('main'), '.lbl,h2.sec', 0] : null; } } catch (e) {} return null; }
    function keep(n) { return /^(sup|out)$/.test(n.id) || /^(sup|logout)$/.test(n.getAttribute('data-act') || '') || (n.tagName === 'BUTTON' && /^(chiqish|standart holat)/i.test((n.textContent || '').trim())); }
    function rest(h) { var L = [], n = h.nextElementSibling; while (n && !n.classList.contains('yfh') && !(n.classList.contains('fr') && n.querySelector('.yfh'))) { L.push(n); n = n.nextElementSibling; } return L; }
    function fold() { var R = roots(); if (!R || !R[0]) return; var root = R[0]; if (root.querySelector('.yfh')) return; var H = [];
      if (R[2]) { /* nonvoyxona: sarlavhalar sahifada ham, ramka (.fr) ichida ham; «.tile» ichidagi <b> ham sarlavha */
        var ttl = root.querySelector('h2'); [root].concat([].slice.call(root.querySelectorAll('.fr'))).forEach(function (c) { [].slice.call(c.children).forEach(function (e) {
          if (/^H[23]$/.test(e.tagName) && e !== ttl) H.push(e); else if (e.classList.contains('tile') && e.firstElementChild && e.firstElementChild.tagName === 'B' && e.children.length > 1 && e.firstElementChild === e.firstChild) H.push(e.firstElementChild); }); });
        if ((window.SS || window.SS2) === 'ai') { var t1 = root.querySelector('.tile'); if (t1 && t1.querySelector('input') && !root.querySelector('.ykal')) { var nh = document.createElement('h3'); nh.className = 'ykal'; nh.textContent = '🔑 Kalit va model'; t1.parentNode.insertBefore(nh, t1); H.push(nh); }
          [].slice.call(root.querySelectorAll('.fr > div:not(.tile), #app > div:not(.fr):not(.tile)')).forEach(function (c) { var B = [].slice.call(c.children).filter(function (e) { return e.tagName === 'B'; }); if (B.length > 1) { H = H.filter(function (h) { return h.parentElement !== c; }); H = H.concat(B); } }); }
        if (H.length < 2) return; }
      else { var lab = root.querySelector(R[1]); if (!lab) return; H = [].slice.call(lab.parentElement.children).filter(function (e) { return e.matches(R[1]); }); }
      if (!H.length) return;
      H.forEach(function (h) { h.classList.add('yfh'); h.__y = K + '|' + (window.SS || window.SS2 || '') + '|' + (h.textContent || '').trim(); });
      H.forEach(function (h) { var on = !!OPEN[h.__y]; h.classList.toggle('yo', on); if (!on) rest(h).forEach(function (n) { if (!keep(n)) n.classList.add('yfx'); }); }); }
    document.addEventListener('click', function (e) { var h = e.target && e.target.closest && e.target.closest('.yfh'); if (!h) return; e.stopPropagation(); var on = !h.classList.contains('yo'); OPEN[h.__y] = on; h.classList.toggle('yo', on);
      rest(h).forEach(function (n) { if (on) n.classList.remove('yfx'); else if (!keep(n)) n.classList.add('yfx'); }); }, true);
    function go() { fold(); new MutationObserver(function () { try { fold(); } catch (e) {} }).observe(document.body, { childList: true, subtree: true }); }
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go); })();
  window.yordamStart = function () { start(); };
  /* 🆘 Yordam markazi: murojaat sahifasi (hisob/murojaat.html) → egasining Telegram botiga boradi */
  function appCode() { var a = window.YAPP || '', m = /[?&]prod=(nv|ed|em|rx)/.exec(location.search);
    if (m) return m[1] === 'em' ? 'ed' : m[1]; if (/^(tr|th|nr|nh)$/.test(a)) return 'nv'; if (a === 'em' || a === 'es') return 'ed'; if (a === 'hm') return 'rx'; return 'hk'; }
  window.yordamMarkazUrl = function () { return '/ilovalar/hisob/murojaat.html?app=' + appCode() + '&back=' + encodeURIComponent(location.pathname + location.search); };
  window.yordamMarkaz = function () { location.href = window.yordamMarkazUrl(); };
  /* Kirish / ro'yxatdan o'tish sahifasida (bloklangan odam ham) — burchakda doim ko'rinadigan tugma */
  if (K === 'gate') (function () { function add() { if (document.getElementById('yrds')) return; var a = document.createElement('a'); a.id = 'yrds'; a.href = window.yordamMarkazUrl(); a.textContent = '🆘 Yordam markazi';
    a.textContent = '🆘 Muammo bormi? Yordam markaziga yozing';
    a.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));white-space:nowrap;z-index:2147482000;background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;border-radius:999px;padding:10px 16px;font:600 15px system-ui,sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.15)';
    document.body.appendChild(a); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add(); })();

  /* ---------- ORQAGA tugmasi: ilovadan chiqib ketmasin, bir qadam orqaga qaytsin ---------- */
  function tst(m) { try { if (typeof toast === 'function') return toast(m); } catch (e) {} var d = document.createElement('div'); d.textContent = m; d.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:20px;z-index:2147483002;font:15px system-ui'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1800); }
  var NV = (K === 'tr' || K === 'th'), STK = [], LAST = null, REST = false;
  var NVV = ['tab', 'SS', 'IW', 'ZKV', 'ZKE', 'EK', 'REB'];
  function nvSnap() { var o = {}; NVV.forEach(function (k) { if (typeof window[k] !== 'undefined' && typeof window[k] !== 'function') o[k] = window[k]; }); return o; }
  function nvTrack() { if (!NV) return; var s = nvSnap(), j = JSON.stringify(s); if (LAST === null) { LAST = j; return; } if (j === LAST) return;
    if (!REST) { if (s.tab === 'bosh') STK = []; else { STK.push(LAST); if (STK.length > 40) STK.shift(); } } REST = false; LAST = j; }
  function nvOverlay() { if (document.getElementById('ask_n') || document.getElementById('di_o') || document.getElementById('at_n')) return true; try { if (window.AIO) return true; } catch (e) {}
    return [].slice.call(document.body.children).some(function (e) { return /position:\s*fixed;\s*inset:\s*0/.test(e.style.cssText || '') && e.id != 'errbox' && e.id != 'upd'; }); }
  /* ---------- Umumiy: ustki oyna, «←» tugma, bo'limlar (2026-11-18) ---------- */
  function vis(e) { if (!e || (e.closest && e.closest(OWN))) return false; var r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; var st = getComputedStyle(e); if (st.visibility === 'hidden' || st.display === 'none' || st.opacity === '0') return false; for (var q = e.parentElement; q && q !== document.body; q = q.parentElement) { if (getComputedStyle(q).display === 'none') return false; } return true; }
  function topOverlay() {
    var dl = [].slice.call(document.querySelectorAll('dialog[open]')).filter(vis).pop(); if (dl) return dl;
    var L = document.elementsFromPoint ? document.elementsFromPoint(innerWidth / 2, innerHeight * 0.6) : [];
    for (var i = 0; i < L.length; i++) { for (var e = L[i]; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      if (e.closest && e.closest(OWN)) break; if (e.id === 'yptr' || e.id === 'micask') break;
      var st = getComputedStyle(e); if (st.position === 'fixed') { var r = e.getBoundingClientRect(); if (r.width >= innerWidth * 0.6 && r.height >= innerHeight * 0.45) return e; } } }
    return null; }
  function inOv(e) { for (var q = e; q && q !== document.body; q = q.parentElement) { if (q.tagName === 'DIALOG') return true; var st = getComputedStyle(q); if (st.position === 'fixed') { var r = q.getBoundingClientRect(); if (r.width >= innerWidth * 0.6 && r.height >= innerHeight * 0.45) return true; } } return false; }
  /* eng ichkari (oxirgi) ko'rinib turgan «← …» tugma — bir qadam orqaga */
  function backBtn(root) { var L = [].slice.call((root || document.body).querySelectorAll('button,a,[onclick],[role=button]')).filter(function (e) {
      var t = (e.textContent || '').replace(/\s+/g, ' ').trim(); return /^(←|‹|⬅|◀|〈)/.test(t) || /^orqaga$/i.test(t) || /^(orqaga|back)$/i.test(e.getAttribute('aria-label') || ''); }).filter(vis);
    if (!root) L = L.filter(function (e) { return !inOv(e); }); return L.pop() || null; }
  function closeBtn(root) { return [].slice.call(root.querySelectorAll('button,a,[onclick],[role=button]')).filter(function (e) { var t = (e.textContent || '').replace(/\s+/g, ' ').trim(); return /^(yopish|×|✕|✖|x|bekor)$/i.test(t) || /yop|close/i.test(e.getAttribute('aria-label') || ''); }).filter(vis)[0] || null; }
  /* bo'limlar qatori: bitta «on» (tanlangan) tugma va yonidagi 2–8 ta tugma bir qatorda */
  function tabRow(root) { var A = [].slice.call((root || document.body).querySelectorAll('button.on,a.on,[role=tab][aria-selected=true],[aria-current=page]')).filter(vis);
    if (!root) A = A.filter(function (e) { return !inOv(e); });
    /* asosiy bo'limlar (nav, .tabs, #tabs …) birinchi — «Bugun/Hafta/Oy» kabi filtrlar emas */
    var NAVQ = 'nav,#nav,.nav,.tabs,#tabs,.tabbar,[role=tablist],#bottomNav,.bnav';
    A.sort(function (a, b) { return (b.parentElement && b.parentElement.closest(NAVQ) ? 1 : 0) - (a.parentElement && a.parentElement.closest(NAVQ) ? 1 : 0); });
    for (var i = 0; i < A.length; i++) { var a = A[i], par = a.parentElement; if (!par) continue;
      var sib = [].slice.call(par.children).filter(function (e) { return e.tagName === a.tagName && vis(e); });
      if (sib.length < 2 || sib.length > 8) continue; var t0 = a.getBoundingClientRect().top;
      if (!sib.every(function (e) { return Math.abs(e.getBoundingClientRect().top - t0) < 14; })) continue;
      if (sib.filter(function (e) { return e.classList.contains('on') || e.getAttribute('aria-selected') === 'true' || e.getAttribute('aria-current') === 'page'; }).length !== 1) continue;
      return { L: sib, i: sib.indexOf(a) }; }
    return null; }
  var ORIG = window.onBack, ORIGH = window.__back;
  function doBack() {
    if (O) { close(); return true; }
    var dl = document.querySelector('dialog[open]'); if (dl && !ORIGH) { try { dl.close(); } catch (e) {} return true; }
    if (NV) {
      /* bir qadam orqaga: ochiq oynada «← Ro'yxat» kabi tugma bo'lsa — o'sha (oyna yopilib bosh sahifaga tushib qolmasin) */
      if (nvOverlay()) { try { if (window.nvSheetBack && window.nvSheetBack()) return true; } catch (e) {} var ov = topOverlay(), ob = ov && backBtn(ov); if (ob) { ob.click(); return true; } return ORIG ? !!ORIG() : false; }
      var pb = backBtn(null); if (pb) { pb.click(); return true; }
      if (STK.length) { var s = JSON.parse(STK.pop()); REST = true; NVV.forEach(function (k) { if (k in s) window[k] = s[k]; }); try { render(); } catch (e) {} LAST = JSON.stringify(nvSnap()); return true; }
      return ORIG ? !!ORIG() : false;
    }
    if (ORIGH) return !!ORIGH();
    if (K === 'em' || K === 'es') {
      var sh = document.getElementById('sheet'); if (sh && !sh.hidden) { try { if (typeof sheetBack === 'function') sheetBack(); else closeSheet(); } catch (e) { sh.hidden = true; } return true; }
      var b = document.querySelector('button.back:not([data-act="openCust"])'); if (b && b.getBoundingClientRect().width) { b.click(); return true; }
      var st = gS(), home = K === 'em' ? 'shop' : 'orders';
      if (st && st.tab && st.tab !== home) { var t = document.querySelector('[data-act="tab"][data-k="' + home + '"]'); if (t) t.click(); else { st.tab = home; render(); } return true; }
      return false;
    }
    return false;
  }
  var BACK_OK = { tr: 1, th: 1, 'hk-h': 1, 'hk-i': 1, 'hk-sg': 1, em: 1, es: 1 };
  if (BACK_OK[K]) {
    if (NV) setInterval(nvTrack, 250);
    /* 2026-11-27 (egasi): «←» kelgan yo'l bilan qaytsin — masalan boshqa joydan kirilgan bo'lsa, «← Sozlamalar» Sozlamalarga EMAS, kelgan joyga olib boradi.
       Tugma o'zi ishlaydi; natija tarixdagi oldingi joydan farq qilsa (boshqa bo'limga «sakrasa») — tarixdagi oldingi joy tiklanadi. */
    if (NV) { var BK = null;
      var isBk = function (b) { if (!b || (b.closest && b.closest(OWN))) return false; var t = (b.textContent || '').replace(/\s+/g, ' ').trim(); return /^(←|‹|⬅|◀|〈)/.test(t) && !/dkFixBack/.test(b.getAttribute('onclick') || '') && !inOv(b); };
      document.addEventListener('click', function (ev) { BK = null; var b = ev.target && ev.target.closest && ev.target.closest('button,a,[onclick],[role=button]'); if (!isBk(b)) return; nvTrack(); BK = { before: LAST, prev: STK.length ? STK[STK.length - 1] : null }; }, true);
      document.addEventListener('click', function () { var k = BK; BK = null; if (!k) return; setTimeout(function () {
        var j = JSON.stringify(nvSnap()); if (j === k.before || !k.prev) return; /* ichki qadam yoki tarix yo'q */
        if (j === k.prev) { STK.pop(); LAST = j; return; } /* to'g'ri joyga qaytdi */
        var p = JSON.parse(STK.pop()); REST = true; NVV.forEach(function (x) { if (x in p) window[x] = p[x]; }); try { render(); } catch (e) {} LAST = JSON.stringify(nvSnap()); REST = false; try { window.scrollTo(0, 0); } catch (e) {}
      }, 0); }, false);
    }
    window.onBack = doBack; if (ORIGH) window.__back = doBack;
    /* Brauzer / o'rnatilgan veb-ilova: tarixga bitta "qo'riqchi" qadam qo'yiladi */
    var lastEx = 0;
    var guard = function () { if (window.top !== window) return; /* boshqa sahifa ichida (iframe) — tarixga qo'shmaydi, aks holda «Orqaga» ota sahifada ishlamay qoladi (2026-12-09) */ try { history.pushState({ yb: 1 }, ''); } catch (e) {} };
    setTimeout(guard, 500);
    window.addEventListener('popstate', function () {
      if (doBack()) return guard();
      if (Date.now() - lastEx < 2500) { try { history.back(); } catch (e) {} return; }
      lastEx = Date.now(); tst('Chiqish uchun yana bir marta «Orqaga» ni bosing'); guard();
    });
  }

  /* ---------- ↔ Yonga surish (2026-11-18): bo'limlar bo'lsa — keyingi/oldingi bo'limga; bo'lim yo'q joyda — bir qadam orqaga ---------- */
  function goBack() {
    if (O) { close(); return true; }
    if (BACK_OK[K]) { try { if (doBack()) return true; } catch (e) {} }
    var ov = topOverlay();
    if (ov) { var b = backBtn(ov) || closeBtn(ov); if (b) { b.click(); return true; } if (ov.tagName === 'DIALOG') { try { ov.close(); } catch (e) {} return true; } return false; }
    var pb = backBtn(null); if (pb) { pb.click(); return true; }
    return false; }
  window.yGoBack = goBack;
  (function () {
    var x0 = null, y0 = 0, t0 = 0, ok = false;
    function skip(t) { for (var e = t; e && e !== document.body && e.nodeType === 1; e = e.parentElement) {
        var tg = e.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || tg === 'CANVAS' || tg === 'IFRAME' || tg === 'VIDEO' || e.isContentEditable) return true;
        if (e.closest && e.closest(OWN)) return true; if (e.hasAttribute && e.hasAttribute('data-noswipe')) return true;
        var cn = typeof e.className === 'string' ? e.className : ''; if (/leaflet|ymaps|gm-style|map/i.test(cn + ' ' + (e.id || ''))) return true;
        if (e.scrollWidth > e.clientWidth + 4) { var ox = getComputedStyle(e).overflowX; if (ox === 'auto' || ox === 'scroll') return true; } }
      return false; }
    /* 2026-11-25: galereyadagidek — sahifa barmoq bilan birga suriladi, yonidan qo'shni sahifa chiqadi; yetarli surilmasa joyiga qaytadi */
    var g = null, SN = [];
    function main() { return document.getElementById('app') || document.getElementById('main') || document.querySelector('main'); }
    function sig() { var b = backBtn(null), m = main(), h = m && m.querySelector('h1,h2'); return (b ? b.textContent : '') + '|' + (h ? h.textContent : ''); }
    /* ko'rinib turgan sahifaning surati (nusxasi) */
    function shot(el, z) { if (!el) return null; var r = el.getBoundingClientRect(), L = document.createElement('div'), c = el.cloneNode(true);
      var a = el.querySelectorAll('*'), b = c.querySelectorAll('*'); if (a.length > 6000) return null;
      for (var i = 0; i < a.length; i++) { var t = a[i].tagName; if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') { try { b[i].value = a[i].value; } catch (e) {} } else if (t === 'SCRIPT' || t === 'IFRAME' || t === 'VIDEO') b[i].style.visibility = 'hidden'; if (a[i].scrollTop) b[i].setAttribute('data-ysy', a[i].scrollTop); }
      for (i = 0; i < a.length; i++) if (a[i].parentElement === el || (a[i].parentElement && a[i].parentElement.parentElement === el)) { if (getComputedStyle(a[i]).position === 'fixed') b[i].style.display = 'none'; }
      L.className = 'ysw'; L.setAttribute('aria-hidden', 'true'); L.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;will-change:transform;z-index:' + (z || 0);
      if (getComputedStyle(el).position === 'fixed') c.style.cssText += ';position:absolute!important;inset:0!important;transform:none';
      else { c.style.cssText += ';position:absolute!important;margin:0!important;box-sizing:border-box;left:' + r.left + 'px!important;top:' + r.top + 'px!important;width:' + r.width + 'px!important;max-width:none!important;transform:none'; }
      L.__c = c; L.__s = el.scrollTop;
      /* alohida (shadow) qatlamda: id lar takrorlanmaydi, ko'rinish o'zidek qoladi */
      var sr = L.attachShadow({ mode: 'open' }), ht = document.createElement('html'), bd = document.createElement('body'), de = document.documentElement;
      [].slice.call(de.attributes).forEach(function (x) { if (x.name !== 'style') ht.setAttribute(x.name, x.value); }); [].slice.call(document.body.attributes).forEach(function (x) { if (x.name !== 'style') bd.setAttribute(x.name, x.value); });
      var rs = 'display:block!important;margin:0!important;padding:0!important;border:0!important;min-height:0!important;max-width:none!important;background:none!important;position:static!important;transform:none!important;overflow:visible!important;filter:none!important'; ht.style.cssText = rs; bd.style.cssText = rs;
      [].slice.call(document.querySelectorAll('style')).forEach(function (x) { if (!(el.contains && el.contains(x))) sr.appendChild(x.cloneNode(true)); });
      L.style.font = getComputedStyle(document.body).font; L.style.color = getComputedStyle(document.body).color;
      bd.appendChild(c); ht.appendChild(bd); sr.appendChild(ht); return L; }
    function put(L) { document.body.appendChild(L); [].slice.call(L.__c.querySelectorAll('[data-ysy]')).forEach(function (e) { e.scrollTop = +e.getAttribute('data-ysy'); }); return L; }
    /* asosiy sahifa «left» bilan suriladi (transform ichidagi qotirilgan tugmalarni siljitib yuborardi) */
    function mv(e, x, tr) { if (!e) return; if (e.__ov) { e.style.transition = tr ? 'transform .22s cubic-bezier(.2,.7,.3,1)' : 'none'; e.style.transform = x ? 'translate3d(' + x + 'px,0,0)' : ''; }
      else { e.style.transition = tr ? 'left .22s cubic-bezier(.2,.7,.3,1)' : 'none'; e.style.position = 'relative'; e.style.left = x + 'px'; } }
    function clr(e) { if (!e || !e.__own) return; delete e.__own; e.style.transition = ''; if (e.__ov) { e.style.transform = e.__t0 || ''; delete e.__ov; } else { e.style.left = e.__l0 || ''; e.style.position = e.__p0 || ''; delete e.__p0; delete e.__l0; } }
    function own(e, ov) { if (!e) return e; e.__own = 1; if (ov) { e.__ov = 1; e.__t0 = e.style.transform; } else { e.__p0 = e.style.position; e.__l0 = e.style.left; } return e; }
    function solid(ov) { var r = ov.getBoundingClientRect(); if (r.width < innerWidth - 2 || r.height < innerHeight * 0.9) return false; var m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(ov).backgroundColor), p = m && m[1].split(','); return !!p && (p.length < 4 || +p[3] > 0.98); }
    function begin(dx) { var ov = O ? null : topOverlay(), tr = O ? null : tabRow(ov), W = innerWidth, j = tr ? tr.i + (dx < 0 ? 1 : -1) : -1; if (O) return null;
      var o = { W: W, dir: dx < 0 ? -1 : 1, ov: ov, y: window.scrollY, root: document.documentElement.style.overflowX };
      if (tr && j >= 0 && j < tr.L.length) { /* qo'shni bo'lim: darhol chiziladi, eskisining surati yonida turadi */
        o.k = 'tab'; o.from = tr.L[tr.i].textContent; o.fi = tr.i; o.n = tr.L.length; var src = ov || main(); o.A = shot(src, ov ? getComputedStyle(ov).zIndex : 0); if (!o.A) { o.k = 'plain'; o.run = function () { tr.L[j].click(); return true; }; return o; }
        o.stk = NV ? [STK.slice(), LAST] : null; put(o.A); if (ov) o.A.__c.scrollTop = o.A.__s; try { tr.L[j].click(); } catch (e) {}
        var ov2 = ov ? topOverlay() : null; if (ov && !ov2) { o.A.remove(); return { k: 'plain', W: W, dir: o.dir }; } o.B = own(ov2 || main(), !!ov2); o.ov = ov2; if (!ov) document.documentElement.style.overflowX = 'hidden'; return o; }
      if (tr && dx < 0 && !ov) { o.k = 'rub'; o.B = own(ov || main(), !!ov); return o; }
      if (dx < 0 && !ov) return null;
      o.k = 'back'; var pg = backBtn(null);
      if (tr && !ov) { if (!(pg && pg.getBoundingClientRect().top > tr.L[0].getBoundingClientRect().bottom)) { o.k = 'rub'; o.B = own(main(), 0); return o; } o.run = function () { pg.click(); return true; }; }
      else o.run = goBack;
      if (ov) { o.B = own(ov, 1); if (solid(ov)) { var pk = null; try { pk = window.nvSheetPeek && /^(di_o|w_o)$/.test(ov.id) ? window.nvSheetPeek() : null; } catch (e) {}
          if (pk) { pk.o.style.visibility = 'hidden'; document.body.insertBefore(pk.o, document.body.firstChild); try { o.P = shot(pk.o, getComputedStyle(ov).zIndex); } catch (e) {} pk.o.remove(); pk.o.style.visibility = ''; if (o.P) { o.P.__c.style.visibility = ''; put(o.P); try { o.P.__c.firstChild.scrollTop = pk.y; } catch (e) {} } }
          else if (main() && !main().contains(ov)) { o.U = own(main(), 0); } } }
      else { o.B = own(main(), 0); if (!pg && !(NV && STK.length) && !ORIGH) { o.k = 'rub'; o.rub = 1; }
        if (o.k === 'back' && SN.length) { o.P = SN[SN.length - 1].L; put(o.P); } }
      if (!ov) document.documentElement.style.overflowX = 'hidden'; return o; }
    function draw(o, dx, tr) { var W = o.W; if (o.k === 'plain') return; if (o.k === 'rub') { mv(o.B, dx * (tr ? 0 : 0.22), tr); return; }
      if (o.dir > 0 && dx < 0) dx = 0; if (o.dir < 0 && dx > 0) dx = 0;
      var lay = function (L, x) { if (!L) return; L.style.transition = tr ? 'transform .22s cubic-bezier(.2,.7,.3,1)' : 'none'; L.style.transform = 'translate3d(' + x + 'px,0,0)'; };
      if (o.k === 'tab') { lay(o.A, dx); mv(o.B, dx - o.dir * W, tr); } else { mv(o.B, dx, tr); lay(o.P, dx - o.dir * W); if (o.U) mv(o.U, dx - o.dir * W, tr); } }
    function end(o) { clr(o.B); clr(o.U); if (o.A) o.A.remove(); if (o.P) o.P.remove(); document.documentElement.style.overflowX = o.root || ''; BUSY = 0; }
    var BUSY = 0;
    function finish(o, dx, v) { if (o.k === 'plain') { if (o.run && Math.abs(dx) > 60) o.run(); return; } BUSY = 1;
      var go = o.k === 'rub' ? false : (Math.abs(dx) > o.W * 0.33 || (Math.abs(v) > 0.45 && Math.abs(dx) > 30)) && (dx > 0) === (o.dir > 0) && (v * o.dir > -0.25);
      if (o.B && o.B.getBoundingClientRect) o.B.getBoundingClientRect();
      draw(o, o.k === 'rub' ? 0 : go ? o.dir * o.W : 0, true);
      setTimeout(function () {
        if (o.k === 'tab') { if (!go) { try { var tr = tabRow(o.ov ? topOverlay() : null); if (tr && tr.L.length === o.n && tr.i !== o.fi) tr.L[o.fi].click(); } catch (e) {} clr(o.B); end(o); if (o.stk) { STK = o.stk[0]; LAST = o.stk[1]; } if (!o.ov) window.scrollTo(0, o.y); else { var nv = topOverlay(); if (nv) nv.scrollTop = o.A.__s; } } else end(o); return; }
        if (o.k === 'back' && go) { var ok = false, e0 = o.B, u = o.U; if (SN.length && !o.ov) SN.pop(); if (o.ov) mv(e0, 0, false); /* oyna topilishi uchun joyiga */ try { ok = o.run(); } catch (e) {}
          if (o.ov && e0.isConnected && vis(e0) && ok) { /* oyna ichida qaytildi — yangi mazmun chapdan kirib keladi */ mv(e0, -o.dir * o.W, false); e0.getBoundingClientRect(); mv(e0, 0, true); if (u) clr(u); setTimeout(function () { end(o); }, 230); return; }
          end(o); return; }
        end(o); }, 225); }
    var TG = null, vx = 0, lx = 0, lt = 0, st0 = 0;
    document.addEventListener('touchstart', function (e) { if (BUSY) { x0 = null; return; } if (e.touches.length !== 1) { if (g) { finish(g, 0, 0); g = null; } x0 = null; return; } var p = e.touches[0];
      if (p.clientX < 18 || p.clientX > innerWidth - 18 || skip(e.target)) { x0 = null; return; } x0 = lx = p.clientX; y0 = p.clientY; t0 = lt = Date.now(); g = null; st0 = 0; vx = 0;
      /* qo'shni sahifa chizilganda bosilgan element o'chadi — hodisalar o'sha elementning o'zidan olinadi */
      off(); TG = e.target; TG.addEventListener('touchmove', mvv, { passive: false }); TG.addEventListener('touchend', fin, { passive: true }); TG.addEventListener('touchcancel', fin, { passive: true }); }, { passive: true });
    function mvv(e) { if (x0 === null || e.touches.length !== 1) return; var p = e.touches[0], dx = p.clientX - x0, dy = p.clientY - y0;
      if (!st0) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (Math.abs(dx) < Math.abs(dy) * 1.4) { x0 = null; return; }
        try { if (window.getSelection && String(window.getSelection())) { x0 = null; return; } } catch (er) {}
        st0 = 1; try { if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) document.activeElement.blur(); } catch (er) {}
        g = begin(dx); if (!g) { x0 = null; return; } }
      if (e.cancelable) e.preventDefault(); var n = Date.now(); if (n > lt) { vx = 0.6 * ((p.clientX - lx) / (n - lt)) + 0.4 * vx; lx = p.clientX; lt = n; }
      g.dx = dx; if (!g.raf) { var o = g; g.raf = requestAnimationFrame(function () { o.raf = 0; if (g === o) draw(o, o.dx, false); }); } }
    function fin(e) { off(); var o = g; g = null; if (x0 === null || !o) { x0 = null; return; } var p = e.changedTouches[0], dx = p.clientX - x0; x0 = null; if (e.type === 'touchcancel') dx = 0; finish(o, dx, Date.now() - lt > 120 ? 0 : vx); }
    function off() { if (!TG) return; TG.removeEventListener('touchmove', mvv); TG.removeEventListener('touchend', fin); TG.removeEventListener('touchcancel', fin); TG = null; }
    /* sahifa ichiga kirilganda oldingisining surati eslab qolinadi (orqaga surganda yonida ko'rinadi) */
    document.addEventListener('click', function (e) { if (g || BUSY || !e.isTrusted) return; var t = e.target && e.target.closest && e.target.closest('button,a,[onclick],[data-a],[data-act],[role=button]'); if (!t || t.closest(OWN)) return; var m = main(); if (!m || !m.contains(t)) return;
      var tx = (t.textContent || '').trim(); if (/^(←|‹|⬅|◀)/.test(tx)) { SN.pop(); return; } var s0 = sig(), L = shot(m, 0);
      setTimeout(function () { try { var b = backBtn(null); if (topOverlay()) return; if (!b) { SN = []; return; } if (L && sig() !== s0) { SN.push({ L: L }); if (SN.length > 5) SN.shift(); } } catch (er) {} }, 120); }, true);
  })();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 300); }); else setTimeout(init, 300);

  /* ---------- ⟳ Barmoq bilan tepadan pastga tortsa — ilova yangilanadi (ma'lumot serverdan qayta olinadi) ----------
     Ilova o'z yangilash funksiyasini window.YREFRESH ga qo'ysa — shu chaqiriladi, bo'lmasa sahifa qayta yuklanadi. */
  (function () {
    if (!('ontouchstart' in window)) return;
    try { document.documentElement.style.overscrollBehaviorY = 'contain'; } catch (e) {} // brauzerning o'zinikini o'chiramiz (ikki marta bo'lmasin)
    var y0 = null, dy = 0, P = null, busy = false, LIM = 85;
    function ind() { if (P) return P; P = document.createElement('div'); P.id = 'yptr';
      P.style.cssText = 'position:fixed;left:50%;top:0;width:42px;height:42px;margin-left:-21px;border-radius:50%;background:#fff;color:#16a34a;box-shadow:0 2px 10px rgba(0,0,0,.3);z-index:2147483003;display:flex;align-items:center;justify-content:center;font:bold 24px system-ui;transform:translateY(-60px);pointer-events:none';
      /* ichida halqa: tortayotganda aylanmaydi (bosh aylanmasin), qo'yib yuborilgach joyida bir tekis aylanadi */
      P.innerHTML = '<i style="display:block;width:22px;height:22px;border-radius:50%;border:3px solid rgba(22,163,74,.25);border-top-color:#16a34a"></i>';
      var st = document.createElement('style'); st.textContent = '@keyframes yptrs{to{transform:rotate(360deg)}}#yptr.spin i{animation:yptrs .8s linear infinite}'; document.head.appendChild(st);
      document.body.appendChild(P); return P; }
    function blocked(t) { if (O || busy) return true; if (scrollY > 0 || (document.scrollingElement && document.scrollingElement.scrollTop > 0)) return true;
      for (var e = t; e && e !== document.body && e.nodeType === 1; e = e.parentElement) {
        if (e.scrollTop > 0) return true; var tg = e.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || tg === 'CANVAS' || tg === 'IFRAME' || e.isContentEditable) return true;
        if (/leaflet|map|ymaps|gm-style/i.test(e.className && e.className.baseVal === undefined ? e.className : '')) return true; }
      return false; }
    document.addEventListener('touchstart', function (e) { y0 = (e.touches.length === 1 && !blocked(e.target)) ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    document.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = e.touches[0].clientY - y0;
      if (dy <= 0) { if (P) P.style.transform = 'translateY(-60px)'; return; }
      var p = ind(), d = Math.min(dy * 0.5, 90); p.style.transition = 'none'; p.style.transform = 'translateY(' + (d - 50) + 'px)'; p.style.opacity = dy * 0.5 >= LIM * 0.5 ? '1' : '.6'; }, { passive: true });
    document.addEventListener('touchend', function () { if (y0 === null) return; y0 = null; if (!P) return;
      P.style.transition = 'transform .25s';
      if (dy * 0.5 < LIM * 0.5 || dy < LIM) { P.style.transform = 'translateY(-60px)'; return; }
      busy = true; P.style.transform = 'translateY(40px)'; P.classList.add('spin');
      var fin = function () { busy = false; if (P) { P.classList.remove('spin'); P.style.transform = 'translateY(-60px)'; } };
      /* 2026-11-19: bo'lim ichida sahifa QAYTA OCHILMAYDI (bosh ekranga qaytib qolardi) — faqat ma'lumot serverdan yangilanadi, ekran joyida qoladi */
      try { var f = refFn(); if (f) { Promise.resolve(f()).then(fin, fin); return; } } catch (e) {}
      var home = true; try { home = !topOverlay() && !backBtn(null); } catch (e) {}
      if (!home) { setTimeout(function () { fin(); tst('✅ Yangilandi'); }, 600); return; }
      setTimeout(function () { location.reload(); }, 250); }, { passive: true });
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function refFn() { var w = window;
      if (typeof w.YREFRESH === 'function') return w.YREFRESH;
      if (typeof w.cloudSync === 'function') return function () { return w.cloudSync(true); }; /* Hisob-kitob */
      if (typeof w.refreshTab === 'function') return function () { w.refreshTab(); return wait(1200).then(function () { tst('✅ Yangilandi'); }); }; /* 222 sotuvchi */
      if (typeof w.refreshAll === 'function') return function () { w.refreshAll(); return wait(1200).then(function () { tst('✅ Yangilandi'); }); }; /* 222 mijoz */
      if (typeof w.sync === 'function' && typeof w.render === 'function') return function () { return Promise.resolve(w.sync()).then(function () { w.render(); tst('✅ Yangilandi'); }); }; /* Shogird */
      return null; }
  })();

  /* ---------- 📲 Telefonga o'rnatish (APK siz): Chrome ilovani o'zi yasaydi — Google ogohlantirishi chiqmaydi ---------- */
  (function () {
    var inst = false; try { inst = matchMedia('(display-mode: standalone)').matches || navigator.standalone; } catch (e) {}
    /* APK ichida (WebView: "; wv)") yoki boshqa ilova kirish sahifasida (gate.html?prod=rx|nv|ed|em) — taklif qilinmaydi */
    var wrapped = /; wv\)/.test(navigator.userAgent), other = /gate\.html/.test(location.pathname) && /[?&]prod=(rx|nv|ed|em)/.test(location.search);
    var ua = navigator.userAgent, isI = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (inst || wrapped || other || !(/Android/i.test(ua) || isI)) return;
    var ask = /[?&#]o=1/.test(location.href), EV = null, BAR = null, DK = 'yrd_inst_no';
    function no() { try { return Date.now() - (+localStorage.getItem(DK) || 0) < 3 * 864e5; } catch (e) { return false; } }
    /* iPhone: Safari o'zi taklif qilmaydi — «Bosh ekranga qo'shish» yo'lini ko'rsatamiz (2026-11-17) */
    if (isI) { if (!document.querySelector('link[rel="manifest"]') || no()) return;
      setTimeout(function () { if (BAR) return;
        bar(/CriOS|FxiOS|Telegram|FBAN|Instagram/.test(ua) || !/Safari/.test(ua) || window.TelegramWebviewProxy || window.TelegramWebviewProxyProto || !('serviceWorker' in navigator)
          ? '<b style="font-size:17px">📲 Ilovani o\'rnatish</b><br>Bu oynada o\'rnatib bo\'lmaydi — Safari kerak.<a href="x-safari-' + location.href.replace(/"/g, '') + '" style="display:block;margin-top:10px;padding:12px;border-radius:12px;background:#16a34a;color:#fff;font-weight:800;text-align:center;text-decoration:none">📲 O\'rnatish (Safari\'da)</a><small style="color:#6b7280">Keyin pastdagi <b>Ulashish ⬆</b> → <b>«Bosh ekranga qo\'shish»</b>. Safari ochilmasa: pastki o\'ngdagi <b>🧭 kompas</b> (yoki «⋯» → «Safari\'da ochish»).</small>'
          : '<b style="font-size:17px">📲 Ilovani o\'rnatish</b><br>Pastdagi <b>Ulashish</b> belgisini (⬆ kvadrat) bosing → <b>«Bosh ekranga qo\'shish»</b> (На экран «Домой») → <b>Qo\'shish</b>.<br>Keyin ilovani telefon ekranidagi belgidan oching.'); }, 1500);
      return; }
    function bar(html) { if (BAR) BAR.remove(); var d = document.createElement('div'); BAR = d; d.id = 'yrdi';
      d.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));max-width:460px;margin:0 auto;z-index:2147482500;background:#fff;color:#14171f;border-radius:16px;padding:14px;box-shadow:0 8px 28px rgba(0,0,0,.35);font:16px/1.45 system-ui,sans-serif';
      d.innerHTML = html + '<div style="display:flex;gap:8px;margin-top:10px"><button data-i="x" style="flex:1;padding:12px;border:0;border-radius:12px;background:#e5e7eb;font-weight:700;font-size:15px">Keyin</button>' + (EV ? '<button data-i="ok" style="flex:2;padding:12px;border:0;border-radius:12px;background:#16a34a;color:#fff;font-weight:800;font-size:16px">📲 O\'rnatish</button>' : '') + '</div>';
      d.addEventListener('click', function (ev) { var b = ev.target.closest('[data-i]'); if (!b) return; ev.stopPropagation();
        if (b.getAttribute('data-i') === 'x') { try { localStorage.setItem(DK, Date.now()); } catch (e) {} d.remove(); BAR = null; return; }
        if (EV) { EV.prompt(); EV.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { d.remove(); BAR = null; } }); } }, true);
      document.body.appendChild(d); }
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); EV = e;
      if (ask || !no()) bar('<b style="font-size:17px">📲 Ilovani telefonga o\'rnating</b><br>Ekranda belgisi paydo bo\'ladi. Hech qanday ogohlantirish chiqmaydi.'); });
    window.addEventListener('appinstalled', function () { if (BAR) BAR.remove(); BAR = null; });
    /* Chrome taklif qilmasa (boshqa brauzer yoki allaqachon o'rnatilgan) — qo'lda qilish yo'li */
    if (ask) setTimeout(function () { if (EV || BAR) return;
      bar('<b style="font-size:17px">📲 O\'rnatish</b><br>Yuqori o\'ngdagi <b>⋮</b> ni bosing → <b>«Ilovani o\'rnatish»</b> yoki <b>«Bosh ekranga qo\'shish»</b> → <b>O\'rnatish</b>.<br><small style="color:#6b7280">Ilova allaqachon o\'rnatilgan bo\'lsa, telefon ekranidagi belgisidan oching.</small>'); }, 4000);
  })();
})();

/* ---- navbatma-navbat qatorlar (2026-11-27, egasi: «hamma ilovada — birinchisi to'qroq, ikkinchisi ochiqroq, bir-biriga qo'shilib ketmasin»).
   3 va undan ko'p bir xil qator ketma-ket tursa (ro'yxat), har ikkinchisining FONI biroz to'qroq bo'ladi. Yozuv o'zgarmaydi; tungi va kunduzgi rejimda ham ishlaydi. ---- */
(function () {
  if (window.__yzb) return; window.__yzb = 1;
  var st = document.createElement('style');
  st.textContent = '.yzb{background-image:linear-gradient(rgba(128,128,128,.16),rgba(128,128,128,.16))!important;border-radius:8px}';
  (document.head || document.documentElement).appendChild(st);
  var SKIP = /^(BUTTON|INPUT|SELECT|OPTION|SCRIPT|STYLE|SVG|IMG|BR|LABEL|SPAN|B|I|SMALL|A|CANVAS|SUMMARY|TEXTAREA|STRONG|EM|P|H1|H2|H3|H4)$/;
  var cls = function (e) { return e.tagName + '|' + String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className || '').replace(/\byzb\b/g, '').trim(); };
  function run() {
    var P = new Set(); document.querySelectorAll('body *').forEach(function (el) { if (el.children.length >= 3) P.add(el); });
    P.forEach(function (p) {
      var ch = p.children, i = 0;
      while (i < ch.length) {
        var k = cls(ch[i]), j = i + 1; while (j < ch.length && cls(ch[j]) === k) j++;
        var a = ch[i], ok = j - i >= 3 && !SKIP.test(a.tagName) && a.offsetHeight > 0 && a.offsetHeight < 170 && a.offsetWidth > p.clientWidth * 0.6;
        for (var x = i; x < j; x++) { var on = ok && (x - i) % 2 === 0; if (ch[x].classList.contains('yzb') !== on) ch[x].classList.toggle('yzb', on); }
        i = j;
      }
    });
  }
  var T = 0; var go = function () { clearTimeout(T); T = setTimeout(run, 250); };
  var start = function () { go(); try { new MutationObserver(go).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* */ } };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.yZebra = run;
})();
/* ===QULF=== 🔒 Ilovaga kirish qulfi (2026-12-01, HAMMA ilova): PIN kod + barmoq izi / Face ID.
   Yoqish/o'chirish: ❓ oynasida «🔒 Kirish qulfi» yoki window.yQulf(). Sozlama har ilovaga alohida: localStorage 'yq_<YAPP>'.
   Barmoq izi: Android ilovada (APK) — Android/AndroidBridge.bioAuth() → window.onBio(1|0); brauzer/iPhone — WebAuthn (qurilmaning o'z qulfi).
   Ilova ochilganda va 1 daqiqadan ko'p boshqa joyda bo'lib qaytganda so'raladi. */
(function () {
  if (window.__yq) return; window.__yq = 1;
  var A = window.YAPP || ''; if (!A) return;
  var SKIP = /(gate|murojaat|ochirish|o)\.html$|\/yuklash\//;
  var KEY = 'yq_' + A, AWAY = 60000, hid = 0, shown = false;
  function cfg() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function hx(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function rnd(n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return a; }
  function b64(u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function hash(pin, salt) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('yq1:' + salt + ':' + pin)).then(hx); }
  var NB = function () { return window.AndroidBridge && AndroidBridge.bioAuth ? AndroidBridge : (window.Android && Android.bioAuth ? Android : null); };
  function bioAvail() {
    var n = NB(); if (n) { try { return Promise.resolve(!!n.bioAvail()); } catch (e) { return Promise.resolve(false); } }
    if (!window.PublicKeyCredential || !PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable || !window.isSecureContext) return Promise.resolve(false);
    return PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(function () { return false; });
  }
  function bioAuth(c) {
    var n = NB();
    if (n) return new Promise(function (res) { window.onBio = function (ok) { window.onBio = null; res(!!+ok); }; try { n.bioAuth(); } catch (e) { res(false); } });
    if (!c.cid) return Promise.resolve(false);
    return navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: unb64(c.cid) }], userVerification: 'required', timeout: 60000 } })
      .then(function (r) { return !!r; }).catch(function () { return false; });
  }
  function bioReg() {
    if (NB()) return bioAuth({}).then(function (ok) { return ok ? 'and' : ''; });
    return navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: document.title || 'Ilova' }, user: { id: rnd(16), name: 'egasi', displayName: 'Egasi' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } })
      .then(function (r) { return r ? b64(new Uint8Array(r.rawId)) : ''; }).catch(function () { return ''; });
  }
  var CSS = '#yq{position:fixed;inset:0;z-index:2147483646;background:linear-gradient(160deg,#0f172a,#1e3a5f);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:16px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:20px;text-align:center;user-select:none}' +
    '#yq h2{margin:8px 0 4px;font-size:22px}#yq .s{opacity:.8;font-size:15px;min-height:22px}#yq .d{display:flex;gap:14px;margin:18px 0}#yq .d i{width:16px;height:16px;border-radius:50%;border:2px solid #fff;display:block}#yq .d i.f{background:#fff}' +
    '#yq .k{display:grid;grid-template-columns:repeat(3,76px);gap:14px}#yq .k button{height:76px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:28px;font-weight:600}#yq .k button:active{background:rgba(255,255,255,.3)}' +
    '#yq .l{background:none;border:0;color:#93c5fd;font-size:15px;margin-top:18px;padding:8px}#yq.sh .d{animation:yqs .35s}@keyframes yqs{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}' +
    '#yqs{position:fixed;inset:0;z-index:2147483645;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}#yqs .b{background:#fff;color:#1f2937;width:100%;max-width:520px;border-radius:20px 20px 0 0;padding:18px 16px 26px;font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    '@media (prefers-color-scheme:dark){#yqs .b{background:#1f2023;color:#f3f4f6}}#yqs h3{margin:0 0 6px}#yqs .r{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 0;border-bottom:1px solid rgba(127,127,127,.25)}#yqs .r small{display:block;opacity:.7}' +
    '#yqs .t{width:52px;height:30px;border-radius:15px;background:#cbd5e1;position:relative;border:0;flex:none}#yqs .t::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .2s}#yqs .t.on{background:#16a34a}#yqs .t.on::after{left:25px}' +
    '#yqs .x{display:block;width:100%;margin-top:16px;padding:13px;border:0;border-radius:12px;background:#e5e7eb;font-size:16px;font-weight:700}';
  function css() { if (document.getElementById('yqcss')) return; var s = document.createElement('style'); s.id = 'yqcss'; s.textContent = CSS; document.head.appendChild(s); }
  /* PIN oynasi: mode 'lock' | 'set' | 'check' → Promise(pin|true) */
  function pad(title, sub, onPin, extra) {
    css(); var o = document.createElement('div'); o.id = 'yq'; var v = '';
    o.innerHTML = '<div style="font-size:44px">🔒</div><h2>' + title + '</h2><div class="s">' + sub + '</div><div class="d">' + '<i></i><i></i><i></i><i></i>' + '</div>' +
      '<div class="k">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button data-n="' + n + '">' + n + '</button>'; }).join('') + '<button data-n="b" style="font-size:22px">' + (extra && extra.bio ? '👆' : '') + '</button><button data-n="0">0</button><button data-n="x" style="font-size:22px">⌫</button></div>' +
      (extra && extra.link ? '<button class="l" data-n="f">' + extra.link + '</button>' : '');
    document.body.appendChild(o);
    var dots = o.querySelectorAll('.d i'), msg = o.querySelector('.s');
    function draw() { for (var i = 0; i < 4; i++) dots[i].className = i < v.length ? 'f' : ''; }
    o.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var n = b.getAttribute('data-n'); e.stopPropagation();
      if (n === 'x') { v = v.slice(0, -1); draw(); return; }
      if (n === 'b') { if (extra && extra.bio) extra.bio(); return; }
      if (n === 'f') { if (extra && extra.forgot) extra.forgot(); return; }
      if (v.length >= 4) return; v += n; draw();
      if (v.length === 4) { var p = v; setTimeout(function () { Promise.resolve(onPin(p)).then(function (r) { if (r === false) { o.classList.remove('sh'); void o.offsetWidth; o.classList.add('sh'); v = ''; draw(); if (navigator.vibrate) navigator.vibrate(120); } }); }, 120); }
    }, true);
    return { el: o, msg: function (t) { msg.textContent = t; }, close: function () { o.remove(); } };
  }
  function forgot() {
    if (!confirm("PIN kodni unutdingizmi? Ilovadan chiqasiz va qaytadan telefon raqam + parol bilan kirasiz. Ma'lumotlaringiz bulutda saqlanadi.")) return;
    var c = cfg(); delete c.on; save({});
    try { if (window.yLogout) return window.yLogout(); } catch (e) {}
    try { var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/(^|:)[a-z]{2}_lic$/.test(k)) ks.push(k); } ks.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    location.reload();
  }
  function lock() {
    var c = cfg(); if (!c.on || !c.pin || shown || SKIP.test(location.pathname)) return; shown = true;
    var P = pad('Ilova qulflangan', 'PIN kodni kiriting', function (pin) {
      return hash(pin, c.salt).then(function (h) { if (h !== c.pin) { P.msg("PIN noto'g'ri"); return false; } P.close(); shown = false; });
    }, { bio: c.bio ? tryBio : null, link: 'PIN kodni unutdim', forgot: forgot });
    function tryBio() { bioAuth(c).then(function (ok) { if (ok && shown) { P.close(); shown = false; } }); }
    if (c.bio) setTimeout(tryBio, 300);
  }
  function askPin() { /* yangi PIN: ikki marta */
    return new Promise(function (res) {
      var first = '', P = pad('Yangi PIN kod', '4 ta raqam o\'ylab toping', function (pin) {
        if (!first) { first = pin; P.msg('Yana bir marta kiriting'); return false; }
        if (pin !== first) { first = ''; P.msg('Mos kelmadi. Qaytadan 4 ta raqam'); return false; }
        P.close(); res(pin);
      }, { link: 'Bekor qilish', forgot: function () { P.close(); res(''); } });
      P.el.querySelector('.d').style.animation = 'none';
    });
  }
  function checkPin(c) {
    return new Promise(function (res) {
      var P = pad('Joriy PIN kod', 'Tasdiqlash uchun kiriting', function (pin) {
        return hash(pin, c.salt).then(function (h) { if (h !== c.pin) { P.msg("PIN noto'g'ri"); return false; } P.close(); res(true); });
      }, { bio: c.bio ? function () { bioAuth(c).then(function (ok) { if (ok) { P.close(); res(true); } }); } : null, link: 'Bekor qilish', forgot: function () { P.close(); res(false); } });
    });
  }
  function sheet() {
    css(); var old = document.getElementById('yqs'); if (old) old.remove();
    var c = cfg(), o = document.createElement('div'); o.id = 'yqs';
    o.innerHTML = '<div class="b"><h3>🔒 Kirish qulfi</h3><div style="opacity:.75;font-size:14px">Ilovani ochganda PIN kod yoki barmoq izi so\'raladi — telefoningiz boshqa odam qo\'liga tushsa ham ma\'lumotingizni ko\'ra olmaydi.</div>' +
      '<div class="r"><div>PIN kod bilan kirish<small>' + (c.on ? 'Yoqilgan' : 'O\'chirilgan — parolsiz ochiladi') + '</small></div><button class="t' + (c.on ? ' on' : '') + '" data-a="on"></button></div>' +
      (c.on ? '<div class="r"><div>PIN kodni almashtirish<small>Yangi 4 xonali kod</small></div><button class="t" style="background:#2563eb;width:auto;padding:0 14px;color:#fff;font-weight:700" data-a="ch">✏️</button></div>' : '') +
      '<div class="r" id="yqbio" style="display:none"><div>👆 Barmoq izi / Face ID bilan<small>' + (c.bio ? 'Yoqilgan' : 'O\'chirilgan') + '</small></div><button class="t' + (c.bio ? ' on' : '') + '" data-a="bio"></button></div>' +
      '<button class="x" data-a="x">Yopish</button></div>';
    document.body.appendChild(o);
    if (c.on) bioAvail().then(function (ok) { if (ok) o.querySelector('#yqbio').style.display = ''; });
    o.addEventListener('click', function (e) {
      if (e.target === o) return o.remove(); var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'); e.stopPropagation();
      if (a === 'x') return o.remove();
      if (a === 'on' && !c.on) return askPin().then(function (pin) { if (!pin) return; var s = b64(rnd(9)); hash(pin, s).then(function (h) { save({ on: 1, pin: h, salt: s }); sheet(); }); });
      if (a === 'on' && c.on) return checkPin(c).then(function (ok) { if (ok) { save({}); sheet(); } });
      if (a === 'ch') return checkPin(c).then(function (ok) { if (!ok) return; askPin().then(function (pin) { if (!pin) return; var s = b64(rnd(9)); hash(pin, s).then(function (h) { c.pin = h; c.salt = s; save(c); sheet(); }); }); });
      if (a === 'bio' && !c.bio) return bioReg().then(function (id) { if (!id) return alert("Barmoq izi yoqilmadi. Telefon sozlamalarida barmoq izi yoki ekran qulfi qo'yilganini tekshiring."); c.bio = 1; if (id !== 'and') c.cid = id; save(c); sheet(); });
      if (a === 'bio' && c.bio) { delete c.bio; delete c.cid; save(c); sheet(); }
    });
  }
  window.yQulf = sheet; window.yQulfLock = lock;
  document.addEventListener('visibilitychange', function () { if (document.hidden) hid = Date.now(); else if (hid && Date.now() - hid > AWAY) lock(); });
  if (document.body) lock(); else document.addEventListener('DOMContentLoaded', lock);
})();
/* ===/QULF=== */
/* ===PAROL=== 🛡 Parol kuchi (2026-12-19, HAMMA ilova; egasi yuborgan Instagram g'oyasi «zaif parolni otib tashlaydigan katak»).
   Yangi parol katagi (autocomplete=new-password yoki name=newPassword) ostida chiziq + maslahat: qizil → sariq → yashil.
   Juda oddiy parol (1234, 0000, 123456, qwerty, telefon raqam oxiri…) bilan tugma bosilsa — nuqtalar rogatkadek otilib ketadi,
   katak tozalanadi, maslahat chiqadi. Kuchli parolda chiziq yashil halqaga aylanib ✓ bo'ladi. «Takrorlang» katagida — mos/mos emas.
   O'chirish: window.YPAROL_OFF=1. Kirish (current-password) kataklariga tegmaydi. */
(function () {
  if (window.__ypw) return; window.__ypw = 1;
  var COMMON = ('1234 12345 123456 1234567 12345678 123456789 1234567890 0000 00000 000000 1111 111111 2222 7777 777777 1212 121212 123123 112233 4321 54321 654321 ' +
    '0123 01234 987654 qwerty qwerty123 qwer1234 asdf asdfgh 1q2w3e 1q2w3e4r password parol parol123 admin admin123 abc123 abcd 123abc qwe123 iloveyou ' +
    'salom salom123 uzbekiston toshkent namangan 1qaz2wsx').split(' ');
  var st = document.createElement('style');
  st.textContent = '.ypw_b{position:relative;height:4px;border-radius:3px;background:rgba(128,128,128,.25);margin:4px 0 2px;overflow:hidden}' +
    '.ypw_b i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:3px;transition:width .35s,background .35s}' +
    '.ypw_h{font-size:12.5px;line-height:1.35;margin:2px 0 8px;min-height:16px;transition:color .3s;opacity:.95}' +
    '.ypw_sag{animation:ypwSag .32s ease-in forwards}@keyframes ypwSag{to{border-bottom-left-radius:50% 22px;border-bottom-right-radius:50% 22px;transform:scaleY(1.06)}}' +
    '.ypw_shk{animation:ypwShk .4s}@keyframes ypwShk{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}' +
    '.ypw_dot{position:fixed;width:8px;height:8px;border-radius:50%;background:currentColor;z-index:2147483646;pointer-events:none}' +
    '.ypw_ok{position:fixed;z-index:2147483646;pointer-events:none}';
  (document.head || document.documentElement).appendChild(st);

  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function phones() { var a = []; document.querySelectorAll('input[type=tel],input[inputmode=tel]').forEach(function (e) { var d = digits(e.value); if (d.length >= 7) a.push(d); }); return a; }
  function seq(p) { /* 1234, 4321, abcd, 13579 — bir xil qadam */
    if (p.length < 3) return true; var d = p.charCodeAt(1) - p.charCodeAt(0); if (Math.abs(d) > 2) return false;
    for (var i = 2; i < p.length; i++) if (p.charCodeAt(i) - p.charCodeAt(i - 1) !== d) return false; return true;
  }
  /* 0 — juda oddiy (otib tashlanadi), 1 — zaif, 2 — yaxshi, 3 — kuchli */
  function score(p, min) {
    var l = p.toLowerCase(); if (!p) return { s: -1 };
    if (p.length < (min || 4)) return { s: 0, m: 'Juda qisqa: kamida ' + (min || 4) + ' belgi.' };
    if (COMMON.indexOf(l) >= 0) return { s: 0, m: 'Bu parolni hamma biladi. 3–4 so\'zdan iborat qiling: masalan «oq mushuk 7 olma».' };
    if (/^(.)\1+$/.test(p)) return { s: 0, m: 'Bir xil belgi takrorlangan. So\'zlardan tuzing.' };
    if (/^(..?.?)\1+$/.test(p) && p.length <= 9) return { s: 0, m: 'Takrorlanadigan naqsh (1212, abab). Boshqacha qiling.' };
    if (seq(l)) return { s: 0, m: 'Ketma-ket belgilar (1234, abcd) — birinchi taxmin qilinadi.' };
    var dp = digits(p); if (dp.length >= 4 && dp.length === p.length && phones().some(function (t) { return t.indexOf(dp) >= 0; })) return { s: 0, m: 'Telefon raqamingizdan olingan. Uni hamma biladi.' };
    if (/^(19|20)\d\d$/.test(p) || /^\d{2}[.\-\/]?\d{2}[.\-\/]?(19|20)?\d{2}$/.test(p)) return { s: 0, m: 'Yil yoki tug\'ilgan sana — oson topiladi.' };
    var kinds = (/[a-z]/.test(p) ? 1 : 0) + (/[A-Z]/.test(p) ? 1 : 0) + (/\d/.test(p) ? 1 : 0) + (/[^a-zA-Z0-9]/.test(p) ? 1 : 0);
    var words = p.trim().split(/[\s\-_.]+/).filter(function (w) { return w.length >= 2; }).length;
    if (p.length >= 14 || (words >= 3 && p.length >= 11)) return { s: 3, m: 'Kuchli ✓ Uzunlik — eng yaxshi himoya.' };
    if (p.length >= 10 || (p.length >= 8 && kinds >= 3)) return { s: 2, m: 'Yaxshi. Yana bitta so\'z qo\'shsangiz — kuchli bo\'ladi.' };
    return { s: 1, m: 'Zaif. Yana 1–2 so\'z yoki raqam qo\'shing.' };
  }
  var COL = ['#e5484d', '#f5a524', '#7cc242', '#22c55e'];
  function isNew(e) {
    if (!e || e.type !== 'password' || window.YPAROL_OFF) return false;
    return (e.getAttribute('autocomplete') || '') === 'new-password' || /^(newPassword|new_password|password_new)$/i.test(e.name || '') || /^p_new$/.test(e.id || '');
  }
  function labelOf(e) { var l = e.id && document.querySelector('label[for="' + e.id + '"]'); return ((l && l.textContent) || '') + ' ' + (e.placeholder || ''); }
  function firstOf(e) { /* «takrorlang» katagi — o'zidan oldingi yangi parol katagi */
    if (!/takror|qayta|tasdiq|repeat|confirm/i.test(labelOf(e) + ' ' + e.id) && !/2$/.test(e.id || '')) return null;
    var all = Array.prototype.filter.call(document.querySelectorAll('input[type=password]'), isNew), i = all.indexOf(e);
    return i > 0 ? all[i - 1] : null;
  }
  function minOf(e) { var m = +e.getAttribute('minlength') || 0; if (!m) { var x = /kamida\s*(\d+)/i.exec(labelOf(e)); if (x) m = +x[1]; } return m || 4; }
  function ui(e) {
    if (e.__ypw) return e.__ypw;
    var b = document.createElement('div'); b.className = 'ypw_b'; b.innerHTML = '<i></i>';
    var h = document.createElement('div'); h.className = 'ypw_h';
    e.insertAdjacentElement('afterend', h); e.insertAdjacentElement('afterend', b);
    return (e.__ypw = { b: b, i: b.firstChild, h: h });
  }
  function upd(e) {
    var u = ui(e), f = firstOf(e);
    if (f) { /* takrorlash katagi */
      u.b.style.display = 'none';
      if (!e.value) { u.h.textContent = ''; return; }
      var ok = e.value === f.value, part = f.value.indexOf(e.value) === 0;
      u.h.style.color = ok ? COL[3] : part ? '' : COL[0];
      u.h.textContent = ok ? '✓ Parollar bir xil' : part ? '…' : '✗ Birinchi parolga mos emas';
      return;
    }
    var r = score(e.value, minOf(e)); e.__yps = r.s;
    u.i.style.width = r.s < 0 ? '0' : ((r.s + 1) * 25) + '%'; u.i.style.background = r.s < 0 ? 'transparent' : COL[r.s];
    u.h.style.color = r.s < 0 ? '' : COL[r.s]; u.h.textContent = r.s < 0 ? '' : r.m;
  }
  function rect(e) { return e.getBoundingClientRect(); }
  /* 🎯 rogatka: katak pastga egiladi, nuqtalar otilib ketadi */
  function sling(e, msg) {
    var R = rect(e), n = Math.max(4, Math.min(16, e.value.length)), cs = getComputedStyle(e);
    e.style.color = 'transparent'; e.classList.add('ypw_sag');
    var dots = [];
    for (var k = 0; k < n; k++) {
      var d = document.createElement('div'); d.className = 'ypw_dot'; d.style.color = cs.color === 'rgba(0, 0, 0, 0)' ? '#888' : cs.color;
      var x = R.left + 14 + k * 11, y = R.top + R.height / 2 - 4; d.style.left = x + 'px'; d.style.top = y + 'px';
      document.body.appendChild(d); dots.push(d);
    }
    setTimeout(function () {
      e.classList.remove('ypw_sag'); e.style.color = ''; e.value = '';
      try { e.dispatchEvent(new Event('input', { bubbles: true })); } catch (er) { }
      dots.forEach(function (d, k) {
        var ang = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 260 + Math.random() * 380;
        var tx = Math.cos(ang) * v, ty = Math.sin(ang) * v;
        if (d.animate) d.animate([{ transform: 'translate(0,14px) scale(1)' }, { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.4)', opacity: 0 }],
          { duration: 650 + Math.random() * 300, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
        setTimeout(function () { d.remove(); }, 1000);
      });
      var u = ui(e); u.h.style.color = COL[0]; u.h.textContent = '🚫 Otib tashlandi: ' + msg;
      e.classList.add('ypw_shk'); setTimeout(function () { e.classList.remove('ypw_shk'); }, 450);
      try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch (er) { }
      e.focus();
    }, 330);
  }
  /* ✓ kuchli parol: yashil halqa aylanib ✓ */
  function ring(e) {
    var R = rect(e), s = Math.min(34, R.height - 6); if (s < 16) return;
    var w = document.createElement('div'); w.className = 'ypw_ok';
    w.style.left = (R.right - s - 40) + 'px'; w.style.top = (R.top + (R.height - s) / 2) + 'px';
    w.innerHTML = '<svg width="' + s + '" height="' + s + '" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="#22c55e" stroke-width="3" stroke-dasharray="95" stroke-dashoffset="95" stroke-linecap="round" transform="rotate(-90 18 18)"><animate attributeName="stroke-dashoffset" to="0" dur=".45s" fill="freeze"/></circle><path d="M11 18.5l5 5 9-10" fill="none" stroke="#22c55e" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="22" stroke-dashoffset="22"><animate attributeName="stroke-dashoffset" to="0" begin=".4s" dur=".3s" fill="freeze"/></path></svg>';
    document.body.appendChild(w); setTimeout(function () { w.style.transition = 'opacity .4s'; w.style.opacity = '0'; }, 1300); setTimeout(function () { w.remove(); }, 1800);
  }
  function vis(e) { return e.offsetParent !== null && e.offsetHeight > 0; }
  var BACK = /orqaga|bekor|yopish|ortga|chiqish|unutdim|^\s*[✕×←✖]/i;
  function scopeHas(e, btn) { var p = e.closest('form'); if (p) return p.contains(btn); p = e; for (var k = 0; k < 5 && p; k++) { p = p.parentElement; if (p && p.contains(btn)) return true; } return false; }
  function guard(ev) {
    if (window.YPAROL_OFF) return;
    var btn = ev.type === 'submit' ? (ev.submitter || ev.target) : ev.target.closest && ev.target.closest('button,[type=submit],.btn,.b');
    if (!btn || (ev.type === 'click' && btn.matches('input[type=password]'))) return;
    if (ev.type === 'click' && BACK.test((btn.textContent || btn.value || '').trim())) return;
    var L = Array.prototype.filter.call(document.querySelectorAll('input[type=password]'), function (e) { return isNew(e) && !firstOf(e) && vis(e) && e.value && (e.compareDocumentPosition(btn) & 4) && scopeHas(e, btn); });
    for (var i = 0; i < L.length; i++) {
      var r = score(L[i].value, minOf(L[i]));
      if (r.s === 0) { ev.preventDefault(); ev.stopImmediatePropagation(); sling(L[i], r.m); return; }
    }
    L.forEach(function (e) { if (score(e.value, minOf(e)).s >= 2) ring(e); });
  }
  document.addEventListener('click', guard, true);
  document.addEventListener('submit', guard, true);
  document.addEventListener('input', function (ev) {
    var e = ev.target; if (!isNew(e)) return; upd(e);
    var all = Array.prototype.filter.call(document.querySelectorAll('input[type=password]'), isNew);
    all.forEach(function (x) { if (x !== e && firstOf(x) === e && x.value) upd(x); });
  }, true);
  window.yParolKuchi = score;
})();
/* ===/PAROL=== */
