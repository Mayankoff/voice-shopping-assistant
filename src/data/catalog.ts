import type { Category, LocaleCode, Product } from '../types'

/**
 * Compact product definition. Only non-default fields are written out; `build`
 * fills the rest. Keeping the catalog terse matters because it is the single
 * source of truth for categorization, fuzzy matching, search, price filtering,
 * substitutes and seasonality.
 */
interface Def {
  id: string
  name: string
  aliases: Partial<Record<LocaleCode, string[]>>
  unit?: string
  price: number
  brands?: string[]
  attrs?: string[]
  /** Months (1-12) the item is in season. Omit for year-round. */
  season?: number[]
  subs?: string[]
  sale?: boolean
}

function build(category: Category, defs: Def[]): Product[] {
  return defs.map((d) => ({
    id: d.id,
    name: d.name,
    category,
    aliases: d.aliases,
    defaultUnit: d.unit ?? 'unit',
    avgPrice: d.price,
    brands: d.brands ?? [],
    attributes: d.attrs ?? [],
    seasonMonths: d.season ?? null,
    substitutes: d.subs ?? [],
    onSale: d.sale ?? false,
  }))
}

const produce = build('Produce', [
  { id: 'apple', name: 'Apples', aliases: { en: ['apple', 'apples'], hi: ['सेब', 'seb'], es: ['manzana', 'manzanas'] }, unit: 'kg', price: 3.49, attrs: ['organic'], season: [8, 9, 10, 11], subs: ['pear'] },
  { id: 'banana', name: 'Bananas', aliases: { en: ['banana', 'bananas'], hi: ['केला', 'kela'], es: ['plátano', 'banana'] }, unit: 'dozen', price: 1.99, subs: ['apple'] },
  { id: 'orange', name: 'Oranges', aliases: { en: ['orange', 'oranges'], hi: ['संतरा', 'santra'], es: ['naranja', 'naranjas'] }, unit: 'kg', price: 2.99, season: [11, 12, 1, 2, 3], subs: ['grapefruit'] },
  { id: 'mango', name: 'Mangoes', aliases: { en: ['mango', 'mangoes', 'mangos'], hi: ['आम', 'aam'], es: ['mango'] }, unit: 'kg', price: 4.99, season: [4, 5, 6, 7], sale: true },
  { id: 'grapes', name: 'Grapes', aliases: { en: ['grape', 'grapes'], hi: ['अंगूर', 'angoor'], es: ['uva', 'uvas'] }, unit: 'kg', price: 3.99, season: [1, 2, 3, 4] },
  { id: 'strawberry', name: 'Strawberries', aliases: { en: ['strawberry', 'strawberries'], hi: ['स्ट्रॉबेरी'], es: ['fresa', 'fresas'] }, unit: 'box', price: 4.49, season: [1, 2, 3] },
  { id: 'watermelon', name: 'Watermelon', aliases: { en: ['watermelon'], hi: ['तरबूज', 'tarbooj'], es: ['sandía'] }, price: 5.99, season: [4, 5, 6, 7], sale: true },
  { id: 'pineapple', name: 'Pineapple', aliases: { en: ['pineapple'], hi: ['अनानास', 'ananas'], es: ['piña'] }, price: 3.49, season: [3, 4, 5, 6] },
  { id: 'pomegranate', name: 'Pomegranate', aliases: { en: ['pomegranate'], hi: ['अनार', 'anar'], es: ['granada'] }, unit: 'kg', price: 5.49, season: [9, 10, 11, 12] },
  { id: 'papaya', name: 'Papaya', aliases: { en: ['papaya'], hi: ['पपीता', 'papita'], es: ['papaya'] }, price: 2.99 },
  { id: 'pear', name: 'Pears', aliases: { en: ['pear', 'pears'], hi: ['नाशपाती', 'nashpati'], es: ['pera', 'peras'] }, unit: 'kg', price: 3.29, season: [8, 9, 10], subs: ['apple'] },
  { id: 'grapefruit', name: 'Grapefruit', aliases: { en: ['grapefruit'], es: ['pomelo'] }, price: 2.49, season: [12, 1, 2, 3] },
  { id: 'avocado', name: 'Avocado', aliases: { en: ['avocado', 'avocados'], es: ['aguacate'] }, price: 2.29, attrs: ['organic'] },
  { id: 'lemon', name: 'Lemons', aliases: { en: ['lemon', 'lemons', 'lime'], hi: ['नींबू', 'nimbu'], es: ['limón', 'limones'] }, price: 1.49 },
  { id: 'tomato', name: 'Tomatoes', aliases: { en: ['tomato', 'tomatoes'], hi: ['टमाटर', 'tamatar'], es: ['tomate', 'tomates'] }, unit: 'kg', price: 2.49, attrs: ['organic'] },
  { id: 'potato', name: 'Potatoes', aliases: { en: ['potato', 'potatoes'], hi: ['आलू', 'aloo'], es: ['papa', 'patata'] }, unit: 'kg', price: 1.99 },
  { id: 'onion', name: 'Onions', aliases: { en: ['onion', 'onions'], hi: ['प्याज', 'pyaz'], es: ['cebolla', 'cebollas'] }, unit: 'kg', price: 1.79 },
  { id: 'garlic', name: 'Garlic', aliases: { en: ['garlic'], hi: ['लहसुन', 'lehsun'], es: ['ajo'] }, price: 1.29 },
  { id: 'ginger', name: 'Ginger', aliases: { en: ['ginger'], hi: ['अदरक', 'adrak'], es: ['jengibre'] }, price: 1.59 },
  { id: 'carrot', name: 'Carrots', aliases: { en: ['carrot', 'carrots'], hi: ['गाजर', 'gajar'], es: ['zanahoria', 'zanahorias'] }, unit: 'kg', price: 2.19, season: [11, 12, 1, 2] },
  { id: 'spinach', name: 'Spinach', aliases: { en: ['spinach'], hi: ['पालक', 'palak'], es: ['espinaca'] }, unit: 'bunch', price: 2.49, attrs: ['organic'], season: [10, 11, 12, 1, 2, 3], subs: ['lettuce'] },
  { id: 'broccoli', name: 'Broccoli', aliases: { en: ['broccoli'], hi: ['ब्रोकली'], es: ['brócoli'] }, price: 2.79, season: [10, 11, 12, 1, 2], subs: ['cauliflower'] },
  { id: 'cauliflower', name: 'Cauliflower', aliases: { en: ['cauliflower'], hi: ['फूलगोभी', 'gobhi'], es: ['coliflor'] }, price: 2.59, season: [10, 11, 12, 1, 2], subs: ['broccoli'] },
  { id: 'cabbage', name: 'Cabbage', aliases: { en: ['cabbage'], hi: ['पत्तागोभी', 'patta gobhi'], es: ['repollo'] }, price: 1.89, season: [11, 12, 1, 2] },
  { id: 'cucumber', name: 'Cucumber', aliases: { en: ['cucumber', 'cucumbers'], hi: ['खीरा', 'kheera'], es: ['pepino'] }, price: 1.29, season: [4, 5, 6, 7] },
  { id: 'bell-pepper', name: 'Bell Peppers', aliases: { en: ['bell pepper', 'capsicum', 'peppers'], hi: ['शिमला मिर्च', 'shimla mirch'], es: ['pimiento'] }, price: 2.99 },
  { id: 'green-chilli', name: 'Green Chillies', aliases: { en: ['green chilli', 'green chili', 'chillies'], hi: ['हरी मिर्च', 'hari mirch'], es: ['chile verde'] }, price: 0.99 },
  { id: 'peas', name: 'Green Peas', aliases: { en: ['peas', 'green peas'], hi: ['मटर', 'matar'], es: ['guisantes'] }, unit: 'kg', price: 2.69, season: [11, 12, 1, 2], subs: ['frozen-peas'] },
  { id: 'corn', name: 'Sweet Corn', aliases: { en: ['corn', 'sweet corn'], hi: ['मक्का', 'bhutta'], es: ['maíz', 'elote'] }, price: 1.99, season: [6, 7, 8, 9] },
  { id: 'mushroom', name: 'Mushrooms', aliases: { en: ['mushroom', 'mushrooms'], hi: ['मशरूम'], es: ['champiñones'] }, unit: 'box', price: 3.29 },
  { id: 'lettuce', name: 'Lettuce', aliases: { en: ['lettuce'], es: ['lechuga'] }, price: 2.19, subs: ['spinach'] },
  { id: 'coriander', name: 'Coriander', aliases: { en: ['coriander', 'cilantro'], hi: ['धनिया', 'dhaniya'], es: ['cilantro'] }, unit: 'bunch', price: 0.99 },
])

