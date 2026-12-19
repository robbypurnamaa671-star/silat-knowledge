// Daily tips. Each links to an article for more.
export const TIPS: { text: string; link: string }[] = [
  { text: '"Pencak silat" became the shared national name in 1948, but regional words like penca, silek and maen pukulan are still used.', link: 'intro-origins' },
  { text: 'Kuda-kuda literally means "horse". It is the general word for stances.', link: 'v-kuda-kuda' },
  { text: 'In a front stance, keep your feet about hip-width apart sideways, so you are not standing on a tightrope.', link: 'kd-depan' },
  { text: 'Moving off the line is often safer than moving straight back.', link: 'fw-diagonal' },
  { text: 'Breathe out with effort and in during recovery. Never hold your breath while straining.', link: 'pr-breathing' },
  { text: 'UNESCO inscribed "Traditions of Pencak Silat" as Intangible Cultural Heritage in December 2019.', link: 'hist-unesco' },
  { text: 'Return to guard after every technique. Recovery is part of the technique.', link: 'def-recovery' },
  { text: 'Elakan and hindaran are both evasions; many schools use elakan for body movement and hindaran for stepping away.', link: 'v-elakan' },
  { text: 'Kick height follows flexibility. Low and controlled is better than high and unbalanced.', link: 'leg-concepts' },
  { text: 'Sweeps, takedowns and locks belong in class with a qualified instructor and mats.', link: 'saf-supervision' },
  { text: 'Tendangan sabit is named after the sabit (sickle) because of its curved path.', link: 'leg-sabit' },
  { text: 'Short, regular sessions with rest days build skill more safely than rare, exhausting ones.', link: 'saf-recovery' },
  { text: 'Each school has its own jurus. Learn them from your teacher, not from videos.', link: 'forms-jurus' },
  { text: 'In West Java, penca is often performed with kendang drums, a terompet and gong.', link: 'cult-music' },
  { text: 'PERSILAT, the international federation, was established on 11 March 1980 in Jakarta.', link: 'hist-timeline' },
  { text: 'In a middle stance, push the knees gently outward so they track over the toes.', link: 'kd-tengah' },
  { text: 'Competition rules change. Always check the edition your event uses.', link: 'comp-scoring' },
  { text: 'Perisai Diri\'s motto is "Pandai silat tanpa cedera": skilled in silat without injury.', link: 'style-perisai' },
  { text: 'Pivot on the ball of the foot and turn the knee with the foot. Never twist the knee against a fixed foot.', link: 'fw-circular' },
  { text: 'Respect is visible: greet your teacher and partner, listen, and thank your partner after practice.', link: 'phil-respect' },
  { text: 'Awareness and leaving are the first steps of self-defense.', link: 'saf-responsible' },
  { text: 'Silek movement also appears in randai, a Minangkabau folk theatre.', link: 'style-minang' },
  { text: 'Hand techniques get their power from the ground, through the hips, not just the arm.', link: 'hand-pukulan' },
  { text: 'Check your training space: room to move, non-slip floor, nothing sharp nearby.', link: 'saf-space' },
  { text: 'Humility: the more skilled a practitioner, the less they need to prove.', link: 'phil-humility' },
  { text: 'Tunggal, Ganda and Regu are the artistic (seni) competition categories.', link: 'comp-seni' },
  { text: 'Balance improves when your head stays over your hips.', link: 'pr-balance' },
  { text: 'Sikap pasang combines a stance, a hand position and a calm readiness.', link: 'sikap-pasang' },
]

/** Same tip all day, a different one each day. */
export function tipOfDay(d = new Date()) {
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
  return TIPS[day % TIPS.length]
}
