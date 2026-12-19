import type { SourceRef } from '../lib/types'

// Reference list. Primary or official sources first, then books, then secondary
// overviews. Secondary overviews are labelled as such in their note.
export const SOURCES: SourceRef[] = [
  {
    id: 'unesco',
    title: 'Traditions of Pencak Silat (Representative List of the Intangible Cultural Heritage of Humanity)',
    publisher: 'UNESCO Intangible Cultural Heritage',
    year: '2019',
    url: 'https://ich.unesco.org/en/RL/traditions-of-pencak-silat-01391',
    note: 'Inscribed at the 14th session of the Intergovernmental Committee (14.COM), December 2019.',
  },
  {
    id: 'unesco-decision',
    title: 'Decision 14.COM 10.B.15: Traditions of Pencak Silat',
    publisher: 'UNESCO Intergovernmental Committee',
    year: '2019',
    url: 'https://ich.unesco.org/en/decisions/14.COM/10.B.15',
  },
  {
    id: 'persilat',
    title: 'Competition regulations of the International Pencak Silat Federation (PERSILAT)',
    publisher: 'PERSILAT / International Pencak Silat Federation',
    year: '2022 revision',
    note: 'PERSILAT drafted revised competition rules in 2020; their ratification was postponed to a 2022 congress. Always check the edition your event uses with the organizer or your national federation.',
  },
  {
    id: 'ipsi',
    title: 'Peraturan Pertandingan Pencak Silat (national competition rules)',
    publisher: 'Ikatan Pencak Silat Indonesia (IPSI)',
    year: '2019 national meeting',
    note: 'IPSI sets national rules for Indonesian events. Editions change; ask your provincial IPSI board for the current document.',
  },
  {
    id: 'sg-rules',
    title: 'Silat rules and regulations',
    publisher: 'ActiveSG Circle (Sport Singapore)',
    url: 'https://www.activesgcircle.gov.sg/learn/silat/silat-rules-and-regulations',
    note: 'Plain-language summary of competition categories, durations and arena layout. Not an official rulebook.',
  },
  {
    id: 'draeger',
    title: 'The Weapons and Fighting Arts of Indonesia',
    publisher: 'Donn F. Draeger, Charles E. Tuttle',
    year: '1972',
    note: 'Early English-language survey. Some descriptions are dated; read alongside Indonesian scholarship.',
  },
  {
    id: 'maryono',
    title: 'Pencak Silat Merentang Waktu',
    publisher: "O'ong Maryono, Pustaka Pelajar, Yogyakarta",
    year: '1998',
    note: 'Indonesian-language history of pencak silat and its organizations.',
  },
  {
    id: 'wilson',
    title: 'The Politics of Inner Power: The Practice of Pencak Silat in West Java',
    publisher: 'Ian Douglas Wilson, PhD thesis, Murdoch University',
    year: '2002',
    note: 'Anthropological study of Sundanese penca, including Cimande and Cikalong communities.',
  },
  {
    id: 'wiki-pencak',
    title: 'Pencak silat',
    publisher: 'Wikipedia (secondary overview)',
    url: 'https://en.wikipedia.org/wiki/Pencak_silat',
    note: 'Useful overview with further references. Treat as a starting point, not an authority.',
  },
  {
    id: 'wiki-persilat',
    title: 'International Pencak Silat Federation',
    publisher: 'Wikipedia (secondary overview)',
    url: 'https://en.wikipedia.org/wiki/International_Pencak_Silat_Federation',
  },
  {
    id: 'wiki-tapaksuci',
    title: 'Tapak Suci',
    publisher: 'Wikipedia (secondary overview)',
    url: 'https://en.wikipedia.org/wiki/Tapak_Suci',
  },
  {
    id: 'wiki-perisaidiri',
    title: 'Perisai Diri',
    publisher: 'Wikipedia (secondary overview)',
    url: 'https://en.wikipedia.org/wiki/Perisai_Diri',
  },
  {
    id: 'wiki-psht',
    title: 'Persaudaraan Setia Hati Terate',
    publisher: 'Wikipedia (secondary overview)',
    url: 'https://en.wikipedia.org/wiki/Persaudaraan_Setia_Hati_Terate',
  },
  {
    id: 'school-own',
    title: "The school's own publications and teachers",
    publisher: 'Perguruan (school) materials',
    note: 'For any school-specific technique, curriculum or ritual, the school itself and its qualified teachers are the authoritative source.',
  },
  {
    id: 'sports-med',
    title: 'General sports-safety guidance (warm-up, cool-down, load management, injury care)',
    publisher: 'Widely shared sports-medicine practice',
    note: 'General principles only. For pain, injury or a health condition, see a qualified health professional.',
  },
]

export const sourceById = new Map(SOURCES.map((s) => [s.id, s]))
