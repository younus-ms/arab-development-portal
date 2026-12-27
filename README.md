# بوابة التنمية العربية — Arab Development Portal (ADP)

**أسئلة يجيبها:** أي مجموعات قابلة للتنزيل؟ وأيها للعرض فقط؟
**Questions it answers:** Which datasets can be downloaded, and which are view-only?

> **البيانات غير مضمّنة في هذا المستودع** — ترخيص المصدر لا يسمح بإعادة توزيع البيانات. الكود وسكربتات البناء والتحليلات موجودة كاملة، وطريقة تنزيل البيانات من المصدر مشروحة في قسم تحديث البيانات أدناه.
> **The data is not included in this repository** — the source licence does not permit redistribution. The code, build scripts and analyses are complete; how to fetch the data yourself is described in the data-refresh section below.


![لقطة من البرنامج / Screenshot](shots/overview-ar.png)

### تطبيق تحليل ومحاكاة من دليل بيانات البوابة ومؤشرات المنطقة العربية — ملف HTML واحد يعمل بدون إنترنت

**الملف:** `ADP-ArabDevelopment.html` (حوالي 900 كيلوبايت، البيانات مخزّنة جواه)
**تاريخ اللقطة:** 26 ديسمبر 2026

---

## بالعربي

### إيه ده؟
ملف واحد بيفتح بالدبل كليك، من غير إنترنت ومن غير تثبيت، جواه لقطة مجمّدة من **بوابة التنمية العربية** (الإسكوا والصندوق العربي للإنماء الاقتصادي والاجتماعي): دليل البيانات الإقليمي، و**29 مؤشراً رئيسياً** للمنطقة العربية. كل الأرقام محسوبة في المتصفح من اللقطة نفسها، ومفيش أي طلب شبكة وقت التشغيل.

### الشاشات
| الشاشة | فيها إيه |
|---|---|
| نظرة عامة | آخر قيمة مقيسة لمصر في 8 مؤشرات، كل واحدة بسنّتها وناشرها، 4 جمل محسوبة من الأرقام، رسم سكان مصر 1960–2025، رسم وفيات الأطفال (مصر والمنطقة)، وجدول تغطية يسمّي السنوات الناقصة |
| السلاسل الزمنية | مؤشر تختاره و23 رمزاً جغرافياً (22 دولة عربية + تجميع المنطقة)، رسم بخطوط متقطعة للإسقاطات، جدول سنة بسنة، والسنوات الناقصة بالاسم |
| مقارنة الدول | المؤشر نفسه في 22 دولة، كل دولة بآخر سنة مقيسة عندها، أعمدة + جدول بالفرق عن الأعلى والنسبة منه |
| محاكاة | آخر قيمة مقيسة + معدل تختاره = مسار مطبوع بمعادلته، وحساب عكسي للمعدل المطلوب للوصول لهدف، والمقيس مفصول عن الإسقاط في الرسم والجدول |
| التحليلات | **105 تحليلات مرقّمة** في 12 قسماً، كل واحد بأرقامه المحسوبة وقت العرض ومعادلته بأرقام حقيقية وافتراضه وخلاصته |
| السيناريوهات | خمسة سيناريوهات حسابية: لحاق بدولة، مساران بمعدلين، الحصة من المنطقة، التضاعف، وجدول يقارن المسارين — كل واحد بمعادلته وفصله بين المقيس والمتوقع وحسابه العكسي |
| المصادر والمنهج | الجهة، الترخيص بالحرف، المسار المسحوب منه فعلاً، أرقام الدليل، كل مؤشر بوحدته ومصدره وتغطيته، سجل جودة البيانات، الحدود، وتنزيل CSV |

