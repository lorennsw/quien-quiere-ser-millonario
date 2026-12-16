// Banco de preguntas. La respuesta correcta SIEMPRE es la primera de `a`;
// el juego mezcla las posiciones en cada partida.
// Cada nivel tiene más preguntas que las necesarias: las sobrantes se usan para el comodín "Cambio de pregunta".
// Datos contrastados con prensa / Wikipedia / NPR (ver "fact").

export const TIERS = {
  easy:    { need: 5 },   // preguntas 1-5
  medium:  { need: 5 },   // 6-10
  hard:    { need: 3 },   // 11-13
  extreme: { need: 2 },   // 14-15
};

// ───────────────────────────────────────────────────────────────────────────
//  LISTA CERRADA DE ARTISTAS DEL PROYECTO (ni más ni menos):
//  Slimesanti, Rageylo, El Bana, Swaggerboyz, Francis Jeremy, Cluster, FRO!,
//  Pabloxo, Ceroasterisco, Enzocerobulto, Salas Flaco, Jugo!, Prodfresko, Little Boogie.
//
//  Datos verificables por ahora: Swaggerboyz, FRO!, Little Boogie y Slimesanti.
//  FALTAN datos reales (no se inventan) de: Rageylo, El Bana, Francis Jeremy,
//  Cluster, Pabloxo, Ceroasterisco, Enzocerobulto, Salas Flaco, Jugo!, Prodfresko.
//
//  PARA AGREGAR PREGUNTAS: copiá un bloque { q, a:[correcta, mala, mala, mala], fact }
//  en el nivel que corresponda. La primera opción de `a` SIEMPRE es la correcta.
// ───────────────────────────────────────────────────────────────────────────
export const BANK = {
  easy: [
    { q: "¿Qué dúo underground está formado por Stiffy y AgusFortnite2008?",
      a: ["Swaggerboyz", "Little Boogie", "Slimesanti", "FRO!"],
      fact: "Swaggerboyz nació en 2020 del encuentro entre Stiffy y AgusFortnite2008." },
    { q: "¿Cuál de estos artistas editó en 2025 los discos «FRO!» y «FRO! 2»?",
      a: ["FRO!", "Little Boogie", "Slimesanti", "Swaggerboyz"],
      fact: "En 2025 FRO! lanzó «FRO!» y «FRO! 2», el punto de inflexión de su carrera." },
    { q: "¿Cómo se llama el disco de Little Boogie publicado en noviembre de 2025?",
      a: ["Okupas", "SLIME SEASON", "FRO! 2", "Perdiendo Rasgos Adolescentes"],
      fact: "«Okupas» (Buenos Aires) figura entre los discos muy underground de 2025." },
    { q: "¿Quién es el autor del álbum «SLIME SEASON»?",
      a: ["Slimesanti", "FRO!", "Little Boogie", "Swaggerboyz"],
      fact: "Slimesanti anunció «SLIME SEASON» con presentación en Niceto Club." },
    { q: "¿Cómo se llama el álbum de Swaggerboyz reseñado por The Needle Drop?",
      a: ["Perdiendo Rasgos Adolescentes", "Okupas", "SLIME SEASON", "FRO! 2"],
      fact: "«Perdiendo Rasgos Adolescentes» (2026) fue reseñado por Anthony Fantano." },
    { q: "¿Qué canción se cita entre las más conocidas de Slimesanti?",
      a: ["Friendzone:(", "Okupas", "Buscando", "#bigsteppa"],
      fact: "«Friendzone:(» aparece como uno de sus temas más conocidos." },
  ],
  medium: [
    { q: "¿Con qué sello firmaron Swaggerboyz?",
      a: ["Dale Play Records", "Sony Music Argentina", "Warner Music Argentina", "Universal Music Argentina"],
      fact: "Swaggerboyz firmaron con Dale Play Records." },
    { q: "¿A qué dúo reseñó Anthony Fantano por «Perdiendo Rasgos Adolescentes»?",
      a: ["Swaggerboyz", "FRO!", "Little Boogie", "Slimesanti"],
      fact: "Fantano dijo que Swaggerboyz atraviesa un momento muy interesante, creativa y estéticamente." },
    { q: "¿Cómo se conocieron Stiffy y AgusFortnite2008 para formar Swaggerboyz en 2020?",
      a: ["A través de internet", "En una batalla de freestyle", "En el colegio", "En un show en Niceto"],
      fact: "El proyecto surgió de un encuentro online entre ambos." },
    { q: "¿Qué dupla destacó Rolling Stone en su «Future of Music 2025» como «la que vino a matar a la música»?",
      a: ["Swaggerboyz", "FRO! y Slimesanti", "Little Boogie y FRO!", "Slimesanti y Little Boogie"],
      fact: "Rolling Stone tituló su nota: «Swaggerboyz, la dupla que vino a matar a la música»." },
    { q: "¿En qué club de Palermo, Buenos Aires, presentó Slimesanti «SLIME SEASON»?",
      a: ["Niceto Club", "Luna Park", "Teatro Colón", "Estadio Obras"],
      fact: "Slimesanti presentó el disco en Niceto Club." },
    { q: "¿En qué año se editó «Perdiendo Rasgos Adolescentes» de Swaggerboyz?",
      a: ["2026", "2024", "2025", "2022"],
      fact: "Wikipedia y Deezer lo ubican en 2026 (Dale Play Records)." },
  ],
  hard: [
    { q: "¿Qué álbum de FRO! se anunció para presentarse en vivo en C Art Media?",
      a: ["#bigsteppa", "FRO! 2", "Okupas", "SLIME SEASON"],
      fact: "FRO! anunció la presentación de «#bigsteppa» en C Art Media." },
    { q: "¿Con quién cofundó AgusFortnite2008 el colectivo SwaggerBoyz?",
      a: ["Stiffy", "Slimesanti", "FRO!", "Little Boogie"],
      fact: "Stiffy es rapero y productor, cofundador junto a AgusFortnite2008." },
    { q: "¿En qué puesto de las 100 mejores canciones argentinas de 2025 de IndieHoy aparece «Okupas» de Little Boogie?",
      a: ["76", "71", "67", "58"],
      fact: "IndieHoy ubicó «Okupas» en el puesto 76." },
    { q: "Además de rapero, ¿cuál es el otro rol de Stiffy en Swaggerboyz?",
      a: ["Productor", "Manager", "Tour manager", "Cantautor"],
      fact: "Stiffy es rapero y productor." },
  ],
  extreme: [
    { q: "Según Mercado, ¿cuántos streams sumó el hip hop underground argentino en 2025 (seis subgéneros)?",
      a: ["Más de 2.400 millones", "Más de 240 millones", "Más de 24 millones", "Más de 12.000 millones"],
      fact: "Mercado reportó más de 2.400 millones de streams para el hip hop underground argentino en 2025." },
    { q: "Según Remezcla, ¿qué narrativa sugiere el título «Perdiendo Rasgos Adolescentes» de Swaggerboyz?",
      a: ["Crecer y descubrir su persona adulta", "Despedirse de la música", "Volver al freestyle", "Homenajear a un amigo"],
      fact: "Remezcla lo lee como una narrativa de crecimiento: cómo serán su versión «adulta» y su sonido." },
    { q: "¿Cuál de estos temas integra «Perdiendo Rasgos Adolescentes»?",
      a: ["Distinto", "Friendzone:(", "Okupas", "#bigsteppa"],
      fact: "El tracklist incluye «Buscando», «No puedo decir que no» y «Distinto»." },
  ],
};

export const PRIZES = [
  100, 200, 300, 500, 1000,
  2000, 4000, 8000, 16000, 32000,
  64000, 125000, 250000, 500000, 1000000,
];
export const SAFE = [5, 10]; // preguntas con punto de seguridad (1-indexado)

export const money = (n) => '$ ' + n.toLocaleString('es-AR');
export const tierOf = (i) => (i < 5 ? 'easy' : i < 10 ? 'medium' : i < 13 ? 'hard' : 'extreme');

const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Prepara una partida: 15 preguntas + reserva por nivel para el comodín de cambio.
export function buildRun() {
  const picked = [], spare = {};
  for (const t of Object.keys(TIERS)) {
    const pool = shuffle(BANK[t]);
    picked.push(...pool.slice(0, TIERS[t].need));
    spare[t] = pool.slice(TIERS[t].need);
  }
  return { picked: picked.map(prep), spare };
}
export function prep(q) {
  const order = shuffle([0, 1, 2, 3]);
  return { q: q.q, fact: q.fact, options: order.map((i) => q.a[i]), correct: order.indexOf(0) };
}
