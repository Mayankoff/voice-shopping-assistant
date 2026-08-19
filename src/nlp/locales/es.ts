import type { LocalePack } from './types'

export const es: LocalePack = {
  code: 'es',

  numbers: {
    un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6,
    siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15,
    veinte: 20, cincuenta: 50, cien: 100, medio: 0.5, media: 0.5, par: 2,
  },

  units: {
    kg: 'kg', kilo: 'kg', kilos: 'kg', kilogramo: 'kg', kilogramos: 'kg',
    g: 'g', gramo: 'g', gramos: 'g',
    l: 'litre', litro: 'litre', litros: 'litre', ml: 'ml',
    paquete: 'pack', paquetes: 'pack',
    botella: 'bottle', botellas: 'bottle',
    lata: 'can', latas: 'can',
    caja: 'box', cajas: 'box',
    bote: 'jar', frasco: 'jar',
    barra: 'loaf', barras: 'loaf',
    manojo: 'bunch',
    docena: 'dozen', docenas: 'dozen',
    bolsa: 'bag', bolsas: 'bag',
    pieza: 'unit', piezas: 'unit',
  },

  fillers: [
    'por', 'favor', 'el', 'la', 'los', 'las', 'un', 'una', 'de', 'del', 'a',
    'al', 'mi', 'mis', 'lista', 'compra', 'compras', 'carrito', 'y', 'también',
    'me', 'yo', 'que', 'en', 'para', 'algo', 'algunos', 'algunas', 'poco',
  ],

  // Written without diacritics: normalize() folds Latin combining marks before
  // these are applied.
  triggers: [
    'nos hemos quedado sin', 'ya no necesito', 'empezar de nuevo',
    'ya compre', 'marcar como comprado', 'en lugar de', 'otra opcion',
    'no importa', 'me equivoque', 'que sean', 'que hay en',
    'muestrame', 'ensename', 'leeme', 'dime', 'tienes',
    'anade', 'anadir', 'agrega', 'agregar', 'pon', 'poner',
    'necesito', 'quiero', 'quisiera', 'comprar', 'compra', 'comprado',
    'quita', 'quitar', 'elimina', 'eliminar', 'borra', 'borrar',
    'saca', 'sacar', 'cancela', 'busca', 'buscar', 'encuentra', 'encontrar',
    'cambia', 'cambiar', 'actualiza', 'limpia', 'vacia', 'lee',
    'deshacer', 'deshaz', 'ayuda', 'sustituto', 'alternativa', 'todo',
  ],

  attributes: {
    orgánico: 'organic', organico: 'organic', orgánica: 'organic',
    fresco: 'fresh', fresca: 'fresh', congelado: 'frozen',
    grande: 'large', pequeño: 'small', pequeno: 'small',
    'sin azúcar': 'sugar-free', 'sin azucar': 'sugar-free',
    vegano: 'vegan', 'sin gluten': 'gluten-free',
    integral: 'whole-grain', 'bajo en grasa': 'low-fat',
  },

  intents: [
    {
      intent: 'HELP',
      patterns: [/\bayuda\b/, /\bqué puedo\b/, /\bque puedo\b/, /\bcomandos\b/],
    },
    {
      intent: 'UNDO',
      patterns: [/\bdeshacer\b/, /\bdeshaz\b/, /\bno importa\b/, /\bme equivoqué\b/],
    },
    {
      intent: 'CLEAR_LIST',
      patterns: [
        /\b(?:borra|limpia|vacía|vacia|elimina)\b[^.]*\b(?:todo|lista)\b/,
        /\bempezar de nuevo\b/,
      ],
    },
    {
      intent: 'READ_LIST',
      patterns: [
        /\b(?:lee|léeme|leeme|dime)\b[^.]*\blista\b/,
        /\bqué hay en\b[^.]*\blista\b/,
        /\bque hay en\b[^.]*\blista\b/,
      ],
    },
    {
      intent: 'SUBSTITUTE',
      patterns: [/\bsustituto\b/, /\balternativa\b/, /\ben lugar de\b/, /\botra opción\b/, /\botra opcion\b/],
    },
    {
      intent: 'MARK_BOUGHT',
      patterns: [/\bya compré\b/, /\bya compre\b/, /\bmarcar como comprado\b/, /\bcomprado\b/],
    },
    {
      intent: 'REMOVE_ITEM',
      patterns: [
        /\b(?:quita|quitar|elimina|eliminar|borra|borrar|saca|sacar)\b/,
        /\bya no necesito\b/,
        /\bcancela\b/,
      ],
    },
    {
      intent: 'UPDATE_QUANTITY',
      patterns: [/\b(?:cambia|cambiar|actualiza)\b[^.]*\ba\b/, /\bque sean\b/, /\bpon\b[^.]*\b\d+\b/],
    },
    {
      intent: 'SEARCH_ITEM',
      patterns: [
        /\b(?:busca|buscar|encuentra|encontrar)\b/,
        /\b(?:muéstrame|muestrame|enséñame|ensename)\b/,
        /\btienes\b/,
      ],
    },
    {
      intent: 'ADD_ITEM',
      patterns: [
        /\b(?:añade|anade|añadir|agrega|agregar|pon|poner)\b/,
        /\b(?:necesito|quiero|quisiera)\b/,
        /\b(?:comprar|compra)\b/,
        /\bnos hemos quedado sin\b/,
      ],
    },
  ],

  price: {
    between: [
      /\bentre\s*[$€]?\s*(\d+(?:\.\d+)?)\s*(?:y|a)\s*[$€]?\s*(\d+(?:\.\d+)?)/,
    ],
    under: [
      /\b(?:menos de|por debajo de|bajo|hasta|máximo|maximo|no más de|no mas de)\s*[$€]?\s*(\d+(?:\.\d+)?)/,
    ],
    over: [
      /\b(?:más de|mas de|por encima de|al menos|mínimo|minimo)\s*[$€]?\s*(\d+(?:\.\d+)?)/,
    ],
  },

  conjunctions: /\s+(?:y|e|ademas|además|tambien|también)\s+|\s*,\s*/,

  implicitQuantities: {
    'media docena': { quantity: 6 },
    par: { quantity: 2 },
  },
}