const dairy = build('Dairy', [
  { id: 'milk', name: 'Whole Milk', aliases: { en: ['milk', 'whole milk'], hi: ['दूध', 'doodh'], es: ['leche'] }, unit: 'litre', price: 3.49, brands: ['Amul', 'Organic Valley', 'Horizon'], attrs: ['organic'], subs: ['almond-milk', 'soy-milk', 'oat-milk'] },
  { id: 'almond-milk', name: 'Almond Milk', aliases: { en: ['almond milk'], hi: ['बादाम दूध'], es: ['leche de almendras'] }, unit: 'litre', price: 4.29, brands: ['Silk', 'Almond Breeze'], attrs: ['vegan', 'dairy-free'], subs: ['soy-milk', 'oat-milk'] },
  { id: 'soy-milk', name: 'Soy Milk', aliases: { en: ['soy milk', 'soya milk'], es: ['leche de soja'] }, unit: 'litre', price: 3.99, brands: ['Silk'], attrs: ['vegan', 'dairy-free'], subs: ['almond-milk', 'oat-milk'] },
  { id: 'oat-milk', name: 'Oat Milk', aliases: { en: ['oat milk'], es: ['leche de avena'] }, unit: 'litre', price: 4.49, brands: ['Oatly'], attrs: ['vegan', 'dairy-free'], subs: ['almond-milk', 'soy-milk'] },
  { id: 'yogurt', name: 'Yogurt', aliases: { en: ['yogurt', 'yoghurt', 'curd'], hi: ['दही', 'dahi'], es: ['yogur'] }, price: 2.99, brands: ['Amul', 'Chobani'], subs: ['buttermilk'] },
  { id: 'paneer', name: 'Paneer', aliases: { en: ['paneer', 'cottage cheese'], hi: ['पनीर'], es: ['queso fresco'] }, price: 4.99, brands: ['Amul'], subs: ['tofu', 'cheese'] },
  { id: 'cheese', name: 'Cheese', aliases: { en: ['cheese', 'cheddar'], hi: ['चीज़'], es: ['queso'] }, price: 5.49, brands: ['Amul', 'Kraft'], subs: ['paneer'] },
  { id: 'butter', name: 'Butter', aliases: { en: ['butter'], hi: ['मक्खन', 'makhan'], es: ['mantequilla'] }, price: 4.29, brands: ['Amul', 'Land O Lakes'], subs: ['ghee', 'olive-oil'] },
  { id: 'ghee', name: 'Ghee', aliases: { en: ['ghee', 'clarified butter'], hi: ['घी'], es: ['ghee'] }, price: 8.99, brands: ['Amul'], subs: ['butter'] },
  { id: 'cream', name: 'Fresh Cream', aliases: { en: ['cream', 'fresh cream'], hi: ['क्रीम'], es: ['crema', 'nata'] }, price: 3.19, subs: ['milk'] },
  { id: 'eggs', name: 'Eggs', aliases: { en: ['egg', 'eggs'], hi: ['अंडा', 'ande'], es: ['huevo', 'huevos'] }, unit: 'dozen', price: 3.79, attrs: ['organic', 'free-range'], sale: true },
  { id: 'buttermilk', name: 'Buttermilk', aliases: { en: ['buttermilk'], hi: ['छाछ', 'chaach'], es: ['suero de leche'] }, unit: 'litre', price: 2.29, subs: ['yogurt'] },
  { id: 'tofu', name: 'Tofu', aliases: { en: ['tofu'], es: ['tofu'] }, price: 3.49, attrs: ['vegan'], subs: ['paneer'] },
])

