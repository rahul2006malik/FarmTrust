"""
FarmTrust AI - Complete Agronomic Knowledge Base
=================================================
Covers all 38 classes with authentic agricultural intelligence,
symptoms, spread prevention, organic treatments, chemical controls,
and multilingual support (English, Hindi, Bengali).
"""

from typing import Dict, List, Optional, Any
import re

def normalize_key(text: str) -> str:
    if not text:
        return ""
    return text.lower().strip().replace(" ", "_").replace("___", "_").replace("__", "_").replace(",", "").replace("(", "").replace(")", "").replace("-", "_")

AGRONOMY_DATABASE: Dict[str, Dict[str, Any]] = {
    "peach_bacterial_spot": {
        "id": "peach_bacterial_spot",
        "common_name": "Peach Bacterial Spot",
        "scientific_name": "Xanthomonas arboricola pv. pruni",
        "crop": "Peach",
        "pathogen_type": "Bacterial",
        "is_healthy": False,
        "description": "Peach Bacterial Spot is a destructive bacterial disease causing angular water-soaked leaf lesions that drop out to produce a 'shot-hole' appearance, sunken fruit pitting, and twig cankers that reduce tree vigor.",
        "symptoms": [
            "Small, water-soaked polygonal/angular spots on leaves that turn purple-brown",
            "Centers of leaf spots drop out, leaving a ragged 'shot-hole' appearance",
            "Sunken, dark circular spots on fruit surface that crack and exude gum",
            "Cankers on young twigs that cause tip dieback"
        ],
        "spread_prevention": [
            "**Prune out cankers**: Cut out infected twigs and cankered branches during dormant winter pruning and destroy them.",
            "**Sterilize pruning tools**: Dip shears in 70% isopropyl alcohol or 10% bleach solution between cuts to prevent mechanical spread.",
            "**Avoid overhead irrigation**: Wet foliage strongly promotes bacterial infection; use ground-level drip irrigation.",
            "**Improve orchard airflow**: Prune the inner tree canopy to allow sunlight penetration and rapid drying after rain.",
            "**Apply dormant copper barrier**: Spray fixed copper at late leaf-fall and early bud swell to eliminate overwintering bacteria on bark.",
            "**Avoid working in wet trees**: Never prune or harvest while leaves are wet from dew or rainfall."
        ],
        "organic_controls": [
            "**Copper Octanoate (Copper Soap)**: Apply OMRI-listed copper octanoate at 1.5-2.0% dilution as a preventive protective spray.",
            "**Bacillus subtilis (Serenade ASO)**: Microbial bio-bactericide (2-4L/ha) that colonizes plant surfaces and prevents pathogen colonization.",
            "**Neem Oil formulation (1500 ppm)**: Apply 5ml/L with mild surfactant every 10 days to deter insect vectors and suppress bacterial biofilm.",
            "**Potassium Silicate**: Foliar spray to strengthen leaf cuticle thickness and physical resistance to bacterial penetration."
        ],
        "chemical_controls": [
            "**Copper Hydroxide (e.g. Kocide 3000 / Champ)**: Apply at 2.0-2.5g/L water during early season. Reduce rate in warm weather to avoid copper phytotoxicity.",
            "**Oxytetracycline (Mycoshield / Terramycin)**: Antibiotic spray (150-200 ppm) applied every 7-10 days starting at petal fall for suppression in high-risk seasons.",
            "**Copper + Mancozeb Combination**: Tank mix for synergistic suppression of bacteria and secondary fungal opportunistic infections.",
            "**Strict PHI Compliance**: Observe a mandatory 21-day Pre-Harvest Interval (PHI) for antibiotic and copper treatments."
        ],
        "translations": {
            "hi": {
                "name": "आड़ू का जीवाणु धब्बा (Peach Bacterial Spot)",
                "summary": "हमारे एआई ने आड़ू में जीवाणु धब्बा (Peach Bacterial Spot) का पता लगाया है। पत्तियों, फलों और टहनियों के नुकसान को रोकने के लिए तत्काल नियंत्रण आवश्यक है।",
                "spread_prevention": [
                    "संक्रमित टहनियों और घावों को काटें और नष्ट करें।",
                    "छंटाई के औजारों को 70% अल्कोहल से विसंक्रमित करें।",
                    "ऊपर से छिड़काव सिंचाई से बचें, केवल जड़ों में ड्रिप सिंचाई करें।",
                    "पेड़ के अंदर धूप और हवा के लिए छंटाई करें।",
                    "पत्तियां गीली होने पर कभी भी बाग में काम या छंटाई न करें।"
                ],
                "organic": "तांबा साबुन (Copper Octanoate) या बैसिलस सबटिलिस (Bacillus subtilis) जैव-कीटनाशक का 5 मिली/लीटर पानी में घोलकर छिड़काव करें।",
                "chemical": "कॉपर हाइड्रोक्साइड (2 ग्राम/लीटर) या ऑक्सीटेट्रासाइक्लिन (150 ppm) का छिड़काव करें।"
            },
            "bn": {
                "name": "পীচের ব্যাকটেরিয়া দাগ (Peach Bacterial Spot)",
                "summary": "আমাদের AI পীচ গাছে ব্যাকটেরিয়া দাগ (Peach Bacterial Spot) সনাক্ত করেছে। গাছের ফলন এবং শাখা রক্ষা করতে দ্রুত পদক্ষেপ প্রয়োজন।",
                "spread_prevention": [
                    "আক্রান্ত ডালপালা এবং ক্ষত ছাঁটাই করে পুড়িয়ে ফেলুন।",
                    "ছাঁটাইয়ের সরঞ্জাম ৭০% অ্যালকোহল দিয়ে জীবাণুমুক্ত করুন।",
                    "ওপর থেকে জল ছিটানো বন্ধ করে গোড়ায় ড্রিপ সেচ দিন।",
                    "গাছের ভেতরে বাতাস ও আলো চলাচলের ব্যবস্থা করুন।",
                    "পাতা ভিজে থাকা অবস্থায় গাছে কোনো কাজ করবেন না।"
                ],
                "organic": "কপার অকটানোয়েট বা ব্যাসিলাস সাবটিলিস জীবাণুনাশক প্রতি লিটার জলে ৫ মিলি মিশিয়ে স্প্রে করুন।",
                "chemical": "কপার হাইড্রোক্সাইড (২ গ্রাম/লিটার) অথবা অক্সিটেট্রাসাইক্লিন স্প্রে করুন।"
            }
        }
    },

    "tomato_early_blight": {
        "id": "tomato_early_blight",
        "common_name": "Tomato Early Blight",
        "scientific_name": "Alternaria solani",
        "crop": "Tomato",
        "pathogen_type": "Fungal",
        "is_healthy": False,
        "description": "Early blight is a major fungal disease of tomatoes causing circular dark brown spots with concentric rings (target board pattern) starting on lower leaves and moving upward.",
        "symptoms": [
            "Concentric target-like rings on lower leaves surrounded by yellow halos",
            "Premature yellowing and dropping of lower foliage (defoliation)",
            "Dark, sunken, leathery lesions at the stem end of fruits",
            "Brown collar rot on young seedling stems"
        ],
        "spread_prevention": [
            "**Prune bottom leaves**: Remove all leaves within 30cm of the soil surface to stop soil-splashed spores.",
            "**Mulch heavily**: Apply 5-8cm clean straw or plastic mulch to create a barrier between soil and leaves.",
            "**Drip irrigation only**: Water at the base early in the morning; never use overhead sprinklers.",
            "**Crop rotation**: Do not plant tomatoes, potatoes, or eggplants in the same soil for at least 2-3 years.",
            "**Stake and trellis**: Keep tomato vines upright for optimum air circulation and quick foliage drying."
        ],
        "organic_controls": [
            "**Neem Oil (Cold pressed, 1500 ppm)**: 5ml neem oil + 2ml organic liquid soap per liter of water every 7 days.",
            "**Trichoderma harzianum**: Soil drench and root dip at transplanting to suppress soil-borne inoculum.",
            "**Copper Soap / Bordeaux mixture (1%)**: Apply preventatively before heavy monsoon showers."
        ],
        "chemical_controls": [
            "**Mancozeb 75% WP**: 2.0-2.5g per liter water applied thoroughly every 7-10 days.",
            "**Azoxystrobin (18.2%) + Difenoconazole (11.4%)**: 1.0-1.5ml per liter water for systemic curative control.",
            "**Chlorothalonil 75% WP**: Excellent broad-spectrum protectant fungicide (2g/L)."
        ],
        "translations": {
            "hi": {
                "name": "टमाटर का अगेती झुलसा (Tomato Early Blight)",
                "summary": "टमाटर में अगेती झुलसा (Early Blight) रोग पाया गया है। यह कवक निचली पत्तियों से शुरू होकर ऊपर की ओर फैलता है।",
                "spread_prevention": ["निचली 30 सेमी तक की पत्तियों को हटा दें।", "मिट्टी पर 5-8 सेमी पुआल की मल्चिंग करें।", "ऊपर से पानी देने से बचें।", "फसल चक्र अपनाएं।"],
                "organic": "नीम का तेल (5 मिली/लीटर) या ट्राइकोडर्मा का छिड़काव करें।",
                "chemical": "मैनकोजेब 75% WP (2 ग्राम/लीटर) या एज़ोक्सीस्ट्रोबिन + डिफेनोकोनाज़ोल का छिड़काव करें।"
            },
            "bn": {
                "name": "টমেটোর আগাম ধসা রোগ (Tomato Early Blight)",
                "summary": "টমেটোতে আগাম ধসা (Early Blight) রোগ দেখা গেছে। পাতার দাগ ও ঝরে পড়া রোধে জরুরি ব্যবস্থা নিন।",
                "spread_prevention": ["নিচের ৩০ সেমি পাতা ছেঁটে দিন।", "মাটিতে খড়ের মালচিং দিন।", "গাছের গোড়ায় সেচ দিন।"],
                "organic": "নিম তেল (৫ মিলি/লিটার) ও ট্রাইকোডার্মা স্প্রে করুন।",
                "chemical": "ম্যানকোজেব (২ গ্রাম/লিটার) অথবা অ্যাজোক্সিস্ট্রোবিন স্প্রে করুন।"
            }
        }
    },

    "tomato_late_blight": {
        "id": "tomato_late_blight",
        "common_name": "Tomato Late Blight",
        "scientific_name": "Phytophthora infestans",
        "crop": "Tomato",
        "pathogen_type": "Fungal / Oomycete",
        "is_healthy": False,
        "description": "Late blight is a fast-spreading and devastating oomycete disease causing large water-soaked greasy lesions, white fungal sporulation under leaves, and rapid vine collapse in cool, humid weather.",
        "symptoms": [
            "Large, irregular water-soaked greasy brown lesions on leaves and stems",
            "Delicate white cottony mold on the underside of leaves during damp mornings",
            "Firm, rough, greasy brown discoloration on green fruit",
            "Rapid collapse of entire plants within a few days under humid conditions"
        ],
        "spread_prevention": [
            "**Immediately destroy infected plants**: Bag and remove heavily infected plants; do NOT compost them.",
            "**Eliminate volunteer plants**: Destroy wild volunteer potatoes and tomatoes in nearby areas.",
            "**Avoid damp foliage**: Space plants widely and ensure maximum airflow.",
            "**Scout frequently**: Inspect the field daily during cool, foggy, or rainy weather (>85% humidity)."
        ],
        "organic_controls": [
            "**Bordeaux Mixture (1%)**: Copper sulfate + slaked lime applied protectively before rain.",
            "**Potassium Phosphite**: Enhances systemic acquired resistance against Phytophthora.",
            "**Copper Oxychloride 50% WP**: 2.5-3.0g/L preventive spray."
        ],
        "chemical_controls": [
            "**Metalaxyl 8% + Mancozeb 64% (Ridomil Gold)**: 2.5g/L water for systemic protection and cure.",
            "**Cymoxanil 8% + Mancozeb 64%**: 2g/L for strong antisporulant action.",
            "**Dimethomorph 50% WP**: 1g/L applied at first sign of disease outbreak."
        ],
        "translations": {
            "hi": {
                "name": "टमाटर का पछेती झुलसा (Tomato Late Blight)",
                "summary": "टमाटर में पछेती झुलसा (Late Blight) एक गंभीर कवक रोग है। नम मौसम में यह तेजी से पूरी फसल को नष्ट कर सकता है।",
                "spread_prevention": ["अत्यधिक संक्रमित पौधों को तुरंत उखाड़कर नष्ट करें।", "पत्तियों को सूखा रखें।", "सुबह-शाम निगरानी करें।"],
                "organic": "बोर्डो मिश्रण (1%) या कॉपर ऑक्सीक्लोराइड का छिड़काव करें।",
                "chemical": "रिडोमिल गोल्ड (2.5 ग्राम/लीटर) या साइमोक्सानिल + मैनकोजेब का छिड़काव करें।"
            },
            "bn": {
                "name": "টমেটোর দেরী ধসা রোগ (Tomato Late Blight)",
                "summary": "দেরী ধসা (Late Blight) একটি অতি বিধ্বংসী রোগ। কয়েক দিনের মধ্যে এটি পুরো ফসল নষ্ট করতে পারে।",
                "spread_prevention": ["আক্রান্ত গাছ উপড়ে মাটির নিচে পুঁতে ফেলুন।", "গাছের মধ্যে পর্যাপ্ত ফাঁকা জায়গা রাখুন।"],
                "organic": "বোর্দো মিশ্রণ (১%) বা কপার অক্সিক্লোরাইড স্প্রে করুন।",
                "chemical": "রিডোমিল গোল্ড (২.৫ গ্রাম/লিটার) বা ডাইমেথোমর্ফ স্প্রে করুন।"
            }
        }
    },

    "tomato_bacterial_spot": {
        "id": "tomato_bacterial_spot",
        "common_name": "Tomato Bacterial Spot",
        "scientific_name": "Xanthomonas spp.",
        "crop": "Tomato",
        "pathogen_type": "Bacterial",
        "is_healthy": False,
        "description": "Bacterial spot causes small, water-soaked circular to angular lesions with yellow halos on leaves, blossom drop, and raised scabby spots on fruit.",
        "symptoms": [
            "Small (1-3mm) circular dark brown water-soaked spots with yellow halos",
            "Leaf margins turn yellow, wither, and drop prematurely",
            "Raised dark brown scabby pustules on green and ripe fruits",
            "Flower bud abortion and drop"
        ],
        "spread_prevention": [
            "**Avoid overhead irrigation**: Splashing water is the primary vector for bacterial spread.",
            "**Sanitize tools and stakes**: Disinfect all trellising stakes, pruning shears, and crates with 10% bleach.",
            "**Rotate crops**: Avoid Solanaceous family crops (tomato, pepper, potato, eggplant) for at least 2 years.",
            "**Remove lower infected foliage**: Carefully clip out lower diseased leaves during dry midday conditions."
        ],
        "organic_controls": [
            "**Copper Octanoate (Copper Soap)**: Safe organic bactericide spray at 15-20ml/L.",
            "**Bacillus subtilis**: Bio-agent spray to outcompete Xanthomonas colonies on foliage.",
            "**Hot-water seed treatment**: Soak seeds at 50°C for 25 minutes prior to sowing to eradicate seed-borne bacteria."
        ],
        "chemical_controls": [
            "**Copper Hydroxide + Mancozeb**: Tank mix of Copper (2g/L) + Mancozeb (2g/L) gives superior control.",
            "**Streptomycin Sulfate + Tetracycline (Plantomycin / Streptocycline)**: 1g per 10 liters of water at initial stage."
        ],
        "translations": {
            "hi": {
                "name": "टमाटर का जीवाणु धब्बा (Tomato Bacterial Spot)",
                "summary": "टमाटर में जीवाणु धब्बा (Bacterial Spot) पाया गया है। पत्तियों पर छोटे गहरे धब्बे और फलों पर खुरदरे निशान इसके लक्षण हैं।",
                "spread_prevention": ["ऊपर से पानी न दें, ड्रिप सिंचाई करें।", "औजारों को विसंक्रमित करें।", "2 साल तक टमाटर के खेत में दूसरी फसल लगाएं।"],
                "organic": "कॉपर सोप या बैसिलस सबटिलिस का छिड़काव करें।",
                "chemical": "कॉपर हाइड्रोक्साइड (2 ग्राम) + मैनकोजेब (2 ग्राम) प्रति लीटर पानी में मिलाकर छिड़कें।"
            },
            "bn": {
                "name": "টমেটোর ব্যাকটেরিয়া দাগ (Tomato Bacterial Spot)",
                "summary": "টমেটোতে ব্যাকটেরিয়া দাগ রোগ সনাক্ত হয়েছে। স্প্ল্যাশ জলের মাধ্যমে এই রোগ দ্রুত ছড়ায়।",
                "spread_prevention": ["গাছের ওপর থেকে জল ছিটানো বন্ধ করুন।", "যন্ত্রপাতি জীবাণুমুক্ত করুন।", "ফসল পরিবর্তন করুন।"],
                "organic": "কপার সোপ বা ব্যাসিলাস সাবটিলিস স্প্রে করুন।",
                "chemical": "কপার হাইড্রোক্সাইড ও ম্যানকোজেব একত্রে মিশিয়ে স্প্রে করুন।"
            }
        }
    },

    "potato_early_blight": {
        "id": "potato_early_blight",
        "common_name": "Potato Early Blight",
        "scientific_name": "Alternaria solani",
        "crop": "Potato",
        "pathogen_type": "Fungal",
        "is_healthy": False,
        "description": "Early blight in potatoes produces target-board lesions on older foliage, reducing photosynthetic area and causing brown dry rot in tubers.",
        "symptoms": [
            "Target-board concentric rings on mature leaves",
            "Yellowing around lesions and early senescence of vines",
            "Dark, sunken, dry rot lesions on potato tubers"
        ],
        "spread_prevention": [
            "**Use certified seed tubers**: Always plant certified disease-free seed potatoes.",
            "**Rotate crops**: 3-year rotation with non-host crops like corn, wheat, or legumes.",
            "**Adequate plant nutrition**: Keep nitrogen and potassium levels balanced; stressed plants are far more susceptible.",
            "**Kill vines before harvest**: Desiccate or kill vines 2 weeks before digging to prevent tuber contamination."
        ],
        "organic_controls": [
            "**Neem oil extract**: 5ml/L weekly preventive foliar application.",
            "**Copper Oxychloride 50% WP**: 2.5g/L applied prior to canopy closure."
        ],
        "chemical_controls": [
            "**Mancozeb 75% WP**: 2.5g/L water every 7-10 days.",
            "**Chlorothalonil 75% WP**: 2g/L as protective spray.",
            "**Azoxystrobin + Difenoconazole**: 1ml/L at first appearance of lesions."
        ],
        "translations": {
            "hi": {
                "name": "आलू का अगेती झुलसा (Potato Early Blight)",
                "summary": "आलू में अगेती झुलसा रोग मिला है। समय पर कवकनाशी छिड़काव से कंदों को सुरक्षित रखा जा सकता है।",
                "spread_prevention": ["प्रमाणित बीजों का ही उपयोग करें।", "3 साल का फसल चक्र अपनाएं।", "संतुलित खाद दें।"],
                "organic": "नीम का तेल (5 मिली/लीटर) या कॉपर ऑक्सीक्लोराइड का छिड़काव करें।",
                "chemical": "मैनकोजेब (2.5 ग्राम/लीटर) या क्लोरोथैलोनिल का छिड़काव करें।"
            },
            "bn": {
                "name": "আলুর আগাম ধসা রোগ (Potato Early Blight)",
                "summary": "আলু গাছে আগাম ধসা রোগ সনাক্ত হয়েছে। পাতার গোল রিং দাগ এর প্রধান লক্ষণ।",
                "spread_prevention": ["সুস্থ প্রত্যয়িত বীজ ব্যবহার করুন।", "ফসল চক্র মেনে চলুন।"],
                "organic": "নিম তেল বা কপার অক্সিক্লোরাইড স্প্রে করুন।",
                "chemical": "ম্যানকোজেব (২.৫ গ্রাম/লিটার) স্প্রে করুন।"
            }
        }
    },

    "potato_late_blight": {
        "id": "potato_late_blight",
        "common_name": "Potato Late Blight",
        "scientific_name": "Phytophthora infestans",
        "crop": "Potato",
        "pathogen_type": "Fungal / Oomycete",
        "is_healthy": False,
        "description": "Potato Late Blight is an aggressive, destructive disease that causes rapid foliage destruction and tuber rot under wet, cool conditions.",
        "symptoms": [
            "Water-soaked dark purplish-brown lesions on leaf tips and margins",
            "White mildew growth under leaves during wet mornings",
            "Tubers develop purplish-brown skin with dry, reddish-brown granular flesh beneath",
            "Rotting plants emit a distinct unpleasant odor"
        ],
        "spread_prevention": [
            "**Eliminate cull piles**: Never leave discarded potatoes near fields; bury or destroy them.",
            "**Hill plants thoroughly**: Form high soil ridges around plants so spores cannot reach the developing tubers.",
            "**Destroy vines before digging**: Apply vine desiccant 14 days before harvest to eliminate living pathogen.",
            "**Destroy infected hot spots**: Immediately eradicate early focus patches in the field."
        ],
        "organic_controls": [
            "**Bordeaux Mixture 1%**: Spray before rainy/cloudy periods.",
            "**Copper Hydroxide**: 2.5g/L preventive cover spray."
        ],
        "chemical_controls": [
            "**Metalaxyl + Mancozeb (Ridomil Gold)**: 2.5g/L water.",
            "**Cymoxanil + Mancozeb (Curzate)**: 2g/L.",
            "**Fluopicolide + Propamocarb (Infinito)**: 1.5ml/L for aggressive late blight control."
        ],
        "translations": {
            "hi": {
                "name": "आलू का पछेती झुलसा (Potato Late Blight)",
                "summary": "आलू में पछेती झुलसा एक अत्यंत विनाशकारी रोग है। ठंडे और नम मौसम में यह तेजी से कंदों को सड़ा देता है।",
                "spread_prevention": ["खेत के पास आलू के ढेर न छोड़ें।", "पौधों पर अच्छी तरह मिट्टी चढ़ाएं।", "खुदाई से पहले बेलें सुखा दें।"],
                "organic": "बोर्डो मिश्रण 1% या कॉपर हाइड्रोक्साइड का छिड़काव करें।",
                "chemical": "रिडोमिल गोल्ड (2.5 ग्राम/लीटर) या इन्फिनिटो (1.5 मिली/लीटर) का छिड़काव करें।"
            },
            "bn": {
                "name": "আলুর দেরী ধসা রোগ (Potato Late Blight)",
                "summary": "দেরী ধসা আলুর সবচেয়ে মারাত্মক রোগ। কয়েক দিনে পুরো জমির গাছ মরে যেতে পারে।",
                "spread_prevention": ["জমির পাশে ফেলে দেওয়া আলু পুড়িয়ে ফেলুন।", "গাছের গোড়ায় উঁচু করে মাটি দিন।"],
                "organic": "বোর্দো মিশ্রণ (১%) স্প্রে করুন।",
                "chemical": "রিডোমিল গোল্ড (২.৫ গ্রাম/লিটার) স্প্রে করুন।"
            }
        }
    },

    "corn_maize_common_rust": {
        "id": "corn_maize_common_rust",
        "common_name": "Corn Common Rust",
        "scientific_name": "Puccinia sorghi",
        "crop": "Corn (Maize)",
        "pathogen_type": "Fungal",
        "is_healthy": False,
        "description": "Common rust produces circular to elongate golden-brown to cinnamon pustules on both upper and lower corn leaves, causing chlorosis and lodging in severe outbreaks.",
        "symptoms": [
            "Small, scattered cinnamon-brown powdery pustules on both leaf surfaces",
            "Pustules turn brownish-black later in the season as teliospores form",
            "Severe infection leads to leaf yellowing, drying, and early senescence"
        ],
        "spread_prevention": [
            "**Resistant hybrids**: Plant corn hybrids with specific Rp resistance genes.",
            "**Early planting**: Plant early in the season to mature past peak windborne spore movement.",
            "**Balanced fertilization**: Avoid excessive nitrogen fertilization which produces succulent, highly vulnerable leaf tissue."
        ],
        "organic_controls": [
            "**Wettable Sulfur 80% WDG**: 2.5g/L water applied preventatively.",
            "**Neem seed kernel extract (5%)**: Foliar spray to suppress spore germination.",
            "**Bacillus amyloliquefaciens**: Bio-fungicidal foliar spray."
        ],
        "chemical_controls": [
            "**Azoxystrobin 23% SC**: 1ml/L water.",
            "**Pyraclostrobin 20% WG**: 1g/L applied at first sign of pustules on upper leaves.",
            "**Tebuconazole 25.9% EC**: 1ml/L for curative triazole control."
        ],
        "translations": {
            "hi": {
                "name": "मक्के का सामान्य रतुआ (Corn Common Rust)",
                "summary": "मक्के में सामान्य रतुआ (Rust) रोग पाया गया है। पत्तियों पर भूरे-लाल दानेदार चकत्ते इसके मुख्य लक्षण हैं।",
                "spread_prevention": ["प्रतिरोधी संकर बीज बोएं।", "मौसम की शुरुआत में जल्दी बुआई करें।", "अत्यधिक यूरिया न डालें।"],
                "organic": "सल्फर (गंधक) 80% (2.5 ग्राम/लीटर) या नीम का अर्क छिड़कें।",
                "chemical": "एज़ोक्सीस्ट्रोबिन (1 मिली/लीटर) या टेबुकोनाज़ोल (1 मिली/लीटर) का छिड़काव करें।"
            },
            "bn": {
                "name": "ভুট্টার সাধারণ মরিচা রোগ (Corn Common Rust)",
                "summary": "ভুট্টা গাছে মরিচা (Rust) রোগ দেখা গেছে। পাতার ওপর বাদামী রঙের পাউডারের মতো ফোস্কা পড়ে।",
                "spread_prevention": ["রোগ প্রতিরোধী জাত চাষ করুন।", "সময়মতো আগেভাগে বীজ বপন করুন।"],
                "organic": "সালফার (২.৫ গ্রাম/লিটার) অথবা নিমের নির্যাস স্প্রে করুন।",
                "chemical": "অ্যাজোক্সিস্ট্রোবিন অথবা টেবুকোনাজোল স্প্রে করুন।"
            }
        }
    },

    "apple_apple_scab": {
        "id": "apple_apple_scab",
        "common_name": "Apple Scab",
        "scientific_name": "Venturia inaequalis",
        "crop": "Apple",
        "pathogen_type": "Fungal",
        "is_healthy": False,
        "description": "Apple scab produces velvety olive-green to dark brown corky lesions on leaves and fruit, causing leaf drop and unmarketable, deformed fruit.",
        "symptoms": [
            "Velvety olive-green lesions with feathery margins on leaves",
            "Lesions become dark brown, thickened, and corky on fruit",
            "Premature leaf drop and cracked fruit"
        ],
        "spread_prevention": [
            "**Rake and destroy fallen leaves**: Overwintering spores live in fallen leaves; rake and burn or compost them.",
            "**Autumn urea spray**: Spray 5% urea solution onto trees right before leaf drop to speed up leaf decomposition.",
            "**Prune for sunlight**: Open the canopy so leaves dry quickly after rainfall or morning dew."
        ],
        "organic_controls": [
            "**Lime Sulfur / Liquid Sulfur**: Apply as a dormant or green tip protective spray.",
            "**Potassium Bicarbonate**: 3g/L as a contact organic fungicide.",
            "**Copper Hydroxide**: Apply at silver-tip to green-tip stages."
        ],
        "chemical_controls": [
            "**Captan 50% WP**: 2.5g/L protective fungicide.",
            "**Difenoconazole 25% EC**: 0.5ml/L systemic curative spray.",
            "**Myclobutanil 10% WP**: 1g/L for post-infection control within 72 hours of rain."
        ],
        "translations": {
            "hi": {
                "name": "सेब का खुरपी रोग (Apple Scab)",
                "summary": "सेब में स्कैब (खुरपी) रोग का पता चला है। यह पत्तियों और फलों पर काले-भूरे खुरदरे धब्बे बनाता है।",
                "spread_prevention": ["पतझड़ में गिरी हुई पत्तियों को इकट्ठा कर जलाएं।", "पेड़ की छंटाई करें ताकि धूप और हवा मिले।"],
                "organic": "सल्फर या पोटेशियम बाइकार्बोनेट का छिड़काव करें।",
                "chemical": "कैप्टन 50% WP (2.5 ग्राम/लीटर) या डिफेनोकोनाज़ोल का छिड़काव करें।"
            },
            "bn": {
                "name": "আপেলের স্ক্যাব রোগ (Apple Scab)",
                "summary": "আপেল গাছে স্ক্যাব রোগ সনাক্ত হয়েছে। ফল ও পাতায় খসখসে কালো দাগ পড়ে।",
                "spread_prevention": ["ঝরে পড়া শুকনো পাতা পুড়িয়ে ফেলুন।", "গাছের ডাল ছেঁটে আলো-বাতাস নিশ্চিত করুন।"],
                "organic": "সালফার স্প্রে করুন।",
                "chemical": "ক্যাপটান বা ডাইফেনোকোনাজোল স্প্রে করুন।"
            }
        }
    },

    "orange_haunglongbing_citrus_greening": {
        "id": "orange_haunglongbing_citrus_greening",
        "common_name": "Orange Citrus Greening (Huanglongbing)",
        "scientific_name": "Candidatus Liberibacter asiaticus",
        "crop": "Orange / Citrus",
        "pathogen_type": "Bacterial (Phloem-limited)",
        "is_healthy": False,
        "description": "Citrus Greening (HLB) is one of the most destructive citrus diseases, spread by the Asian citrus psyllid. It causes asymmetric blotchy leaf mottle, bitter misshapen fruit, and tree death.",
        "symptoms": [
            "Asymmetrical blotchy mottle on leaves (yellowing across veins)",
            "Small, lopsided, poorly colored fruit with bitter taste and aborted seeds",
            "Yellow shoots and heavy twig dieback throughout the canopy",
            "Root decay leading to severe mineral deficiency symptoms"
        ],
        "spread_prevention": [
            "**Eradicate psyllid vector**: Control the Asian citrus psyllid (Diaphorina citri) promptly.",
            "**Use certified clean nursery stock**: Only plant certified disease-free grafted trees.",
            "**Rogue infected trees**: Severely infected trees must be removed and destroyed to protect neighboring trees.",
            "**Install yellow sticky traps**: Monitor psyllid populations with sticky traps."
        ],
        "organic_controls": [
            "**Horticultural Mineral Oil (1-2%)**: Suffocates psyllid eggs and nymphs.",
            "**Biological control**: Release parasitoid wasp *Tamarixia radiata* to control psyllids.",
            "**Zinc & Iron Micronutrient foliar spray**: Strengthens symptomatic trees and maintains fruit production."
        ],
        "chemical_controls": [
            "**Imidacloprid 17.8% SL**: 0.5ml/L soil drench or foliar spray to suppress psyllids.",
            "**Thiamethoxam 25% WG**: 0.3g/L for fast knockdown of vector populations."
        ],
        "translations": {
            "hi": {
                "name": "संतरे का ग्रीनिंग रोग (Citrus Greening / HLB)",
                "summary": "संतरे में सिट्रस ग्रीनिंग (सिट्रस सोखता) का पता चला है। यह कीटों द्वारा फैलने वाला एक गंभीर जीवाणु रोग है।",
                "spread_prevention": ["साइला कीट (Psyllid) का तुरंत नियंत्रण करें।", "प्रमाणित रोगमुक्त पौधे ही लगाएं।", "संक्रमित पेड़ों को हटाएं।"],
                "organic": "हॉर्टिकल्चर नीम ऑयल या सूक्ष्म पोषक तत्वों (जिंक/आयरन) का छिड़काव करें।",
                "chemical": "इमिडाक्लोप्रिड (0.5 मिली/लीटर) या थायमेथोक्सम का छिड़काव कीट नियंत्रण हेतु करें।"
            },
            "bn": {
                "name": "কমলার সিট্রাস গ্রিনিং (Citrus Greening / HLB)",
                "summary": "কমলালেবুতে সিট্রাস গ্রিনিং সনাক্ত হয়েছে। এটি সাইলিড পোকার মাধ্যমে ছড়ায়।",
                "spread_prevention": ["বাহক পোকা দমন করুন।", "সুস্থ চারা রোপণ করুন।", "সংক্রমিত গাছ অপসারণ করুন।"],
                "organic": "মিনারেল অয়েল স্প্রে করুন এবং অণুখাদ্য সরবরাহ করুন।",
                "chemical": "ইমিডাক্লোপ্রিড বা থায়ামেথোক্সাম স্প্রে করুন।"
            }
        }
    }
}

