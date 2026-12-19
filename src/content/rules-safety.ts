import { article, L, N, P, W } from './h'

const RULES_NOTE = N(
  'Rule versions',
  'Competition rules are set by PERSILAT (international) and national federations such as IPSI, and they are revised from time to time. PERSILAT adopted revised competition rules at its 2022 congress. This page gives general, long-standing concepts only and does not reproduce any rulebook. Before competing, read the exact edition used by your event.',
)
const NOT_TRADITION = N('Sport vs. tradition', 'Competition rules describe a modern sport. They do not define traditional practice, and traditional schools are not "wrong" when they train differently.')

const comp = (id: string, title: string, summary: string, sections: ReturnType<typeof P>[], related: string[], tags: string[], alt?: string) =>
  article('competition', {
    id,
    cat: 'competition',
    title,
    alt,
    summary,
    difficulty: 'beginner',
    tags: ['competition', ...tags],
    related,
    scope: 'competition',
    sources: ['persilat', 'ipsi', 'sg-rules'],
    facts: [
      ['Organizations', 'PERSILAT (international), IPSI (Indonesia) and other national federations'],
      ['Rule version', 'General concepts; check the edition used by your event (PERSILAT revision adopted 2022)'],
      ['Content reviewed', '19 Dec 2026'],
    ],
    sections: [RULES_NOTE, ...sections, NOT_TRADITION],
  })