### اللي مطلوب وموجود
- **ملف واحد، دبل كليك، أوفلاين**: البيانات كلها جوه الملف، صفر طلبات شبكة.
- **عربي وإنجليزي** بزر تبديل، **ولغة افتراضية قابلة للتحديد** بتتحفظ في المتصفح، واتجاه RTL كامل.
- **شرح مبسط** (مطوي، يفتح بكليك) على كل شاشة وكل رسم وكل جدول وكل تحكم وكل تحليل: بيقيس إيه، مثال من الحياة، من أين تأتي الأرقام، وليه يهم. الإنجليزي مكتوب كامل.
- **كل رقم بيسمّي مؤشره وسنته**؛ والوحدات مكتوبة، ومصدر كل مؤشر ظاهر جنب الرقم.
- **السنوات الناقصة فراغ مش صفر**: الخط يتوقف عند السنة الناقصة، والجدول يطبع «فراغ»، وكل شاشة تسمّي السنوات الناقصة.
- **الإسقاطات مفصولة**: أي سنة بعد 2025 تُرسم بخط متقطع وتُعد منفصلة، حتى لو البوابة ما علّمتهاش كتقدير.
- **مصر أولاً** في كل شاشة، ثم السعودية والمغرب والأردن والجزائر وتونس والجيران.
- **تصدير CSV** من كل شاشة، وUTF-8 مع BOM عشان يفتح عربي في Excel.
- **مفيش ادعاء سببي** من تحرك رقمين مع بعض: التحليل اللي بيحسب ارتباط بيقول صريح إنه ارتباط مش سبب.

### البيانات والمنهج
- **المصدر:** البوابة العربية للتنمية (الإسكوا / الصندوق العربي) — `https://dataportal.unescwa.org/Datacatalog`.
- **المسار المستخدم فعلاً:**
  - `https://api.arabdevelopmentportal.org/api/indicators/all?lang=en` (و`lang=ar` للعناوين العربية)
  - `https://api.arabdevelopmentportal.org/api/indicators/data?indicator=<key>&isoCodes=<ISO3>&lang=en` — الواجهة تقبل 8 دول كحد أقصى في الطلب، فكل مؤشر اتسحب على 4 دفعات.
  - `POST https://dataportal.unescwa.org/DataCatalog/ListOfDatasets/?handler=DocumentsWithPagination&isACG=true` بجسم JSON لتصنيفات الدليل.
- **الترخيص كما تنشره البوابة:** كل مجموعة بيانات معلَّمة `Classification: Public` و`License: Research data license`، والنص على صفحة المجموعة: *"This dataset is licensed under research data license"*. البوابة لا تنشر نصاً علنياً للرخصة على صفحات البيانات، والمؤشرات معاد نشرها من جهات منتجة محددة (البنك الدولي، صندوق النقد، منظمة العمل الدولية، الأونكتاد، كومتراد، الاتحاد الدولي للاتصالات، يونيسف، الصحة العالمية، برنامج الأمم المتحدة الإنمائي، برنامج البيئة، الاتحاد البرلماني). **الاستخدام التجاري غير ممنوح بترخيص البوابة**: للاستخدام التجاري يُخاطب الإسكوا/البوابة والجهة المنتجة الأصلية.
- **مصر:** موجودة في كل المؤشرات الـ28 التي بها بيانات، وفي 115,496 مجموعة بيانات في الدليل (أعلى دولة في الدليل من 199).
- **تركيا وجنوب أفريقيا:** غير مغطاتين — البوابة تغطي الدول العربية فقط. لم نستبدلهما بصمت، واستخدمنا الجيران العرب وقلنا ذلك في التطبيق وفي هذا الملف.