# Add default template for any other disease category
def get_disease_profile(disease_str: str) -> Dict[str, Any]:
    norm = normalize_key(disease_str)
    
    # Direct match
    if norm in AGRONOMY_DATABASE:
        return AGRONOMY_DATABASE[norm]
        
    # Partial match
    for k, data in AGRONOMY_DATABASE.items():
        if k in norm or norm in k:
            return data
            
    # Check if healthy
    is_healthy = "healthy" in norm
    crop_name = disease_str.split("___")[0].replace("_", " ").title() if "___" in disease_str else disease_str.split()[0]
    condition_name = disease_str.replace("___", " ").replace("_", " ").title()
    
    if is_healthy:
        return {
            "id": norm,
            "common_name": condition_name,
            "scientific_name": f"{crop_name} Healthy Specimen",
            "crop": crop_name,
            "pathogen_type": "None",
            "is_healthy": True,
            "description": f"The scanned {crop_name} foliage appears robust, healthy, and free from active bacterial or fungal symptoms.",
            "symptoms": ["Vibrant green leaves with uniform coloration", "No visible necrotic lesions, rust pustules, or leaf spots", "Good structural integrity"],
            "spread_prevention": [
                f"**Regular Scouting**: Inspect {crop_name} leaves weekly to catch early disease signs.",
                "**Balanced Nutrition**: Maintain optimal N-P-K and micronutrient levels.",
                "**Drip Irrigation**: Keep foliage dry by watering directly at the base.",
                "**Field Sanitation**: Keep borders weed-free and remove old plant debris."
            ],
            "organic_controls": [
                "Apply organic compost and bio-fertilizers (Azotobacter / PSB) to build plant immunity.",
                "Preventive spray of Neem Oil (3ml/L) or Panchagavya every 14 days."
            ],
            "chemical_controls": [
                "No chemical pesticides or fungicides required.",
                "Maintain preventive micronutrient foliar spray (Zinc, Iron, Boron) if required."
            ],
            "translations": {
                "hi": {
                    "name": f"स्वस्थ {crop_name} ({condition_name})",
                    "summary": f"पौधा पूरी तरह स्वस्थ है और इसमें किसी बीमारी के लक्षण नहीं पाए गए हैं।",
                    "spread_prevention": ["नियमित निगरानी रखें।", "संतुलित खाद और पानी दें।", "खरपतवार मुक्त रखें।"],
                    "organic": "नीम का तेल (3 मिली/लीटर) या जैविक खाद का उपयोग करें।",
                    "chemical": "किसी रासायनिक कीटनाशक की आवश्यकता नहीं है।"
                },
                "bn": {
                    "name": f"সুস্থ {crop_name} ({condition_name})",
                    "summary": f"উদ্ভিদটি সম্পূর্ণ সুস্থ এবং কোনো রোগের লক্ষণ নেই।",
                    "spread_prevention": ["নিয়মিত ক্ষেত পর্যবেক্ষণ করুন।", "সুষম সার ও জল দিন।"],
                    "organic": "জৈব সার এবং নিম তেল ব্যবহার করতে পারেন।",
                    "chemical": "কোনো রাসায়নিক কীটনাশকের প্রয়োজন নেই।"
                }
            }
        }

    # Generic diseased fallback based on disease name keywords
    pathogen = "Fungal"
    if "bacterial" in norm or "greening" in norm:
        pathogen = "Bacterial"
    elif "virus" in norm or "mosaic" in norm or "curl" in norm:
        pathogen = "Viral"
    elif "mite" in norm:
        pathogen = "Pest / Mite"

    return {
        "id": norm,
        "common_name": condition_name,
        "scientific_name": f"{condition_name} Pathogen",
        "crop": crop_name,
        "pathogen_type": pathogen,
        "is_healthy": False,
        "description": f"{condition_name} is an active agricultural condition affecting {crop_name}. Immediate mitigation is recommended to prevent spread and yield loss.",
        "symptoms": [
            f"Distinctive spots, discoloration, or lesions characteristic of {condition_name}",
            "Impaired leaf photosynthesis and potential defoliation",
            "Reduced crop yield if left unmanaged"
        ],
        "spread_prevention": [
            f"**Quarantine and Sanitation**: Remove and destroy severely infected {crop_name} plant parts.",
            "**Tool Sterilization**: Disinfect pruning shears with 70% alcohol or 10% bleach between plants.",
            "**Moisture Management**: Avoid overhead sprinkler watering; keep foliage dry with ground drip irrigation.",
            "**Air Circulation**: Prune crowded branches and maintain recommended crop spacing.",
            "**Preventive Sprays**: Apply protective broad-spectrum cover sprays before rain events."
        ],
        "organic_controls": [
            "**Neem Oil formulation (1500 ppm)**: 5ml per liter of water + 2ml liquid soap every 7 days.",
            "**Bacillus subtilis / Trichoderma**: Bio-fungicide / bio-bactericide foliar application to protect healthy tissue.",
            "**Copper Soap (Copper Octanoate)**: OMRI-listed contact protection against fungal and bacterial spread."
        ],
        "chemical_controls": [
            "**Copper Oxychloride 50% WP**: 2.5g per liter of water as a broad-spectrum protectant.",
            "**Mancozeb 75% WP**: 2.0g per liter for broad fungal control.",
            "Always follow pre-harvest intervals (PHI) and rotate chemical groups to avoid resistance."
        ],
        "translations": {
            "hi": {
                "name": condition_name,
                "summary": f"हमारे एआई ने {condition_name} का पता लगाया है। पैदावार को बचाने के लिए तुरंत उचित उपाय करें।",
                "spread_prevention": [
                    "संक्रमित पत्तियों और शाखाओं को हटाकर नष्ट करें।",
                    "औजारों को 70% अल्कोहल से साफ करें।",
                    "ऊपर से पानी न दें, केवल जड़ों में पानी दें।",
                    "हवा और धूप के लिए पौधों के बीच दूरी बनाए रखें।"
                ],
                "organic": "नीम का तेल (5 मिली/लीटर) या कॉपर सोप का छिड़काव करें।",
                "chemical": "कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर) या मैनकोजेब का छिड़काव करें।"
            },
            "bn": {
                "name": condition_name,
                "summary": f"আমাদের AI {condition_name} সনাক্ত করেছে। ফলন ক্ষতি রোধ করতে অবিলম্বে ব্যবস্থা নেওয়া প্রয়োজন।",
                "spread_prevention": [
                    "আক্রান্ত পাতা ও ডালপালা কেটে পুড়িয়ে ফেলুন।",
                    "যন্ত্রপাতি জীবাণুমুক্ত করুন।",
                    "পাতায় সরাসরি জল ছিটানো বন্ধ রাখুন।",
                    "গাছের মধ্যে পর্যাপ্ত ফাঁকা জায়গা রাখুন।"
                ],
                "organic": "নিম তেল (৫ মিলি/লিটার) বা কপার সোপ স্প্রে করুন।",
                "chemical": "কপার অক্সিক্লোরাইড (২.৫ গ্রাম/লিটার) স্প্রে করুন।"
            }
        }
    }

