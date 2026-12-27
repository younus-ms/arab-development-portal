import json, os

D = '.'
ind = json.load(open(f'{D}/indicators.json'))
cat = json.load(open(f'{D}/catalog.json'))

COUNTRIES = {
    'EGY': ('Egypt', 'مصر'),
    'SAU': ('Saudi Arabia', 'السعودية'),
    'MAR': ('Morocco', 'المغرب'),
    'JOR': ('Jordan', 'الأردن'),
    'DZA': ('Algeria', 'الجزائر'),
    'TUN': ('Tunisia', 'تونس'),
    'LBY': ('Libya', 'ليبيا'),
    'SDN': ('Sudan', 'السودان'),
    'ARE': ('United Arab Emirates', 'الإمارات'),
    'QAT': ('Qatar', 'قطر'),
    'KWT': ('Kuwait', 'الكويت'),
    'BHR': ('Bahrain', 'البحرين'),
    'OMN': ('Oman', 'عُمان'),
    'YEM': ('Yemen', 'اليمن'),
    'IRQ': ('Iraq', 'العراق'),
    'SYR': ('Syria', 'سوريا'),
    'LBN': ('Lebanon', 'لبنان'),
    'PSE': ('State of Palestine', 'فلسطين'),
    'SOM': ('Somalia', 'الصومال'),
    'DJI': ('Djibouti', 'جيبوتي'),
    'COM': ('Comoros', 'جزر القمر'),
    'MRT': ('Mauritania', 'موريتانيا'),
    'ARAB': ('Arab Region (ADP aggregate)', 'المنطقة العربية (تجميع البوابة)'),
}

ORDER = ['EGY', 'SAU', 'MAR', 'JOR', 'DZA', 'TUN', 'ARE', 'QAT', 'KWT', 'BHR', 'OMN',
         'LBN', 'IRQ', 'PSE', 'LBY', 'SDN', 'SYR', 'YEM', 'SOM', 'DJI', 'COM', 'MRT', 'ARAB']


UNIT_AR = {
    'Population': 'نسمة', 'TotalGDP': 'مليار دولار', 'GDP_per_capita': 'دولار',
    'UnemploymentRate': '%', 'PovertyRate': '%', 'CPI': 'رقم قياسي',
    'Imports': 'مليار دولار', 'Exports': 'مليار دولار', 'FDI': 'مليون دولار',
    'PercentageGdpRemittances': '% من الناتج', 'TotalDebt': '% من الناتج',
    'FinancialInclusion': 'درجة (0-100)', 'PopulationCoveredByAtLeastOneBenefit': '%',
    'InternetUsers': '%', 'FemaleLaborForceParticipation': '%', 'WomenInParliament': '%',
    'FemaleOutOfSchool': '%', 'PercentageOfYouthNotInEducationEmploymentOrTraining_Male': '%',
    'ProportionOfChildrenAndYoungPeopleSchievingAMinimumProficiencyLevelInReadingAndMathematics': '%',
    'CoverageOfEssentialHealthServices': 'مؤشر (0-100)', 'DTP_Vaccine': '%',
    'Under_5_MortalityRate': 'لكل 1000 مولود حي',
    'MortalityRateAttributedToHouseholdAndAmbientAirPollution': 'لكل 100 ألف مولود حي',
    'AdolescentBirthRate': 'لكل 1000 امرأة 15-19',
    'PrevalenceOfOverweightAmongAdults_BMIOverEqual_25': '%',
    'ProportionOfChildrenWhoAreStunted': '%',
    'PercentageChildren_1_14_ExperiencingViolentChildDiscipline': '%',
    'SafeSanitation': '%', 'CarbonEmissions': 'مليون طن مكافئ CO2',
}

# indicator display order: Egypt-first headline set, then the rest
IND_ORDER = ['Population', 'TotalGDP', 'GDP_per_capita', 'UnemploymentRate', 'PovertyRate',
             'CPI', 'Imports', 'Exports', 'FDI', 'PercentageGdpRemittances', 'TotalDebt',
             'FinancialInclusion', 'PopulationCoveredByAtLeastOneBenefit', 'InternetUsers',
             'FemaleLaborForceParticipation', 'WomenInParliament', 'FemaleOutOfSchool',
             'PercentageOfYouthNotInEducationEmploymentOrTraining_Male',
             'CoverageOfEssentialHealthServices', 'DTP_Vaccine', 'Under_5_MortalityRate',
             'MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'AdolescentBirthRate',
             'PrevalenceOfOverweightAmongAdults_BMIOverEqual_25', 'ProportionOfChildrenWhoAreStunted',
             'PercentageChildren_1_14_ExperiencingViolentChildDiscipline', 'SafeSanitation',
             'CarbonEmissions']