const bakery = build('Bakery', [
  { id: 'bread', name: 'White Bread', aliases: { en: ['bread', 'white bread'], hi: ['ब्रेड', 'double roti'], es: ['pan'] }, unit: 'loaf', price: 2.49, brands: ['Wonder', 'Britannia'], subs: ['wheat-bread'] },
  { id: 'wheat-bread', name: 'Whole Wheat Bread', aliases: { en: ['wheat bread', 'brown bread', 'whole wheat bread'], hi: ['ब्राउन ब्रेड'], es: ['pan integral'] }, unit: 'loaf', price: 3.29, attrs: ['whole-grain'], subs: ['bread'] },
  { id: 'bun', name: 'Burger Buns', aliases: { en: ['bun', 'buns', 'burger buns'], hi: ['बन'], es: ['bollos'] }, unit: 'pack', price: 2.79 },
  { id: 'croissant', name: 'Croissants', aliases: { en: ['croissant', 'croissants'], es: ['croissant'] }, price: 4.49 },
  { id: 'bagel', name: 'Bagels', aliases: { en: ['bagel', 'bagels'] }, unit: 'pack', price: 3.99 },
  { id: 'cake', name: 'Cake', aliases: { en: ['cake'], hi: ['केक'], es: ['pastel', 'tarta'] }, price: 12.99 },
  { id: 'muffin', name: 'Muffins', aliases: { en: ['muffin', 'muffins'], es: ['magdalenas'] }, unit: 'pack', price: 4.29 },
  { id: 'tortilla', name: 'Tortillas', aliases: { en: ['tortilla', 'tortillas'], es: ['tortillas'] }, unit: 'pack', price: 3.49, subs: ['roti'] },
  { id: 'roti', name: 'Chapati / Roti', aliases: { en: ['roti', 'chapati'], hi: ['रोटी', 'चपाती'] }, unit: 'pack', price: 2.99, subs: ['tortilla'] },
])