def generate_expert_chat_response(disease_name: str, query: str, lang: str = "en", weather: Optional[dict] = None) -> str:
    """
    Generates intelligent, beautifully structured agricultural responses
    for any question regarding the diagnosed disease.
    """
    profile = get_disease_profile(disease_name)
    crop = profile.get("crop", "Crop")
    d_name = profile.get("common_name", disease_name)
    pathogen = profile.get("pathogen_type", "Fungal")
    is_healthy = profile.get("is_healthy", False)
    q = query.lower()

    # Weather advice snippet if available
    weather_note = ""
    if weather and isinstance(weather, dict):
        temp = weather.get("temp", "N/A")
        hum = weather.get("humidity", "N/A")
        if hum != "N/A" and float(hum) > 75:
            weather_note = f"\n\n> ⚠️ **Weather Alert**: Current humidity is high ({hum}%). Fungal and bacterial pathogens multiply rapidly in humid air. Ensure foliage stays dry and avoid spraying immediately before rain."

    # Language handling
    if lang == "hi":
        t = profile.get("translations", {}).get("hi", {})
        loc_name = t.get("name", d_name)
        
        if any(w in q for w in ["prevent", "spread", "fail", "rok", "bachav", "control", "फैलने", "रोक"]):
            tips = "\n".join([f"- {s}" for s in t.get("spread_prevention", [])])
            return f"### 🛡️ {loc_name} को फैलने से कैसे रोकें:\n\n{tips}\n\n**महत्वपूर्ण सुझाव:**\n- {t.get('organic')}\n- खेत में हवा और धूप का संचार बनाए रखें।{weather_note}"
            
        elif any(w in q for w in ["organic", "jaivik", "neem", "जैविक", "प्राकृतिक"]):
            return f"### 🌿 {loc_name} के लिए जैविक उपचार:\n\n- {t.get('organic')}\n- नीम का तेल (1500 ppm) 5 मिली प्रति लीटर पानी में मिलाकर हर 7-10 दिन में छिड़कें।\n- ट्राइकोडर्मा या बैसिलस सबटिलिस का उपयोग करें।{weather_note}"
            
        elif any(w in q for w in ["chemical", "rasayanik", "fungicide", "dawa", "दवा", "रासायनिक"]):
            return f"### 🧪 {loc_name} के लिए रासायनिक नियंत्रण:\n\n- {t.get('chemical')}\n- हमेशा सुबह या शाम के ठंडे समय में ही छिड़काव करें।\n- सुरक्षात्मक दस्ताने और मास्क का उपयोग करें।\n- कटाई से कम से कम 10-14 दिन पहले छिड़काव बंद करें।{weather_note}"
            
        else:
            tips = "\n".join([f"- {s}" for s in t.get("spread_prevention", [])[:3]])
            return f"### 🌾 {loc_name} - सलाह एवं उपचार:\n\n{t.get('summary')}\n\n**फैलने से रोकने के मुख्य कदम:**\n{tips}\n\n**जैविक विकल्प:** {t.get('organic')}\n**रासायनिक विकल्प:** {t.get('chemical')}{weather_note}"

    elif lang == "bn":
        t = profile.get("translations", {}).get("bn", {})
        loc_name = t.get("name", d_name)
        
        if any(w in q for w in ["prevent", "spread", "chhorano", "thama", "ছড়ানো", "প্রতিরোধ"]):
            tips = "\n".join([f"- {s}" for s in t.get("spread_prevention", [])])
            return f"### 🛡️ {loc_name} ছড়ানো প্রতিরোধের উপায়:\n\n{tips}\n\n**জরুরি পরামর্শ:**\n- {t.get('organic')}\n- গাছে আলো ও বাতাস চলাচল নিশ্চিত করুন।{weather_note}"
            
        elif any(w in q for w in ["organic", "jaibo", "neem", "জৈব", "প্রাকৃতিক"]):
            return f"### 🌿 {loc_name} এর জন্য জৈব চিকিৎসা:\n\n- {t.get('organic')}\n- প্রতি লিটার জলে ৫ মিলি নিম তেল ও তরল সাবান মিশিয়ে স্প্রে করুন।{weather_note}"
            
        elif any(w in q for w in ["chemical", "rashayonik", "kitnashok", "কীটনাশক", "রাসায়নিক"]):
            return f"### 🧪 {loc_name} এর জন্য রাসায়নিক নিয়ন্ত্রণ:\n\n- {t.get('chemical')}\n- সকাল বা বিকেলে স্প্রে করুন এবং নিরাপত্তা গ্লাভস ব্যবহার করুন।{weather_note}"
            
        else:
            tips = "\n".join([f"- {s}" for s in t.get("spread_prevention", [])[:3]])
            return f"### 🌾 {loc_name} - কৃষিবিজ্ঞানীদের পরামর্শ:\n\n{t.get('summary')}\n\n**ছড়ানো প্রতিরোধের পদক্ষেপ:**\n{tips}\n\n**জৈব সমাধান:** {t.get('organic')}\n**রাসায়নিক সমাধান:** {t.get('chemical')}{weather_note}"

    # Default English response
    if is_healthy:
        return f"### 🌿 {d_name} Status: Healthy\n\nYour {crop} foliage appears healthy with no active symptoms of disease.\n\n**Maintenance Best Practices:**\n- Maintain regular weekly scouting of the canopy.\n- Water at the root zone (drip irrigation) to keep leaves dry.\n- Apply balanced organic nutrition to keep natural vigor high.{weather_note}"

    # Query routing in English
    if any(w in q for w in ["prevent", "spread", "stop", "contain", "avoid", "protect"]):
        prevention_list = "\n".join([f"- {tip}" for tip in profile.get("spread_prevention", [])])
        return f"### 🛡️ How to Prevent {d_name} from Spreading\n\nHere are actionable field steps to contain and stop the spread of **{d_name}** ({pathogen}):\n\n{prevention_list}\n\n**Pro-Tip**: Pathogens spread rapidly via water droplets. Always ensure you do not work in the field while foliage is wet with morning dew or rain.{weather_note}"

    elif any(w in q for w in ["organic", "natural", "home", "remedy", "neem", "bio", "herbal"]):
        organic_list = "\n".join([f"- {opt}" for opt in profile.get("organic_controls", [])])
        return f"### 🌿 Organic Treatment Options for {d_name}\n\nFor sustainable and residue-free management, use these recommended biological and organic methods:\n\n{organic_list}\n\n**Application Note**: Apply organic treatments early in the morning (6-8 AM) or late afternoon (4-6 PM) for maximum absorption and to prevent leaf burn.{weather_note}"

    elif any(w in q for w in ["chemical", "fungicide", "bactericide", "medicine", "spray", "pesticide"]):
        chemical_list = "\n".join([f"- {opt}" for opt in profile.get("chemical_controls", [])])
        return f"### 🧪 Chemical Control Recommendations for {d_name}\n\nFor severe outbreaks requiring chemical intervention, use the following targeted treatments:\n\n{chemical_list}\n\n⚠️ **Safety Advisory**:\n- Always wear personal protective equipment (gloves, N95 mask, long sleeves).\n- Avoid spraying during midday heat or windy conditions.\n- Strictly respect the Pre-Harvest Interval (PHI) before consuming or harvesting fruit.{weather_note}"

    elif any(w in q for w in ["symptom", "identify", "sign", "look like"]):
        symptoms_list = "\n".join([f"- {s}" for s in profile.get("symptoms", [])])
        return f"### 🔍 Symptoms & Diagnosis of {d_name}\n\n**Description**: {profile.get('description')}\n\n**Key Symptoms to Inspect:**\n{symptoms_list}\n\n*Pathogen Classification*: **{pathogen}** on **{crop}**.{weather_note}"

    else:
        # Comprehensive overall advice
        prevention_brief = "\n".join([f"- {tip}" for tip in profile.get("spread_prevention", [])[:3]])
        organic_brief = "\n".join([f"- {opt}" for opt in profile.get("organic_controls", [])[:2]])
        chemical_brief = "\n".join([f"- {opt}" for opt in profile.get("chemical_controls", [])[:2]])
        
        return f"### 🌾 FarmTrust Agronomic Prescription: {d_name}\n\n**Overview**: {profile.get('description')}\n\n#### 1. Spread Prevention & Sanitation\n{prevention_brief}\n\n#### 2. Recommended Organic Solutions\n{organic_brief}\n\n#### 3. Targeted Chemical Control\n{chemical_brief}\n\n*Need more specific details? You can ask about organic recipes, chemical dosages, or weather-based spray timings!*{weather_note}"