### التحليلات (105)
1. **السكان والناس (1–8):** نمو مصر 1960–2025، زمن التضاعف، حصة مصر من سكان المنطقة، مين أسرع نمواً، مساهمة مصر في نمو المنطقة، إسقاط 2040، الشباب خارج التعليم والعمل، وما لا تقوله سلسلة السكان.
2. **الاقتصاد والمال (9–21):** الناتج المحلي، نصيب الفرد، حصة مصر من ناتج المنطقة، الميزان التجاري، الانفتاح التجاري، الاستثمار الأجنبي وقفزته، الاستثمار كنسبة من الناتج، التحويلات، الدين العام (مقيس مقابل إسقاط)، التضخم من الرقم القياسي، الشمول المالي، الحماية الاجتماعية، الإنترنت.
3. **العمل والنوع (22–29):** البطالة وتغيرها وترتيب مصر، مشاركة المرأة (المستوى والتغير)، المرأة في البرلمان والمسافة عن الأفضل، الفتيات خارج المدرسة (وقدم الرقم)، الشباب خارج التعليم والعمل مقابل متوسط غير موزون.
4. **الصحة (30–40):** وفيات الأطفال (المستوى، مقابل المنطقة، الترتيب)، وفيات الأمهات (والحالة الشاذة)، التطعيم الثلاثي، تغطية الخدمات الأساسية، التقزّم، زيادة الوزن، الإنجاب بين المراهقات، وثمانية أرقام صحية جنب بعض.
5. **المياه والانبعاثات والناقص (41–45):** الصرف الصحي، علاقته بوفيات الأطفال (ارتباط مصرّح بأنه ارتباط)، حصة مصر من انبعاثات المنطقة، الانبعاثات للفرد، والمؤشر المدرج بلا بيانات.
6. **الدليل نفسه (46–53):** إجمالي المجموعات والفجوة 79,316، تركيز الموضوعات، تغطية مصر، متوسط الدول لكل مجموعة، من يغذي الدليل، وسوم أهداف التنمية، الملف الموضوعي لمصر، وتناقض البوابة مع نفسها بين صفحتها العربية والإنجليزية ونقطة البحث.
7. **اللي بيتحرك مع بعضه (54–62):** ارتباطات بين المؤشرات عبر الدول مع r و r²، ومصر مقابل ما يتوقعه دخلها، ومسح لكل الأزواج (289 زوجاً، 25 منها فوق |r| = 0.8) — كل ارتباط مكتوب جنبه إنه ارتباط مش سبب.
8. **القطوع ونقاط التحول (63–70):** قفزة الاستثمار 2024، درجة البرلمان 2020→2021→2022، عشر سنوات هبوط في نصيب الفرد، ما فعله 2020 بكل مؤشر، تنصيف وفيات الأطفال وتباطؤه، نمو السكان مقابل عدده، تغطية التجارة، ومضاعف الأسعار.
9. **التركّز والترتيب (71–79):** معامل هرفندال لكل مؤشر، العدد الفعّال للاقتصادات والدول والمستقبلين، الحصة مقابل الوزن السكاني، والفرق بين الدولة الوسيطة والإجمالي الإقليمي.
10. **التغطية والفراغات (80–87):** نسبة الخانات المنشورة، عمر أحدث رقم، مؤشرات لا تحمل اتجاهاً، فراغات مصر، الأعلام على التقديرات، الأصفار الحقيقية، سجل الجودة، والتدفقات السالبة.
11. **مصر عبر المؤشرات (88–96):** كشف درجات كامل، أعلى وأوطى المراكز، المقارنة بالوسيط، أربع دول منذ 1980، عمر الأرقام، الصحة مقابل الدخل، مستوى البرلمان، وزن التجارة، وكثافة الكربون.
12. **الدليل بعمق أكتر (97–105):** تضخّم بُعد الدولة داخل الموضوع، ترتيب مصر في 16 موضوعاً، المجموعات لكل فرد، توزيع أهداف التنمية، تركّز المصادر، المجموعات الثلاث والباقي غير المنسوب، المشاريع، انتشار 199 دولة، وحصة الدول العربية.

### التحقق
- **102 رقم** (57 قيمة مؤشر + 8 أرقام من الدليل + 37 رقماً محسوباً في التحليلات: ارتباطات، حصص، معاملات تركّز، نسب تغطية) أعيد حسابها **من ردود الواجهة الخام** بسكربت مستقل لا يشارك التطبيق في أي كود (`verify.py`)، وقورنت بما يطبعه التطبيق فعلاً في متصفح Chrome حقيقي: **102/102 مطابق**.
- **اختبار ذاتي** (`?selftest=1`) يمر على 7 شاشات × لغتين، يفتح كل شروح (253)، يجرّب كل تحكم (74)، ويشغّل كل التحليلات (105): **صفر أخطاء JavaScript**.
- **مراجعة بصرية** لـ14 صورة حقيقية (7 شاشات × عربي/إنجليزي)، واتصلح بعدها: قص محور الأرقام الكبيرة، اختفاء أسماء الدول في رسم المقارنة بسبب اتجاه النص، علامة السالب في الجداول العربية، ووحدات عربية كانت ناقصة.