NO_DATA = ['ProportionOfChildrenAndYoungPeopleSchievingAMinimumProficiencyLevelInReadingAndMathematics']

# data-quality register: every entry is a check we ran and what we did about it
QUALITY = [
    {'k': 'CarbonEmissions', 'kind': 'unit',
     'en': 'The indicator API labels the unit "kt CO2". The catalogue dataset page for this series ("Greenhouse gas (GHG) emissions total") states million metric tons of CO2 equivalent, and the magnitudes only fit millions of tonnes (Arab region 2,682 in 2020; Egypt 300). The app uses million tonnes and shows this note.',
     'ar': 'واجهة المؤشرات تكتب الوحدة "kt CO2". صفحة مجموعة البيانات في الدليل («إجمالي انبعاثات غازات الدفيئة») تنص على مليون طن متري مكافئ ثاني أكسيد الكربون، والقيم لا تناسب غير الملايين (المنطقة العربية 2682 في 2020، ومصر 300). التطبيق يستخدم مليون طن ويعرض هذه الملاحظة.'},
    {'k': 'MortalityRateAttributedToHouseholdAndAmbientAirPollution', 'kind': 'key',
     'en': 'The indicator key names mortality attributed to household and ambient air pollution, but the title, the definition and the values are the maternal mortality ratio per 100,000 live births (Somalia 620.7 in 2023; the catalogue dataset is titled "Maternal mortality ratio"). We use it as maternal mortality and say so wherever it appears.',
     'ar': 'مفتاح المؤشر يشير إلى الوفيات المنسوبة لتلوث الهواء، لكن العنوان والتعريف والقيم هي نسبة وفيات الأمهات لكل 100 ألف مولود حي (الصومال 620.7 في 2023، ومجموعة البيانات في الدليل عنوانها «نسبة وفيات الأمهات»). نستخدمها كوفيات أمهات ونذكر ذلك في كل موضع.'},
    {'k': 'FinancialInclusion', 'kind': 'unit',
     'en': 'The indicator API labels the unit "Rank"; the underlying catalogue dataset ("Country performance indices") describes scores on a 0-100 scale, which is what the values look like (Egypt 90, Saudi Arabia 39). We show them as published scores and use them only for direction of change, never as a ranking.',
     'ar': 'واجهة المؤشرات تكتب الوحدة "Rank"، لكن مجموعة البيانات الأصلية («مؤشرات أداء الدول») تصف درجات على مقياس 0-100، وهو ما تناسبه القيم (مصر 90، السعودية 39). نعرضها كدرجات ونستخدمها لاتجاه التغير فقط، وليست ترتيباً.'},
    {'k': 'CPI', 'kind': 'base',
     'en': 'Consumer price indices use a different base year in each country, so levels cannot be compared between countries. We compute year-on-year change inside one country only. The Arab-region row carries a single value (9.39 in 2024) that cannot be an index on the same base, so we never use the aggregate.',
     'ar': 'الرقم القياسي لأسعار المستهلك يستخدم سنة أساس مختلفة لكل دولة، فالمستويات لا تُقارن بين الدول. نحسب التغير السنوي داخل الدولة فقط. صف المنطقة العربية يحمل قيمة واحدة (9.39 في 2024) لا تصلح رقماً قياسياً على نفس الأساس، لذلك لا نستخدم التجميع الإقليمي.'},
    {'k': 'TotalGDP', 'kind': 'projection',
     'en': 'IMF World Economic Outlook values from 2026 to 2031 are forecasts. The portal flags them as estimates; we also treat every year after 2025 as a projection whatever the flag says, and measured and projected years are drawn and counted separately.',
     'ar': 'قيم صندوق النقد الدولي من 2026 إلى 2031 توقعات. البوابة تعلّمها كتقديرات، ونحن أيضاً نعتبر كل سنة بعد 2025 إسقاطاً أياً كانت العلامة، ونفصل السنوات المقاسة عن المُسقطة في الرسم والعد.'},
    {'k': 'TotalDebt', 'kind': 'projection',
     'en': 'Debt-to-GDP from 2026 to 2031 is an IMF forecast, and the Arab-region aggregate has no value at all. We use country series only and stop the measured line at the last non-projected year.',
     'ar': 'الدين إلى الناتج من 2026 إلى 2031 توقع من صندوق النقد، وتجميع المنطقة العربية بلا قيمة أصلاً. نستخدم سلاسل الدول فقط ونوقف الخط المقاس عند آخر سنة غير مُسقطة.'},
    {'k': 'UnemploymentRate', 'kind': 'projection',
     'en': 'The ILO series runs to 2027 and the portal does not flag those years as estimates. We treat 2026 and 2027 as projections because they are after the snapshot year.',
     'ar': 'سلسلة منظمة العمل الدولية تمتد إلى 2027 والبوابة لا تعلّمها كتقديرات. نعتبرها إسقاطات لأنها بعد سنة اللقطة.'},
    {'k': 'FemaleLaborForceParticipation', 'kind': 'projection',
     'en': 'Values for 2026 and 2027 sit after the snapshot date; we treat them as projections and exclude them from measured comparisons.',
     'ar': 'قيم 2026 و2027 بعد تاريخ اللقطة، نعتبرها إسقاطات ونستبعدها من المقارنات المقاسة.'},
    {'k': 'FDI', 'kind': 'negative',
     'en': 'Foreign direct investment is negative in some country-years (divestment or reversal). That is a real value, not an error; we keep it and never plot it as zero.',
     'ar': 'الاستثمار الأجنبي المباشر سالب في بعض سنوات بعض الدول (سحب استثمارات). القيمة حقيقية وليست خطأ، نحفظها ولا نرسمها كصفر.'},
    {'k': 'Exports', 'kind': 'break',
     'en': 'Sudan 2013 (26.0 bn after 2.5 bn in 2012, then 6.2 bn in 2014) and Yemen 2018 and 2023 are breaks in the trade series, not growth. We keep the published values, flag them here, and do not build trend statements on those years.',
     'ar': 'السودان 2013 (26.0 مليار بعد 2.5 في 2012 ثم 6.2 في 2014) واليمن 2018 و2023 قطوعات في سلسلة التجارة وليست نمواً. نحفظ القيم المنشورة ونعلّمها هنا ولا نبني عليها عبارات اتجاه.'},
    {'k': 'TotalGDP', 'kind': 'break',
     'en': 'Sudan 1989 to 1990 falls from 16.85 to 2.25 billion dollars in one year. That is a break in the series, not a collapse in output; we do not use it in growth statements.',
     'ar': 'السودان من 1989 إلى 1990 يهبط من 16.85 إلى 2.25 مليار دولار في سنة. هذا قطع في السلسلة وليس انهياراً في الناتج، ولا نستخدمه في عبارات النمو.'},
    {'k': '*', 'kind': 'zeros',
     'en': 'We scanned every series for a published zero sitting between two positive values: 10 cases were found (three FDI country-years, two remittance shares, five women-in-parliament years). Each was inspected; all are physically possible (no women in parliament, no investment flow, a value that rounds to 0.00), so none was reclassified as a gap.',
     'ar': 'فحصنا كل السلاسل بحثاً عن صفر منشور بين قيمتين موجبين: وجدنا 10 حالات (ثلاث سنوات استثمار أجنبي، وحالتا تحويلات، وخمس سنوات للمرأة في البرلمان). راجعناها كلها وكلها ممكنة فعلياً (برلمان بلا نساء، أو تدفق استثماري صفري، أو قيمة تقرّب إلى 0.00)، فلم نُعدّ أيّاً منها فراغاً.'},
    {'k': '*', 'kind': 'gap',
     'en': 'A year the portal does not publish stays a gap: the line stops, the table prints a dash, and each screen names the missing years. Nothing is interpolated.',
     'ar': 'السنة التي لا تنشرها البوابة تبقى فراغاً: الخط يتوقف، والجدول يطبع شرطة، وكل شاشة تسمّي السنوات الناقصة. لا استيفاء ولا استقراء.'},
    {'k': 'ProportionOfChildrenAndYoungPeopleSchievingAMinimumProficiencyLevelInReadingAndMathematics', 'kind': 'empty',
     'en': 'This indicator ("Learning Deprivation") is listed by the API but returns no observations for any of the 23 country codes. We keep it in the app with an explicit "no data published" label and use it in no calculation.',
     'ar': 'هذا المؤشر («الحرمان التعليمي») مدرج في الواجهة لكنه لا يعيد أي مشاهدات لأي من رموز الدول الـ23. نبقيه في التطبيق بعلامة «لا توجد بيانات منشورة» ولا نستخدمه في أي حساب.'},
    {'k': 'WomenInParliament', 'kind': 'coverage',
     'en': 'Parliament membership is published per chamber-year and has holes (Comoros 1996 to 2003, Mauritania 1975 to 1996). We treat those as gaps and never as zeros.',
     'ar': 'عضوية البرلمان تُنشر لسنة الغرفة وفيها فراغات (جزر القمر 1996 إلى 2003، موريتانيا 1975 إلى 1996). نعتبرها فراغات وليست أصفاراً.'},
    {'k': 'PovertyRate', 'kind': 'definition',
     'en': 'Poverty here is the national poverty rate published by ESCWA, so a change in the national poverty line shows up as a change in the rate. It is not the international 2.15-dollar line and is not comparable across countries.',
     'ar': 'الفقر هنا هو معدل الفقر الوطني المنشور من الإسكوا، فتغيّر خط الفقر الوطني يظهر كتغيّر في المعدل. ليس خط 2.15 دولار الدولي وغير قابل للمقارنة بين الدول.'},
]

