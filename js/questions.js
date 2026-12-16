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
//  Fuentes: fichas de Spotify / Apple Music / Deezer / Album of the Year / Rate Your Music /
//  MusicBrainz / Wikipedia. Las plataformas a veces difieren en fechas y formato (EP/álbum):
//  por eso las preguntas evitan los datos en disputa.
//
//  Rageylo = LoLo (alias más conocido, según el proyecto).
//  SIN DATOS PÚBLICOS ENCONTRADOS (no se inventa nada): El Bana y Prodfresko.
//  A CONFIRMAR: que «Jugo!» sea el Jugo de Buenos Aires (activo desde 2015) de Apple Music/Last.fm.
//
//  PARA AGREGAR PREGUNTAS: copiá un bloque { q, a:[correcta, mala, mala, mala], fact }
//  en el nivel que corresponda. La primera opción de `a` SIEMPRE es la correcta.
// ───────────────────────────────────────────────────────────────────────────
export const BANK = {
  easy: [
    { q: "¿Quién es el autor del álbum «SOULHEM» (2023)?",
      a: ["LoLo (Rageylo)", "Slimesanti", "Salas Flaco", "Pabloxo"],
      fact: "«SOULHEM» (2023) es un álbum de LoLo, de cloud rap y pop rap." },
    { q: "¿Quién es el autor de «after fœ» (2026)?",
      a: ["Ceroasterisco", "Enzocerobulto", "Pabloxo", "Jugo!"],
      fact: "«after fœ» (enero de 2026, 7 temas) es de Ceroasterisco (cero*)." },
    { q: "¿Quién es el autor de «La última gota.» (2025)?",
      a: ["Enzocerobulto", "Ceroasterisco", "Salas Flaco", "Clúster"],
      fact: "«La última gota.» salió el 8 de octubre de 2025." },
    { q: "¿Quién es el autor del álbum «SLIME SEASON»?",
      a: ["Slimesanti", "FRO!", "Little Boogie", "Pabloxo"],
      fact: "«SLIME SEASON» (2026, 8 temas) es el álbum de Slimesanti." },
    { q: "¿Quién es el autor de «#bigsteppa» (2026)?",
      a: ["FRO!", "Slimesanti", "Salas Flaco", "Enzocerobulto"],
      fact: "«#bigsteppa» (2026) es el último álbum de FRO!, tras «FRO!» y «FRO! 2» (2025)." },
    { q: "¿Quién es el autor de «OKUPAS» (2025)?",
      a: ["Little Boogie", "Jugo!", "Clúster", "Francis Jeremy"],
      fact: "«OKUPAS» (2025) es de Little Boogie, rapero de Buenos Aires." },
    { q: "¿Quién editó el mixtape «Murió la música» (2024)?",
      a: ["Swaggerboyz", "FRO!", "Pabloxo", "Ceroasterisco"],
      fact: "«Murió la música» (2024) es de Swaggerboyz, el dúo de Stiffy y AgusFortnite2008." },
    { q: "¿Quién es el autor de «SAYAGLO» (2024)?",
      a: ["Francis Jeremy", "Salas Flaco", "LoLo (Rageylo)", "Jugo!"],
      fact: "«SAYAGLO» (2024, 13 temas) es de Francis Jeremy, de la serie «Sayago»." },
    { q: "¿Quién es el autor de «MUY IMBÉCIL»?",
      a: ["Clúster", "Salas Flaco", "Jugo!", "Little Boogie"],
      fact: "Clúster, rapero de Ensenada, publicó en 2025 el EP «imbécil» y luego el álbum «MUY IMBÉCIL»." },
    { q: "¿Quién es el autor de «La Doble Vida Soy un Super Héroe» (2025)?",
      a: ["Salas Flaco", "Enzocerobulto", "LoLo (Rageylo)", "Slimesanti"],
      fact: "Salas Flaco publicó ese álbum en 2025." },
    { q: "¿Quién es el autor de «De vuelta solo» (2026)?",
      a: ["Enzocerobulto", "Salas Flaco", "Pabloxo", "Clúster"],
      fact: "«De vuelta solo» (2026) es el último álbum de Enzocerobulto." },
    { q: "¿Quién es el autor de «autista y bipolar» (2026)?",
      a: ["Pabloxo", "Ceroasterisco", "Francis Jeremy", "Little Boogie"],
      fact: "Pabloxo (trap, Buenos Aires) lo publicó en 2026." },
    { q: "¿Quién es el autor de «Las Aventuras del Niño Ansiedad» (2018)?",
      a: ["Jugo!", "LoLo (Rageylo)", "Francis Jeremy", "Salas Flaco"],
      fact: "Es el álbum de 2018 de Jugo!, activo desde 2015 en Buenos Aires." },
    { q: "¿Quién es el autor de «Mecánico» (2025)?",
      a: ["Ceroasterisco", "Slimesanti", "Jugo!", "Salas Flaco"],
      fact: "«Mecánico» (abril de 2025) es de Ceroasterisco (cero*)." },
    { q: "¿Quién canta «Te Vi X Ahí»?",
      a: ["LoLo (Rageylo)", "Slimesanti", "FRO!", "Jugo!"],
      fact: "«Te Vi X Ahí» y «Por una Noche» están entre los temas más escuchados de Rageylo." },
    { q: "¿Quién es el autor de «Blocks»?",
      a: ["Little Boogie", "FRO!", "Swaggerboyz", "Slimesanti"],
      fact: "«Blocks» salió por Lost Boys Label; su secuela, «Blocks 2», es de 2024." },
    { q: "¿Quién canta «Friendzone:(»?",
      a: ["Slimesanti", "LoLo (Rageylo)", "Pabloxo", "Enzocerobulto"],
      fact: "«Friendzone:(» es uno de los sencillos de Slimesanti." },
  ],
  medium: [
    { q: "¿Cuál de estos discos es de LoLo (Rageylo)?",
      a: ["JOSEO EXCLUSIVE CLUB.", "Esdun", "Polifaze", "Plug Park"],
      fact: "«JOSEO EXCLUSIVE CLUB.» es de 2025." },
    { q: "¿Qué tema reúne a FRO!, Clúster y Ceroasterisco?",
      a: ["plinko", "6+0", "yEye", "Drip"],
      fact: "«plinko» une a FRO!, Clúster y cero*; en «6+0» están Clúster y cero*, pero no FRO!." },
    { q: "¿Con qué artista de la lista grabó Slimesanti «LA SiTUACiON.»?",
      a: ["LoLo (Rageylo)", "FRO!", "Pabloxo", "Clúster"],
      fact: "«LA SiTUACiON.» es un sencillo de Slimesanti con LoLo." },
    { q: "¿Cuál de estos temas es de LoLo (Rageylo)?",
      a: ["JESSE PINKMAN", "600 pastillas", "Drip", "Friendzone:("],
      fact: "«JESSE PINKMAN» (2024) y «YO RAPERO, ELLA DELANTERA» (2025) están entre sus temas más populares." },
    { q: "¿Cuál de estos temas está en «after fœ» de Ceroasterisco?",
      a: ["tiendo a olvidAr", "600 pastillas", "JESSE PINKMAN", "El Dinero de Internet"],
      fact: "«after fœ» incluye «nose si estamos mejor que antes», «tiendo a olvidAr», «estar sin tU.» y «nulos»." },
    { q: "¿Quiénes forman Swaggerboyz?",
      a: ["Stiffy y AgusFortnite2008", "Slimesanti y FRO!", "Little Boogie y Jugo!", "Pabloxo y Ceroasterisco"],
      fact: "Swaggerboyz nació en 2020 del encuentro online de Stiffy y AgusFortnite2008." },
    { q: "¿Cómo se llama el álbum de 2022 de Swaggerboyz?",
      a: ["Plug Park", "OKUPAS", "Esdun", "SAYAGLO"],
      fact: "«Plug Park» (2022) precede a «Murió la música» (2024)." },
    { q: "¿Cuál es el último disco de Swaggerboyz (2026)?",
      a: ["Perdiendo Rasgos Adolescentes", "Blocks 2", "Una Pesadilla", "SLIME SEASON"],
      fact: "«Perdiendo Rasgos Adolescentes» (23 de julio de 2026, 14 temas)." },
    { q: "¿Cómo se llama la secuela de «Blocks» de Little Boogie?",
      a: ["Blocks 2", "FRO! 2", "Sintetizame I", "TDF 2"],
      fact: "«Blocks 2» salió en 2024." },
    { q: "¿Cuál de estos discos es de FRO!?",
      a: ["Polifaze", "Esdun", "Blocks 2", "Plug Park"],
      fact: "«Polifaze» (2023) es un EP de FRO!." },
    { q: "¿Cuál es el EP de 2026 de Slimesanti?",
      a: ["VIAJE DE IDA", "Otra Visión", "DUDA", "Drogas y Conciertos"],
      fact: "«VIAJE DE IDA» (2026) es el EP de Slimesanti; el álbum es «SLIME SEASON»." },
    { q: "¿De qué ciudad bonaerense es el rapero Clúster?",
      a: ["Ensenada", "Bahía Blanca", "Mar del Plata", "Tandil"],
      fact: "Clúster es de Ensenada y tocó en Buenos Aires en Local Support, Emergente y Niceto Club." },
    { q: "¿Cuál fue el primer tema de Clúster, de 2021?",
      a: ["Dentro y fuera del agua", "Enrolar", "Drip", "Babex"],
      fact: "«Dentro y fuera del agua» nació durante el encierro de 2021." },
    { q: "¿Cuál de estos discos es de Salas Flaco?",
      a: ["Esdun", "Polifaze", "Plug Park", "Blocks"],
      fact: "«Esdun» (2023) es el primer LP de Salas Flaco." },
    { q: "¿Cuál de estos discos es de Enzocerobulto?",
      a: ["blackalbum", "Sintetizame I", "OKUPAS", "SAYAGLO"],
      fact: "«blackalbum» es de 2025." },
    { q: "¿Cuál de estos discos es de Pabloxo?",
      a: ["la tercera es la vencida", "Esdun", "Blocks", "Murió la música"],
      fact: "«la tercera es la vencida» (abril de 2026, 14 temas)." },
    { q: "¿Cuál de estos discos es de Francis Jeremy?",
      a: ["SAYAGO EN ARG, Vol. 1", "DUDA", "Blocks 2", "La última gota."],
      fact: "«SAYAGO EN ARG, Vol. 1» es de 2025." },
    { q: "¿Qué artista lanzó el single «Cochino» (2020)?",
      a: ["Jugo!", "LoLo (Rageylo)", "Slimesanti", "Pabloxo"],
      fact: "Jugo! publicó «Babex» (2017), «Cochino» (2020) y «Lu Kang» (2022)." },
  ],
  hard: [
    { q: "¿Cuál es el mixtape de 2023 de LoLo (Rageylo)?",
      a: ["BIGMOLI", "Fuckfame: The Mixtape", "Super Francis", "Murió la música"],
      fact: "«BIGMOLI» (2023) salió el mismo año que el álbum «SOULHEM»." },
    { q: "¿En qué tema coinciden Enzocerobulto y Ceroasterisco?",
      a: ["yEye", "plinko", "6+0", "Drip"],
      fact: "«yEye» reúne a Enzocerobulto y cero*, entre otros." },
    { q: "¿Cuántas canciones tiene la edición estándar de «La última gota.» de Enzocerobulto?",
      a: ["12", "19", "8", "14"],
      fact: "La estándar tiene 12 temas (31 min); la Deluxe, de diciembre de 2025, tiene 19." },
    { q: "¿Cuántas canciones tiene «fœ» de Ceroasterisco (septiembre de 2025)?",
      a: ["7", "12", "5", "9"],
      fact: "«fœ» tiene 7 temas, igual que «after fœ»." },
    { q: "¿Cuál es el EP de 2022 de LoLo (Rageylo)?",
      a: ["GEKKO月光", "DUDA", "Los Más Odiados", "Drogas y Conciertos"],
      fact: "«GEKKO月光» (2022) es el EP más antiguo de LoLo en Album of the Year." },
    { q: "¿En qué año nació Little Boogie, rapero de Buenos Aires?",
      a: ["2000", "1996", "1998", "2003"],
      fact: "Little Boogie nació en 2000." },
    { q: "¿Qué single de 2021 posicionó a FRO! entre los primeros nombres del rage argentino?",
      a: ["Drip", "Babex", "Cochino", "Enrolar"],
      fact: "«Drip» (2021) y el EP «Otra Visión» lo lanzaron en el rage local." },
    { q: "¿Cuál es el verdadero nombre de FRO!?",
      a: ["Facundo Agustín Pelontri", "Máximo Alejandro Salas", "Facundo Alejandro Pelontri", "Agustín Facundo Pelontri"],
      fact: "FRO! es Facundo Agustín Pelontri, también conocido como Frozouda." },
    { q: "¿Cuál es el verdadero nombre de Salas Flaco?",
      a: ["Máximo Alejandro Salas", "Facundo Agustín Pelontri", "Máximo Agustín Salas", "Alejandro Máximo Salas"],
      fact: "Salas Flaco es Máximo Alejandro Salas." },
    { q: "¿Qué otro nombre usa FRO!?",
      a: ["Frozouda", "Frozen Ghost", "Fro Zero", "Froyo"],
      fact: "FRO! también aparece como Frozouda." },
    { q: "¿Cuál de estos alias usa Ceroasterisco?",
      a: ["Ciro Romano", "Donpabloxo", "Frozouda", "Stiffy"],
      fact: "Ceroasterisco (cero*) también figura como Ciro Romano, Cero223 y Talk." },
    { q: "¿Cuál de estos alias usa Pabloxo?",
      a: ["Donpabloxo", "Cero223", "Frozouda", "Ciro Romano"],
      fact: "Pabloxo aparece también como Donpabloxo." },
    { q: "¿En qué puesto de la lista de Rolling Stone de los mejores álbumes latinos de 2024 quedó «Murió la música»?",
      a: ["22", "12", "32", "5"],
      fact: "Según Wikipedia, «Murió la música» de Swaggerboyz figuró en el puesto 22." },
    { q: "¿Cuántas canciones tiene el EP «GROWN KICK MUSIC, Vol. 1» de Francis Jeremy?",
      a: ["6", "4", "8", "10"],
      fact: "El EP de 2025 de Francis Jeremy tiene 6 temas." },
    { q: "¿Cuántas canciones tiene «SLIME SEASON» de Slimesanti?",
      a: ["8", "14", "12", "6"],
      fact: "«SLIME SEASON» (26 de noviembre de 2026) tiene 8 temas y dura unos 15 minutos." },
    { q: "¿Cuántas canciones tiene «Perdiendo Rasgos Adolescentes» de Swaggerboyz?",
      a: ["14", "8", "12", "10"],
      fact: "Según Apple Music tiene 14 temas." },
    { q: "¿Cuál de estos lugares de Buenos Aires aparece entre los que tocó Clúster?",
      a: ["Niceto Club", "Luna Park", "Teatro Colón", "Movistar Arena"],
      fact: "Clúster tocó en Local Support, Emergente y Niceto Club." },
    { q: "¿Cuál de estos discos de 2024 es de Salas Flaco?",
      a: ["Un Caballero en Busca de Eternidad", "otherwordly", "SAYAGLO", "Blocks 2"],
      fact: "Salas Flaco lo publicó en 2024; «otherwordly» es de Enzocerobulto, «SAYAGLO» de Francis Jeremy y «Blocks 2» de Little Boogie." },
  ],
  extreme: [
    { q: "¿En qué álbum de LoLo (Rageylo) aparece Slimesanti?",
      a: ["ZARA.", "SOULHEM", "BIGMOLI", "OU OU OU"],
      fact: "Slimesanti figura en «ZARA.» (septiembre de 2026), el último lanzamiento de LoLo." },
    { q: "¿Cuántas canciones tiene la edición Deluxe de «La última gota.» de Enzocerobulto?",
      a: ["19", "12", "16", "22"],
      fact: "La Deluxe (17 de diciembre de 2025) tiene 19 temas y dura 52 minutos." },
    { q: "¿Cuál de estos discos de Ceroasterisco salió primero?",
      a: ["Mecánico", "fœ", "MecÆ", "after fœ"],
      fact: "Orden: «Mecánico» (abril de 2025), «fœ» (septiembre de 2025), «MecÆ» (noviembre de 2025) y «after fœ» (enero de 2026)." },
    { q: "¿Qué álbum de 2025 figura en las discografías de Pabloxo, Ceroasterisco y Enzocerobulto?",
      a: ["MecÆ", "FRO! 2", "Blocks 2", "MUY IMBÉCIL"],
      fact: "«MecÆ» aparece en los tres catálogos (Ceroasterisco lo lista en noviembre de 2025)." },
    { q: "¿En qué disco de FRO! colabora Ceroasterisco?",
      a: ["FRO! 2", "#bigsteppa", "DUDA", "Polifaze"],
      fact: "Ceroasterisco aparece en «FRO! 2» (2025)." },
    { q: "¿Cuál de estos temas es de Salas Flaco?",
      a: ["El Dinero de Internet", "600 pastillas", "Friendzone:(", "Te Vi X Ahí"],
      fact: "«El Dinero de Internet» (2025) es de Salas Flaco." },
    { q: "¿Cuál de estos temas es de Enzocerobulto?",
      a: ["600 pastillas", "Tan Mala", "Pocaropa", "Enrolar"],
      fact: "«600 pastillas» (2026) es de Enzocerobulto; «Tan Mala» y «Pocaropa» son de Salas Flaco." },
    { q: "¿Qué mixtape de 2026 figura en las apariciones de FRO! y Pabloxo?",
      a: ["Fuckfame: The Mixtape", "Murió la música", "Super Francis", "Mecánico"],
      fact: "«Fuckfame: The Mixtape» (2026) aparece en ambos perfiles." },
    { q: "¿Cuál es un EP de 2024 de Little Boogie?",
      a: ["Los Más Odiados", "Drogas y Conciertos", "Before the After.", "GROWN KICK MUSIC, Vol. 1"],
      fact: "«Los Más Odiados» (2024) es un EP de Little Boogie." },
    { q: "¿En qué año salió «Esdun», el primer LP de Salas Flaco?",
      a: ["2023", "2021", "2024", "2025"],
      fact: "«Esdun» es de 2023." },
    { q: "¿Cuál de estos EP de FRO! salió en 2024?",
      a: ["DUDA", "Otra Visión", "Polifaze", "Sintetizame I"],
      fact: "«DUDA» (2024); «Otra Visión» es de 2021, «Sintetizame I» de 2022 y «Polifaze» de 2023." },
    { q: "¿Qué EP de 2021 de Francis Jeremy aparece en su discografía?",
      a: ["El Primer Impacto", "Otra Visión", "Los Más Odiados", "Viaje de Ida"],
      fact: "«El Primer Impacto» (2021) es el EP más antiguo que figura de Francis Jeremy." },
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
