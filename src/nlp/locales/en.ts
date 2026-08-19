import type { LocalePack } from './types'

export const en: LocalePack = {
  code: 'en',

  numbers: {
    one: 1, a: 1, an: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
    eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
    thirty: 30, fifty: 50, hundred: 100, couple: 2, few: 3, half: 0.5,
  },

  units: {
    kg: 'kg', kilo: 'kg', kilos: 'kg', kilogram: 'kg', kilograms: 'kg',
    g: 'g', gram: 'g', grams: 'g', gm: 'g',
    lb: 'lb', lbs: 'lb', pound: 'lb', pounds: 'lb',
    l: 'litre', litre: 'litre', litres: 'litre', liter: 'litre', liters: 'litre',
    ml: 'ml',
    pack: 'pack', packs: 'pack', packet: 'pack', packets: 'pack', pkt: 'pack',
    bottle: 'bottle', bottles: 'bottle',
    can: 'can', cans: 'can',
    box: 'box', boxes: 'box',
    jar: 'jar', jars: 'jar',
    tub: 'tub', tubs: 'tub',
    loaf: 'loaf', loaves: 'loaf',
    bunch: 'bunch', bunches: 'bunch',
    dozen: 'dozen', dozens: 'dozen',
    bag: 'bag', bags: 'bag',
    piece: 'unit', pieces: 'unit', pcs: 'unit',
    roll: 'roll', rolls: 'roll',
  },

  fillers: [
    'please', 'the', 'some', 'my', 'to', 'of', 'from', 'for', 'a', 'an',
    'list', 'shopping', 'cart', 'basket', 'and', 'also', 'me', 'i', 'want',
    'need', 'would', 'like', 'can', 'you', 'could', 'up', 'on', 'in', 'it',
    'that', 'this', 'more', 'just', 'lets', 'let', 'us', 'have', 'got',
  ],

  triggers: [
    'get rid of', 'no longer need', 'do not need', 'running low on',
    'running out of', 'running low', 'running out', 'we are out of',
    'i already bought', 'i already purchased', 'picked up', 'pick up',
    'looking for', 'look for', 'show me', 'do you have', 'tell me',
    'what do i need', 'what do i have', 'never mind', 'instead of',
    'something else', 'other options', 'other option', 'start over',
    'make it', 'make that', 'take off', 'check off', 'tick off',
    'i need', 'i want', 'i require', 'add', 'remove', 'delete', 'erase',
    'drop', 'cancel', 'find', 'search', 'buy', 'purchase', 'grab',
    'include', 'change', 'update', 'set', 'mark', 'tick', 'bought',
    'purchased', 'clear', 'empty', 'wipe', 'reset', 'read', 'say',
    'undo', 'revert', 'oops', 'help', 'substitute', 'substitutes',
    'alternative', 'alternatives', 'replace', 'actually', 'off', 'done',
    'show', 'put', 'get',
  ],

  attributes: {
    organic: 'organic', fresh: 'fresh', frozen: 'frozen', large: 'large',
    small: 'small', big: 'large', 'sugar free': 'sugar-free',
    'sugar-free': 'sugar-free', diet: 'sugar-free', vegan: 'vegan',
    'dairy free': 'dairy-free', 'dairy-free': 'dairy-free',
    'whole wheat': 'whole-grain', wholegrain: 'whole-grain',
    'whole grain': 'whole-grain', 'gluten free': 'gluten-free',
    'low fat': 'low-fat', 'extra virgin': 'extra-virgin',
    'free range': 'free-range', unsalted: 'unsalted',
  },

  intents: [
    {
      intent: 'HELP',
      patterns: [
        /\bhelp\b/,
        /\bwhat can (?:you|i) (?:do|say)\b/,
        /\b(?:show|list) (?:me )?(?:the )?commands\b/,
        /\bhow do i\b/,
      ],
    },
    {
      intent: 'UNDO',
      patterns: [/\bundo\b/, /\brevert\b/, /\bnever ?mind\b/, /\boops\b/, /\bmy mistake\b/],
    },
    {
      intent: 'CLEAR_LIST',
      patterns: [
        /\b(?:clear|empty|wipe|reset|delete)\b[^.]*\b(?:list|everything|all items|cart)\b/,
        /\bstart over\b/,
        /\bremove everything\b/,
      ],
    },
    {
      intent: 'READ_LIST',
      patterns: [
        /\b(?:read|say|tell me)\b[^.]*\blist\b/,
        /\bwhat(?:'s| is| are)?\b[^.]*\b(?:on|in)\b[^.]*\blist\b/,
        /\bwhat do i (?:need|have)\b/,
      ],
    },
    {
      intent: 'SUBSTITUTE',
      patterns: [
        /\b(?:substitute|substitutes|alternative|alternatives)\b/,
        /\binstead of\b/,
        /\bsomething else\b/,
        /\bother options?\b/,
        /\breplace\b[^.]*\bwith\b/,
      ],
    },
    {
      intent: 'MARK_BOUGHT',
      patterns: [
        /\b(?:mark|tick|check)\b[^.]*\b(?:off|done|bought|complete|purchased)\b/,
        /\bi (?:already )?(?:bought|purchased|picked up)\b/,
        /\bgot the\b/,
      ],
    },
    {
      intent: 'REMOVE_ITEM',
      patterns: [
        /\b(?:remove|delete|erase|drop)\b/,
        /\btake\b[^.]*\boff\b/,
        /\bget rid of\b/,
        /\bi do not need\b/,
        /\bno longer need\b/,
        /\bcancel\b/,
      ],
    },
    {
      intent: 'UPDATE_QUANTITY',
      patterns: [
        /\b(?:change|update|set)\b[^.]*\bto\b/,
        /\bmake (?:it|that)\b/,
        /\bactually\b[^.]*\b\d+\b/,
      ],
    },
    {
      intent: 'SEARCH_ITEM',
      patterns: [
        /\b(?:find|search|look for|looking for)\b/,
        /\bshow me\b/,
        /\bdo you have\b/,
        /\bwhat(?:'s| is)\b[^.]*\bunder\b/,
      ],
    },
    {
      intent: 'ADD_ITEM',
      patterns: [
        /\badd\b/,
        /\bi (?:need|want|require)\b/,
        /\b(?:buy|purchase|get|grab|pick up)\b/,
        /\bput\b[^.]*\b(?:on|in)\b/,
        /\binclude\b/,
        /\bwe(?:'re| are)? (?:out of|low on)\b/,
        /\brunning (?:low|out) (?:on|of)\b/,
      ],
    },
  ],

  price: {
    between: [
      /\bbetween\s*[$₹]?\s*(\d+(?:\.\d+)?)\s*(?:and|to|-)\s*[$₹]?\s*(\d+(?:\.\d+)?)/,
      /\bfrom\s*[$₹]?\s*(\d+(?:\.\d+)?)\s*to\s*[$₹]?\s*(\d+(?:\.\d+)?)/,
    ],
    under: [
      /\b(?:under|below|less than|cheaper than|within|at most|max(?:imum)?|no more than)\s*[$₹]?\s*(\d+(?:\.\d+)?)/,
      /\b[$₹]?\s*(\d+(?:\.\d+)?)\s*(?:or less|and under)/,
    ],
    over: [
      /\b(?:over|above|more than|at least|min(?:imum)?|starting (?:at|from))\s*[$₹]?\s*(\d+(?:\.\d+)?)/,
    ],
  },

  conjunctions: /\s+(?:and|plus|also|as well as)\s+|\s*,\s*/,

  // "dozen" is handled as a unit, so "a dozen eggs" parses as 1 dozen.
  implicitQuantities: {
    'half dozen': { quantity: 6 },
    pair: { quantity: 2 },
  },
}
