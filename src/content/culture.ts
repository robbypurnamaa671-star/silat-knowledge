import { article, L, N, P } from './h'

// ---------- History & cultural heritage ----------

export const CULTURE = [
  article('culture', {
    id: 'hist-timeline',
    cat: 'history',
    title: 'Key dates in modern pencak silat',
    summary: 'A short, sourced timeline of organizations and recognitions.',
    difficulty: 'beginner',
    tags: ['history', 'timeline', 'ipsi', 'persilat', 'unesco'],
    related: ['intro-origins', 'intro-modern', 'hist-unesco'],
    scope: 'history',
    sources: ['wiki-pencak', 'wiki-persilat', 'unesco', 'maryono'],
    sections: [
      N('About dates', 'Only dates that are widely documented are listed here. Older history is largely oral and is discussed in Origins and historical development.'),
      L('Timeline', [
        '1948: Ikatan Pencak Silat Indonesia (IPSI) is founded, and "pencak silat" is adopted as the unifying national term.',
        '11 March 1980: PERSILAT (Persekutuan Pencak Silat Antarabangsa), the international federation, is established in Jakarta by the national bodies of Indonesia, Malaysia, Singapore and Brunei.',
        '1987: Pencak silat debuts at the Southeast Asian (SEA) Games.',
        '2018: Pencak silat debuts at the Asian Games, held in Jakarta and Palembang.',
        'December 2019: UNESCO inscribes "Traditions of Pencak Silat" (Indonesia) on the Representative List of the Intangible Cultural Heritage of Humanity.',
      ]),
    ],
  }),
  article('culture', {
    id: 'hist-unesco',
    cat: 'history',
    title: 'UNESCO recognition',
    summary: 'What the 2019 UNESCO inscription says about pencak silat.',
    difficulty: 'beginner',
    tags: ['history', 'unesco', 'heritage'],
    related: ['intro-heritage', 'phil-preservation', 'hist-timeline'],
    scope: 'history',
    sources: ['unesco', 'unesco-decision'],
    sections: [
      P(
        'The inscription',
        'In December 2019, at its 14th session, UNESCO\'s Intergovernmental Committee inscribed "Traditions of Pencak Silat" on the Representative List of the Intangible Cultural Heritage of Humanity.',
        'UNESCO\'s description covers mental-spiritual, self-defense and artistic aspects, not only sport. It notes that knowledge is passed on mainly in non-formal schools, together with oral traditions such as greetings, sayings, verses, advice and songs.',
      ),
      L('Values highlighted', ['Maintaining relationships with God, other people and nature.', 'Protecting oneself and others.', 'Avoiding harm to an attacker.', 'Building comradeship.', 'Supporting social order.']),
      P('Regional variety', 'UNESCO also notes that each region has its own music, instruments, costumes and weapons, and that pencak silat provides entertainment at ritual ceremonies.'),
    ],
  }),
  article('culture', {
    id: 'cult-music',
    cat: 'history',
    title: 'Music and performance',
    summary: 'How drums, gongs and reed instruments shape artistic silat.',
    difficulty: 'beginner',
    tags: ['culture', 'music', 'performance', 'kendang', 'art'],
    related: ['style-sunda', 'forms-traditional', 'pr-timing'],
    scope: 'history',
    sources: ['unesco', 'wilson'],
    sections: [
      P('Silat and music', 'In many regions silat is performed with live music. In West Java, kendang pencak ensembles use drums (kendang), a reed instrument (terompet) and gong. Other regions use their own instruments and rhythms.', 'Music sets the rhythm and mood of a performance and supports timing and expression. Performers often adapt movements to the music.'),
      L('Things to notice when watching', ['How movements change with the rhythm.', 'Moments of stillness and moments of speed.', 'Costume and weapons typical of the region.']),
    ],
  }),
  article('culture', {
    id: 'cult-ceremony',
    cat: 'history',
    title: 'Ceremonies and celebrations',
    summary: 'Silat at weddings, festivals and rites of passage, as documented in different communities.',
    difficulty: 'beginner',
    tags: ['culture', 'ceremony', 'wedding', 'palang pintu', 'randai'],
    related: ['style-betawi', 'style-minang', 'intro-significance'],
    scope: 'history',
    sources: ['unesco', 'wiki-pencak'],
    sections: [
      N('Respect for communities', 'Ceremonies belong to the communities that practise them. Descriptions here are brief and general; details, meaning and permission come from the community.'),
      L('Documented examples', [
        'Betawi palang pintu: at weddings, the groom\'s party exchanges verses and a silat demonstration with the bride\'s side before entering.',
        'Minangkabau randai: folk theatre that combines story, song and silek movement.',
        'Sundanese ibing penca: penca performed with kendang music at celebrations.',
        'Opening and closing ceremonies of schools, and ceremonies when students are accepted or advance, which differ in every school.',
      ]),
    ],
  }),
  article('culture', {
    id: 'cult-weapons',
    cat: 'history',
    title: 'Weapons in silat traditions',
    summary: 'An overview of traditional weapons as cultural objects, and why weapon training needs a teacher.',
    difficulty: 'intermediate',
    tags: ['culture', 'weapons', 'golok', 'toya', 'kerambit', 'keris'],
    related: ['comp-seni', 'saf-responsible', 'cult-ceremony'],
    scope: 'history',
    sources: ['draeger', 'unesco'],
    sections: [
      P('Weapons as heritage', 'Many silat traditions include weapons, and UNESCO notes that each region has its own. Common examples include the golok (machete-like blade), toya (staff), pisau (knife), kerambit (curved blade), tombak (spear) and the keris, which is also a revered cultural object in its own right.', 'In sport artistic categories, standard forms include weapons such as golok and toya, performed with blunt competition versions.'),
      N('Safety', 'This app does not teach weapon techniques. Weapon training must use training weapons, take place under a qualified instructor, and follow local laws on carrying blades.'),
    ],
  }),
]