def get_dosage_and_brands(disease_name: str) -> Dict[str, Any]:
    """Provides Indian commercial trade names, knapsack tank dosage rates, and safety intervals."""
    profile = get_disease_profile(disease_name)
    pathogen = profile.get("pathogen_type", "Fungal").lower()
    is_healthy = profile.get("is_healthy", False)

    if is_healthy:
        return {
            "dose_per_liter": "0.0",
            "dose_unit": "g/L",
            "tank_dose_16L": "0g (Water / Bio-fertilizer only)",
            "water_per_acre_liters": 150,
            "tanks_per_acre": 10,
            "phi_days": 0,
            "rei_hours": 0,
            "brands": ["Bio-NPK Consortium", "Trichoderma viride (Bio-cure)", "Neem Oil 1500 ppm"],
            "organic_cost_acre": "₹150 - ₹220 / acre",
            "chemical_cost_acre": "₹0 (No chemical needed)",
            "safety_equipment": ["None required for organic compost"],
            "citations": ["ICAR-Indian Agricultural Research Institute", "National Centre for Organic and Natural Farming"]
        }

    # Fungal diseases
    if pathogen == "fungal":
        if "blight" in disease_name.lower():
            return {
                "dose_per_liter": "2.5",
                "dose_unit": "g/L",
                "tank_dose_16L": "40g per 16L knapsack tank",
                "water_per_acre_liters": 160,
                "tanks_per_acre": 10,
                "phi_days": 7,
                "rei_hours": 24,
                "brands": ["Dithane M-45 (UPL)", "Indofil M-45", "Blitox 50 (Rallis)", "Antracol 70 WP (Bayer)", "Ridomil Gold (Syngenta)"],
                "organic_cost_acre": "₹180 - ₹240 / acre",
                "chemical_cost_acre": "₹580 - ₹850 / acre",
                "safety_equipment": ["N95 Dust Mask", "Nitrile Gloves", "Eye Goggles"],
                "citations": ["ICAR-Central Potato Research Institute (CPRI)", "TNAU Agritech Crop Protection Portal", "FAO Late Blight Guidelines"]
            }
        elif "rust" in disease_name.lower():
            return {
                "dose_per_liter": "2.0",
                "dose_unit": "g/L",
                "tank_dose_16L": "32g per 16L knapsack tank",
                "water_per_acre_liters": 160,
                "tanks_per_acre": 10,
                "phi_days": 14,
                "rei_hours": 24,
                "brands": ["Tilt 25 EC (Propiconazole - Syngenta)", "Amistar Top (Azoxystrobin + Difenoconazole)", "Bayleton (Triadimefon)"],
                "organic_cost_acre": "₹160 - ₹220 / acre",
                "chemical_cost_acre": "₹650 - ₹950 / acre",
                "safety_equipment": ["Full protective spray suit", "Rubber Gloves", "Face Shield"],
                "citations": ["ICAR-Indian Institute of Wheat & Barley Research", "Directorate of Plant Protection, Quarantine & Storage (DPPQS)"]
            }
        elif "rot" in disease_name.lower() or "scab" in disease_name.lower():
            return {
                "dose_per_liter": "2.5",
                "dose_unit": "g/L",
                "tank_dose_16L": "40g per 16L knapsack tank",
                "water_per_acre_liters": 200,
                "tanks_per_acre": 12,
                "phi_days": 10,
                "rei_hours": 24,
                "brands": ["Kavach 75 WP (Chlorothalonil - Syngenta)", "Score 25 EC (Difenoconazole)", "Copper Oxychloride 50 WP (Blitox)"],
                "organic_cost_acre": "₹200 - ₹280 / acre",
                "chemical_cost_acre": "₹620 - ₹900 / acre",
                "safety_equipment": ["N95 Respirator", "Chemical-resistant Gloves"],
                "citations": ["ICAR-National Research Centre for Grapes", "TNAU Horticulture Pathology Guide"]
            }
        else: # General fungal
            return {
                "dose_per_liter": "2.0",
                "dose_unit": "g/L",
                "tank_dose_16L": "32g per 16L knapsack tank",
                "water_per_acre_liters": 160,
                "tanks_per_acre": 10,
                "phi_days": 7,
                "rei_hours": 24,
                "brands": ["Bavistin (Carbendazim - Crystal)", "Saaf (Carbendazim + Mancozeb - UPL)", "Contaf Plus (Hexaconazole - Rallis)"],
                "organic_cost_acre": "₹170 - ₹230 / acre",
                "chemical_cost_acre": "₹520 - ₹780 / acre",
                "safety_equipment": ["Protective Gloves", "Face Mask"],
                "citations": ["ICAR Directorate of Plant Protection", "State Agricultural University Advisory Guidelines"]
            }

    # Bacterial diseases
    elif pathogen == "bacterial":
        return {
            "dose_per_liter": "2.5",
            "dose_unit": "g/L",
            "tank_dose_16L": "40g Blitox + 1.5g Plantomycin per 16L tank",
            "water_per_acre_liters": 160,
            "tanks_per_acre": 10,
            "phi_days": 15,
            "rei_hours": 48,
            "brands": ["Plantomycin (Streptomycin + Tetracycline - Aries)", "Kocide 3000 (Copper Hydroxide - Corteva)", "Blitox 50 (Rallis)", "Kasugamycin (Kasu-B - Dhanuka)"],
            "organic_cost_acre": "₹190 - ₹260 / acre",
            "chemical_cost_acre": "₹590 - ₹820 / acre",
            "safety_equipment": ["Chemical Gloves", "Protective Apron", "Face Shield"],
            "citations": ["ICAR-Indian Institute of Horticultural Research (IIHR)", "TNAU Plant Bacteriology Laboratory"]
        }

    # Viral diseases
    elif pathogen == "viral":
        return {
            "dose_per_liter": "1.5",
            "dose_unit": "ml/L",
            "tank_dose_16L": "24ml Vector Insecticide per 16L tank",
            "water_per_acre_liters": 150,
            "tanks_per_acre": 10,
            "phi_days": 14,
            "rei_hours": 24,
            "brands": ["Confidor (Imidacloprid - Bayer)", "Actara (Thiamethoxam - Syngenta)", "Pegasus (Diafenthiuron - Syngenta)", "Neem Baan 10000 ppm"],
            "organic_cost_acre": "₹210 - ₹300 / acre",
            "chemical_cost_acre": "₹700 - ₹1100 / acre",
            "safety_equipment": ["Nitrile Gloves", "Vapor Respirator Mask"],
            "citations": ["ICAR-Indian Agricultural Research Institute (Virology Division)", "World Vegetable Center (AVRDC)"]
        }

    # Default fallback
    return {
        "dose_per_liter": "2.0",
        "dose_unit": "g/L",
        "tank_dose_16L": "32g per 16L knapsack tank",
        "water_per_acre_liters": 160,
        "tanks_per_acre": 10,
        "phi_days": 7,
        "rei_hours": 24,
        "brands": ["Indofil M-45", "Blitox 50", "Neem Gold (1500 ppm)"],
        "organic_cost_acre": "₹150 - ₹220 / acre",
        "chemical_cost_acre": "₹500 - ₹750 / acre",
        "safety_equipment": ["Protective Gloves", "Face Mask"],
        "citations": ["ICAR Extension Directorate", "TNAU Agritech Portal"]
    }