export const COMPETITION = [
  comp('comp-intro', 'Introduction to competition pencak silat', 'How the modern sport is organized and what it tests.', [
    P('The sport', 'Competition pencak silat is governed internationally by PERSILAT and nationally by federations such as IPSI. It has a sparring category (Tanding) and artistic categories (Tunggal, Ganda, Regu). It has been part of the SEA Games since 1987 and the Asian Games since 2018.'),
    L('What competition tests', ['Technique under rules and time limits.', 'Fitness and composure.', 'In artistic categories: accuracy, power, rhythm and expression of standard or choreographed forms.']),
  ], ['comp-categories', 'intro-modern', 'comp-terms'], ['sport', 'introduction']),
  comp('comp-categories', 'Competition categories', 'Tanding, Tunggal, Ganda and Regu explained.', [
    L('Categories', [
      'Tanding (match): two competitors, one in red and one in blue, score points with permitted techniques. Commonly three rounds of two minutes with one-minute breaks for adult competitors; youth divisions may differ.',
      'Tunggal (solo): one competitor performs a standard form, which includes empty-hand and weapons sections (commonly golok and toya). Commonly three minutes.',
      'Ganda (pair): two competitors perform a choreographed sequence of attack and defense, with and without weapons. Commonly three minutes.',
      'Regu (team): three competitors perform a standard empty-hand form in unison. Commonly three minutes.',
    ]),
    P('Newer formats', 'Some events also run newer or creative solo formats. Check whether your event includes them and under which rules.'),
  ], ['comp-tanding', 'comp-seni', 'comp-match'], ['tanding', 'seni', 'tunggal', 'ganda', 'regu']),
  comp('comp-tanding', 'Tanding', 'The sparring category: weight classes, protective equipment and permitted techniques.', [
    P('Overview', 'In Tanding, competitors of the same age group, gender and weight class face each other in a marked arena. They wear protective equipment, including a chest protector, and score with permitted strikes, kicks and takedowns to permitted target areas.'),
    L('Typical features', ['Weight classes by age group.', 'Red and blue corners.', 'Contact to the head, neck and groin area is prohibited in commonly used rules.', 'Techniques must start from and return to a pencak-style posture and pattern of movement.']),
  ], ['comp-scoring', 'comp-safety', 'comp-referee'], ['tanding', 'sparring'], 'Match / sparring'),
  comp('comp-seni', 'Seni: Tunggal, Ganda and Regu', 'The artistic categories and how they are judged in general terms.', [
    P('Overview', 'The artistic (seni) categories are judged on technical accuracy, completeness of the sequence, expression, power, rhythm and timing. Tunggal and Regu use standard forms set by the federation; Ganda uses the pair\'s own choreography within set requirements.'),
    L('In general', ['Movements must be complete and in the correct order (standard forms).', 'Time limits are strict; going over or under time can be penalised.', 'Weapons used in competition are blunt competition versions.']),
  ], ['forms-jurus', 'comp-categories', 'cult-weapons'], ['seni', 'tunggal', 'ganda', 'regu', 'forms'], 'Artistic categories'),
  comp('comp-terms', 'Basic competition terminology', 'Words you will hear at a pencak silat event.', [
    L('Terms', [
      'Gelanggang: the competition arena.',
      'Pesilat: competitor / practitioner.',
      'Wasit: referee in the arena.',
      'Juri: judges who award points.',
      'Babak: round.',
      'Sudut merah / sudut biru: red / blue corner.',
      'Teguran / peringatan: reprimand / warning (penalties).',
      'Pembinaan: guidance given by the referee for minor issues.',
      'Jatuhan: takedown.',
    ]),
  ], ['g-tanding', 'g-seni', 'comp-scoring'], ['terminology']),
  comp('comp-match', 'Match structure', 'How a Tanding match runs from start to finish.', [
    L('In general', [
      'Competitors enter, salute, and are checked by officials.',
      'Rounds (babak) are timed; time is usually stopped when the referee stops the match.',
      'Short breaks between rounds allow coaches to advise.',
      'The winner is decided by points, by the opponent\'s disqualification, by the opponent being unable to continue, or by other outcomes defined in the rules.',
      'Competitors salute each other and the officials at the end.',
    ]),
  ], ['comp-tanding', 'comp-referee', 'comp-etiquette'], ['match', 'rounds']),
  comp('comp-scoring', 'Scoring concepts', 'What earns points in Tanding, in general terms.', [
    P(
      'Valid techniques',
      'In commonly used Tanding rules, points are awarded for techniques that land cleanly, with power and from a proper posture, on the permitted target area, without being blocked. Judges must agree within a short time window for a point to count.',
      'Long-standing commonly taught values are: a hand strike 1 point, a kick 2 points, and a successful takedown (jatuhan) 3 points, with a block or evasion followed by a counter also scored. Exact values, bonuses and electronic scoring rules differ between editions, so check the current rulebook.',
    ),
    L('Penalties (general)', ['Warnings and reprimands for rule breaches deduct points.', 'Serious or repeated breaches can lead to disqualification.']),
  ], ['comp-tanding', 'v-jatuhan', 'comp-referee'], ['scoring', 'points']),
  comp('comp-referee', 'Referee and judges', 'Who runs the match and what each official does.', [
    L('Officials (general)', [
      'Wasit (referee): controls the match in the arena, starts and stops action, gives guidance and penalties, and protects competitor safety.',
      'Juri (judges): sit around the arena and award points for valid techniques.',
      'Delegasi teknik / ketua pertandingan: oversee the event and resolve technical matters.',
      'Timekeepers and recorders.',
    ]),
  ], ['comp-match', 'comp-scoring'], ['referee', 'officials']),
  comp('comp-etiquette', 'Competition etiquette and athlete conduct', 'Behaviour expected from competitors, coaches and supporters.', [
    L('Expected conduct', ['Salute opponents and officials before and after.', 'Accept decisions calmly; appeals go through official channels.', 'No taunting or celebration that mocks the opponent.', 'Coaches and supporters stay respectful.', 'Follow anti-doping rules.']),
  ], ['phil-respect', 'phil-humility', 'comp-safety'], ['etiquette', 'conduct']),
  comp('comp-safety', 'Safety requirements in competition', 'Equipment, medical checks and protections in sport pencak silat.', [
    L('Common requirements', ['Protective equipment as specified (for example chest protector and groin guard).', 'Weight and medical checks before competing.', 'Prohibited targets and techniques to prevent injury.', 'Medical staff at the venue.', 'The referee can stop a match at any time for safety.']),
  ], ['saf-equipment', 'comp-tanding'], ['safety', 'equipment']),
]

// ---------- Safety ----------

const safety = (id: string, title: string, summary: string, sections: ReturnType<typeof P>[], related: string[], tags: string[]) =>
  article('safety', { id, cat: 'safety', title, summary, difficulty: 'beginner', tags: ['safety', ...tags], related, sources: ['sports-med'], sections })

const MED = N('Not medical advice', 'This app does not diagnose or treat injuries. For serious, sudden or persistent pain, or after a head impact, seek assessment from a qualified health professional.')

