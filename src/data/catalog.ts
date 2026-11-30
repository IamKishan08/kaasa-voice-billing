/**
 * Seed catalog for a Tamil Nadu kirana / general store. Prices are GST-inclusive MRPs (approx. 2026).
 * GST rates follow the GST 2.0 slabs in force from 22 Sep 2025 (0 / 5 / 18 / 40). Shops can edit
 * every field from the Catalog screen.
 */
import type { CatalogItem } from '../lib/types';

export const SEED_CATALOG: CatalogItem[] = [
  // Rice, grains, flours
  { id: 'rice-ponni', name: 'Ponni Rice', nameHi: 'पोन्नी चावल', nameTa: 'பொன்னி அரிசி', aliases: ['ponni', 'ponni arisi', 'rice', 'arisi', 'chawal', 'चावल', 'ரைஸ்', 'அரிசி', 'pony rice', 'boiled rice'], unit: 'kg', price: 62, gstRate: 0, hsn: '1006' },
  { id: 'rice-idli', name: 'Idli Rice', nameHi: 'इडली चावल', nameTa: 'இட்லி அரிசி', aliases: ['idli arisi', 'idly rice', 'idly arisi', 'idli rice', 'புழுங்கல் அரிசி'], unit: 'kg', price: 48, gstRate: 0, hsn: '1006' },
  { id: 'rice-basmati', name: 'India Gate Basmati 1kg', nameHi: 'बासमती चावल', nameTa: 'பாஸ்மதி அரிசி', aliases: ['basmati', 'basmati rice', 'india gate', 'biryani rice', 'बासमती'], unit: 'pack', price: 145, gstRate: 5, hsn: '1006', pack: { size: 1, unit: 'kg' } },
  { id: 'atta', name: 'Aashirvaad Atta 1kg', nameHi: 'आटा', nameTa: 'கோதுமை மாவு', aliases: ['gehun ka atta', 'गेहूं का आटा', 'atta', 'aata', 'wheat flour', 'godhumai maavu', 'gothumai mavu', 'aashirvaad', 'ashirvad', 'आटा', 'கோதுமை'], unit: 'pack', price: 62, gstRate: 5, hsn: '1101', pack: { size: 1, unit: 'kg' } },
  { id: 'rava', name: 'Rava (Sooji)', nameHi: 'सूजी', nameTa: 'ரவை', aliases: ['rava', 'ravai', 'sooji', 'suji', 'semolina', 'सूजी'], unit: 'kg', price: 56, gstRate: 0, hsn: '1103' },
  { id: 'maida', name: 'Maida', nameHi: 'मैदा', nameTa: 'மைதா', aliases: ['maida', 'mayda', 'all purpose flour', 'मैदा'], unit: 'kg', price: 46, gstRate: 0, hsn: '1101' },
  { id: 'besan', name: 'Besan (Kadalai Maavu)', nameHi: 'बेसन', nameTa: 'கடலை மாவு', aliases: ['besan', 'kadalai maavu', 'kadalai mavu', 'gram flour', 'बेसन'], unit: 'kg', price: 98, gstRate: 0, hsn: '1106' },
  { id: 'aval', name: 'Aval (Poha)', nameHi: 'पोहा', nameTa: 'அவல்', aliases: ['aval', 'poha', 'avul', 'flattened rice', 'पोहा'], unit: 'kg', price: 72, gstRate: 0, hsn: '1904' },
  { id: 'semiya', name: 'Anil Semiya 180g', nameHi: 'सेवइयां', nameTa: 'சேமியா', aliases: ['semiya', 'semia', 'vermicelli', 'anil semiya', 'सेवई'], unit: 'pack', price: 25, gstRate: 5, hsn: '1902' },

  // Pulses
  { id: 'dal-toor', name: 'Toor Dal', nameHi: 'तूर दाल', nameTa: 'துவரம் பருப்பு', aliases: ['toor dal', 'thuvaram paruppu', 'thuvarai', 'thuvaram', 'tur dal', 'arhar dal', 'paruppu', 'dal', 'तूर दाल', 'अरहर दाल', 'துவரம்'], unit: 'kg', price: 158, gstRate: 0, hsn: '0713' },
  { id: 'dal-urad', name: 'Urad Dal', nameHi: 'उड़द दाल', nameTa: 'உளுத்தம் பருப்பு', aliases: ['urad dal', 'ulundhu', 'ulunthu', 'uzhundhu', 'ulutham paruppu', 'urad', 'उड़द दाल', 'உளுந்து'], unit: 'kg', price: 132, gstRate: 0, hsn: '0713' },
  { id: 'dal-moong', name: 'Moong Dal', nameHi: 'मूंग दाल', nameTa: 'பாசிப் பருப்பு', aliases: ['moong dal', 'paasi paruppu', 'pasi paruppu', 'moong', 'pasiparuppu', 'मूंग दाल', 'பாசிப்பருப்பு'], unit: 'kg', price: 124, gstRate: 0, hsn: '0713' },
  { id: 'dal-chana', name: 'Chana Dal', nameHi: 'चना दाल', nameTa: 'கடலைப் பருப்பு', aliases: ['chana dal', 'kadalai paruppu', 'channa dal', 'bengal gram', 'चना दाल', 'கடலைப்பருப்பு'], unit: 'kg', price: 96, gstRate: 0, hsn: '0713' },

  // Sugar, salt, jaggery
  { id: 'sugar', name: 'Sugar', nameHi: 'चीनी', nameTa: 'சர்க்கரை', aliases: ['sugar', 'sakkarai', 'sakkara', 'chakkarai', 'cheeni', 'chini', 'shugar', 'suger', 'shakkar', 'चीनी', 'शक्कर', 'சுகர்', 'சக்கரை'], unit: 'kg', price: 46, gstRate: 5, hsn: '1701' },
  { id: 'salt', name: 'Tata Salt 1kg', nameHi: 'नमक', nameTa: 'உப்பு', aliases: ['salt', 'uppu', 'namak', 'tata salt', 'नमक', 'சால்ட்'], unit: 'pack', price: 30, gstRate: 0, hsn: '2501', pack: { size: 1, unit: 'kg' } },
  { id: 'jaggery', name: 'Jaggery (Vellam)', nameHi: 'गुड़', nameTa: 'வெல்லம்', aliases: ['vellam', 'jaggery', 'gur', 'gud', 'karupatti', 'गुड'], unit: 'kg', price: 72, gstRate: 0, hsn: '1701' },

  // Dairy
  { id: 'milk-aavin', name: 'Aavin Milk 500ml', nameHi: 'आविन दूध', nameTa: 'ஆவின் பால்', aliases: ['aavin milk', 'aavin', 'avin', 'aavin paal', 'avin milk', 'milk', 'paal', 'pal', 'doodh', 'dudh', 'दूध', 'ஆவின்', 'பால்', 'மில்க்', 'ஆவின் மில்க்', 'aaveen', 'avian milk'], unit: 'pack', price: 22, gstRate: 0, hsn: '0401', pack: { size: 0.5, unit: 'l' } },
  { id: 'curd', name: 'Aavin Curd 500g', nameHi: 'दही', nameTa: 'தயிர்', aliases: ['curd', 'thayir', 'thayiru', 'tayir', 'dahi', 'yogurt', 'दही', 'கர்ட்', 'aavin curd'], unit: 'pack', price: 35, gstRate: 5, hsn: '0403' },
  { id: 'ghee', name: 'Aavin Ghee 200ml', nameHi: 'घी', nameTa: 'நெய்', aliases: ['ghee', 'nei', 'ney', 'aavin ghee', 'ghi', 'घी', 'கீ'], unit: 'pack', price: 150, gstRate: 5, hsn: '0405' },
  { id: 'butter', name: 'Aavin Butter 100g', nameHi: 'मक्खन', nameTa: 'வெண்ணெய்', aliases: ['butter', 'vennai', 'vennei', 'makhan', 'मक्खन', 'பட்டர்'], unit: 'pack', price: 58, gstRate: 5, hsn: '0405' },
  { id: 'paneer', name: 'Paneer 200g', nameHi: 'पनीर', nameTa: 'பனீர்', aliases: ['paneer', 'panner', 'cottage cheese', 'पनीर'], unit: 'pack', price: 90, gstRate: 0, hsn: '0406' },

  // Oils
  { id: 'oil-sunflower', name: 'Gold Winner Sunflower Oil 1L', nameHi: 'सूरजमुखी तेल', nameTa: 'சூரியகாந்தி எண்ணெய்', aliases: ['sunflower oil', 'gold winner', 'goldwinner', 'oil', 'ennai', 'ennei', 'refined oil', 'tel', 'तेल', 'எண்ணெய்', 'ஆயில்', 'சன்ஃப்ளவர் ஆயில்'], unit: 'pack', price: 165, gstRate: 5, hsn: '1512', pack: { size: 1, unit: 'l' } },
  { id: 'oil-groundnut', name: 'Groundnut Oil 1L', nameHi: 'मूंगफली तेल', nameTa: 'கடலை எண்ணெய்', aliases: ['groundnut oil', 'kadalai ennai', 'kadalai ennei', 'peanut oil', 'mungfali tel', 'கடலெண்ணெய்'], unit: 'pack', price: 210, gstRate: 5, hsn: '1508', pack: { size: 1, unit: 'l' } },
  { id: 'oil-coconut', name: 'Parachute Coconut Oil 500ml', nameHi: 'नारियल तेल', nameTa: 'தேங்காய் எண்ணெய்', aliases: ['coconut oil', 'thengai ennai', 'thengai ennei', 'parachute', 'nariyal tel', 'नारियल तेल'], unit: 'pack', price: 130, gstRate: 5, hsn: '1513', pack: { size: 0.5, unit: 'l' } },
  { id: 'oil-gingelly', name: 'Idhayam Gingelly Oil 500ml', nameHi: 'तिल का तेल', nameTa: 'நல்லெண்ணெய்', aliases: ['gingelly oil', 'nalla ennai', 'nallennai', 'sesame oil', 'idhayam', 'til tel'], unit: 'pack', price: 190, gstRate: 5, hsn: '1515', pack: { size: 0.5, unit: 'l' } },

  // Biscuits, snacks, instant food
  { id: 'parle-g', name: 'Parle-G 80g', nameHi: 'पारले-जी', nameTa: 'பார்லே ஜி', aliases: ['parle g', 'parle g biscuit', 'parle', 'parle ji', 'parley g', 'parle gee', 'parlay g', 'parle biscuit', 'parleg', 'पारले जी', 'பார்லே', 'பார்லி ஜி'], unit: 'pack', price: 10, gstRate: 5, hsn: '1905' },
  { id: 'good-day', name: 'Britannia Good Day 100g', nameHi: 'गुड डे', nameTa: 'குட் டே', aliases: ['good day', 'good day biscuit', 'goodday', 'gud day', 'good de', 'britannia good day', 'गुड डे', 'குட்டே'], unit: 'pack', price: 30, gstRate: 5, hsn: '1905' },
  { id: 'marie', name: 'Britannia Marie Gold', nameHi: 'मैरी बिस्कुट', nameTa: 'மேரி பிஸ்கட்', aliases: ['marie', 'marie gold', 'mari gold', 'marie biscuit', 'mary biscuit', 'மேரி'], unit: 'pack', price: 30, gstRate: 5, hsn: '1905' },
  { id: 'biscuit-generic', name: 'Sunfeast Cream Biscuit', nameHi: 'क्रीम बिस्कुट', nameTa: 'கிரீம் பிஸ்கட்', aliases: ['biscuit', 'biscuits', 'biskut', 'biskit', 'cream biscuit', 'bourbon', 'बिस्कुट', 'பிஸ்கட்'], unit: 'pack', price: 20, gstRate: 5, hsn: '1905' },
  { id: 'maggi', name: 'Maggi Noodles 70g', nameHi: 'मैगी', nameTa: 'மேகி நூடுல்ஸ்', aliases: ['maggi', 'maggie', 'magi', 'maagi', 'noodles', 'maggi noodles', 'मैगी', 'மேகி', 'மேக்கி'], unit: 'pack', price: 14, gstRate: 5, hsn: '1902' },
  { id: 'lays', name: "Lay's Chips 50g", nameHi: 'लेज़ चिप्स', nameTa: 'லேஸ் சிப்ஸ்', aliases: ['lays', 'lay s', 'chips', 'lace', 'potato chips', 'चिप्स', 'சிப்ஸ்'], unit: 'pack', price: 20, gstRate: 5, hsn: '2005' },
  { id: 'rusk', name: 'Britannia Rusk', nameHi: 'रस्क', nameTa: 'ரஸ்க்', aliases: ['rusk', 'toast', 'rusk biscuit', 'रस्क'], unit: 'pack', price: 40, gstRate: 5, hsn: '1905' },
  { id: 'dairy-milk', name: 'Cadbury Dairy Milk', nameHi: 'डेयरी मिल्क', nameTa: 'டெய்ரி மில்க்', aliases: ['dairy milk', 'dairymilk', 'cadbury', 'chocolate', 'choclate', 'चॉकलेट', 'சாக்லேட்'], unit: 'pc', price: 20, gstRate: 5, hsn: '1806' },
  { id: 'bread', name: 'Britannia Bread 400g', nameHi: 'ब्रेड', nameTa: 'பிரெட்', aliases: ['bread', 'rotti', 'roti', 'bred', 'white bread', 'brown bread', 'ब्रेड', 'பிரட்', 'ரொட்டி'], unit: 'pack', price: 50, gstRate: 0, hsn: '1905' },
  { id: 'boost', name: 'Boost 500g', nameHi: 'बूस्ट', nameTa: 'பூஸ்ட்', aliases: ['boost', 'horlicks', 'health drink', 'बूस्ट'], unit: 'pack', price: 275, gstRate: 5, hsn: '1901' },
  { id: 'coke', name: 'Coca-Cola 750ml', nameHi: 'कोका-कोला', nameTa: 'கோகா கோலா', aliases: ['coke', 'coca cola', 'cool drink', 'cold drink', 'soft drink', 'pepsi', 'कोक', 'கோக்'], unit: 'pack', price: 40, gstRate: 40, hsn: '2202' },

  // Tea, coffee, spices
  { id: 'tea', name: 'Tata Tea Gold 250g', nameHi: 'चाय पत्ती', nameTa: 'டீ தூள்', aliases: ['tata chai', 'चायपत्ती', 'tea', 'tea powder', 'tea thool', 'tea dust', 'chai patti', 'chai', 'tata tea', 'three roses', 'चाय', 'चाय पत्ती', 'டீ', 'தேயிலை'], unit: 'pack', price: 150, gstRate: 5, hsn: '0902' },
  { id: 'coffee', name: "Narasu's Filter Coffee 200g", nameHi: 'कॉफ़ी', nameTa: 'காபி தூள்', aliases: ['coffee', 'coffee powder', 'kaapi', 'kapi', 'coffee thool', 'filter coffee', 'narasus', 'bru', 'कॉफी', 'காபி', 'காப்பி'], unit: 'pack', price: 130, gstRate: 5, hsn: '0901' },
  { id: 'chilli-powder', name: 'Aachi Chilli Powder 100g', nameHi: 'लाल मिर्च पाउडर', nameTa: 'மிளகாய் தூள்', aliases: ['chilli powder', 'chili powder', 'milagai thool', 'milagai podi', 'mirchi powder', 'lal mirch', 'मिर्च पाउडर', 'மிளகாய்த்தூள்'], unit: 'pack', price: 40, gstRate: 5, hsn: '0904' },
  { id: 'turmeric', name: 'Turmeric Powder 100g', nameHi: 'हल्दी', nameTa: 'மஞ்சள் தூள்', aliases: ['turmeric', 'turmeric powder', 'manjal thool', 'manjal podi', 'manjal', 'haldi', 'हल्दी', 'மஞ்சள்'], unit: 'pack', price: 30, gstRate: 5, hsn: '0910' },
  { id: 'mustard', name: 'Mustard (Kadugu) 100g', nameHi: 'राई', nameTa: 'கடுகு', aliases: ['mustard', 'kadugu', 'kaduku', 'rai', 'sarson', 'राई'], unit: 'pack', price: 15, gstRate: 5, hsn: '1207' },
  { id: 'jeera', name: 'Cumin (Jeeragam) 100g', nameHi: 'जीरा', nameTa: 'சீரகம்', aliases: ['jeeragam', 'seeragam', 'jeera', 'cumin', 'zeera', 'जीरा'], unit: 'pack', price: 45, gstRate: 5, hsn: '0909' },
  { id: 'pepper', name: 'Black Pepper 50g', nameHi: 'काली मिर्च', nameTa: 'மிளகு', aliases: ['pepper', 'milagu', 'black pepper', 'kali mirch', 'काली मिर्च'], unit: 'pack', price: 50, gstRate: 5, hsn: '0904' },
  { id: 'tamarind', name: 'Tamarind (Puli)', nameHi: 'इमली', nameTa: 'புளி', aliases: ['tamarind', 'puli', 'imli', 'इमली'], unit: 'kg', price: 180, gstRate: 0, hsn: '0813' },

  // Vegetables & fruits
  { id: 'onion', name: 'Onion', nameHi: 'प्याज़', nameTa: 'வெங்காயம்', aliases: ['onion', 'onions', 'vengayam', 'periya vengayam', 'big onion', 'pyaz', 'pyaaz', 'kanda', 'प्याज', 'ஆனியன்', 'பெரிய வெங்காயம்'], unit: 'kg', price: 40, gstRate: 0, hsn: '0703' },
  { id: 'onion-small', name: 'Small Onion (Sambar)', nameHi: 'छोटा प्याज़', nameTa: 'சின்ன வெங்காயம்', aliases: ['small onion', 'chinna vengayam', 'sambar onion', 'sambar vengayam', 'shallots', 'shallot'], unit: 'kg', price: 70, gstRate: 0, hsn: '0703' },
  { id: 'tomato', name: 'Tomato', nameHi: 'टमाटर', nameTa: 'தக்காளி', aliases: ['tomato', 'tomatoes', 'thakkali', 'takkali', 'tamatar', 'टमाटर', 'டொமேட்டோ'], unit: 'kg', price: 30, gstRate: 0, hsn: '0702' },
  { id: 'potato', name: 'Potato', nameHi: 'आलू', nameTa: 'உருளைக்கிழங்கு', aliases: ['potato', 'potatoes', 'urulai', 'urulaikizhangu', 'urulai kizhangu', 'aloo', 'alu', 'आलू', 'உருளை', 'பொட்டேட்டோ'], unit: 'kg', price: 36, gstRate: 0, hsn: '0701' },
  { id: 'green-chilli', name: 'Green Chilli', nameHi: 'हरी मिर्च', nameTa: 'பச்சை மிளகாய்', aliases: ['green chilli', 'green chili', 'pachai milagai', 'pacha milagai', 'hari mirch', 'mirchi', 'हरी मिर्च'], unit: 'kg', price: 60, gstRate: 0, hsn: '0709' },
  { id: 'ginger', name: 'Ginger', nameHi: 'अदरक', nameTa: 'இஞ்சி', aliases: ['ginger', 'inji', 'adrak', 'अदरक'], unit: 'kg', price: 120, gstRate: 0, hsn: '0910' },
  { id: 'garlic', name: 'Garlic', nameHi: 'लहसुन', nameTa: 'பூண்டு', aliases: ['garlic', 'poondu', 'pundu', 'lahsun', 'lehsun', 'लहसुन'], unit: 'kg', price: 200, gstRate: 0, hsn: '0703' },
  { id: 'banana', name: 'Banana (Poovan)', nameHi: 'केला', nameTa: 'வாழைப்பழம்', aliases: ['kele', 'केले', 'banana', 'bananas', 'vazhaipazham', 'valaipalam', 'pazham', 'kela', 'केला', 'பழம்'], unit: 'pc', price: 6, gstRate: 0, hsn: '0803' },
  { id: 'lemon', name: 'Lemon', nameHi: 'नींबू', nameTa: 'எலுமிச்சை', aliases: ['lemon', 'lemons', 'elumichai', 'elumichampazham', 'nimbu', 'lime', 'नींबू'], unit: 'pc', price: 5, gstRate: 0, hsn: '0805' },
  { id: 'coconut', name: 'Coconut', nameHi: 'नारियल', nameTa: 'தேங்காய்', aliases: ['coconut', 'thengai', 'thenga', 'nariyal', 'नारियल'], unit: 'pc', price: 35, gstRate: 0, hsn: '0801' },
  { id: 'eggs', name: 'Egg', nameHi: 'अंडा', nameTa: 'முட்டை', aliases: ['ande', 'अंडे', 'egg', 'eggs', 'muttai', 'mutta', 'muttaii', 'anda', 'ande', 'अंडा', 'अंडे'], unit: 'pc', price: 7, gstRate: 0, hsn: '0407' },

  // Personal care & household
  { id: 'soap-lifebuoy', name: 'Lifebuoy Soap 100g', nameHi: 'लाइफबॉय साबुन', nameTa: 'லைஃப்பாய் சோப்', aliases: ['लाइफबॉय', 'soap', 'lifebuoy', 'lifebuoy soap', 'life buoy', 'lifeboy', 'bath soap', 'sopu', 'சோப்', 'சோப்பு', 'साबुन'], unit: 'pack', price: 38, gstRate: 5, hsn: '3401' },
  { id: 'shampoo', name: 'Clinic Plus Shampoo Sachet', nameHi: 'शैम्पू', nameTa: 'ஷாம்பு', aliases: ['shampoo', 'shampoo sachet', 'clinic plus', 'champoo', 'shampu', 'शैम्पू', 'ஷாம்பூ'], unit: 'pc', price: 2, gstRate: 5, hsn: '3305' },
  { id: 'toothpaste', name: 'Colgate Toothpaste 100g', nameHi: 'टूथपेस्ट', nameTa: 'பற்பசை', aliases: ['कोलगेट', 'toothpaste', 'colgate', 'paste', 'tooth paste', 'kolgate', 'टूथपेस्ट', 'பேஸ்ட்', 'கோல்கேட்'], unit: 'pack', price: 60, gstRate: 5, hsn: '3306' },
  { id: 'hair-oil', name: 'Parachute Hair Oil 100ml', nameHi: 'बालों का तेल', nameTa: 'தலை எண்ணெய்', aliases: ['hair oil', 'thalai ennai', 'head oil', 'baal ka tel'], unit: 'pack', price: 45, gstRate: 5, hsn: '3305' },
  { id: 'detergent', name: 'Surf Excel 1kg', nameHi: 'सर्फ़ एक्सेल', nameTa: 'சர்ஃப் எக்செல்', aliases: ['सर्फ', 'सर्फ एक्सेल', 'surf', 'surf excel', 'detergent', 'washing powder', 'soap powder', 'sarf', 'सर्फ', 'சர்ஃப்'], unit: 'pack', price: 140, gstRate: 18, hsn: '3402' },
  { id: 'rin-bar', name: 'Rin Detergent Bar', nameHi: 'रिन साबुन', nameTa: 'ரின் சோப்', aliases: ['rin', 'rin bar', 'rin soap', 'washing soap', 'washing bar', 'thuni sopu'], unit: 'pack', price: 15, gstRate: 5, hsn: '3401' },
  { id: 'vim-bar', name: 'Vim Dishwash Bar', nameHi: 'विम बार', nameTa: 'விம் பார்', aliases: ['vim', 'vim bar', 'dishwash', 'dish wash', 'paathiram sopu', 'bartan sabun'], unit: 'pack', price: 10, gstRate: 18, hsn: '3402' },
  { id: 'matchbox', name: 'Matchbox', nameHi: 'माचिस', nameTa: 'தீப்பெட்டி', aliases: ['matchbox', 'match box', 'matches', 'theepetti', 'theeppetti', 'thee petti', 'machis', 'माचिस'], unit: 'pc', price: 2, gstRate: 5, hsn: '3605' },
  { id: 'agarbatti', name: 'Cycle Agarbatti', nameHi: 'अगरबत्ती', nameTa: 'ஊதுபத்தி', aliases: ['agarbatti', 'agarbathi', 'oodhubathi', 'oodhuvathi', 'ooduvathi', 'udhubathi', 'incense', 'cycle', 'अगरबत्ती'], unit: 'pack', price: 25, gstRate: 5, hsn: '3307' },
  { id: 'candle', name: 'Candle', nameHi: 'मोमबत्ती', nameTa: 'மெழுகுவர்த்தி', aliases: ['candle', 'candles', 'mezhuguvarthi', 'meluguvathi', 'mombatti', 'मोमबत्ती'], unit: 'pc', price: 5, gstRate: 5, hsn: '3406' },
  { id: 'mosquito-coil', name: 'Good Knight Coil', nameHi: 'मच्छर कॉइल', nameTa: 'கொசுவர்த்தி', aliases: ['mosquito coil', 'good knight', 'goodnight', 'kosuvarthi', 'kosu coil', 'coil', 'all out'], unit: 'pack', price: 45, gstRate: 18, hsn: '3808' },
  { id: 'battery', name: 'Eveready AA Battery', nameHi: 'बैटरी', nameTa: 'பேட்டரி', aliases: ['battery', 'batteries', 'cell', 'eveready', 'aa battery', 'बैटरी'], unit: 'pc', price: 20, gstRate: 18, hsn: '8506' },

  // North-Indian kirana — Hindi names and Hindi / Hinglish aliases
  { id: 'milk-amul', name: 'Amul Taaza Milk 500ml', nameHi: 'अमूल ताज़ा दूध', nameTa: 'அமுல் பால்', aliases: ['amul', 'amul milk', 'amul taaza', 'amul doodh', 'taaza', 'अमूल', 'अमूल दूध', 'अमूल ताजा'], unit: 'pack', price: 28, gstRate: 0, hsn: '0401', pack: { size: 0.5, unit: 'l' } },
  { id: 'butter-amul', name: 'Amul Butter 100g', nameHi: 'अमूल मक्खन', nameTa: 'அமுல் வெண்ணெய்', aliases: ['amul butter', 'amul makhan', 'amul makkhan', 'अमूल बटर', 'अमूल मक्खन'], unit: 'pack', price: 60, gstRate: 5, hsn: '0405' },
  { id: 'ghee-amul', name: 'Amul Ghee 500ml', nameHi: 'अमूल देसी घी', nameTa: 'அமுல் நெய்', aliases: ['amul ghee', 'desi ghee', 'deshi ghee', 'देसी घी', 'अमूल घी'], unit: 'pack', price: 330, gstRate: 5, hsn: '0405' },
  { id: 'lassi', name: 'Amul Lassi 200ml', nameHi: 'लस्सी', nameTa: 'லஸ்ஸி', aliases: ['lassi', 'amul lassi', 'लस्सी'], unit: 'pack', price: 25, gstRate: 5, hsn: '0403' },
  { id: 'oil-mustard', name: 'Fortune Mustard Oil 1L', nameHi: 'सरसों का तेल', nameTa: 'கடுகு எண்ணெய்', aliases: ['mustard oil', 'sarson tel', 'sarson ka tel', 'sarso tel', 'kachi ghani', 'fortune', 'fortune oil', 'सरसों तेल', 'सरसों का तेल', 'सरसो तेल'], unit: 'pack', price: 185, gstRate: 5, hsn: '1514', pack: { size: 1, unit: 'l' } },
  { id: 'rajma', name: 'Rajma', nameHi: 'राजमा', nameTa: 'ராஜ்மா', aliases: ['rajma', 'raajma', 'kidney beans', 'red rajma', 'राजमा'], unit: 'kg', price: 140, gstRate: 0, hsn: '0713' },
  { id: 'kabuli-chana', name: 'Kabuli Chana', nameHi: 'काबुली चना', nameTa: 'வெள்ளை கொண்டைக்கடலை', aliases: ['kabuli chana', 'kabuli', 'chole', 'chhole', 'chickpeas', 'vellai kondai kadalai', 'काबुली चना', 'छोले'], unit: 'kg', price: 120, gstRate: 0, hsn: '0713' },
  { id: 'kala-chana', name: 'Kala Chana', nameHi: 'काला चना', nameTa: 'கொண்டைக்கடலை', aliases: ['kala chana', 'black chana', 'kondai kadalai', 'काला चना'], unit: 'kg', price: 90, gstRate: 0, hsn: '0713' },
  { id: 'dal-masoor', name: 'Masoor Dal', nameHi: 'मसूर दाल', nameTa: 'மசூர் பருப்பு', aliases: ['masoor dal', 'masoor', 'masur dal', 'red lentil', 'mysore paruppu', 'मसूर दाल', 'मसूर'], unit: 'kg', price: 110, gstRate: 0, hsn: '0713' },
  { id: 'daliya', name: 'Daliya 500g', nameHi: 'दलिया', nameTa: 'கோதுமை ரவை', aliases: ['daliya', 'dalia', 'broken wheat', 'godhumai ravai', 'दलिया'], unit: 'pack', price: 40, gstRate: 5, hsn: '1104' },
  { id: 'garam-masala', name: 'MDH Garam Masala 100g', nameHi: 'गरम मसाला', nameTa: 'கரம் மசாலா', aliases: ['garam masala', 'mdh', 'mdh masala', 'गरम मसाला', 'एमडीएच'], unit: 'pack', price: 90, gstRate: 5, hsn: '0910' },
  { id: 'kitchen-king', name: 'Everest Kitchen King 100g', nameHi: 'किचन किंग मसाला', nameTa: 'கிச்சன் கிங்', aliases: ['kitchen king', 'everest', 'everest masala', 'किचन किंग', 'एवरेस्ट'], unit: 'pack', price: 85, gstRate: 5, hsn: '0910' },
  { id: 'dhaniya-powder', name: 'Coriander Powder 100g', nameHi: 'धनिया पाउडर', nameTa: 'மல்லித் தூள்', aliases: ['dhaniya powder', 'dhania powder', 'coriander powder', 'malli thool', 'malli podi', 'धनिया पाउडर'], unit: 'pack', price: 30, gstRate: 5, hsn: '0909' },
  { id: 'hing', name: 'Hing (Asafoetida) 50g', nameHi: 'हींग', nameTa: 'பெருங்காயம்', aliases: ['hing', 'heeng', 'perungayam', 'asafoetida', 'हींग'], unit: 'pack', price: 75, gstRate: 5, hsn: '1301' },
  { id: 'saunf', name: 'Saunf (Fennel) 100g', nameHi: 'सौंफ', nameTa: 'சோம்பு', aliases: ['saunf', 'sonf', 'sombu', 'fennel', 'सौंफ'], unit: 'pack', price: 40, gstRate: 5, hsn: '0909' },
  { id: 'ajwain', name: 'Ajwain 100g', nameHi: 'अजवाइन', nameTa: 'ஓமம்', aliases: ['ajwain', 'ajwine', 'omam', 'carom seeds', 'अजवाइन'], unit: 'pack', price: 35, gstRate: 5, hsn: '0909' },
  { id: 'bhujia', name: "Haldiram's Aloo Bhujia 200g", nameHi: 'हल्दीराम भुजिया', nameTa: 'ஹல்திராம் புஜியா', aliases: ['bhujia', 'aloo bhujia', 'haldiram', 'haldirams', 'haldiram bhujia', 'namkeen', 'mixture', 'भुजिया', 'नमकीन', 'हल्दीराम'], unit: 'pack', price: 55, gstRate: 5, hsn: '2106' },
  { id: 'kurkure', name: 'Kurkure 40g', nameHi: 'कुरकुरे', nameTa: 'குர்குரே', aliases: ['kurkure', 'kurkurey', 'कुरकुरे'], unit: 'pack', price: 20, gstRate: 5, hsn: '1905' },
  { id: 'makhana', name: 'Makhana 100g', nameHi: 'मखाना', nameTa: 'மக்கானா', aliases: ['makhana', 'phool makhana', 'fox nuts', 'मखाना'], unit: 'pack', price: 120, gstRate: 5, hsn: '0802' },
  { id: 'mishri', name: 'Mishri 500g', nameHi: 'मिश्री', nameTa: 'கல்கண்டு', aliases: ['mishri', 'misri', 'kalkandu', 'rock sugar', 'मिश्री'], unit: 'pack', price: 60, gstRate: 5, hsn: '1701' },
  { id: 'bhindi', name: 'Bhindi (Okra)', nameHi: 'भिंडी', nameTa: 'வெண்டைக்காய்', aliases: ['bhindi', 'okra', 'lady finger', 'ladies finger', 'vendakkai', 'vendaikai', 'भिंडी'], unit: 'kg', price: 60, gstRate: 0, hsn: '0709' },
  { id: 'gobi', name: 'Cauliflower', nameHi: 'फूलगोभी', nameTa: 'காலிஃப்ளவர்', aliases: ['cauliflower', 'gobi', 'gobhi', 'phool gobhi', 'फूलगोभी', 'गोभी'], unit: 'pc', price: 40, gstRate: 0, hsn: '0704' },
  { id: 'palak', name: 'Palak (Spinach) bunch', nameHi: 'पालक', nameTa: 'பசலைக் கீரை', aliases: ['palak', 'spinach', 'keerai', 'pasalai keerai', 'पालक'], unit: 'pc', price: 20, gstRate: 0, hsn: '0709' },
  { id: 'dhaniya-leaves', name: 'Coriander Leaves bunch', nameHi: 'हरा धनिया', nameTa: 'கொத்தமல்லி', aliases: ['dhaniya', 'dhania', 'hara dhaniya', 'dhaniya patta', 'coriander leaves', 'kothamalli', 'kothamalli ilai', 'धनिया', 'हरा धनिया'], unit: 'pc', price: 10, gstRate: 0, hsn: '0709' },
];