const meat = build('Meat & Seafood', [
  { id: 'chicken', name: 'Chicken', aliases: { en: ['chicken'], hi: ['चिकन', 'murgi'], es: ['pollo'] }, unit: 'kg', price: 7.99, subs: ['chicken-breast', 'tofu'] },
  { id: 'chicken-breast', name: 'Chicken Breast', aliases: { en: ['chicken breast', 'boneless chicken'], es: ['pechuga de pollo'] }, unit: 'kg', price: 9.49, subs: ['chicken'] },
  { id: 'mutton', name: 'Mutton', aliases: { en: ['mutton', 'lamb', 'goat meat'], hi: ['मटन'], es: ['cordero'] }, unit: 'kg', price: 13.99 },
  { id: 'fish', name: 'Fish', aliases: { en: ['fish'], hi: ['मछली', 'machhli'], es: ['pescado'] }, unit: 'kg', price: 10.49, subs: ['salmon'] },
  { id: 'salmon', name: 'Salmon', aliases: { en: ['salmon'], es: ['salmón'] }, unit: 'kg', price: 18.99, subs: ['fish'] },
  { id: 'prawns', name: 'Prawns', aliases: { en: ['prawn', 'prawns', 'shrimp'], hi: ['झींगा'], es: ['gambas', 'camarones'] }, unit: 'kg', price: 15.49 },
  { id: 'bacon', name: 'Bacon', aliases: { en: ['bacon'], es: ['tocino'] }, unit: 'pack', price: 6.49, subs: ['sausage'] },
  { id: 'sausage', name: 'Sausages', aliases: { en: ['sausage', 'sausages'], es: ['salchichas'] }, unit: 'pack', price: 5.99, subs: ['bacon'] },
])