### أخطاء بيانات حقيقية اتلقطت
1. **وحدة الانبعاثات:** الواجهة تكتب `kt CO2`، لكن صفحة المجموعة في الدليل تقول «مليون طن متري مكافئ CO2»، والقيم لا تناسب غير الملايين (المنطقة العربية 2,682 في 2020). التطبيق يستخدم مليون طن ويوثّق التعارض.
2. **مفتاح مؤشر وفيات الأمهات:** المفتاح اسمه `MortalityRateAttributedToHouseholdAndAmbientAirPollution` لكن العنوان والتعريف والقيم هي نسبة وفيات الأمهات (الصومال 620.7 لكل 100 ألف في 2023). استُخدم كوفيات أمهات مع توضيح.
3. **وحدة الشمول المالي:** الواجهة تكتب `Rank`، والمجموعة الأصلية تصف مقياساً 0–100، وهو ما تناسبه القيم (مصر 90، السعودية 39).
4. **الرقم القياسي لأسعار المستهلك:** سنة الأساس مختلفة لكل دولة، وصف المنطقة العربية قيمة واحدة (9.39 في 2024) لا تصلح رقماً قياسياً — لا يُستخدم.
5. **إسقاطات غير معلَّمة:** البطالة ومشاركة المرأة تمتد لـ2027 بدون علامة تقدير؛ تُعامل كإسقاطات.
6. **قطوعات في سلاسل التجارة:** السودان 2013 (26.0 مليار بعد 2.5 ثم 6.2) واليمن 2018 و2023 — قيم محفوظة كما هي ومعلَّمة، ولا تُبنى عليها عبارات اتجاه.
7. **أصفار بين قيم موجبة:** 10 حالات، راجعناها كلها وكلها ممكنة فعلياً، فلم يُعد أي منها فراغاً.
8. **مؤشر بلا بيانات:** «الحرمان التعليمي» مدرج ولا يعيد أي مشاهدة — معلَّم بـ«لا توجد بيانات منشورة» ولا يُستخدم.
9. **الدليل يخالف نفسه:** الصفحة الإنجليزية 214,831، والعربية 202,301، ونقطة البحث 216,301 لنفس مجموعة وكالات الأمم المتحدة في نفس اليوم.
10. **إجمالي الدليل لا يساوي مجموع مجموعاته:** 390,209 إجمالي، والمجموعات الثلاث المعروضة 310,893، والباقي 79,316 غير منسوب لأي مجموعة معروضة. نعرض الرقمين ولا نوزّع الفرق.
11. **بُعد الدولة داخل الموضوع لا يجمع لإجمالي الموضوع:** مجموع عدّادات الدول في موضوع واحد بيتجاوز إجمالي الموضوع نفسه بين 11 و80 مرة (المصارف والتمويل 1,855,752 مقابل 40,226)، لأن كل مجموعة بتتحسب مرة لكل دولة بتغطيها. النتيجة إن مصر تظهر بـ9,470 مجموعة في المصارف والتمويل — 23.5% من إجمالي الموضوع — وترتيبها 113 من 199. التطبيق بيستخدم الترتيب ويرفض الحصة، والتحليل 97 بيشرح ده.

### الملفات
```
ADP-ArabDevelopment.html   التطبيق (افتحه بالدبل كليك)
shots/                     14 صورة حقيقية (7 شاشات × عربي/إنجليزي)
build/shell.html           الهيكل والتنسيق
build/app1.js              المحرك: بيانات، لغة، مساعدات، رسوم SVG
build/app2.js              شاشات: نظرة عامة، سلاسل، مقارنة
build/app3.js              شاشات: محاكاة، تحليلات، مصادر + الاختبار الذاتي
build/ana1-9.js            التحليلات (105)
build/app4.js              شاشة السيناريوهات الخمسة
build/build.py             تجميع الملف الواحد
build_catalog.py           بناء بيانات الدليل من ردود التصنيفات
build_snapshot.py          بناء اللقطة (مؤشرات + دليل + سجل الجودة)
data/snapshot.json         اللقطة المدمجة في الملف
data/raw/ind_*.json        ردود الواجهة الخام كما وصلت (للمراجعة المستقلة)
data/cat_*.json            ردود تصنيفات الدليل الخام
data/verification.json     نتيجة التحقق المستقل
verify.py                  سكربت التحقق (خام + متصفح)
LOG.md                     سجل المشروع
```

