window.HN = {
  departments: [
    { id: "reception", icon: "bell", name: "الاستقبال", ready: true },
    { id: "accounts", icon: "receipt", name: "الحسابات", ready: false },
    { id: "reservations", icon: "calendar", name: "الحجوزات", ready: false },
    { id: "restaurant", icon: "restaurant", name: "المطعم", ready: false },
    { id: "bar", icon: "bar", name: "البار", ready: false },
    { id: "rooms", icon: "bed", name: "الغرف", ready: false },
    { id: "spa", icon: "spa", name: "السبا والجيم", ready: false },
    { id: "beach", icon: "beach", name: "الرياضة والبول والشاطئ", ready: false },
    { id: "security", icon: "shield", name: "الأمن والطوارئ", ready: false },
    { id: "concierge", icon: "concierge", name: "الكونسيرج", ready: false }
  ],
  sections: [
    { id: "words", title: "كلمات أساسية", items: [
      { id: "w01", ar: "مفتاح الأوضة", ru: "ключ от номера", ruP: "كليوتش أت نوميرا", it: "la chiave della camera", itP: "لا كيافي ديلا كاميرا", en: "the room key" },
      { id: "w02", ar: "الفاتورة", ru: "счёт", ruP: "شوت", it: "la fattura", itP: "لا فاتورا", en: "the invoice" },
      { id: "w03", ar: "الفطار", ru: "завтрак", ruP: "زافتراك", it: "la colazione", itP: "لا كولاتسيوني", en: "breakfast" },
      { id: "w04", ar: "المصعد", ru: "лифт", ruP: "ليفت", it: "l'ascensore", itP: "لاشينزوري", en: "the lift" },
      { id: "w05", ar: "الشاطئ", ru: "пляж", ruP: "بلياج", it: "la spiaggia", itP: "لا سبيادّا", en: "the beach" },
      { id: "w06", ar: "التكييف", ru: "кондиционер", ruP: "كونديتسيونِر", it: "l'aria condizionata", itP: "لاريا كونديتسيوناتا", en: "the air conditioning" },
      { id: "w07", ar: "البسين", ru: "бассейн", ruP: "باسين", it: "la piscina", itP: "لا بيشينا", en: "the pool" },
      { id: "w08", ar: "الحجز", ru: "бронь", ruP: "برون", it: "la prenotazione", itP: "لا برينوتاتسيوني", en: "the booking" },
      { id: "w09", ar: "الأوضة", ru: "номер", ruP: "نومِر", it: "la camera", itP: "لا كاميرا", en: "the room" },
      { id: "w10", ar: "الفوطة", ru: "полотенце", ruP: "بولاتينتسي", it: "l'asciugamano", itP: "لاشوغامانو", en: "the towel" },
      { id: "w11", ar: "السرير", ru: "кровать", ruP: "كرافات", it: "il letto", itP: "إل ليتو", en: "the bed" },
      { id: "w12", ar: "الخزنة", ru: "сейф", ruP: "سيف", it: "la cassaforte", itP: "لا كاسافورتي", en: "the safe" },
      { id: "w13", ar: "المية", ru: "вода", ruP: "فادا", it: "l'acqua", itP: "لاكوا", en: "water" },
      { id: "w14", ar: "المطعم", ru: "ресторан", ruP: "ريستاران", it: "il ristorante", itP: "إل ريستورانتي", en: "the restaurant" }
    ]},
    { id: "checkin", title: "تسجيل الوصول", items: [
      { id: "c01", ar: "فيه أوضة فاضية؟", ru: "Есть свободный номер?", ruP: "يِست سڤابودني نومِر", it: "Avete una camera libera?", itP: "أڤيتي أونا كاميرا ليبرا", en: "Do you have a room available?" },
      { id: "c02", ar: "الوصول الساعة كام؟", ru: "Во сколько заезд?", ruP: "ڤا سكولكا زايزد", it: "A che ora è il check-in?", itP: "آ كي أورا إ إل تشيك إن", en: "What time is check-in?" },
      { id: "c03", ar: "ممكن الباسبور، لو سمحت؟", ru: "Можно паспорт?", ruP: "موجنا باسبورت", it: "Posso avere il passaporto?", itP: "بوسو أڤيري إل باسابورتو", en: "May I have your passport?" },
      { id: "c04", ar: "ممكن أعمل تسجيل وصول بدري؟", ru: "Можно заехать пораньше?", ruP: "موجنا زايِخَت بورانشي", it: "Posso fare il check-in prima?", itP: "بوسو فاري إل تشيك إن بريما", en: "Can I check in early?" },
      { id: "c05", ar: "الفطار من سبعة لعشرة.", ru: "Завтрак с семи до десяти.", ruP: "زافتراك س سيمي دا ديساتي", it: "La colazione è dalle sette alle dieci.", itP: "لا كولاتسيوني إ دالي سيتي آلي دييتشي", en: "Breakfast is from seven to ten." },
      { id: "c06", ar: "اسمك بالكامل، لو سمحت.", ru: "Ваше полное имя, пожалуйста.", ruP: "فاشي بولناي إيميا، باجالوستا", it: "Il suo nome completo, per favore.", itP: "إل سوو نومي كومبليتو، بير فافوري", en: "Your full name, please." },
      { id: "c07", ar: "تحب أوضة في الدور الكام؟", ru: "На каком этаже вы хотите номер?", ruP: "نا كاكوم إتاجي ڤي خاتيتي نومِر", it: "A che piano vuole la camera?", itP: "آ كي بيانو ڤولي لا كاميرا", en: "Which floor would you like?" },
      { id: "c08", ar: "عندنا أوضة مزدوجة.", ru: "У нас есть двухместный номер.", ruP: "أو ناس يِست دفاخميستني نومِر", it: "Abbiamo una camera doppia.", itP: "أبيامو أونا كاميرا دوبيا", en: "We have a double room." },
      { id: "c09", ar: "المفتاح بتاعك، الأوضة ٣٠٥.", ru: "Ваш ключ, номер триста пять.", ruP: "فاش كليوتش، نومِر تريستا بيات", it: "La sua chiave, camera trecentocinque.", itP: "لا سوا كيافي، كاميرا تريتشينتوتشينكوي", en: "Your key, room 305." },
      { id: "c10", ar: "أتمنى لك إقامة سعيدة.", ru: "Хорошего отдыха.", ruP: "خاروشيڤا أتديخا", it: "Le auguro un buon soggiorno.", itP: "لي أوغورو أون بون سوجيورنو", en: "Enjoy your stay." }
    ]},
    { id: "info", title: "معلومات وخدمات", items: [
      { id: "i01", ar: "البسين فاتح من تسعة لستة.", ru: "Бассейн открыт с девяти до шести.", ruP: "باسين أتكريت س ديفياتي دا شيستي", it: "La piscina è aperta dalle nove alle sei.", itP: "لا بيشينا إ أبيرتا دالي نوفي آلي سيي", en: "The pool is open from nine to six." },
      { id: "i02", ar: "الشاطئ على بعد خمس دقايق مشي.", ru: "Пляж в пяти минутах ходьбы.", ruP: "بلياج ف بياتي مينوتاخ خادبي", it: "La spiaggia è a cinque minuti a piedi.", itP: "لا سبيادّا إ آ تشينكوي مينوتي آ بييدي", en: "The beach is a five minute walk." },
      { id: "i03", ar: "الواي فاي مجاني في اللوبي.", ru: "Бесплатный Wi-Fi в лобби.", ruP: "بيسبلاتني واي فاي ف لوبي", it: "Il Wi-Fi è gratuito nella hall.", itP: "إل واي فاي إ غراتويتو نيلا هول", en: "Wi-Fi is free in the lobby." },
      { id: "i04", ar: "المطعم في الدور الأرضي.", ru: "Ресторан на первом этаже.", ruP: "ريستاران نا بيرڤوم إتاجي", it: "Il ristorante è al piano terra.", itP: "إل ريستورانتي إ آل بيانو تيرا", en: "The restaurant is on the ground floor." },
      { id: "i05", ar: "عايز تاكسي؟", ru: "Вам нужно такси?", ruP: "ڤام نوجنا تاكسي", it: "Vuole un taxi?", itP: "ڤولي أون تاكسي", en: "Would you like a taxi?" },
      { id: "i06", ar: "المطار على بعد ٢٠ دقيقة بالعربية.", ru: "Аэропорт в двадцати минутах на машине.", ruP: "أيرابورت ف دفادتساتي مينوتاخ نا ماشيني", it: "L'aeroporto è a venti minuti in macchina.", itP: "لايروبورتو إ آ ڤينتي مينوتي إن ماكينا", en: "The airport is 20 minutes by car." },
      { id: "i07", ar: "ممكن أحجزلك ترابيزة في المطعم؟", ru: "Хотите, я забронирую вам столик?", ruP: "خاتيتي، يا زابرانيرويو ڤام ستوليك", it: "Vuole che le prenoti un tavolo?", itP: "ڤولي كي لي برينوتي أون تاڤولو", en: "Shall I book you a table?" },
      { id: "i08", ar: "السبا بيفتح الساعة عشرة.", ru: "Спа открывается в десять.", ruP: "سبا أتكريفايتسيا ف ديسيت", it: "La spa apre alle dieci.", itP: "لا سبا أبري آلي دييتشي", en: "The spa opens at ten." },
      { id: "i09", ar: "الفندق فيه جيم مفتوح ٢٤ ساعة.", ru: "В отеле есть спортзал, открыт круглосуточно.", ruP: "ف أتيلي يِست سبورتزال، أتكريت كروغلاسوتشنا", it: "L'hotel ha una palestra aperta 24 ore.", itP: "لوتيل آ أونا باليسترا أبيرتا ڤينتي كواترو أوري", en: "The hotel gym is open 24 hours." },
      { id: "i10", ar: "الغرف بتتنضف كل يوم الساعة ١١.", ru: "Номера убирают каждый день в одиннадцать.", ruP: "ناميرا أوبيرايت كاجدي دين ف أديناداتسات", it: "Le camere vengono pulite ogni giorno alle undici.", itP: "لي كاميري ڤينغونو بوليتي أوني جيورنو آلي أونديتشي", en: "Rooms are cleaned daily at 11." }
    ]},
    { id: "help", title: "طلبات وشكاوى", items: [
      { id: "h01", ar: "التكييف مش شغال.", ru: "Кондиционер не работает.", ruP: "كونديتسيونِر ني رابوتايت", it: "L'aria condizionata non funziona.", itP: "لاريا كونديتسيوناتا نون فونتسيونا", en: "The air conditioning isn't working." },
      { id: "h02", ar: "ممكن فوطة زيادة؟", ru: "Можно ещё одно полотенце?", ruP: "موجنا يشو أدنو بولاتينتسي", it: "Posso avere un altro asciugamano?", itP: "بوسو أڤيري أون ألترو أشوغامانو", en: "Could I have an extra towel?" },
      { id: "h03", ar: "المية السخنة مش موجودة.", ru: "Нет горячей воды.", ruP: "نيت غارياشي ڤادي", it: "Non c'è acqua calda.", itP: "نون تشي أكوا كالدا", en: "There's no hot water." },
      { id: "h04", ar: "الواي فاي مش شغال في الأوضة.", ru: "В номере не работает Wi-Fi.", ruP: "ف نوميري ني رابوتايت واي فاي", it: "Il Wi-Fi non funziona in camera.", itP: "إل واي فاي نون فونتسيونا إن كاميرا", en: "The Wi-Fi isn't working in the room." },
      { id: "h05", ar: "ممكن حد يجي يصلح التكييف؟", ru: "Можете прислать мастера?", ruP: "موجيتي بريسلات ماستيرا", it: "Può mandare un tecnico?", itP: "بو مانداري أون تيكنيكو", en: "Could you send a technician?" },
      { id: "h06", ar: "الأوضة اللي جنبنا فيها صوت عالي.", ru: "В соседнем номере шумно.", ruP: "ف ساسيدنيم نوميري شومنا", it: "C'è rumore nella camera accanto.", itP: "تشي روموري نيلا كاميرا أكانتو", en: "The room next door is noisy." },
      { id: "h07", ar: "أنا آسف على التأخير.", ru: "Извините за задержку.", ruP: "إزڤينيتي زا زاديرشكو", it: "Mi scusi per il ritardo.", itP: "مي سكوزي بير إل ريتاردو", en: "I'm sorry for the delay." },
      { id: "h08", ar: "هنبعتلك حد حالًا.", ru: "Мы сейчас кого-нибудь пришлём.", ruP: "مي سيتشاس كوڤو نيبود بريشليوم", it: "Mandiamo subito qualcuno.", itP: "مانديامو سوبيتو كوالكونو", en: "We'll send someone right away." }
    ]},
    { id: "checkout", title: "الدفع والمغادرة", items: [
      { id: "o01", ar: "المغادرة الساعة ١٢.", ru: "Выезд в двенадцать.", ruP: "ڤييزد ف دفيناتسات", it: "Il check-out è alle dodici.", itP: "إل تشيك آوت إ آلي دوديتشي", en: "Check-out is at 12." },
      { id: "o02", ar: "عايز أعمل مغادرة بدري.", ru: "Можно выехать пораньше?", ruP: "موجنا ڤييخَت بورانشي", it: "Posso fare il check-out prima?", itP: "بوسو فاري إل تشيك آوت بريما", en: "Can I check out early?" },
      { id: "o03", ar: "الحساب كام؟", ru: "Сколько с меня?", ruP: "سكولكا س مينيا", it: "Quanto devo pagare?", itP: "كوانتو ديفو باغاري", en: "How much do I owe?" },
      { id: "o04", ar: "ممكن الفاتورة، لو سمحت؟", ru: "Можно счёт, пожалуйста?", ruP: "موجنا شوت، باجالوستا", it: "Mi dà la fattura, per favore?", itP: "مي دا لا فاتورا، بير فافوري", en: "May I have the invoice?" },
      { id: "o05", ar: "أقدر أدفع بالكارت؟", ru: "Можно заплатить картой?", ruP: "موجنا زابلاتيت كارتي", it: "Posso pagare con la carta?", itP: "بوسو باغاري كون لا كارتا", en: "Can I pay by card?" },
      { id: "o06", ar: "الفاتورة على حساب الشركة.", ru: "Счёт на компанию.", ruP: "شوت نا كامبانيو", it: "La fattura va all'azienda.", itP: "لا فاتورا ڤا آلازيندا", en: "The invoice goes to the company." },
      { id: "o07", ar: "ممكن تخلي الشنطة في الأمانات؟", ru: "Можно оставить багаж в камере хранения?", ruP: "موجنا أوستاڤيت باغاج ف كاميري خرانينيا", it: "Posso lasciare i bagagli in deposito?", itP: "بوسو لاشاري إي باغالي إن ديبوزيتو", en: "Can I leave my luggage in storage?" },
      { id: "o08", ar: "شكرًا لزيارتك، مستنيينك تاني.", ru: "Спасибо, что были у нас. Ждём вас снова.", ruP: "سباسيبا، شتو بيلي أو ناس. جديوم ڤاس سنوڤا", it: "Grazie per la visita, la aspettiamo.", itP: "غراتسيي بير لا ڤيزيتا، لا أسبيتامو", en: "Thank you for staying with us." }
    ]}
  ]
};