// ---------- Philosophy ----------

const value = (id: string, title: string, alt: string, summary: string, body: string[], practice: string[], related: string[], tags: string[]) =>
  article('philosophy', {
    id,
    cat: 'values',
    title,
    alt,
    summary,
    difficulty: 'beginner',
    tags: ['philosophy', 'values', ...tags],
    related,
    sources: ['unesco', 'school-own'],
    sections: [P('Meaning', ...body), L('In daily practice', practice)],
  })

export const PHILOSOPHY = [
  article('philosophy', {
    id: 'phil-character',
    cat: 'values',
    title: 'Martial practice and character',
    summary: 'Why silat teachers connect physical training with character development.',
    difficulty: 'beginner',
    tags: ['philosophy', 'character', 'values'],
    related: ['intro-values', 'phil-respect', 'phil-selfcontrol'],
    sources: ['unesco', 'school-own'],
    sections: [
      P(
        'Training the person, not only the body',
        'Many silat traditions see physical training as a way to shape character. Repetition builds patience; partner practice builds trust and care; learning to control force builds self-restraint.',
        'Schools frame this differently. Some use religious teachings, some use traditional sayings, some use their own written principles. This app describes common themes and does not claim that all schools share one philosophy.',
      ),
      L('Common themes', ['Avoiding conflict.', 'Protecting others, especially the weak.', 'Humility about one\'s skill.', 'Loyalty and comradeship.', 'Respect for teachers and elders.']),
    ],
  }),
  value('phil-respect', 'Respect', 'Hormat', 'Treating teachers, partners and opponents with dignity.', ['Respect is visible in greetings, attention, and care for training partners. It extends to opponents in competition and to people outside the training space.'], ['Greet the teacher and partners at the start and end.', 'Listen fully before moving.', 'Thank your partner after practice.'], ['cult-etiquette', 'phil-teachers', 'phil-fellows'], ['respect', 'etiquette']),
  value('phil-discipline', 'Discipline', 'Disiplin', 'Consistent effort and good habits.', ['Discipline is doing what is needed consistently, including the basics and the rest days. It is self-directed, not only obedience.'], ['Train at regular times.', 'Warm up every time.', 'Keep a simple training log.'], ['pr-discipline', 'phil-perseverance'], ['discipline']),
  value('phil-humility', 'Humility', 'Rendah hati', 'Skill is not for showing off.', ['Humility means knowing that there is always more to learn and that skill gives no right to look down on others. Many teachers say the more skilled a practitioner, the less they need to prove.'], ['Accept corrections gracefully.', 'Help beginners without boasting.', 'Do not challenge or provoke people with your skills.'], ['phil-respect', 'phil-responsible'], ['humility']),
  value('phil-courage', 'Courage', 'Keberanian', 'Facing difficulty calmly and doing the right thing.', ['Courage in silat is not recklessness. It is the calm to face challenges in training and life, to admit mistakes, and to stand up for what is right while still choosing the safest path.'], ['Try new skills under supervision instead of avoiding them.', 'Speak up if something in training feels unsafe.'], ['phil-responsible', 'phil-selfcontrol'], ['courage']),
  value('phil-selfcontrol', 'Self-control', 'Pengendalian diri', 'Using only the force the situation needs, and staying calm.', ['Self-control is central to safe training and responsible self-defense. It covers controlling emotions, controlling force in partner practice, and walking away from provocation.'], ['Agree on intensity with partners and stick to it.', 'Stop immediately on "stop".', 'Do not let anger drive training.'], ['intro-respect', 'phil-responsible', 'sweep-controlled'], ['self-control']),
  value('phil-responsibility', 'Responsibility', 'Tanggung jawab', 'Owning your actions in training and beyond.', ['Responsibility covers your own safety, your partners\' safety, the reputation of your school, and how you use what you learn.'], ['Look after equipment and the training space.', 'Report injuries honestly.', 'Represent your school well.'], ['phil-responsible', 'saf-partner'], ['responsibility']),
  value('phil-perseverance', 'Perseverance', 'Ketekunan', 'Keeping going through slow progress.', ['Progress in silat is gradual. Perseverance means continuing to practise patiently, without trying to force quick results through unsafe training.'], ['Set small goals.', 'Celebrate consistency rather than intensity.', 'Rest when needed and come back.'], ['phil-discipline', 'saf-recovery'], ['perseverance']),
  value('phil-teachers', 'Respect for teachers', 'Hormat kepada guru', 'Recognising the role of the guru in passing on knowledge.', ['The guru carries the knowledge and values of the school. Respect for teachers is expressed in different ways in different schools, from formal greetings to helping with the training space.'], ["Follow the teacher's instructions on safety.", 'Ask questions respectfully.', 'Do not teach others your school\'s material without permission.'], ['cult-guru', 'intro-teachers'], ['guru', 'teacher']),
  value('phil-fellows', 'Respect for fellow practitioners', 'Persaudaraan', 'Training partners are brothers and sisters, not opponents.', ['Many schools describe members as one family (persaudaraan). Partners help each other improve and keep each other safe.'], ['Look after your partner\'s safety first.', 'Adjust intensity to your partner\'s level.', 'Encourage others.'], ['style-psht', 'saf-partner'], ['brotherhood', 'partner']),
  value('phil-preservation', 'Cultural preservation', 'Pelestarian budaya', 'Keeping the tradition alive and accurate.', ['Preservation means practising, documenting accurately and passing on silat with its music, language and values, while respecting each community\'s ownership of its traditions.'], ['Learn the Indonesian or regional terms.', 'Support local performances and schools.', 'Share accurate information and credit sources.'], ['hist-unesco', 'intro-heritage'], ['culture', 'heritage']),
  value('phil-responsible', 'Responsible use of martial arts', 'Bela diri yang bertanggung jawab', 'Self-defense is the last option, and only with proportionate force.', ['Martial arts skills carry responsibility. Avoiding danger, de-escalating and leaving are always preferred. Physical self-defense is a last resort, using only the force necessary, within the law.'], ['Never use techniques to intimidate or bully.', 'Avoid situations where conflict is likely.', 'Know that laws on self-defense differ between countries.'], ['saf-responsible', 'phil-selfcontrol'], ['self-defense', 'ethics']),

  // ---------- traditions ----------
  article('philosophy', {
    id: 'cult-training',
    cat: 'tradition',
    title: 'Traditional training culture',
    summary: 'How silat has traditionally been taught: small groups, close teacher relationships, gradual trust.',
    difficulty: 'beginner',
    tags: ['philosophy', 'tradition', 'training'],
    related: ['cult-guru', 'intro-teachers', 'cult-etiquette'],
    scope: 'history',
    sources: ['wilson', 'unesco'],
    sections: [
      P('A personal transmission', 'Traditionally, silat was learned in small groups with a teacher who knew each student well. Students often trained at night, in a yard or community building, and advanced material was shared only when the teacher trusted the student\'s character.', 'Many modern schools use larger classes, curricula and grading, but the idea of gradual trust remains in many places.'),
      L('Common features', ['Opening and closing rituals.', 'Learning through repetition and correction.', 'Seniors helping juniors.', 'Values taught alongside techniques.']),
    ],
  }),
  article('philosophy', {
    id: 'cult-guru',
    cat: 'tradition',
    title: 'The role of the guru',
    summary: 'The teacher as guide, guardian of knowledge and role model.',
    difficulty: 'beginner',
    tags: ['philosophy', 'guru', 'teacher'],
    related: ['phil-teachers', 'intro-teachers', 'g-guru'],
    sections: [
      P('More than an instructor', 'The guru (also pendekar, pelatih or other titles depending on the school) teaches technique, adapts training to each student, protects students\' safety, and passes on the school\'s values. The guru also decides when a student is ready for more dangerous material.'),
      L('Titles vary', ['Guru: teacher.', 'Pelatih: coach or trainer.', 'Pendekar: a title for a respected master in many schools; its meaning and use differ.', 'Some schools use family titles or other honorifics.']),
    ],
  }),
  article('philosophy', {
    id: 'cult-etiquette',
    cat: 'tradition',
    title: 'Training etiquette',
    summary: 'Common courtesies in a silat training space.',
    difficulty: 'beginner',
    tags: ['philosophy', 'etiquette', 'salute', 'hormat'],
    related: ['phil-respect', 'sikap-tegak', 'cult-behaviour'],
    sections: [
      N('Varies by school', 'Etiquette differs between schools. These are common examples; follow your own school\'s customs.'),
      L('Common examples', [
        'A salute (hormat or salam) at the start and end of training and before and after working with a partner. The form of the salute differs between schools.',
        'Arriving on time and ready.',
        'Clean training clothes, trimmed nails, no jewellery.',
        'Asking permission before leaving the training area.',
        'Listening quietly when the teacher is speaking.',
      ]),
    ],
  }),
  article('philosophy', {
    id: 'cult-behaviour',
    cat: 'tradition',
    title: 'Respectful behaviour in practice',
    summary: 'How to be a good training partner.',
    difficulty: 'beginner',
    tags: ['philosophy', 'partner', 'behaviour'],
    related: ['saf-partner', 'phil-fellows', 'cult-etiquette'],
    sections: [
      L('Good partner habits', ['Agree on speed and contact before starting.', 'Match your partner\'s level, not yours.', 'Stop immediately on a tap or "stop".', 'Give honest, kind feedback.', 'Thank your partner.']),
      L('Avoid', ['Using partner practice to "win".', 'Surprising a partner with unplanned techniques.', 'Mocking mistakes.']),
    ],
  }),
]