### ملاحظات تشغيل
- يفتح في Chrome أو Edge أو Firefox حديث. مفيش تثبيت ومفيش إنترنت.
- الأرقام لاتينية (1234.5) في العربي والإنجليزي عشان تنسخ لـExcel من غير لبس.
- زر «تنزيل CSV» بينزّل UTF-8 بعلامة BOM.

---

## English

### What this is
One HTML file that opens with a double click, works fully offline, and holds a frozen snapshot of the **Arab Development Portal** (ESCWA and the Arab Fund for Economic and Social Development): the regional data catalogue plus **29 Arab-region key indicators**. Every figure is computed in the browser from the snapshot itself; there is no network request at run time.

**File:** `ADP-ArabDevelopment.html` (~900 KB, data embedded).

### Screens
| Screen | What it holds |
|---|---|
| Overview | Egypt's latest measured value for 8 headline indicators with year and producer, four sentences computed from the numbers, population chart 1960–2025, under-5 mortality (Egypt and the region), and a coverage table naming the missing years |
| Series | Pick an indicator and any of 23 country codes (22 Arab States plus the regional aggregate); dashed segments for projections, a year-by-year table, and the missing years named |
| Country comparison | The same indicator across 22 countries, each at its own latest measured year, bars plus a table of the gap to the top and the share of it |
| Simulation | Last measured value plus a rate you choose, with the formula printed, a reverse calculation for a target, and measured and projected kept apart in chart and table |
| Analyses | **105 numbered analyses** in twelve sections, each with figures computed at render time, a formula with real numbers, an assumption and a written conclusion |
| Scenarios | Five arithmetic scenarios — catch-up with a peer, two rates from one base, holding a regional share, doubling, and a year-by-year table of both paths — each with its formula, its measured/projected split and its reverse calculation |
| Sources & method | Publisher, licence verbatim, the exact path used, the catalogue's own counts, every indicator with unit and coverage, the data-quality register, limits, and CSV downloads |

### The analyses in twelve sections
1. **Population and people (1–8)** · 2. **Economy and money (9–21)** · 3. **Work and gender (22–29)** · 4. **Health (30–40)** · 5. **Learning, water and emissions (41–45)** · 6. **The catalogue itself (46–53)** — the original set.
7. **What moves together (54–62):** cross-country correlations with r and r², Egypt against what its income predicts, and a sweep of all 289 indicator pairs (25 clear |r| = 0.8) — every one labelled as correlation, never cause.
8. **Breaks and turning points (63–70):** the 2024 investment jump, the 2020→2021→2022 parliament steps, ten down years in income per head, what 2020 did to each indicator, the slowing halving of child mortality, a falling rate against a rising count, trade coverage, and the price multiple.
9. **Concentration and standing (71–79):** Herfindahl indices, effective numbers of economies, countries and recipients, output weight against population weight, and the gap between the median country and the regional total.
10. **Coverage and gaps (80–87):** fill rate, the age of the newest number, indicators that cannot carry a trend, Egypt's own gaps, estimate flags, real zeros, the quality register, and negative flows.
11. **Egypt across the indicators (88–96):** a full scorecard, the top and bottom placings, the median comparison, four peers since 1980, freshness, health against income, the parliament level, trade weight, and carbon intensity.
12. **The catalogue, deeper (97–105):** the theme-by-country facet that does not add up, Egypt's rank in sixteen themes, datasets per person, the SDG spread, source concentration, the three collections and the unassigned remainder, projects, the 199-country spread, and the Arab share.

### Data and method
- **Source:** Arab Development Portal — `https://dataportal.unescwa.org/Datacatalog`.
- **Paths actually used:** `api.arabdevelopmentportal.org/api/indicators/all` and `/api/indicators/data?indicator=…&isoCodes=…` (the API accepts at most 8 country codes per request, so each indicator was fetched in four batches), and `POST /DataCatalog/ListOfDatasets/?handler=DocumentsWithPagination&isACG=true` for the catalogue facets.
- **Licence as the portal publishes it:** each dataset is `Classification: Public` and `License: Research data license`; the dataset footer reads *"This dataset is licensed under research data license"*. The portal does not publish a public licence text on its dataset pages, and the key indicators are republished from named producers (World Bank, IMF WEO, ILO, UNCTAD, UN Comtrade, ITU, UNICEF, WHO, UNDP, UNEP, IPU). **Commercial reuse is not granted by the portal's label:** for commercial use, ask ESCWA/ADP and the original producer.
- **Egypt** appears in all 28 indicators that carry data and in 115,496 catalogued datasets, the highest of 199 countries.
- **Türkiye and South Africa are not covered:** the portal covers the Arab States only. They were not silently replaced; the comparison set is Arab peers, and the app says so.

