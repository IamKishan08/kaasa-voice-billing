/**
 * Seed catalog for a Tamil Nadu kirana / general store. Prices are GST-inclusive MRPs (approx. 2026).
 * GST rates follow the GST 2.0 slabs in force from 22 Sep 2025 (0 / 5 / 18 / 40). Shops can edit
 * every field from the Catalog screen.
 */
import type { CatalogItem } from '../lib/types';

export const SEED_CATALOG: CatalogItem[] = [
  // Rice, grains, flours
  { id: 'rice-ponni', name: 'Ponni Rice', nameTa: 'பொன்னி அரிசி', aliases: ['ponni', 'ponni arisi', 'rice', 'arisi', 'chawal', 'चावल', 'ரைஸ்', 'அரிசி', 'pony rice', 'boiled rice'], unit: 'kg', price: 62, gstRate: 0, hsn: '1006' },
  { id: 'rice-idli', name: 'Idli Rice', nameTa: 'இட்லி அரிசி', aliases: ['idli arisi', 'idly rice', 'idly arisi', 'idli rice', 'புழுங்கல் அரிசி'], unit: 'kg', price: 48, gstRate: 0, hsn: '1006' },
  { id: 'rice-basmati', name: 'India Gate Basmati 1kg', nameTa: 'பாஸ்மதி அரிசி', aliases: ['basmati', 'basmati rice', 'india gate', 'biryani rice', 'बासमती'], unit: 'pack', price: 145, gstRate: 5, hsn: '1006', pack: { size: 1, unit: 'kg' } },
  { id: 'atta', name: 'Aashirvaad Atta 1kg', nameTa: 'கோதுமை மாவு', aliases: ['atta', 'aata', 'wheat flour', 'godhumai maavu', 'gothumai mavu', 'aashirvaad', 'ashirvad', 'आटा', 'கோதுமை'], unit: 'pack', price: 62, gstRate: 5, hsn: '1101', pack: { size: 1, unit: 'kg' } },
  { id: 'rava', name: 'Rava (Sooji)', nameTa: 'ரவை', aliases: ['rava', 'ravai', 'sooji', 'suji', 'semolina', 'सूजी'], unit: 'kg', price: 56, gstRate: 0, hsn: '1103' },
  { id: 'maida', name: 'Maida', nameTa: 'மைதா', aliases: ['maida', 'mayda', 'all purpose flour', 'मैदा'], unit: 'kg', price: 46, gstRate: 0, hsn: '1101' },
  { id: 'besan', name: 'Besan (Kadalai Maavu)', nameTa: 'கடலை மாவு', aliases: ['besan', 'kadalai maavu', 'kadalai mavu', 'gram flour', 'बेसन'], unit: 'kg', price: 98, gstRate: 0, hsn: '1106' },
  { id: 'aval', name: 'Aval (Poha)', nameTa: 'அவல்', aliases: ['aval', 'poha', 'avul', 'flattened rice', 'पोहा'], unit: 'kg', price: 72, gstRate: 0, hsn: '1904' },
  { id: 'semiya', name: 'Anil Semiya 180g', nameTa: 'சேமியா', aliases: ['semiya', 'semia', 'vermicelli', 'anil semiya', 'सेवई'], unit: 'pack', price: 25, gstRate: 5, hsn: '1902' },

  // Pulses
  { id: 'dal-toor', name: 'Toor Dal', nameTa: 'துவரம் பருப்பு', aliases: ['toor dal', 'thuvaram paruppu', 'thuvarai', 'thuvaram', 'tur dal', 'arhar dal', 'paruppu', 'dal', 'तूर दाल', 'अरहर दाल', 'துவரம்'], unit: 'kg', price: 158, gstRate: 0, hsn: '0713' },
  { id: 'dal-urad', name: 'Urad Dal', nameTa: 'உளுத்தம் பருப்பு', aliases: ['urad dal', 'ulundhu', 'ulunthu', 'uzhundhu', 'ulutham paruppu', 'urad', 'उड़द दाल', 'உளுந்து'], unit: 'kg', price: 132, gstRate: 0, hsn: '0713' },
  { id: 'dal-moong', name: 'Moong Dal', nameTa: 'பாசிப் பருப்பு', aliases: ['moong dal', 'paasi paruppu', 'pasi paruppu', 'moong', 'pasiparuppu', 'मूंग दाल', 'பாசிப்பருப்பு'], unit: 'kg', price: 124, gstRate: 0, hsn: '0713' },
  { id: 'dal-chana', name: 'Chana Dal', nameTa: 'கடலைப் பருப்பு', aliases: ['chana dal', 'kadalai paruppu', 'channa dal', 'bengal gram', 'चना दाल', 'கடலைப்பருப்பு'], unit: 'kg', price: 96, gstRate: 0, hsn: '0713' },

  // Sugar, salt, jaggery
  { id: 'sugar', name: 'Sugar', nameTa: 'சர்க்கரை', aliases: ['sugar', 'sakkarai', 'sakkara', 'chakkarai', 'cheeni', 'chini', 'shugar', 'suger', 'shakkar', 'चीनी', 'शक्कर', 'சுகர்', 'சக்கரை'], unit: 'kg', price: 46, gstRate: 5, hsn: '1701' },
  { id: 'salt', name: 'Tata Salt 1kg', nameTa: 'உப்பு', aliases: ['salt', 'uppu', 'namak', 'tata salt', 'नमक', 'சால்ட்'], unit: 'pack', price: 30, gstRate: 0, hsn: '2501', pack: { size: 1, unit: 'kg' } },
  { id: 'jaggery', name: 'Jaggery (Vellam)', nameTa: 'வெல்லம்', aliases: ['vellam', 'jaggery', 'gur', 'gud', 'karupatti', 'गुड'], unit: 'kg', price: 72, gstRate: 0, hsn: '1701' },

  // Dairy
  { id: 'milk-aavin', name: 'Aavin Milk 500ml', nameTa: 'ஆவின் பால்', aliases: ['aavin milk', 'aavin', 'avin', 'aavin paal', 'avin milk', 'milk', 'paal', 'pal', 'doodh', 'dudh', 'दूध', 'ஆவின்', 'பால்', 'மில்க்', 'ஆவின் மில்க்', 'aaveen', 'avian milk'], unit: 'pack', price: 22, gstRate: 0, hsn: '0401', pack: { size: 0.5, unit: 'l' } },
  { id: 'curd', name: 'Aavin Curd 500g', nameTa: 'தயிர்', aliases: ['curd', 'thayir', 'thayiru', 'tayir', 'dahi', 'yogurt', 'दही', 'கர்ட்', 'aavin curd'], unit: 'pack', price: 35, gstRate: 5, hsn: '0403' },
  { id: 'ghee', name: 'Aavin Ghee 200ml', nameTa: 'நெய்', aliases: ['ghee', 'nei', 'ney', 'aavin ghee', 'ghi', 'घी', 'கீ'], unit: 'pack', price: 150, gstRate: 5, hsn: '0405' },
  { id: 'butter', name: 'Aavin Butter 100g', nameTa: 'வெண்ணெய்', aliases: ['butter', 'vennai', 'vennei', 'makhan', 'मक्खन', 'பட்டர்'], unit: 'pack', price: 58, gstRate: 5, hsn: '0405' },
  { id: 'paneer', name: 'Paneer 200g', nameTa: 'பனீர்', aliases: ['paneer', 'panner', 'cottage cheese', 'पनीर'], unit: 'pack', price: 90, gstRate: 0, hsn: '0406' },

  // Oils
  { id: 'oil-sunflower', name: 'Gold Winner Sunflower Oil 1L', nameTa: 'சூரியகாந்தி எண்ணெய்', aliases: ['sunflower oil', 'gold winner', 'goldwinner', 'oil', 'ennai', 'ennei', 'refined oil', 'tel', 'तेल', 'எண்ணெய்', 'ஆயில்', 'சன்ஃப்ளவர் ஆயில்'], unit: 'pack', price: 165, gstRate: 5, hsn: '1512', pack: { size: 1, unit: 'l' } },
  { id: 'oil-groundnut', name: 'Groundnut Oil 1L', nameTa: 'கடலை எண்ணெய்', aliases: ['groundnut oil', 'kadalai ennai', 'kadalai ennei', 'peanut oil', 'mungfali tel', 'கடலெண்ணெய்'], unit: 'pack', price: 210, gstRate: 5, hsn: '1508', pack: { size: 1, unit: 'l' } },
  { id: 'oil-coconut', name: 'Parachute Coconut Oil 500ml', nameTa: 'தேங்காய் எண்ணெய்', aliases: ['coconut oil', 'thengai ennai', 'thengai ennei', 'parachute', 'nariyal tel', 'नारियल तेल'], unit: 'pack', price: 130, gstRate: 5, hsn: '1513', pack: { size: 0.5, unit: 'l' } },
  { id: 'oil-gingelly', name: 'Idhayam Gingelly Oil 500ml', nameTa: 'நல்லெண்ணெய்', aliases: ['gingelly oil', 'nalla ennai', 'nallennai', 'sesame oil', 'idhayam', 'til tel'], unit: 'pack', price: 190, gstRate: 5, hsn: '1515', pack: { size: 0.5, unit: 'l' } },

  // Biscuits, snacks, instant food
  { id: 'parle-g', name: 'Parle-G 80g', nameTa: 'பார்லே ஜி', aliases: ['parle g', 'parle g biscuit', 'parle', 'parle ji', 'parley g', 'parle gee', 'parlay g', 'parle biscuit', 'parleg', 'पारले जी', 'பார்லே', 'பார்லி ஜி'], unit: 'pack', price: 10, gstRate: 5, hsn: '1905' },
  { id: 'good-day', name: 'Britannia Good Day 100g', nameTa: 'குட் டே', aliases: ['good day', 'good day biscuit', 'goodday', 'gud day', 'good de', 'britannia good day', 'गुड डे', 'குட்டே'], unit: 'pack', price: 30, gstRate: 5, hsn: '1905' },
  { id: 'marie', name: 'Britannia Marie Gold', nameTa: 'மேரி பிஸ்கட்', aliases: ['marie', 'marie gold', 'mari gold', 'marie biscuit', 'mary biscuit', 'மேரி'], unit: 'pack', price: 30, gstRate: 5, hsn: '1905' },
  { id: 'biscuit-generic', name: 'Sunfeast Cream Biscuit', nameTa: 'கிரீம் பிஸ்கட்', aliases: ['biscuit', 'biscuits', 'biskut', 'biskit', 'cream biscuit', 'bourbon', 'बिस्कुट', 'பிஸ்கட்'], unit: 'pack', price: 20, gstRate: 5, hsn: '1905' },
  { id: 'maggi', name: 'Maggi Noodles 70g', nameTa: 'மேகி நூடுல்ஸ்', aliases: ['maggi', 'maggie', 'magi', 'maagi', 'noodles', 'maggi noodles', 'मैगी', 'மேகி', 'மேக்கி'], unit: 'pack', price: 14, gstRate: 5, hsn: '1902' },
  { id: 'lays', name: "Lay's Chips 50g", nameTa: 'லேஸ் சிப்ஸ்', aliases: ['lays', 'lay s', 'chips', 'lace', 'potato chips', 'चिप्स', 'சிப்ஸ்'], unit: 'pack', price: 20, gstRate: 5, hsn: '2005' },
  { id: 'rusk', name: 'Britannia Rusk', nameTa: 'ரஸ்க்', aliases: ['rusk', 'toast', 'rusk biscuit', 'रस्क'], unit: 'pack', price: 40, gstRate: 5, hsn: '1905' },
  { id: 'dairy-milk', name: 'Cadbury Dairy Milk', nameTa: 'டெய்ரி மில்க்', aliases: ['dairy milk', 'dairymilk', 'cadbury', 'chocolate', 'choclate', 'चॉकलेट', 'சாக்லேட்'], unit: 'pc', price: 20, gstRate: 5, hsn: '1806' },
  { id: 'bread', name: 'Britannia Bread 400g', nameTa: 'பிரெட்', aliases: ['bread', 'rotti', 'roti', 'bred', 'white bread', 'brown bread', 'ब्रेड', 'பிரட்', 'ரொட்டி'], unit: 'pack', price: 50, gstRate: 0, hsn: '1905' },
  { id: 'boost', name: 'Boost 500g', nameTa: 'பூஸ்ட்', aliases: ['boost', 'horlicks', 'health drink', 'बूस्ट'], unit: 'pack', price: 275, gstRate: 5, hsn: '1901' },
  { id: 'coke', name: 'Coca-Cola 750ml', nameTa: 'கோகா கோலா', aliases: ['coke', 'coca cola', 'cool drink', 'cold drink', 'soft drink', 'pepsi', 'कोक', 'கோக்'], unit: 'pack', price: 40, gstRate: 40, hsn: '2202' },

  // Tea, coffee, spices
  { id: 'tea', name: 'Tata Tea Gold 250g', nameTa: 'டீ தூள்', aliases: ['tea', 'tea powder', 'tea thool', 'tea dust', 'chai patti', 'chai', 'tata tea', 'three roses', 'चाय', 'चाय पत्ती', 'டீ', 'தேயிலை'], unit: 'pack', price: 150, gstRate: 5, hsn: '0902' },
  { id: 'coffee', name: "Narasu's Filter Coffee 200g", nameTa: 'காபி தூள்', aliases: ['coffee', 'coffee powder', 'kaapi', 'kapi', 'coffee thool', 'filter coffee', 'narasus', 'bru', 'कॉफी', 'காபி', 'காப்பி'], unit: 'pack', price: 130, gstRate: 5, hsn: '0901' },
  { id: 'chilli-powder', name: 'Aachi Chilli Powder 100g', nameTa: 'மிளகாய் தூள்', aliases: ['chilli powder', 'chili powder', 'milagai thool', 'milagai podi', 'mirchi powder', 'lal mirch', 'मिर्च पाउडर', 'மிளகாய்த்தூள்'], unit: 'pack', price: 40, gstRate: 5, hsn: '0904' },
  { id: 'turmeric', name: 'Turmeric Powder 100g', nameTa: 'மஞ்சள் தூள்', aliases: ['turmeric', 'turmeric powder', 'manjal thool', 'manjal podi', 'manjal', 'haldi', 'हल्दी', 'மஞ்சள்'], unit: 'pack', price: 30, gstRate: 5, hsn: '0910' },
  { id: 'mustard', name: 'Mustard (Kadugu) 100g', nameTa: 'கடுகு', aliases: ['mustard', 'kadugu', 'kaduku', 'rai', 'sarson', 'राई'], unit: 'pack', price: 15, gstRate: 5, hsn: '1207' },
  { id: 'jeera', name: 'Cumin (Jeeragam) 100g', nameTa: 'சீரகம்', aliases: ['jeeragam', 'seeragam', 'jeera', 'cumin', 'zeera', 'जीरा'], unit: 'pack', price: 45, gstRate: 5, hsn: '0909' },
  { id: 'pepper', name: 'Black Pepper 50g', nameTa: 'மிளகு', aliases: ['pepper', 'milagu', 'black pepper', 'kali mirch', 'काली मिर्च'], unit: 'pack', price: 50, gstRate: 5, hsn: '0904' },
  { id: 'tamarind', name: 'Tamarind (Puli)', nameTa: 'புளி', aliases: ['tamarind', 'puli', 'imli', 'इमली'], unit: 'kg', price: 180, gstRate: 0, hsn: '0813' },

  // Vegetables & fruits
  { id: 'onion', name: 'Onion', nameTa: 'வெங்காயம்', aliases: ['onion', 'onions', 'vengayam', 'periya vengayam', 'big onion', 'pyaz', 'pyaaz', 'kanda', 'प्याज', 'ஆனியன்', 'பெரிய வெங்காயம்'], unit: 'kg', price: 40, gstRate: 0, hsn: '0703' },
  { id: 'onion-small', name: 'Small Onion (Sambar)', nameTa: 'சின்ன வெங்காயம்', aliases: ['small onion', 'chinna vengayam', 'sambar onion', 'sambar vengayam', 'shallots', 'shallot'], unit: 'kg', price: 70, gstRate: 0, hsn: '0703' },
  { id: 'tomato', name: 'Tomato', nameTa: 'தக்காளி', aliases: ['tomato', 'tomatoes', 'thakkali', 'takkali', 'tamatar', 'टमाटर', 'டொமேட்டோ'], unit: 'kg', price: 30, gstRate: 0, hsn: '0702' },
  { id: 'potato', name: 'Potato', nameTa: 'உருளைக்கிழங்கு', aliases: ['potato', 'potatoes', 'urulai', 'urulaikizhangu', 'urulai kizhangu', 'aloo', 'alu', 'आलू', 'உருளை', 'பொட்டேட்டோ'], unit: 'kg', price: 36, gstRate: 0, hsn: '0701' },
  { id: 'green-chilli', name: 'Green Chilli', nameTa: 'பச்சை மிளகாய்', aliases: ['green chilli', 'green chili', 'pachai milagai', 'pacha milagai', 'hari mirch', 'mirchi', 'हरी मिर्च'], unit: 'kg', price: 60, gstRate: 0, hsn: '0709' },
  { id: 'ginger', name: 'Ginger', nameTa: 'இஞ்சி', aliases: ['ginger', 'inji', 'adrak', 'अदरक'], unit: 'kg', price: 120, gstRate: 0, hsn: '0910' },
  { id: 'garlic', name: 'Garlic', nameTa: 'பூண்டு', aliases: ['garlic', 'poondu', 'pundu', 'lahsun', 'lehsun', 'लहसुन'], unit: 'kg', price: 200, gstRate: 0, hsn: '0703' },
  { id: 'banana', name: 'Banana (Poovan)', nameTa: 'வாழைப்பழம்', aliases: ['banana', 'bananas', 'vazhaipazham', 'valaipalam', 'pazham', 'kela', 'केला', 'பழம்'], unit: 'pc', price: 6, gstRate: 0, hsn: '0803' },
  { id: 'lemon', name: 'Lemon', nameTa: 'எலுமிச்சை', aliases: ['lemon', 'lemons', 'elumichai', 'elumichampazham', 'nimbu', 'lime', 'नींबू'], unit: 'pc', price: 5, gstRate: 0, hsn: '0805' },
  { id: 'coconut', name: 'Coconut', nameTa: 'தேங்காய்', aliases: ['coconut', 'thengai', 'thenga', 'nariyal', 'नारियल'], unit: 'pc', price: 35, gstRate: 0, hsn: '0801' },
  { id: 'eggs', name: 'Egg', nameTa: 'முட்டை', aliases: ['egg', 'eggs', 'muttai', 'mutta', 'muttaii', 'anda', 'ande', 'अंडा', 'अंडे'], unit: 'pc', price: 7, gstRate: 0, hsn: '0407' },

  // Personal care & household
  { id: 'soap-lifebuoy', name: 'Lifebuoy Soap 100g', nameTa: 'லைஃப்பாய் சோப்', aliases: ['soap', 'lifebuoy', 'lifebuoy soap', 'life buoy', 'lifeboy', 'bath soap', 'sopu', 'சோப்', 'சோப்பு', 'साबुन'], unit: 'pack', price: 38, gstRate: 5, hsn: '3401' },
  { id: 'shampoo', name: 'Clinic Plus Shampoo Sachet', nameTa: 'ஷாம்பு', aliases: ['shampoo', 'shampoo sachet', 'clinic plus', 'champoo', 'shampu', 'शैम्पू', 'ஷாம்பூ'], unit: 'pc', price: 2, gstRate: 5, hsn: '3305' },
  { id: 'toothpaste', name: 'Colgate Toothpaste 100g', nameTa: 'பற்பசை', aliases: ['toothpaste', 'colgate', 'paste', 'tooth paste', 'kolgate', 'टूथपेस्ट', 'பேஸ்ட்', 'கோல்கேட்'], unit: 'pack', price: 60, gstRate: 5, hsn: '3306' },
  { id: 'hair-oil', name: 'Parachute Hair Oil 100ml', nameTa: 'தலை எண்ணெய்', aliases: ['hair oil', 'thalai ennai', 'head oil', 'baal ka tel'], unit: 'pack', price: 45, gstRate: 5, hsn: '3305' },
  { id: 'detergent', name: 'Surf Excel 1kg', nameTa: 'சர்ஃப் எக்செல்', aliases: ['surf', 'surf excel', 'detergent', 'washing powder', 'soap powder', 'sarf', 'सर्फ', 'சர்ஃப்'], unit: 'pack', price: 140, gstRate: 18, hsn: '3402' },
  { id: 'rin-bar', name: 'Rin Detergent Bar', nameTa: 'ரின் சோப்', aliases: ['rin', 'rin bar', 'rin soap', 'washing soap', 'washing bar', 'thuni sopu'], unit: 'pack', price: 15, gstRate: 5, hsn: '3401' },
  { id: 'vim-bar', name: 'Vim Dishwash Bar', nameTa: 'விம் பார்', aliases: ['vim', 'vim bar', 'dishwash', 'dish wash', 'paathiram sopu', 'bartan sabun'], unit: 'pack', price: 10, gstRate: 18, hsn: '3402' },
  { id: 'matchbox', name: 'Matchbox', nameTa: 'தீப்பெட்டி', aliases: ['matchbox', 'match box', 'matches', 'theepetti', 'theeppetti', 'thee petti', 'machis', 'माचिस'], unit: 'pc', price: 2, gstRate: 5, hsn: '3605' },
  { id: 'agarbatti', name: 'Cycle Agarbatti', nameTa: 'ஊதுபத்தி', aliases: ['agarbatti', 'agarbathi', 'oodhubathi', 'oodhuvathi', 'ooduvathi', 'udhubathi', 'incense', 'cycle', 'अगरबत्ती'], unit: 'pack', price: 25, gstRate: 5, hsn: '3307' },
  { id: 'candle', name: 'Candle', nameTa: 'மெழுகுவர்த்தி', aliases: ['candle', 'candles', 'mezhuguvarthi', 'meluguvathi', 'mombatti', 'मोमबत्ती'], unit: 'pc', price: 5, gstRate: 5, hsn: '3406' },
  { id: 'mosquito-coil', name: 'Good Knight Coil', nameTa: 'கொசுவர்த்தி', aliases: ['mosquito coil', 'good knight', 'goodnight', 'kosuvarthi', 'kosu coil', 'coil', 'all out'], unit: 'pack', price: 45, gstRate: 18, hsn: '3808' },
  { id: 'battery', name: 'Eveready AA Battery', nameTa: 'பேட்டரி', aliases: ['battery', 'batteries', 'cell', 'eveready', 'aa battery', 'बैटरी'], unit: 'pc', price: 20, gstRate: 18, hsn: '8506' },
];
