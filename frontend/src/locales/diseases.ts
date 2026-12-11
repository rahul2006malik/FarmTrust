/**
 * Static disease name translations for all 38 model classes
 */

export interface DiseaseTranslation {
  en: string;
  hi: string;
  bn: string;
  scientific: string;
  common?: string;
}

export const DISEASE_NAMES: Record<string, DiseaseTranslation> = {
  // TOMATO DISEASES (10 classes)
  'Tomato___Bacterial_spot': {
    en: 'Tomato Bacterial Spot',
    hi: 'टमाटर का जीवाणु धब्बा',
    bn: 'টমেটোর ব্যাকটেরিয়া দাগ',
    scientific: 'Xanthomonas spp.',
  },
  'Tomato___Early_blight': {
    en: 'Tomato Early Blight',
    hi: 'टमाटर का अगेती झुलसा',
    bn: 'টমেটোর আগাম ধসা রোগ',
    scientific: 'Alternaria solani',
  },
  'Tomato___Late_blight': {
    en: 'Tomato Late Blight',
    hi: 'टमाटर का पछेती झुलसा',
    bn: 'টমেটোর দেরী ধসা রোগ',
    scientific: 'Phytophthora infestans',
  },
  'Tomato___Leaf_Mold': {
    en: 'Tomato Leaf Mold',
    hi: 'टमाटर का पत्ती फफूंदी',
    bn: 'টমেটোর পাতা ছাতা',
    scientific: 'Passalora fulva',
  },
  'Tomato___Septoria_leaf_spot': {
    en: 'Tomato Septoria Leaf Spot',
    hi: 'टमाटर का सेप्टोरिया पत्ती धब्बा',
    bn: 'টমেটোর সেপ্টোরিয়া পাতা দাগ',
    scientific: 'Septoria lycopersici',
  },
  'Tomato___Spider_mites Two-spotted_spider_mite': {
    en: 'Tomato Spider Mites',
    hi: 'टमाटर में मकड़ी के कीट',
    bn: 'টমেটোতে মাকড়সা মাইট',
    scientific: 'Tetranychus urticae',
  },
  'Tomato___Target_Spot': {
    en: 'Tomato Target Spot',
    hi: 'टमाटर का लक्ष्य धब्बा',
    bn: 'টমেটোর লক্ষ্য দাগ',
    scientific: 'Corynespora cassiicola',
  },
  'Tomato___Tomato_Yellow_Leaf_Curl_Virus': {
    en: 'Tomato Yellow Leaf Curl Virus',
    hi: 'टमाटर का पीला पत्ती मोड़ वायरस',
    bn: 'টমেটোর হলুদ পাতা কোঁকড়া ভাইরাস',
    scientific: 'Begomovirus',
  },
  'Tomato___Tomato_mosaic_virus': {
    en: 'Tomato Mosaic Virus',
    hi: 'टमाटर मोज़ेक वायरस',
    bn: 'টমেটো মোজাইক ভাইরাস',
    scientific: 'Tobamovirus',
  },
  'Tomato___healthy': {
    en: 'Healthy Tomato',
    hi: 'स्वस्थ टमाटर',
    bn: 'সুস্থ টমেটো',
    scientific: 'No disease detected',
  },

  // POTATO DISEASES (3 classes)
  'Potato___Early_blight': {
    en: 'Potato Early Blight',
    hi: 'आलू का अगेती झुलसा',
    bn: 'আলুর আগাম ধসা রোগ',
    scientific: 'Alternaria solani',
  },
  'Potato___Late_blight': {
    en: 'Potato Late Blight',
    hi: 'आलू का पछेती झुलसा',
    bn: 'আলুর দেরী ধসা রোগ',
    scientific: 'Phytophthora infestans',
  },
  'Potato___healthy': {
    en: 'Healthy Potato',
    hi: 'स्वस्थ आलू',
    bn: 'সুস্থ আলু',
    scientific: 'No disease detected',
  },

  // PEPPER DISEASES (2 classes)
  'Pepper,_bell___Bacterial_spot': {
    en: 'Pepper Bacterial Spot',
    hi: 'मिर्च का जीवाणु धब्बा',
    bn: 'মরিচের ব্যাকটেরিয়া দাগ',
    scientific: 'Xanthomonas spp.',
  },
  'Pepper,_bell___healthy': {
    en: 'Healthy Pepper',
    hi: 'स्वस्थ मिर्च',
    bn: 'সুস্থ মরিচ',
    scientific: 'No disease detected',
  },

  // CORN DISEASES (4 classes)
  'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot': {
    en: 'Corn Cercospora Leaf Spot',
    hi: 'मकई का सर्कोस्पोरा पत्ती धब्बा',
    bn: 'ভুট্টার সার্কোস্পোরা পাতা দাগ',
    scientific: 'Cercospora zeae-maydis',
  },
  'Corn_(maize)___Common_rust_': {
    en: 'Corn Common Rust',
    hi: 'मकई का सामान्य रतुआ',
    bn: 'ভুট্টার সাধারণ মরিচা',
    scientific: 'Puccinia sorghi',
  },
  'Corn_(maize)___Northern_Leaf_Blight': {
    en: 'Corn Northern Leaf Blight',
    hi: 'मकई का उत्तरी पत्ती झुलसा',
    bn: 'ভুট্টার উত্তর পাতা ধসা',
    scientific: 'Exserohilum turcicum',
  },
  'Corn_(maize)___healthy': {
    en: 'Healthy Corn',
    hi: 'स्वस्थ मकई',
    bn: 'সুস্থ ভুট্টা',
    scientific: 'No disease detected',
  },

  // GRAPE DISEASES (4 classes)
  'Grape___Black_rot': {
    en: 'Grape Black Rot',
    hi: 'अंगूर का काला सड़न',
    bn: 'আঙুরের কালো পচা',
    scientific: 'Guignardia bidwellii',
  },
  'Grape___Esca_(Black_Measles)': {
    en: 'Grape Esca',
    hi: 'अंगूर एस्का',
    bn: 'আঙুরের এসকা',
    scientific: 'Multiple fungi',
  },
  'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)': {
    en: 'Grape Leaf Blight',
    hi: 'अंगूर का पत्ती झुलसा',
    bn: 'আঙুরের পাতা ধসা',
    scientific: 'Isariopsis leafspot',
  },
  'Grape___healthy': {
    en: 'Healthy Grape',
    hi: 'स्वस्थ अंगूर',
    bn: 'সুস্থ আঙুর',
    scientific: 'No disease detected',
  },

  // APPLE DISEASES (4 classes)
  'Apple___Apple_scab': {
    en: 'Apple Scab',
    hi: 'सेब का खुरपी रोग',
    bn: 'আপেলের স্ক্যাব রোগ',
    scientific: 'Venturia inaequalis',
  },
  'Apple___Black_rot': {
    en: 'Apple Black Rot',
    hi: 'सेब का काला सड़न',
    bn: 'আপেলের কালো পচা',
    scientific: 'Botryosphaeria obtusa',
  },
  'Apple___Cedar_apple_rust': {
    en: 'Apple Cedar Rust',
    hi: 'सेब देवदार रतुआ',
    bn: 'আপেল সিডার মরিচা',
    scientific: 'Gymnosporangium juniperi-virginianae',
  },
  'Apple___healthy': {
    en: 'Healthy Apple',
    hi: 'स्वस्थ सेब',
    bn: 'সুস্থ আপেল',
    scientific: 'No disease detected',
  },

  // CHERRY DISEASES (2 classes)
  'Cherry_(including_sour)___Powdery_mildew': {
    en: 'Cherry Powdery Mildew',
    hi: 'चेरी चूर्णिल आसिता',
    bn: 'চেরি পাউডারি মিলডিউ',
    scientific: 'Podosphaera clandestina',
  },
  'Cherry_(including_sour)___healthy': {
    en: 'Healthy Cherry',
    hi: 'स्वस्थ चेरी',
    bn: 'সুস্থ চেরি',
    scientific: 'No disease detected',
  },

  // PEACH DISEASES (2 classes)
  'Peach___Bacterial_spot': {
    en: 'Peach Bacterial Spot',
    hi: 'आड़ू का जीवाणु धब्बा',
    bn: 'পীচের ব্যাকটেরিয়া দাগ',
    scientific: 'Xanthomonas arboricola',
  },
  'Peach___healthy': {
    en: 'Healthy Peach',
    hi: 'स्वस्थ आड़ू',
    bn: 'সুস্থ পীচ',
    scientific: 'No disease detected',
  },

  // STRAWBERRY DISEASES (2 classes)
  'Strawberry___Leaf_scorch': {
    en: 'Strawberry Leaf Scorch',
    hi: 'स्ट्रॉबेरी पत्ती झुलसा',
    bn: 'স্ট্রবেরি পাতা ঝলসানো',
    scientific: 'Diplocarpon earlianum',
  },
  'Strawberry___healthy': {
    en: 'Healthy Strawberry',
    hi: 'स्वस्थ स्ट्रॉबेरी',
    bn: 'সুস্থ স্ট্রবেরি',
    scientific: 'No disease detected',
  },

  // OTHERS
  'Blueberry___healthy': {
    en: 'Healthy Blueberry',
    hi: 'स्वस्थ ब्लूबेरी',
    bn: 'সুস্থ ব্লুবেরি',
    scientific: 'No disease detected',
  },
  'Soybean___healthy': {
    en: 'Healthy Soybean',
    hi: 'स्वस्थ सोयाबीन',
    bn: 'সুস্থ সয়াবিন',
    scientific: 'No disease detected',
  },
  'Squash___Powdery_mildew': {
    en: 'Squash Powdery Mildew',
    hi: 'कद्दू चूर्णिल आसिता',
    bn: 'স্কোয়াশ পাউডারি মিলডিউ',
    scientific: 'Erysiphe cichoracearum',
  },
  'Raspberry___healthy': {
    en: 'Healthy Raspberry',
    hi: 'स्वस्थ रसभरी',
    bn: 'সুস্থ রাস্পবেরি',
    scientific: 'No disease detected',
  },
  'Orange___Haunglongbing_(Citrus_greening)': {
    en: 'Citrus Greening (HLB)',
    hi: 'संतरे का सिट्रस ग्रीनिंग रोग',
    bn: 'কমলার সিট্রাস গ্রিনিং রোগ',
    scientific: 'Candidatus Liberibacter',
  },

  // RICE DISEASES
  'Rice___Leaf_Blast': {
    en: 'Rice Leaf Blast',
    hi: 'धान का झुलसा रोग',
    bn: 'ধানের ব্লাস্ট রোগ',
    scientific: 'Pyricularia oryzae',
  },
  'Rice___Neck_Blast': {
    en: 'Rice Neck Blast',
    hi: 'धान का गर्दन झुलसा',
    bn: 'ধানের নেক ব্লাস্ট',
    scientific: 'Magnaporthe oryzae',
  },
  'Rice___Brown_Spot': {
    en: 'Rice Brown Spot',
    hi: 'धान का भूरा धब्बा',
    bn: 'ধানের বাদামী দাগ',
    scientific: 'Cochliobolus miyabeanus',
  },
  'Rice___Bacterial_leaf_blight': {
    en: 'Rice Bacterial Leaf Blight',
    hi: 'धान का जीवाणु झुलसा',
    bn: 'ধানের পাতা ধসা রোগ',
    scientific: 'Xanthomonas oryzae',
  },

  // COTTON DISEASES
  'Cotton___Leaf_Spot': {
    en: 'Cotton Leaf Spot',
    hi: 'कपास का पत्ती धब्बा',
    bn: 'তুলোর পাতার দাগ',
    scientific: 'Alternaria macrospora',
  },
  'Cotton___Boll_Rot': {
    en: 'Cotton Boll Rot',
    hi: 'कपास का डोडा सड़न',
    bn: 'তুলোর বোল পচা',
    scientific: 'Fungal complex',
  },

  // WHEAT DISEASES
  'Wheat___Rust': {
    en: 'Wheat Rust',
    hi: 'गेहूं का रतुआ',
    bn: 'গমের মরিচা রোগ',
    scientific: 'Puccinia spp.',
  },
  'Wheat___Powdery_Mildew': {
    en: 'Wheat Powdery Mildew',
    hi: 'गेहूं की चूर्णिल आसिता',
    bn: 'গমের পাউডারি মিলডিউ',
    scientific: 'Blumeria graminis',
  },
};

const normalizeLookupKey = (key: string): string =>
  key.toLowerCase().replace(/___/g, '_').replace(/[\s,()-]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');

const NORMALIZED_DISEASE_MAP: Record<string, DiseaseTranslation> = Object.entries(DISEASE_NAMES).reduce(
  (acc, [k, val]) => {
    acc[normalizeLookupKey(k)] = val;
    acc[normalizeLookupKey(val.en)] = val;
    return acc;
  },
  {} as Record<string, DiseaseTranslation>
);

export const getDiseaseName = (
  diseaseKey: string,
  language: 'en' | 'hi' | 'bn'
): string => {
  const direct = DISEASE_NAMES[diseaseKey];
  if (direct) return direct[language];
  const normalized = NORMALIZED_DISEASE_MAP[normalizeLookupKey(diseaseKey)];
  if (normalized) return normalized[language];
  return diseaseKey.replace(/___/g, ' ').replace(/_/g, ' ');
};

export const getDiseaseInfo = (diseaseKey: string): DiseaseTranslation | null => {
  return DISEASE_NAMES[diseaseKey] || NORMALIZED_DISEASE_MAP[normalizeLookupKey(diseaseKey)] || null;
};