export const SAFETY = [
  safety('saf-warmup', 'Warm-up principles', 'Prepare the body gradually before training.', [
    L('Principles', ['5–10 minutes of light movement to raise body temperature.', 'Mobility for joints you will use: neck, shoulders, wrists, hips, knees, ankles.', 'Gradually rehearse the movements of the session at low intensity.', 'Save long static stretches for after training.']),
    N('Use the app', 'The Training section includes warm-up exercises you can add to any session.'),
  ], ['saf-cooldown', 'ex-march', 'ex-joint-circles'], ['warm-up']),
  safety('saf-cooldown', 'Cool-down principles', 'Bring the body back to rest after training.', [
    L('Principles', ['A few minutes of easy movement and slow breathing.', 'Gentle stretching of the muscles you used, without bouncing.', 'Drink water.', 'Note how you feel in your training log.']),
  ], ['saf-warmup', 'saf-recovery', 'ex-breathing'], ['cool-down', 'stretching']),
  safety('saf-space', 'Training space safety', 'Make the space safe before you start.', [
    L('Checklist', ['Enough room to extend arms and legs in every direction.', 'Non-slip floor; no rugs that slide.', 'Remove furniture with sharp corners and fragile objects.', 'Good light and ventilation.', 'Barefoot or appropriate footwear; avoid socks on smooth floors.', 'Keep pets and children out of the space.']),
  ], ['pr-awareness', 'saf-warmup'], ['space', 'environment']),
  safety('saf-injury', 'Injury prevention', 'Common causes of training injuries and how to avoid them.', [
    L('Common causes', ['Skipping warm-ups.', 'Increasing intensity, volume or depth too quickly.', 'Locking joints at full speed (elbows in punches, knees in kicks).', 'Forcing flexibility.', 'Training while very tired or already injured.']),
    L('Prevention', ['Increase training load gradually.', 'Build in rest days.', 'Practise new techniques slowly.', 'Stop if you feel sharp pain.']),
    MED,
  ], ['saf-recovery', 'saf-warmup', 'pr-stability'], ['injury', 'prevention']),
  safety('saf-supervision', 'Proper supervision', 'What to learn alone and what needs a qualified instructor.', [
    L('Usually suitable for solo practice', ['Stances and stance transitions.', 'Footwork and step patterns.', 'Hand and kick shapes in the air at controlled speed.', 'Forms already taught by your teacher.', 'Flexibility, mobility, balance and light conditioning.']),
    W('Needs a qualified instructor', ['Any partner practice with contact.', 'Throws, sweeps and takedowns.', 'Joint locks and holds.', 'Falling and rolling techniques.', 'Weapons training.', 'Specialist breathing, conditioning or "power" methods of a school.']),
  ], ['saf-partner', 'intro-teachers'], ['supervision', 'instructor']),
  safety('saf-partner', 'Safe partner practice', 'Rules that keep both partners safe.', [
    L('Before', ['Practise partner techniques only in class with a qualified instructor present.', 'Agree on speed, contact and the stop signal.', 'Remove jewellery, trim nails.']),
    L('During', ['Start slow; increase only when both are comfortable and the teacher allows.', 'Release immediately on a tap or "stop".', 'The person applying a technique is responsible for the partner\'s safety.']),
    L('After', ['Thank your partner.', 'Report any injury to the teacher.']),
  ], ['saf-supervision', 'cult-behaviour', 'sweep-controlled'], ['partner']),
  safety('saf-equipment', 'Appropriate protective equipment', 'What protective equipment is used for, and when.', [
    L('Examples', ['Chest protector for sparring (required in competition Tanding).', 'Groin guard.', 'Mouthguard for contact training.', 'Shin and forearm pads for drills where recommended.', 'Hand wraps and suitable gloves for bag or pad work.', 'Mats for any falling or takedown practice.', 'Blunt training weapons instead of real ones.']),
    N('Ask your school', 'Your school or event decides what equipment is required.'),
  ], ['comp-safety', 'saf-partner'], ['equipment', 'protection']),
  safety('saf-recovery', 'Recovery and rest', 'Rest is part of training.', [
    L('Principles', ['Plan rest days each week; this app lets you set a moderate weekly goal.', 'Sleep and nutrition support recovery.', 'Muscle soreness after new exercises is common; sharp, joint or lasting pain is a reason to stop and seek advice.', 'After illness or injury, return gradually.']),
    MED,
  ], ['saf-injury', 'phil-perseverance', 'ex-breathing'], ['recovery', 'rest']),
  safety('saf-responsible', 'Responsible martial arts use', 'Self-defense is the last option.', [
    L('Principles', ['Awareness and avoidance first.', 'De-escalate and leave whenever possible.', 'If force is unavoidable, use only what is necessary to get to safety, within the law.', 'Never use training to bully, intimidate or harm.', 'Training aims are learning, fitness, culture and responsible self-protection.']),
  ], ['phil-responsible', 'pr-awareness', 'phil-selfcontrol'], ['self-defense', 'ethics']),
]
