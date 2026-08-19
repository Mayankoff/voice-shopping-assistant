import type { LocalePack } from './types'

/**
 * Hindi pack. hi-IN speech recognition returns Devanagari, but the text
 * fallback (and code-switched speech) often produces romanised Hindi, so both
 * surface forms are indexed.
 */
export const hi: LocalePack = {
  code: 'hi',

  numbers: {
    एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5, पाँच: 5, छह: 6, छे: 6, सात: 7,
    आठ: 8, नौ: 9, दस: 10, ग्यारह: 11, बारह: 12, बीस: 20, पचास: 50, सौ: 100,
    आधा: 0.5,
    ek: 1, do: 2, teen: 3, char: 4, paanch: 5, panch: 5, chhah: 6,
    chhe: 6, saat: 7, aath: 8, nau: 9, das: 10, barah: 12, bees: 20, sau: 100,
    aadha: 0.5,
  },

  units: {
    किलो: 'kg', किलोग्राम: 'kg', ग्राम: 'g', लीटर: 'litre', मिली: 'ml',
    पैकेट: 'pack', पैक: 'pack', बोतल: 'bottle', डिब्बा: 'box', डब्बा: 'box',
    दर्जन: 'dozen', गुच्छा: 'bunch', टुकड़ा: 'unit', थैला: 'bag',
    kilo: 'kg', gram: 'g', litre: 'litre', liter: 'litre', packet: 'pack',
    pack: 'pack', botal: 'bottle', dibba: 'box', darjan: 'dozen',
  },

  fillers: [
    'मेरी', 'मेरे', 'में', 'की', 'का', 'के', 'को', 'से', 'है', 'हैं', 'दो',
    'दीजिए', 'कीजिए', 'करो', 'प्लीज', 'कृपया', 'लिस्ट', 'सूची', 'और', 'भी',
    'मुझे', 'यह', 'वह', 'थोड़ा', 'कुछ',
    'meri', 'mere', 'mein', 'ki', 'ka', 'ke', 'ko', 'se', 'hai', 'hain',
    'please', 'kripya', 'list', 'suchi', 'aur', 'bhi', 'mujhe', 'thoda', 'kuch',
  ],

  triggers: [
    'नहीं चाहिए', 'खरीद लिया', 'ले लिया', 'हो गया', 'वापस करो', 'की जगह',
    'के बदले', 'कुछ और', 'कर दो', 'कर दीजिए',
    'जोड़ो', 'जोड़ें', 'जोड़', 'डालो', 'डाल', 'चाहिए', 'खरीदना', 'खरीद',
    'लाओ', 'लाना', 'ऐड', 'हटाओ', 'हटा', 'निकालो', 'निकाल', 'मिटाओ', 'मिटा',
    'रद्द', 'ढूंढो', 'ढूंढ', 'खोजो', 'खोज', 'दिखाओ', 'दिखा', 'सर्च',
    'पढ़ो', 'पढ़', 'बताओ', 'बता', 'सुनाओ', 'साफ', 'खाली', 'क्लियर',
    'मदद', 'सहायता', 'अनडू', 'विकल्प', 'बदलो', 'बदल', 'सब', 'सारी', 'पूरी',
    'nahi chahiye', 'kharid liya', 'le liya', 'wapas karo',
    'jodo', 'dalo', 'chahiye', 'kharidna', 'kharid', 'lao', 'add',
    'hatao', 'hata', 'nikalo', 'mitao', 'dhundo', 'khojo', 'dikhao',
    'search', 'padho', 'batao', 'sunao', 'saaf', 'clear', 'madad',
    'undo', 'vikalp', 'badlo', 'sab', 'puri', 'sari',
  ],

  attributes: {
    जैविक: 'organic', ऑर्गेनिक: 'organic', ताज़ा: 'fresh', ताजा: 'fresh',
    बड़ा: 'large', छोटा: 'small', 'शुगर फ्री': 'sugar-free',
    organic: 'organic', taaza: 'fresh', bada: 'large', chhota: 'small',
  },

  intents: [
    {
      intent: 'HELP',
      patterns: [/मदद/, /सहायता/, /\bmadad\b/, /क्या कर सकते/],
    },
    {
      intent: 'UNDO',
      patterns: [/वापस करो/, /अनडू/, /गलती/, /\bundo\b/, /\bwapas\b/],
    },
    {
      intent: 'CLEAR_LIST',
      patterns: [
        /(?:पूरी|सारी|सब)\s*(?:लिस्ट|सूची)?\s*(?:साफ|खाली|हटा)/,
        /लिस्ट\s*(?:साफ|खाली|क्लियर)/,
        /सब\s*(?:कुछ\s*)?(?:हटा|मिटा)/,
        /\b(?:sab|puri|sari)\b.*\b(?:hatao|saaf|clear)\b/,
      ],
    },
    {
      intent: 'READ_LIST',
      patterns: [
        /(?:लिस्ट|सूची)\s*(?:पढ़|बता|सुना|दिखा)/,
        /(?:क्या|कौन).*(?:लिस्ट|सूची)/,
        /\blist\b.*\b(?:padho|batao|sunao)\b/,
      ],
    },
    {
      intent: 'SUBSTITUTE',
      patterns: [/विकल्प/, /की जगह/, /के बदले/, /कुछ और/, /\bvikalp\b/, /\bjagah\b/, /\bbadle\b/],
    },
    {
      intent: 'MARK_BOUGHT',
      patterns: [/खरीद लिया/, /ले लिया/, /हो गया/, /\bkharid liya\b/, /\ble liya\b/],
    },
    {
      intent: 'REMOVE_ITEM',
      patterns: [
        /हटा/, /निकाल/, /मिटा/, /रद्द/, /नहीं चाहिए/,
        /\bhatao\b/, /\bnikalo\b/, /\bmitao\b/, /\bnahi chahiye\b/,
      ],
    },
    {
      intent: 'UPDATE_QUANTITY',
      patterns: [/(?:बदल|कर दो|कर दीजिए)/, /\bbadlo\b/, /\bkar do\b/],
    },
    {
      intent: 'SEARCH_ITEM',
      patterns: [
        /ढूंढ/, /खोज/, /दिखा/, /सर्च/,
        /\bdhundo\b/, /\bkhojo\b/, /\bdikhao\b/, /\bsearch\b/,
      ],
    },
    {
      intent: 'ADD_ITEM',
      patterns: [
        /जोड़/, /डाल/, /चाहिए/, /खरीद/, /ला(?:ना|ओ)/, /लेना है/, /ऐड/,
        /\bjodo\b/, /\bdalo\b/, /\bchahiye\b/, /\bkharidna\b/, /\blao\b/, /\badd\b/,
      ],
    },
  ],

  price: {
    between: [
      /(\d+(?:\.\d+)?)\s*(?:से|to)\s*(\d+(?:\.\d+)?)\s*(?:रुपये|रुपए|के बीच|ke beech)/,
    ],
    under: [
      /(\d+(?:\.\d+)?)\s*(?:रुपये|रुपए|रुपीस|rupees|rs)?\s*(?:से कम|के अंदर|तक|se kam|ke andar)/,
      /(?:under|below)\s*[₹$]?\s*(\d+(?:\.\d+)?)/,
    ],
    over: [
      /(\d+(?:\.\d+)?)\s*(?:रुपये|रुपए)?\s*(?:से ज्यादा|से ऊपर|se zyada|se upar)/,
    ],
  },

  conjunctions: /\s+(?:और|aur)\s+|\s*,\s*/,

  implicitQuantities: {
    जोड़ी: { quantity: 2 },
  },
}
