export interface Ceremony {
  id: string;
  dayKey: 'day-1' | 'day-2' | 'day-3' | 'day-4';
  dayBadge: string;
  title: string;
  dateDisplay: string;
  timeDisplay: string;
  timeNote?: string;
  description: string;
  venueName: string;
  venueArea: string;
  mapsUrl: string;
  specialNote?: string;
  startIso: string;
  endIso: string;
  icon: 'ganesh' | 'bandoli' | 'preetibhoj' | 'mayra' | 'baraat' | 'pheras' | 'swagat';
  mood: 'daylight' | 'twilight';
}

export interface FamilyBranch {
  id: string;
  title: string;
  subtitle: string;
  members: string[];
}

export interface ContactPerson {
  id: string;
  title: string;
  subtitle: string;
  phoneDisplay: string;
  telHref: string;
  whatsappUrl: string;
  note: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const weddingData = {
  seo: {
    siteTitle: 'शुभ विवाह निमंत्रण — किशन एवं सरिता | कुलरिया परिवार, बाड़मेर',
    description:
      'श्री कुलदेवी माँ एवं आराध्यदेव श्री विश्वकर्मा भगवान की असीम अनुकम्पा से आयुष्मान किशन एवं आयुष्मती सरिता के शुभ विवाह का सादर निमंत्रण — कुलरिया परिवार, निम्बा की ढाणी, बाड़मेर (राज.)।',
  },
  auspicious: {
    om: '।। ओ३म् ।।',
    headerTitle: 'शुभ विवाह',
    invocations: [
      '।। श्री कुलदेवी माँ नमः ।।',
      '।। श्री गणेशाय नमः ।।',
      '।। श्री विश्वकर्माय नमः ।।',
      '।। श्री माता-पिता गुरुदेवाय नमः ।।',
    ],
    ganeshVandana:
      'विघ्न हरण मंगल करण, श्री गणनायक गणराज।\nरिद्धि-सिद्धि सहित पधारजो, पूरण करजो काज।।',
    blessingsText:
      'श्री कुलदेवी माँ एवं आराध्यदेव श्री विश्वकर्मा भगवान की असीम अनुकम्पा एवं स्व. श्रीमती अणसीदेवी धर्मपत्नी स्व. श्री पीरारामजी कुलरिया के दिव्याशीष से यह शुभ विवाह निश्चित हुआ है:',
  },
  couple: {
    monogram: 'KS',
    groomTitle: 'वर',
    groomFirst: 'किशन',
    groomFull: 'आयुष्मान किशन',
    groomParents: 'सुपुत्र: श्रीमती अमरूदेवी एवं श्री चुन्नीलाल कुलरिया',
    groomHouse: 'कुलरिया परिवार · निम्बा की ढाणी, बाड़मेर',
    brideTitle: 'वधू',
    brideFirst: 'सरिता',
    brideFull: 'आयुष्मती सरिता',
    brideParents: 'सुपुत्री: श्रीमती लुणीदेवी एवं श्री इन्द्रारामजी वंश',
    brideHouse: 'वंश परिवार · सणतरा',
    tithiDisplay: 'वि.सं. 2083 फाल्गुन शुक्ल पक्ष एकम्',
    dateSpan: '5 – 11 मार्च 2027',
    shortDateDisplay: '9 मार्च 2027, मंगलवार',
    mainWeddingDateDisplay: 'मंगलवार, 9 मार्च 2027',
    // नई आगामी विवाह तिथि तय होने पर यहाँ ISO तिथि (जैसे '2027-03-09T16:00:00+05:30') अपडेट करें
    countdownTargetIso: '2027-03-09T16:00:00+05:30',
  },
  host: {
    inviterLabel: 'निमंत्रक',
    inviterName: 'श्री मूलाराम पुत्र स्व. श्री पीरारामजी सुथार (कुलरिया परिवार)',
    venueLabel: 'आमंत्रण स्थल',
    venueAddress: 'मु.पो. निम्बा की ढाणी, बाड़मेर (राज.)',
    venueMapsUrl: 'https://maps.google.com/?q=Nimba+Ki+Dhani+Barmer+Rajasthan',
    firmLabel: 'प्रतिष्ठान',
    firmName: 'जय भवानी फर्नीचर, नवसारी',
    baraatNote:
      'विशेष सूचना: बारात श्रीमान् इन्द्रारामजी सुपुत्र स्व. श्री हड़मतारामजी वंश, सणतरा वालों के यहाँ बस द्वारा जाएगी।',
    baraatDestination: 'सणतरा (श्रीमान् इन्द्रारामजी वंश का निवास स्थान)',
    baraatMapsUrl: 'https://maps.google.com/?q=Barmer+Rajasthan',
  },
  ceremonies: [
    {
      id: 'ghritpan-vinayak',
      dayKey: 'day-1',
      dayBadge: 'प्रथम दिवस · शुक्रवार',
      title: 'घृतपान / विनायक पूजन',
      dateDisplay: '5 मार्च 2027, शुक्रवार',
      timeDisplay: 'सुबह 10:00 बजे',
      description:
        'प्रथम पूज्य श्री गणेशजी एवं श्री विश्वकर्मा भगवान के पूजन व घृतपान संस्कार के साथ मांगलिक विवाह उत्सव का शुभ आरम्भ।',
      venueName: 'निज निवास',
      venueArea: 'बाड़मेर (राज.)',
      mapsUrl: 'https://maps.google.com/?q=Nimba+Ki+Dhani+Barmer+Rajasthan',
      startIso: '2027-03-05T10:00:00+05:30',
      endIso: '2027-03-05T13:00:00+05:30',
      icon: 'ganesh',
      mood: 'daylight',
    },
    {
      id: 'bandoli',
      dayKey: 'day-2',
      dayBadge: 'द्वितीय दिवस · सोमवार',
      title: 'बन्दौली',
      dateDisplay: '8 मार्च 2027, सोमवार',
      timeDisplay: 'रात 9:00 बजे',
      description:
        'मारवाड़ी लोकगीतों, ढोल-नगाड़ों और मंगल बधाइयों के साथ रात्रि बन्दौली शोभायात्रा व स्नेह मिलन।',
      venueName: 'निज निवास',
      venueArea: 'बाड़मेर (राज.)',
      mapsUrl: 'https://maps.google.com/?q=Nimba+Ki+Dhani+Barmer+Rajasthan',
      startIso: '2027-03-08T21:00:00+05:30',
      endIso: '2027-03-08T23:30:00+05:30',
      icon: 'bandoli',
      mood: 'twilight',
    },
    {
      id: 'naitra-preetibhoj',
      dayKey: 'day-3',
      dayBadge: 'विवाह दिवस · मंगलवार',
      title: 'नैत्र / प्रीतिभोज',
      dateDisplay: '9 मार्च 2027, मंगलवार',
      timeDisplay: 'सुबह 10:00 बजे',
      description:
        'सगे-सम्बन्धियों एवं ग्रामवासियों का सस्नेह स्वागत, नैत्र रस्म एवं पारंपरिक मारवाड़ी प्रीतिभोज।',
      venueName: 'निज निवास',
      venueArea: 'बाड़मेर (राज.)',
      mapsUrl: 'https://maps.google.com/?q=Nimba+Ki+Dhani+Barmer+Rajasthan',
      startIso: '2027-03-09T10:00:00+05:30',
      endIso: '2027-03-09T14:00:00+05:30',
      icon: 'preetibhoj',
      mood: 'daylight',
    },
    {
      id: 'mayra-sabha',
      dayKey: 'day-3',
      dayBadge: 'विवाह दिवस · मंगलवार',
      title: 'मायरा / सभा',
      dateDisplay: '9 मार्च 2027, मंगलवार',
      timeDisplay: 'दोपहर',
      timeNote: 'प्रीतिभोज के बाद',
      description:
        'ननिहाल पक्ष (सलुण परिवार, बाटाडु) द्वारा स्नेहभरा मायरा (भात) एवं पारिवारिक सभा का शुभ आयोजन।',
      venueName: 'निज निवास',
      venueArea: 'बाड़मेर (राज.)',
      mapsUrl: 'https://maps.google.com/?q=Nimba+Ki+Dhani+Barmer+Rajasthan',
      startIso: '2027-03-09T13:30:00+05:30',
      endIso: '2027-03-09T15:30:00+05:30',
      icon: 'mayra',
      mood: 'daylight',
    },
    {
      id: 'baraat-prasthan',
      dayKey: 'day-3',
      dayBadge: 'विवाह दिवस · मंगलवार',
      title: 'बारात प्रस्थान',
      dateDisplay: '9 मार्च 2027, मंगलवार',
      timeDisplay: 'शाम 4:00 बजे',
      description:
        'ढोल-बाजे और शाही मारवाड़ी साफे के साथ शुभ बारात प्रस्थान।',
      venueName: 'निम्बा की ढाणी से सणतरा प्रस्थान',
      venueArea: 'गंतव्य: श्रीमान् इन्द्रारामजी वंश, सणतरा',
      mapsUrl: 'https://maps.google.com/?q=Barmer+Rajasthan',
      specialNote:
        'विशेष सूचना: बारात श्रीमान् इन्द्रारामजी सुपुत्र स्व. श्री हड़मतारामजी वंश, सणतरा वालों के यहाँ बस द्वारा जाएगी।',
      startIso: '2027-03-09T16:00:00+05:30',
      endIso: '2027-03-09T19:00:00+05:30',
      icon: 'baraat',
      mood: 'twilight',
    },
    {
      id: 'panigrahan-sanskar',
      dayKey: 'day-3',
      dayBadge: 'शुभ लग्न · मंगलवार रात्रि',
      title: 'पाणिग्रहण संस्कार',
      dateDisplay: '9 मार्च 2027, मंगलवार',
      timeDisplay: 'तड़के 3:56 बजे',
      timeNote: 'मंगलवार रात के बाद',
      description:
        'पवित्र अग्नि के समक्ष वैदिक मंत्रोच्चार, तोरण वंदना, हस्तमिलाप एवं सप्तपदी पाणिग्रहण संस्कार।',
      venueName: 'श्रीमान् इन्द्रारामजी वंश निवास, सणतरा',
      venueArea: 'बाड़मेर (राज.)',
      mapsUrl: 'https://maps.google.com/?q=Barmer+Rajasthan',
      startIso: '2027-03-10T03:56:00+05:30',
      endIso: '2027-03-10T06:00:00+05:30',
      icon: 'pheras',
      mood: 'twilight',
    },
    {
      id: 'swagat-aagman',
      dayKey: 'day-4',
      dayBadge: 'आशीर्वाद दिवस · गुरुवार',
      title: 'स्वागत / आगमन',
      dateDisplay: '11 मार्च 2027, गुरुवार',
      timeDisplay: 'सुबह 10:00 बजे से',
      description:
        'नवदम्पती किशन एवं सरिता का कुलरिया परिवार में मंगल स्वागत, गृहप्रवेश एवं समस्त ज्येष्ठजनों का आशीर्वाद समारोह।',
      venueName: 'निज निवास',
      venueArea: 'बाड़मेर (राज.)',
      mapsUrl: 'https://maps.google.com/?q=Nimba+Ki+Dhani+Barmer+Rajasthan',
      startIso: '2027-03-11T10:00:00+05:30',
      endIso: '2027-03-11T16:00:00+05:30',
      icon: 'swagat',
      mood: 'daylight',
    },
  ] satisfies Ceremony[],
  balManuhar: {
    title: 'बाल मनुहार',
    quote: '“म्हालै काकोसा रे ब्याव में जलुल-जलुल पधारजो सा।”',
    children: ['महेश्वरी', 'डिम्पल', 'आयुष', 'गरिमा', 'गरिष्मा'],
  },
  familyBranches: [
    {
      id: 'nanihal',
      title: 'ननिहाल पक्ष',
      subtitle: 'समस्त सलुण परिवार, बाटाडु',
      members: [
        'श्री खुमारामजी',
        'श्री लीलारामजी',
        'श्री खेमारामजी',
        'पुरारामजी',
        'मानारामजी',
        'डूंगरारामजी',
        'आदुरामजी',
        'हस्तारामजी',
        'बाबुलालजी',
        'आम्बारामजी',
        'प्रेमारामजी',
        'हीरारामजी',
        'ओमप्रकाशजी',
        'हीरारामजी',
        'गोमारामजी',
        'बांकारामजी',
        'देवारामजी',
        'दुर्गारामजी',
        'नरेश',
        'कपिल',
        'एवं समस्त सलुण परिवार, बाटाडु',
      ],
    },
    {
      id: 'bhuada',
      title: 'भुआड़ा पक्ष',
      subtitle: 'आत्मीय स्वजन',
      members: [
        'श्री चेतनारामजी माकड़',
        'श्री सरूपारामजी आसदेव',
        'श्री रामुरामजी आसदेव',
        'श्री रूपारामजी पड़मा',
        'श्री पदमारामजी जोपिंग',
      ],
    },
    {
      id: 'jawai',
      title: 'जवांई पक्ष',
      subtitle: 'पावणा एवं परिवारजन',
      members: [
        'श्री किशनारामजी माकड़',
        'श्री वंशीलालजी छड़िया',
        'श्री रावतारामजी पड़मा',
        'श्री कानारामजी वंश',
        'श्री देवारामजी सलुण',
        'श्री पप्पुरामजी छड़िया',
        'श्री रेवतरामजी धीर',
        'श्री नरूरामजी धीर',
        'श्री जसराजजी आसदेव',
        'श्री सुरेशकुमारजी बुढ़ड़',
        'श्री सुरेशकुमारजी वंश',
        'श्री नरपतरामजी आसदेव',
        'श्री अशोककुमारजी धीर',
        'श्री सुरेशकुमारजी गेपाल',
        'श्री तेजारामजी छड़िया',
        'श्री सरूपरामजी छड़िया',
        'कमलेशजी ऊटा',
        'दुर्गारामजी सलुण',
        'वीरमारामजी धीर',
        'सुरतारामजी रा पावणा (2)',
      ],
    },
    {
      id: 'vinit',
      title: 'विनीत / विशेष प्रार्थी',
      subtitle: 'स्नेह निवेदनकर्ता',
      members: [
        'श्री लालुरामजी',
        'पोकररामजी आसदेव',
        'श्री चुतराराम बरड़वा',
        'श्री थानाराम डोयल',
        'श्री दुर्गाराम आसदेव',
        'श्री शिवराम धीर',
        'श्री हड़मानराम आसदेव (भाणेज)',
        'श्री रेवतराम छड़िया',
        'श्री बाबुलाल मांडण',
        'श्री ताराराम माकड़ (भाणेज)',
      ],
    },
    {
      id: 'darshanabhilashi',
      title: 'दर्शनाभिलाषी',
      subtitle: 'समस्त कुलरिया परिवार व स्वजन',
      members: [
        'जोधारामजी',
        'भंवरलालजी',
        'देवाराम',
        'आम्बाराम',
        'ऊमाराम',
        'केशाराम',
        'कोहलाराम',
        'मुलाराम',
        'सुरताराम',
        'डालुराम',
        'अमुराम',
        'डुंगरराम',
        'सवाईराम',
        'चम्पालाल',
        'लाधुराम',
        'तिलाराम',
        'गणेशराम',
        'डूंगरराम',
        'सोहनलाल',
        'प्रतापराम',
        'हरीश',
        'जेताराम',
        'कमलेश',
        'श्रवण',
        'कंवराज',
        'गुणेश',
        'महेन्द्र',
        'गोरधनराम',
        'दिनेश',
        'भरत',
        'भटु',
        'जैयस',
        'भावेश',
        'महेश',
        'धर्मेश',
        'शैलेन्द्र',
        'आयुष',
        'मनोज',
        'एवं समस्त कुलरिया परिवार',
      ],
    },
    {
      id: 'mamosa',
      title: 'स्नेहीजन · मामोसा',
      subtitle: 'स्नेहमयी उपस्थिति',
      members: ['सुरेश', 'मोहित', 'रिया', 'देवा', 'विष्णु', 'दशरथ', 'नवीना', 'गोपाल'],
    },
  ] satisfies FamilyBranch[],
  contacts: [
    {
      id: 'contact-1',
      title: 'कुलरिया परिवार — मुख्य संपर्क सूत्र',
      subtitle: 'श्री मूलारामजी सुथार व परिवारजन',
      phoneDisplay: '+91 98252 98696',
      telHref: 'tel:+919825298696',
      whatsappUrl:
        'https://wa.me/919825298696?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87!%20%E0%A4%95%E0%A4%BF%E0%A4%B6%E0%A4%A8%20%E0%A4%8F%E0%A4%B5%E0%A4%82%20%E0%A4%B8%E0%A4%B0%E0%A4%BF%E0%A4%A4%E0%A4%BE%20%E0%A4%95%E0%A5%87%20%E0%A4%B6%E0%A5%81%E0%A4%AD%20%E0%A4%B5%E0%A4%BF%E0%A4%B5%E0%A4%BE%E0%A4%B9%20%E0%A4%B9%E0%A5%87%E0%A4%A4%E0%A5%81%20%E0%A4%B8%E0%A4%82%E0%A4%AA%E0%A4%B0%E0%A5%8D%E0%A4%95%E0%A5%A4',
      note: 'निम्बा की ढाणी आगमन, कार्यक्रम समय व पारिवारिक स्वागत हेतु संपर्क करें।',
    },
    {
      id: 'contact-2',
      title: 'पारिवारिक सहयोग एवं बारात व्यवस्था',
      subtitle: 'कुलरिया परिवार (बाड़मेर एवं नवसारी)',
      phoneDisplay: '+91 95106 31775',
      telHref: 'tel:+919510631775',
      whatsappUrl:
        'https://wa.me/919510631775?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87!%20%E0%A4%AC%E0%A4%BE%E0%A4%B0%E0%A4%BE%E0%A4%A4%20%E0%A4%AC%E0%A4%B8%20%E0%A4%B5%20%E0%A4%86%E0%A4%97%E0%A4%AE%E0%A4%A8%20%E0%A4%B8%E0%A5%82%E0%A4%9A%E0%A4%A8%E0%A4%BE%20%E0%A4%B9%E0%A5%87%E0%A4%A4%E0%A5%81%E0%A5%A4',
      note: 'बारात बस व्यवस्था (सणतरा प्रस्थान), ठहराव व मार्ग जानकारी के लिए सीधे कॉल या व्हाट्सऐप करें।',
    },
  ] satisfies ContactPerson[],
  faqs: [
    {
      question: 'बारात किस स्थान से और कैसे प्रस्थान करेगी?',
      answer:
        'बारात 9 मार्च को शाम 4:00 बजे मु.पो. निम्बा की ढाणी (बाड़मेर) से प्रस्थान कर श्रीमान् इन्द्रारामजी सुपुत्र स्व. श्री हड़मतारामजी वंश, सणतरा वालों के यहाँ बस द्वारा जाएगी।',
    },
    {
      question: 'आगमन की सूचना या परिवार सदस्यों की संख्या कैसे बताएं?',
      answer:
        'किसी ऑनलाइन फॉर्म की आवश्यकता नहीं है। आप सीधे WhatsApp या फोन कॉल बटन दबाकर 9825298696 अथवा 9510631775 पर अपनी उपस्थिति व आगमन की सूचना दे सकते हैं।',
    },
    {
      question: 'पाणिग्रहण संस्कार (फेरे) किस समय निर्धारित हैं?',
      answer:
        'शुभ पाणिग्रहण संस्कार (फेरे) मंगलवार, 9 मार्च की रात के बाद बुधवार तड़के 3:56 बजे सणतरा में सम्पन्न होंगे।',
    },
  ] satisfies FaqItem[],
} as const;