snap = {
    'meta': {
        'title_en': 'Arab Development Portal — data catalog and Arab region key indicators',
        'title_ar': 'بوابة التنمية العربية — دليل البيانات ومؤشرات المنطقة العربية الرئيسية',
        'publisher': 'Arab Development Portal (ESCWA / Arab Fund for Economic and Social Development)',
        'fetched': '2026-12-26',
        'snapshot_year': 2026,
        'api_indicators_list': 'https://api.arabdevelopmentportal.org/api/indicators/all?lang=en',
        'api_indicators_data': 'https://api.arabdevelopmentportal.org/api/indicators/data?indicator=<key>&isoCodes=<ISO3>&lang=en',
        'catalog_endpoint': 'POST https://dataportal.unescwa.org/DataCatalog/ListOfDatasets/?handler=DocumentsWithPagination&isACG=true',
        'catalog_page': 'https://dataportal.unescwa.org/Datacatalog',
        'licence_en': 'The portal classifies its catalogued datasets as "Public" and licenses them under a "Research data license" (the exact label on each dataset page: "Classification: Public ... License: Research data license"). The portal does not publish a public text of that licence on the dataset pages, and the key indicators are re-published from named producers (World Bank, IMF WEO, ILO, UNCTAD, UN Comtrade, ITU, UNICEF, WHO, UNDP, UNEP, IPU, UNSD). Commercial reuse is therefore not granted by the portal label: for commercial use, ask ESCWA/ADP and the original producer.',
        'licence_ar': 'تصنّف البوابة مجموعات بياناتها كـ«عامة» وترخّصها بـ«رخصة بيانات بحثية» (النص الحرفي على صفحة كل مجموعة: "Classification: Public ... License: Research data license"). البوابة لا تنشر نصاً علنياً لهذه الرخصة على صفحات البيانات، والمؤشرات الرئيسية معاد نشرها من جهات منتجة محددة (البنك الدولي، صندوق النقد، منظمة العمل الدولية، الأونكتاد، كومتراد، الاتحاد الدولي للاتصالات، يونيسف، الصحة العالمية، برنامج الأمم المتحدة الإنمائي، برنامج البيئة، الاتحاد البرلماني، الإحصاء الأممي). لذلك لا يمنح ترخيص البوابة حق الاستخدام التجاري: للاستخدام التجاري يُخاطب الإسكوا/البوابة والجهة المنتجة الأصلية.',
    },
    'countries': {k: {'en': v[0], 'ar': v[1], 'arab': k != 'ARAB'} for k, v in COUNTRIES.items()},
    'countryOrder': ORDER,
    'indicators': ind,
    'indicatorOrder': IND_ORDER,
    'noData': NO_DATA,
    'quality': QUALITY,
    'catalog': cat,
}

json.dump(snap, open(f'{D}/snapshot.json', 'w'), ensure_ascii=False)
print('snapshot bytes', os.path.getsize(f'{D}/snapshot.json'))
print('indicators', len(ind), 'order', len(IND_ORDER))
missing = [k for k in IND_ORDER if k not in ind]
print('missing from data', missing)