const pantry = build('Pantry', [
  { id: 'rice', name: 'Rice', aliases: { en: ['rice'], hi: ['चावल', 'chawal'], es: ['arroz'] }, unit: 'kg', price: 4.99, brands: ['India Gate', 'Daawat'], subs: ['basmati-rice', 'pasta'] },
  { id: 'basmati-rice', name: 'Basmati Rice', aliases: { en: ['basmati', 'basmati rice'], hi: ['बासमती चावल'], es: ['arroz basmati'] }, unit: 'kg', price: 7.99, brands: ['India Gate', 'Daawat'], subs: ['rice'] },
  { id: 'wheat-flour', name: 'Wheat Flour', aliases: { en: ['wheat flour', 'atta'], hi: ['आटा', 'गेहूं का आटा'], es: ['harina de trigo'] }, unit: 'kg', price: 4.49, brands: ['Aashirvaad', 'Pillsbury'], subs: ['flour'] },
  { id: 'flour', name: 'All-Purpose Flour', aliases: { en: ['flour', 'maida', 'all purpose flour'], hi: ['मैदा'], es: ['harina'] }, unit: 'kg', price: 3.49, subs: ['wheat-flour'] },
  { id: 'sugar', name: 'Sugar', aliases: { en: ['sugar'], hi: ['चीनी', 'cheeni'], es: ['azúcar'] }, unit: 'kg', price: 2.99, subs: ['honey', 'jaggery'] },
  { id: 'jaggery', name: 'Jaggery', aliases: { en: ['jaggery'], hi: ['गुड़', 'gud'] }, unit: 'kg', price: 3.99, subs: ['sugar'] },
  { id: 'salt', name: 'Salt', aliases: { en: ['salt'], hi: ['नमक', 'namak'], es: ['sal'] }, unit: 'kg', price: 1.29 },
  { id: 'cooking-oil', name: 'Cooking Oil', aliases: { en: ['oil', 'cooking oil', 'sunflower oil'], hi: ['तेल', 'tel'], es: ['aceite'] }, unit: 'litre', price: 5.99, brands: ['Fortune', 'Saffola'], subs: ['olive-oil'] },
  { id: 'olive-oil', name: 'Olive Oil', aliases: { en: ['olive oil'], hi: ['जैतून का तेल'], es: ['aceite de oliva'] }, unit: 'litre', price: 11.99, attrs: ['extra-virgin'], subs: ['cooking-oil'] },
  { id: 'lentils', name: 'Lentils (Dal)', aliases: { en: ['lentils', 'dal', 'daal'], hi: ['दाल'], es: ['lentejas'] }, unit: 'kg', price: 3.99, subs: ['chickpeas'] },
  { id: 'chickpeas', name: 'Chickpeas', aliases: { en: ['chickpeas', 'chana', 'garbanzo'], hi: ['चना'], es: ['garbanzos'] }, unit: 'kg', price: 3.49, subs: ['kidney-beans', 'lentils'] },
  { id: 'kidney-beans', name: 'Kidney Beans', aliases: { en: ['kidney beans', 'rajma'], hi: ['राजमा'], es: ['frijoles'] }, unit: 'kg', price: 3.79, subs: ['chickpeas'] },
  { id: 'pasta', name: 'Pasta', aliases: { en: ['pasta', 'spaghetti', 'penne'], hi: ['पास्ता'], es: ['pasta', 'espagueti'] }, unit: 'pack', price: 2.49, brands: ['Barilla'], subs: ['noodles'] },
  { id: 'pasta-sauce', name: 'Pasta Sauce', aliases: { en: ['pasta sauce', 'marinara', 'tomato sauce'], es: ['salsa de tomate'] }, price: 3.99, brands: ['Barilla', 'Prego'] },
  { id: 'noodles', name: 'Noodles', aliases: { en: ['noodles', 'ramen'], hi: ['नूडल्स'], es: ['fideos'] }, unit: 'pack', price: 1.99, brands: ['Maggi'], subs: ['pasta'] },
  { id: 'tea', name: 'Tea', aliases: { en: ['tea', 'tea bags', 'chai'], hi: ['चाय', 'chai patti'], es: ['té'] }, price: 4.99, brands: ['Tata Tea', 'Lipton'], subs: ['green-tea', 'coffee'] },
  { id: 'coffee', name: 'Coffee', aliases: { en: ['coffee'], hi: ['कॉफ़ी'], es: ['café'] }, price: 8.99, brands: ['Nescafe', 'Bru'], subs: ['tea'] },
  { id: 'honey', name: 'Honey', aliases: { en: ['honey'], hi: ['शहद', 'shahad'], es: ['miel'] }, price: 6.49, attrs: ['organic'], subs: ['sugar'] },
  { id: 'peanut-butter', name: 'Peanut Butter', aliases: { en: ['peanut butter'], es: ['mantequilla de maní'] }, price: 5.49, subs: ['jam'] },
  { id: 'jam', name: 'Jam', aliases: { en: ['jam', 'jelly'], hi: ['जैम'], es: ['mermelada'] }, price: 3.99, subs: ['peanut-butter', 'honey'] },
  { id: 'ketchup', name: 'Ketchup', aliases: { en: ['ketchup'], hi: ['केचप'], es: ['kétchup'] }, price: 2.99, brands: ['Heinz', 'Kissan'] },
  { id: 'mayonnaise', name: 'Mayonnaise', aliases: { en: ['mayonnaise', 'mayo'], es: ['mayonesa'] }, price: 3.49 },
  { id: 'vinegar', name: 'Vinegar', aliases: { en: ['vinegar'], hi: ['सिरका'], es: ['vinagre'] }, price: 2.29 },
  { id: 'turmeric', name: 'Turmeric', aliases: { en: ['turmeric'], hi: ['हल्दी', 'haldi'], es: ['cúrcuma'] }, price: 2.49 },
  { id: 'cumin', name: 'Cumin', aliases: { en: ['cumin'], hi: ['जीरा', 'jeera'], es: ['comino'] }, price: 2.79 },
  { id: 'chilli-powder', name: 'Chilli Powder', aliases: { en: ['chilli powder', 'chili powder', 'red chilli'], hi: ['लाल मिर्च', 'mirch powder'], es: ['chile en polvo'] }, price: 2.59 },
  { id: 'garam-masala', name: 'Garam Masala', aliases: { en: ['garam masala', 'masala'], hi: ['गरम मसाला'] }, price: 3.29 },
  { id: 'black-pepper', name: 'Black Pepper', aliases: { en: ['pepper', 'black pepper'], hi: ['काली मिर्च', 'kali mirch'], es: ['pimienta'] }, price: 3.49 },
  { id: 'oats', name: 'Oats', aliases: { en: ['oats', 'oatmeal'], hi: ['ओट्स'], es: ['avena'] }, unit: 'pack', price: 4.29, attrs: ['whole-grain'], subs: ['cereal'] },
  { id: 'cereal', name: 'Breakfast Cereal', aliases: { en: ['cereal', 'cornflakes'], hi: ['सीरियल'], es: ['cereal'] }, unit: 'box', price: 4.99, brands: ['Kelloggs'], subs: ['oats'] },
])