### Verification
- **102 figures** (57 indicator values, 8 catalogue figures and 37 figures computed inside the analyses — correlations, shares, concentration indices, coverage ratios) were recomputed from the untouched API responses by an independent script that shares no code with the app (`verify.py`) and compared with what the app actually prints in headless Chrome: **102/102 match**.
- **Self-test** (`?selftest=1`) walks seven screens in both languages, opens every explanation (253), exercises every control (74) and renders all 105 analyses: **zero JavaScript errors**.
- **Visual review** of 14 real screenshots, after which these were fixed: clipped large-number axes, country labels hidden by text direction in the comparison chart, minus signs displaced in Arabic tables, and missing Arabic units.

### Real data errors caught
1. **Emissions unit:** the API says `kt CO2`; the catalogue dataset page says million metric tons of CO2 equivalent and the values only fit millions (Arab region 2,682 in 2020). The app uses million tonnes and documents the conflict.
2. **Maternal mortality key:** the key names air-pollution mortality, but title, definition and values are the maternal mortality ratio (Somalia 620.7 per 100,000 in 2023). Used as maternal mortality, with the mismatch stated.
3. **Financial inclusion unit:** the API says `Rank`; the underlying dataset describes 0-100 scores, which the values fit (Egypt 90, Saudi Arabia 39).
4. **CPI:** base years differ by country and the regional row is a single value that cannot be an index — the aggregate is not used.
5. **Unflagged projections:** unemployment and female participation run to 2027 with no estimate flag; treated as projections.
6. **Trade series breaks:** Sudan 2013 (26.0 bn after 2.5 bn, then 6.2 bn) and Yemen 2018 and 2023 — kept as published, flagged, and no trend statement rests on them.
7. **Zeros between positive values:** 10 cases inspected; all physically possible, so none was reclassified as a gap.
8. **An indicator with no data:** "Learning Deprivation" is listed and returns nothing — labelled "no data published" and used in no calculation.
9. **The catalogue contradicts itself:** English landing page 214,831, Arabic 202,301, search endpoint 216,301 for the same UN-agency group on the same day.
10. **The total does not equal its groups:** 390,209 total against 310,893 in the three displayed groups; 79,316 datasets are unattributed and no fourth group exists. Both numbers are printed; the remainder is not distributed.
11. **The theme-by-country facet does not add up to the theme total:** within one theme the country counts sum to 11–80 times that theme's own total (Banking and Finance: 1,855,752 against 40,226), because each dataset is counted once per country it covers. The consequence is that Egypt shows 9,470 datasets in Banking and Finance — 23.5% of the theme total — yet ranks 113 of 199. The app uses the rank and refuses the share, and analysis 97 explains why.

### Files
```
ADP-ArabDevelopment.html   the app (double-click to open)
shots/                     14 real screenshots (7 screens x AR/EN)
build/                     shell, engine, analyses, build script
build_catalog.py           builds the catalogue data from the raw facet responses
build_snapshot.py          builds the snapshot (indicators + catalogue + quality register)
data/snapshot.json         the snapshot embedded in the file
data/raw/ind_*.json        the untouched API responses (for independent review)
data/cat_*.json            the untouched catalogue facet responses
data/verification.json     the independent verification result
verify.py                  the verification script (raw data + browser)
LOG.md                     project log
```

### Running notes
- Opens in a current Chrome, Edge or Firefox. No installation, no internet.
- Numbers use Latin digits in both languages so they paste into Excel cleanly.
- CSV downloads are UTF-8 with a BOM so Arabic opens correctly in Excel.

## لينكس / Linux

```bash
bash run.sh
```

البيانات غير مضمّنة هنا، فالسكربت يتأكد من بايثون ويترجم سكربتات البناء ويطبع أمر البناء `python3 build/build.py` بعد تنزيل البيانات من المصدر.

```bash
bash run.sh
```

The data is not included, so the script checks python3, compiles the build scripts and prints the build command `python3 build/build.py` to run after fetching the data from the source.