const frozen = build('Frozen', [
  { id: 'frozen-peas', name: 'Frozen Peas', aliases: { en: ['frozen peas'], hi: ['फ्रोजन मटर'], es: ['guisantes congelados'] }, unit: 'pack', price: 2.49, subs: ['peas'] },
  { id: 'ice-cream', name: 'Ice Cream', aliases: { en: ['ice cream'], hi: ['आइसक्रीम'], es: ['helado'] }, unit: 'tub', price: 5.99, brands: ['Amul', 'Ben & Jerrys'], sale: true },
  { id: 'frozen-pizza', name: 'Frozen Pizza', aliases: { en: ['frozen pizza', 'pizza'], es: ['pizza congelada'] }, price: 6.49 },
  { id: 'frozen-fries', name: 'Frozen Fries', aliases: { en: ['fries', 'french fries', 'frozen fries'], es: ['papas fritas'] }, unit: 'pack', price: 3.49 },
  { id: 'frozen-paratha', name: 'Frozen Paratha', aliases: { en: ['paratha', 'frozen paratha'], hi: ['पराठा'] }, unit: 'pack', price: 4.29 },
  { id: 'frozen-corn', name: 'Frozen Corn', aliases: { en: ['frozen corn'], es: ['maíz congelado'] }, unit: 'pack', price: 2.29, subs: ['corn'] },
])

const beverages = build('Beverages', [
  { id: 'water', name: 'Bottled Water', aliases: { en: ['water', 'bottled water', 'mineral water'], hi: ['पानी', 'pani'], es: ['agua'] }, unit: 'bottle', price: 0.99, brands: ['Bisleri', 'Aquafina'] },
  { id: 'sparkling-water', name: 'Sparkling Water', aliases: { en: ['sparkling water', 'soda water', 'club soda'], es: ['agua con gas'] }, unit: 'bottle', price: 1.49, subs: ['water'] },
  { id: 'orange-juice', name: 'Orange Juice', aliases: { en: ['orange juice', 'oj'], hi: ['संतरे का जूस'], es: ['jugo de naranja', 'zumo de naranja'] }, unit: 'litre', price: 4.49, brands: ['Tropicana'], subs: ['apple-juice'] },
  { id: 'apple-juice', name: 'Apple Juice', aliases: { en: ['apple juice'], es: ['jugo de manzana'] }, unit: 'litre', price: 3.99, subs: ['orange-juice'] },
  { id: 'cola', name: 'Cola', aliases: { en: ['cola', 'coke', 'pepsi', 'soda'], hi: ['कोल्ड ड्रिंक'], es: ['refresco', 'coca cola'] }, unit: 'bottle', price: 2.19, brands: ['Coca-Cola', 'Pepsi'] },
  { id: 'green-tea', name: 'Green Tea', aliases: { en: ['green tea'], hi: ['ग्रीन टी'], es: ['té verde'] }, unit: 'box', price: 5.49, subs: ['tea'] },
  { id: 'coconut-water', name: 'Coconut Water', aliases: { en: ['coconut water'], hi: ['नारियल पानी'], es: ['agua de coco'] }, unit: 'bottle', price: 2.99, season: [4, 5, 6, 7] },
  { id: 'energy-drink', name: 'Energy Drink', aliases: { en: ['energy drink', 'red bull'], es: ['bebida energética'] }, unit: 'can', price: 2.79 },
  { id: 'lassi', name: 'Lassi', aliases: { en: ['lassi'], hi: ['लस्सी'] }, unit: 'bottle', price: 2.49, season: [4, 5, 6, 7], subs: ['buttermilk'] },
])

const snacks = build('Snacks', [
  { id: 'chips', name: 'Potato Chips', aliases: { en: ['chips', 'crisps', 'potato chips'], hi: ['चिप्स'], es: ['patatas fritas'] }, unit: 'pack', price: 2.99, brands: ['Lays', 'Pringles'], subs: ['popcorn', 'crackers'] },
  { id: 'popcorn', name: 'Popcorn', aliases: { en: ['popcorn'], hi: ['पॉपकॉर्न'], es: ['palomitas'] }, unit: 'pack', price: 2.49, subs: ['chips'] },
  { id: 'cookies', name: 'Cookies', aliases: { en: ['cookies', 'biscuits'], hi: ['बिस्किट'], es: ['galletas'] }, unit: 'pack', price: 3.29, brands: ['Oreo', 'Britannia'], subs: ['crackers'] },
  { id: 'chocolate', name: 'Chocolate', aliases: { en: ['chocolate'], hi: ['चॉकलेट'], es: ['chocolate'] }, price: 2.99, brands: ['Cadbury', 'Lindt'], sale: true },
  { id: 'crackers', name: 'Crackers', aliases: { en: ['crackers'], es: ['galletas saladas'] }, unit: 'pack', price: 2.79, subs: ['cookies'] },
  { id: 'almonds', name: 'Almonds', aliases: { en: ['almonds'], hi: ['बादाम', 'badam'], es: ['almendras'] }, unit: 'pack', price: 8.49, attrs: ['organic'], subs: ['cashews', 'mixed-nuts'] },
  { id: 'cashews', name: 'Cashews', aliases: { en: ['cashews'], hi: ['काजू', 'kaju'], es: ['anacardos'] }, unit: 'pack', price: 9.49, subs: ['almonds'] },
  { id: 'mixed-nuts', name: 'Mixed Nuts', aliases: { en: ['nuts', 'mixed nuts'], hi: ['ड्राई फ्रूट्स'], es: ['frutos secos'] }, unit: 'pack', price: 10.49, subs: ['almonds'] },
  { id: 'granola-bar', name: 'Granola Bars', aliases: { en: ['granola bar', 'granola bars', 'protein bar'], es: ['barrita de granola'] }, unit: 'box', price: 5.49 },
  { id: 'namkeen', name: 'Namkeen', aliases: { en: ['namkeen', 'mixture'], hi: ['नमकीन'] }, unit: 'pack', price: 2.29, brands: ['Haldirams'], subs: ['chips'] },
])

const household = build('Household', [
  { id: 'dish-soap', name: 'Dish Soap', aliases: { en: ['dish soap', 'dishwashing liquid', 'dish liquid'], hi: ['बर्तन धोने का साबुन'], es: ['lavavajillas'] }, price: 3.49, brands: ['Vim', 'Dawn'] },
  { id: 'detergent', name: 'Laundry Detergent', aliases: { en: ['detergent', 'laundry detergent', 'washing powder'], hi: ['डिटर्जेंट', 'surf'], es: ['detergente'] }, price: 9.99, brands: ['Surf Excel', 'Tide'], sale: true },
  { id: 'paper-towels', name: 'Paper Towels', aliases: { en: ['paper towels', 'kitchen towels'], es: ['papel de cocina'] }, unit: 'pack', price: 4.99 },
  { id: 'toilet-paper', name: 'Toilet Paper', aliases: { en: ['toilet paper', 'tissue roll'], hi: ['टॉयलेट पेपर'], es: ['papel higiénico'] }, unit: 'pack', price: 6.99 },
  { id: 'trash-bags', name: 'Trash Bags', aliases: { en: ['trash bags', 'garbage bags', 'bin bags'], hi: ['कचरा बैग'], es: ['bolsas de basura'] }, unit: 'pack', price: 4.49 },
  { id: 'cleaning-spray', name: 'Cleaning Spray', aliases: { en: ['cleaning spray', 'surface cleaner', 'all purpose cleaner'], es: ['limpiador'] }, price: 4.29, brands: ['Lysol'] },
  { id: 'sponges', name: 'Sponges', aliases: { en: ['sponge', 'sponges', 'scrubber'], es: ['esponjas'] }, unit: 'pack', price: 2.99 },
  { id: 'foil', name: 'Aluminium Foil', aliases: { en: ['foil', 'aluminium foil', 'aluminum foil'], hi: ['फॉयल'], es: ['papel aluminio'] }, price: 3.79 },
  { id: 'floor-cleaner', name: 'Floor Cleaner', aliases: { en: ['floor cleaner', 'phenyl'], hi: ['फिनाइल'], es: ['limpiador de pisos'] }, unit: 'litre', price: 4.99, brands: ['Lizol'] },
  { id: 'fabric-softener', name: 'Fabric Softener', aliases: { en: ['fabric softener', 'fabric conditioner'], es: ['suavizante'] }, unit: 'litre', price: 5.49, brands: ['Comfort', 'Downy'] },
])

const personalCare = build('Personal Care', [
  { id: 'toothpaste', name: 'Toothpaste', aliases: { en: ['toothpaste', 'tooth paste'], hi: ['टूथपेस्ट', 'manjan'], es: ['pasta de dientes'] }, price: 3.99, brands: ['Colgate', 'Sensodyne', 'Pepsodent'], sale: true },
  { id: 'toothbrush', name: 'Toothbrush', aliases: { en: ['toothbrush', 'tooth brush'], hi: ['टूथब्रश'], es: ['cepillo de dientes'] }, price: 2.49, brands: ['Colgate', 'Oral-B'] },
  { id: 'shampoo', name: 'Shampoo', aliases: { en: ['shampoo'], hi: ['शैम्पू'], es: ['champú'] }, price: 7.49, brands: ['Head & Shoulders', 'Dove', 'Pantene'], subs: ['conditioner'] },
  { id: 'conditioner', name: 'Conditioner', aliases: { en: ['conditioner', 'hair conditioner'], es: ['acondicionador'] }, price: 7.99, brands: ['Dove', 'Pantene'], subs: ['shampoo'] },
  { id: 'soap', name: 'Bath Soap', aliases: { en: ['soap', 'bath soap', 'bar soap'], hi: ['साबुन', 'sabun'], es: ['jabón'] }, unit: 'pack', price: 3.29, brands: ['Dove', 'Lux'], subs: ['body-wash'] },
  { id: 'body-wash', name: 'Body Wash', aliases: { en: ['body wash', 'shower gel'], es: ['gel de ducha'] }, price: 6.49, brands: ['Dove', 'Nivea'], subs: ['soap'] },
  { id: 'deodorant', name: 'Deodorant', aliases: { en: ['deodorant', 'deo'], hi: ['डियोड्रेंट'], es: ['desodorante'] }, price: 5.99, brands: ['Nivea', 'Axe'] },
  { id: 'razor', name: 'Razors', aliases: { en: ['razor', 'razors', 'shaving razor'], hi: ['रेजर'], es: ['maquinilla de afeitar'] }, unit: 'pack', price: 8.99, brands: ['Gillette'] },
  { id: 'hand-sanitizer', name: 'Hand Sanitizer', aliases: { en: ['sanitizer', 'hand sanitizer'], hi: ['सैनिटाइज़र'], es: ['gel desinfectante'] }, price: 3.49 },
  { id: 'face-wash', name: 'Face Wash', aliases: { en: ['face wash', 'facewash', 'cleanser'], hi: ['फेस वॉश'], es: ['limpiador facial'] }, price: 6.99, brands: ['Cetaphil', 'Himalaya'] },
  { id: 'sunscreen', name: 'Sunscreen', aliases: { en: ['sunscreen', 'sunblock', 'spf'], es: ['protector solar'] }, price: 11.49, season: [3, 4, 5, 6, 7, 8] },
  { id: 'moisturizer', name: 'Moisturizer', aliases: { en: ['moisturizer', 'lotion', 'body lotion'], hi: ['लोशन'], es: ['crema hidratante'] }, price: 7.99, brands: ['Nivea', 'Vaseline'], season: [11, 12, 1, 2] },
])

export const CATALOG: Product[] = [
  ...produce,
  ...dairy,
  ...bakery,
  ...meat,
  ...pantry,
  ...frozen,
  ...beverages,
  ...snacks,
  ...household,
  ...personalCare,
]

export const CATALOG_BY_ID: Record<string, Product> = Object.fromEntries(
  CATALOG.map((p) => [p.id, p]),
)

export function getProduct(id: string | null | undefined): Product | undefined {
  return id ? CATALOG_BY_ID[id] : undefined
}

/**
 * Flat alias index: every surface form in every locale pointing at a product id.
 * Built once at module load and reused by the fuzzy matcher on every utterance.
 */
export const ALIAS_INDEX: Array<{ alias: string; productId: string; locale: LocaleCode }> =
  CATALOG.flatMap((p) =>
    (Object.entries(p.aliases) as Array<[LocaleCode, string[]]>).flatMap(([locale, aliases]) =>
      aliases.map((alias) => ({ alias: alias.toLowerCase(), productId: p.id, locale })),
    ),
  )

/** Items frequently bought together. Powers the complement suggestion engine. */
export const COMPLEMENTS: Record<string, string[]> = {
  pasta: ['pasta-sauce', 'cheese'],
  'pasta-sauce': ['pasta'],
  bread: ['butter', 'jam', 'eggs'],
  'wheat-bread': ['peanut-butter', 'butter'],
  cereal: ['milk'],
  oats: ['milk', 'honey'],
  coffee: ['sugar', 'milk'],
  tea: ['sugar', 'milk'],
  'frozen-pizza': ['cola', 'cheese'],
  chips: ['cola'],
  rice: ['lentils'],
  lentils: ['rice', 'turmeric'],
  chicken: ['garam-masala', 'onion'],
  shampoo: ['conditioner'],
  toothbrush: ['toothpaste'],
  eggs: ['bread'],
}
