import type {
  ChallengeDayPlan,
  ChallengeMissionAlternative,
  ChallengeMissionOption,
  ChallengeTemplate,
  LocalizedText,
  RoomType,
} from '../core/types';

function loc(br: string, us: string, de: string, es: string, mx: string = es): LocalizedText {
  return { br, us, de, es, mx };
}

type DaySeed = {
  day: number;
  focus: LocalizedText;
  missions: Array<{
    id?: string;
    title: LocalizedText;
    minutes: number;
    mandatory?: boolean;
    room?: RoomType;
    pets?: boolean;
    children?: boolean;
    eqKey?: string;
    alt?: {
      title: LocalizedText;
      minutes: number;
      eqKey?: string;
    };
  }>;
};

const UNIVERSAL_SWAP_POOL: ChallengeMissionAlternative[] = [
  {
    id: 'alt-surface-5',
    title: loc(
      'Liberar uma superfície plana da casa (mesa ou aparador)',
      'Clear one flat surface at home (table or sideboard)',
      'Eine ebene Fläche zu Hause freiräumen (Tisch oder Sideboard)',
      'Despejar una superficie plana de casa (mesa o aparador)',
      'Despejar una superficie plana de casa (mesa o recibidor)'
    ),
    estimatedMinutes: 5,
    equivalentTaskKey: 'task.tidy_counter',
  },
  {
    id: 'alt-basket-5',
    title: loc(
      'Recolher 5 itens fora do lugar e devolver ao local certo',
      'Gather 5 out-of-place items and return them to their spots',
      '5 verlegte Gegenstände einsammeln und zurücklegen',
      'Recoger 5 objetos fuera de sitio y devolverlos a su lugar',
      'Recoger 5 objetos fuera de lugar y regresarlos a su sitio'
    ),
    estimatedMinutes: 5,
    equivalentTaskKey: 'task.tidy_living_room',
  },
  {
    id: 'alt-trash-4',
    title: loc(
      'Esvaziar pequenas lixeiras e trocar os sacos',
      'Empty small waste bins and replace liners',
      'Kleine Mülleimer leeren und Beutel wechseln',
      'Vaciar papeleras pequeñas y cambiar las bolsas',
      'Vaciar botes pequeños de basura y cambiar las bolsas'
    ),
    estimatedMinutes: 4,
    equivalentTaskKey: 'task.take_out_trash',
  },
];

function buildDays(prefix: string, seeds: DaySeed[]): ChallengeDayPlan[] {
  return seeds.map((s) => ({
    dayNumber: s.day,
    focusTitle: s.focus,
    missions: s.missions.map((m, idx): ChallengeMissionOption => {
      const mId = m.id || `${prefix}-d${s.day}-m${idx + 1}`;
      const alternatives: ChallengeMissionAlternative[] = [];
      if (m.alt) {
        alternatives.push({
          id: `${mId}-alt1`,
          title: m.alt.title,
          estimatedMinutes: m.alt.minutes,
          equivalentTaskKey: m.alt.eqKey,
        });
      }
      for (const fallback of UNIVERSAL_SWAP_POOL) {
        if (fallback.equivalentTaskKey !== m.eqKey && alternatives.length < 2) {
          alternatives.push({ ...fallback, id: `${mId}-${fallback.id}` });
        }
      }
      return {
        id: mId,
        title: m.title,
        estimatedMinutes: m.minutes,
        mandatory: m.mandatory ?? true,
        requiredRoomType: m.room,
        requiresPets: m.pets,
        requiresChildren: m.children,
        equivalentTaskKey: m.eqKey,
        alternatives,
      };
    }),
  }));
}

// 1. 7 DIAS DE CASA ORGANIZADA (7 days)
const DAYS_7_HOUSE = buildDays('h7', [
  {
    day: 1,
    focus: loc('Começo leve pelo quarto', 'Light bedroom reset', 'Leichter Start im Schlafzimmer', 'Inicio ligero en el dormitorio', 'Inicio ligero en la recámara'),
    missions: [
      { title: loc('Arrumar a cama e alinhar travesseiros', 'Make the bed and fluff pillows', 'Bett machen und Kissen aufschütteln', 'Hacer la cama y ahuecar almohadas', 'Tender la cama y acomodar almohadas'), minutes: 4, eqKey: 'task.make_beds' },
      { title: loc('Liberar a mesa de cabeceira', 'Clear the nightstand surface', 'Nachttisch freiräumen', 'Despejar la mesita de noche', 'Despejar el buró'), minutes: 5 },
    ],
  },
  {
    day: 2,
    focus: loc('Cozinha respirando', 'Fresh kitchen flow', 'Frische Küche', 'Cocina despejada', 'Cocina despejada'),
    missions: [
      { title: loc('Zerar a pia e secar a cuba', 'Clear and dry the kitchen sink', 'Spüle leeren und trocknen', 'Vaciar y secar el fregadero', 'Vaciar y secar la tarja'), minutes: 6, eqKey: 'task.clean_sink' },
      { title: loc('Guardar itens soltos da bancada', 'Put away loose counter items', 'Lose Dinge von der Arbeitsplatte räumen', 'Guardar objetos sueltos de la encimera', 'Guardar objetos sueltos de la barra'), minutes: 4, eqKey: 'task.tidy_counter' },
    ],
  },
  {
    day: 3,
    focus: loc('Entrada e sala em ordem', 'Entryway & living room tidy', 'Flur & Wohnzimmer ordnen', 'Entrada y salón en orden', 'Entrada y sala en orden'),
    missions: [
      { title: loc('Alinhar sapatos e chaves na entrada', 'Line up shoes and keys by the door', 'Schuhe und Schlüssel im Flur ordnen', 'Ordenar zapatos y llaves en la entrada', 'Ordenar zapatos y llaves en la entrada'), minutes: 5 },
      { title: loc('Dobrar mantas e ajeitar almofadas do sofá', 'Fold throws and straighten sofa cushions', 'Decken falten und Sofakissen richten', 'Doblar mantas y alinear cojines del sofá', 'Doblar cobijas y acomodar cojines de la sala'), minutes: 5, eqKey: 'task.tidy_living_room' },
    ],
  },
  {
    day: 4,
    focus: loc('Banheiro fresco em minutos', 'Quick bathroom refresh', 'Schnelle Bad-Auffrischung', 'Baño fresco en minutos', 'Baño fresco en minutos'),
    missions: [
      { title: loc('Limpar bancada, torneira e espelho do banheiro', 'Wipe bathroom sink, faucet, and mirror', 'Waschbecken, Armatur und Spiegel abwischen', 'Limpiar lavabo, grifo y espejo', 'Limpiar lavabo, llave y espejo'), minutes: 6, eqKey: 'task.wipe_bathroom_sink' },
      { title: loc('Trocar toalha de rosto e recolher frascos vazios', 'Swap hand towel and toss empty bottles', 'Handtuch wechseln und leere Flaschen entsorgen', 'Cambiar toalla de mano y tirar botes vacíos', 'Cambiar toalla de manos y tirar envases vacíos'), minutes: 4, eqKey: 'task.change_towels' },
    ],
  },
  {
    day: 5,
    focus: loc('Cuidando dos cantinhos de convivência', 'Caring for shared corners', 'Gemeinsame Ecken pflegen', 'Cuidando rincones comunes', 'Cuidando rincones comunes'),
    missions: [
      { title: loc('Recolher brinquedos ou acessórios de pet da sala', 'Pick up toys or pet accessories in living area', 'Spielzeug oder Haustiersachen im Wohnzimmer einsammeln', 'Recoger juguetes o accesorios de mascota del salón', 'Recoger juguetes o cosas de mascota de la sala'), minutes: 5, pets: true, alt: { title: loc('Organizar controles remotos e revistas da mesa de centro', 'Organize remotes and magazines on the coffee table', 'Fernbedienungen und Zeitschriften auf dem Couchtisch ordnen', 'Ordenar mandos y revistas de la mesa de centro', 'Ordenar controles y revistas de la mesa de centro'), minutes: 5 } },
      { title: loc('Retirar o lixo orgânico e reciclável', 'Take out kitchen trash and recycling', 'Rest- und Biomüll rausbringen', 'Sacar la basura orgánica y reciclaje', 'Sacar la basura orgánica y reciclable'), minutes: 4, eqKey: 'task.take_out_trash' },
    ],
  },
  {
    day: 6,
    focus: loc('Roupas e lavanderia sob controle', 'Laundry & clothes under control', 'Wäsche unter Kontrolle', 'Ropa y colada bajo control', 'Ropa y lavandería bajo control'),
    missions: [
      { title: loc('Dobrar e guardar peças limpas acumuladas', 'Fold and put away clean laundry', 'Saubere Wäsche falten und wegräumen', 'Doblar y guardar la ropa limpia', 'Doblar y guardar la ropa limpia'), minutes: 8, eqKey: 'task.fold_laundry' },
      { title: loc('Conferir cesto de roupas sujas e separar cores', 'Sort laundry hamper by colors', 'Wäschekorb nach Farben sortieren', 'Separar el cesto de ropa por colores', 'Separar el cesto de ropa por colores'), minutes: 4, mandatory: false },
    ],
  },
  {
    day: 7,
    focus: loc('Revisão leve da semana', 'Light weekly review', 'Leichter Wochenrückblick', 'Revisión ligera de la semana', 'Revisión ligera de la semana'),
    missions: [
      { title: loc('Passar pano rápido nas mesas de jantar e centro', 'Wipe dining and coffee tables', 'Esstisch und Couchtisch schnell abwischen', 'Pasar un paño por mesa de comedor y centro', 'Pasar un trapo a la mesa del comedor y centro'), minutes: 5 },
      { title: loc('Ventilar os cômodos e planejar a semana seguinte', 'Open windows to air out rooms and celebrate your week', 'Räume lüften und auf die nächste Woche blicken', 'Ventilar las estancias y revisar la semana', 'Ventilar los cuartos y revisar la semana'), minutes: 5, eqKey: 'task.air_bedroom' },
    ],
  },
]);

// 2. 15 DIAS SEM ACUMULAR BAGUNÇA (15 days)
const DAYS_15_CLUTTER = buildDays('c15', [
  { day: 1, focus: loc('Regra da entrada livre', 'Clear entryway rule', 'Freier Eingangsbereich', 'Entrada despejada', 'Entrada despejada'), missions: [{ title: loc('Guardar bolsas, mochilas e casacos da entrada', 'Put away bags, backpacks, and coats by the door', 'Taschen, Rucksäcke und Jacken im Flur wegräumen', 'Guardar bolsos, mochilas y abrigos de la entrada', 'Guardar bolsas, mochilas y chamarras de la entrada'), minutes: 7 }] },
  { day: 2, focus: loc('Mesa de jantar sem pilhas', 'Clutter-free dining table', 'Aufgeräumter Esstisch', 'Mesa de comedor libre', 'Mesa del comedor libre'), missions: [{ title: loc('Remover papéis e objetos da mesa de jantar', 'Clear papers and random items off the dining table', 'Papiere und Gegenstände vom Esstisch räumen', 'Quitar papeles y objetos de la mesa del comedor', 'Quitar papeles y objetos de la mesa del comedor'), minutes: 8 }] },
  { day: 3, focus: loc('Correspondências e papéis', 'Mail & paper triage', 'Post und Papiere sortieren', 'Correo y papeles', 'Correo y papeles'), missions: [{ title: loc('Separar boletos, cartas e descartar panfletos antigos', 'Sort mail and recycle old flyers', 'Post sortieren und alte Flyer recyceln', 'Clasificar cartas y reciclar folletos antiguos', 'Clasificar cartas y reciclar folletos viejos'), minutes: 10 }] },
  { day: 4, focus: loc('Pia noturna zerada', 'Empty sink before bed', 'Leere Spüle am Abend', 'Fregadero vacío antes de dormir', 'Tarja vacía antes de dormir'), missions: [{ title: loc('Lavar a última louça do dia e secar a pia', 'Wash final dishes and wipe the sink dry', 'Letztes Geschirr spülen und Spüle trocknen', 'Fregar los últimos platos y secar el fregadero', 'Lavar los últimos trastes y secar la tarja'), minutes: 10, eqKey: 'task.wash_dishes' }] },
  { day: 5, focus: loc('Cabos e carregadores', 'Cables & chargers tidy', 'Kabel & Ladegeräte ordnen', 'Cables y cargadores', 'Cables y cargadores'), missions: [{ title: loc('Enrolar carregadores soltos na sala ou escritório', 'Coil loose chargers in living room or office', 'Lose Ladekabel im Wohnzimmer oder Büro aufwickeln', 'Enrollar cargadores sueltos del salón o despacho', 'Enrollar cargadores sueltos de la sala u oficina'), minutes: 8, eqKey: 'task.wipe_desk' }] },
  { day: 6, focus: loc('Sapatos fora do caminho', 'Shoes off the walkway', 'Schuhe aus dem Weg', 'Zapatos en su sitio', 'Zapatos en su lugar'), missions: [{ title: loc('Alinhar todos os sapatos soltos na sapateira', 'Place all stray shoes back on the rack', 'Alle herumstehenden Schuhe ins Regal stellen', 'Colocar todos los zapatos sueltos en el zapatero', 'Acomodar todos los zapatos sueltos en la zapatera'), minutes: 6 }] },
  { day: 7, focus: loc('Cadeira das roupas zerada', 'Clear the clothes chair', 'Kleiderstuhl leeren', 'Silla sin ropa acumulada', 'Silla sin ropa acumulada'), missions: [{ title: loc('Pendurar ou guardar roupas apoiadas em cadeiras', 'Hang or fold clothes draped over chairs', 'Kleidung von Stühlen aufhängen oder falten', 'Colgar o guardar la ropa acumulada en sillas', 'Colgar o guardar la ropa acumulada en sillas'), minutes: 10, eqKey: 'task.organize_wardrobe' }] },
  { day: 8, focus: loc('Sofá convidativo', 'Inviting sofa reset', 'Einladendes Sofa', 'Sofá acogedor', 'Sofá acogedor'), missions: [{ title: loc('Remover xícaras, brinquedos e dobrar mantas do sofá', 'Clear mugs/toys and fold sofa throws', 'Tassen wegräumen und Sofadecken falten', 'Retirar tazas y doblar mantas del sofá', 'Quitar tazas y doblar cobijas del sillón'), minutes: 6, eqKey: 'task.tidy_living_room' }] },
  { day: 9, focus: loc('Bancada da pia do banheiro', 'Bathroom vanity clear-out', 'Waschtisch freiräumen', 'Encimera del baño libre', 'Lavabo despejado'), missions: [{ title: loc('Guardar escovas, cremes e secar gotas da pia', 'Put away toiletries and wipe bathroom vanity', 'Pflegeprodukte wegräumen und Waschtisch abwischen', 'Guardar productos y secar la encimera del baño', 'Guardar productos y secar la barra del baño'), minutes: 7, eqKey: 'task.wipe_bathroom_sink' }] },
  { day: 10, focus: loc('Gaveta de miudezas', 'Catch-all drawer reset', 'Krimskrams-Schublade ordnen', 'Cajón de pequeños objetos', 'Cajón de cosas sueltas'), missions: [{ title: loc('Organizar 1 gaveta de chaves, pilhas e canetas', 'Tidy one drawer of keys, batteries, and pens', 'Eine Schublade mit Schlüsseln und Stiften ordnen', 'Ordenar un cajón de llaves, pilas y bolígrafos', 'Ordenar un cajón de llaves, pilas y plumas'), minutes: 12 }] },
  { day: 11, focus: loc('Micro-rotina da geladeira', 'Quick fridge surface check', 'Kühlschrank-Check', 'Revisión rápida de nevera', 'Revisión rápida del refri'), missions: [{ title: loc('Descartar embalagens vazias e potes esquecidos na geladeira', 'Clear empty jars and forgotten leftovers from fridge', 'Leere Gläser und Reste aus dem Kühlschrank räumen', 'Retirar envases vacíos y sobras olvidadas de la nevera', 'Sacar envases vacíos y sobras olvidadas del refrigerador'), minutes: 9, eqKey: 'task.check_fridge' }] },
  { day: 12, focus: loc('Mesa de trabalho leve', 'Calm workspace reset', 'Ruhiger Arbeitsplatz', 'Escritorio despejado', 'Escritorio despejado'), missions: [{ title: loc('Organizar papéis e higienizar a superfície de trabalho', 'Tidy papers and wipe desk or study corner', 'Papiere ordnen und Schreibtisch abwischen', 'Ordenar papeles y limpiar la mesa de trabajo', 'Ordenar papeles y limpiar el escritorio'), minutes: 10, room: 'office', eqKey: 'task.wipe_desk', alt: { title: loc('Organizar o canto de leitura ou bancada de estudos', 'Organize your reading nook or study surface', 'Leseecke oder Lernplatz aufräumen', 'Ordenar el rincón de lectura o mesa auxiliar', 'Ordenar el rincón de lectura o mesa auxiliar'), minutes: 10 } }] },
  { day: 13, focus: loc('Lavanderia sem cesto transbordando', 'No overflowing laundry hamper', 'Kein überquellender Wäschekorb', 'Colada sin desbordar', 'Lavandería sin acumulación'), missions: [{ title: loc('Colocar uma leva para lavar ou dobrar peças secas', 'Start one load or fold dry laundry', 'Eine Ladung waschen oder trockene Wäsche falten', 'Poner una lavadora o doblar ropa seca', 'Poner una carga o doblar ropa seca'), minutes: 10, eqKey: 'task.wash_clothes' }] },
  { day: 14, focus: loc('Cantinho dos recicláveis', 'Recycling corner check', 'Recycling-Ecke ordnen', 'Rincón de reciclaje', 'Rincón de reciclaje'), missions: [{ title: loc('Achatar caixas e levar o reciclável acumulado', 'Flatten boxes and take out accumulated recycling', 'Kartons falten und Altpapier wegbringen', 'Aplastar cajas y sacar el reciclaje acumulado', 'Aplastar cajas y sacar el reciclaje acumulado'), minutes: 8, eqKey: 'task.take_out_trash' }] },
  { day: 15, focus: loc('Ronda final dos 5 minutos', 'Final 5-minute house sweep', 'Abschließende 5-Minuten-Runde', 'Ronda final de 5 minutos', 'Ronda final de 5 minutos'), missions: [{ title: loc('Fazer ronda com cestinha recolhendo tudo que ficou fora', 'Do a basket walk-through returning stray items', 'Mit einem Korb durch die Wohnung gehen und alles einsammeln', 'Hacer una ronda con cesta recogiendo objetos fuera de sitio', 'Hacer una ronda con canasta recogiendo cosas fuera de lugar'), minutes: 10 }, { title: loc('Conferir áreas comuns antes de dormir', 'Check common areas before bedtime', 'Wohnbereiche vor dem Schlafengehen kurz prüfen', 'Revisar zonas comunes antes de dormir', 'Revisar áreas comunes antes de dormir'), minutes: 5, mandatory: false }] },
]);

// 3. 30 DIAS DE ORGANIZAÇÃO (30 days — matches prompt's exact Day 1..7 examples + unique 8..30)
const DAYS_30_ORGANIZE = buildDays('o30', [
  { day: 1, focus: loc('Bancada da cozinha', 'Kitchen counter', 'Küchenarbeitsplatte', 'Encimera de cocina', 'Barra de cocina'), missions: [{ title: loc('Organizar a bancada da cozinha deixando só o essencial', 'Organize the kitchen counter keeping only daily essentials', 'Küchenarbeitsplatte aufräumen und nur Nötiges lassen', 'Ordenar la encimera de la cocina dejando lo esencial', 'Ordenar la barra de la cocina dejando lo esencial'), minutes: 10, eqKey: 'task.tidy_counter' }] },
  { day: 2, focus: loc('Uma gaveta por vez', 'One drawer at a time', 'Eine Schublade', 'Un cajón a la vez', 'Un cajón a la vez'), missions: [{ title: loc('Organizar uma gaveta (talheres, escritório ou quarto)', 'Organize one drawer (cutlery, desk, or bedroom)', 'Eine Schublade organisieren (Besteck, Büro oder Schlafzimmer)', 'Organizar un cajón (cubiertos, despacho o dormitorio)', 'Organizar un cajón (cubiertos, escritorio o recámara)'), minutes: 12 }] },
  { day: 3, focus: loc('Triagem de validade', 'Expired items check', 'Abgelaufenes aussortieren', 'Productos caducados', 'Productos caducados'), missions: [{ title: loc('Separar produtos vencidos na despensa ou banheiro', 'Sort out expired products in pantry or bathroom', 'Abgelaufene Produkte in Vorratskammer oder Bad aussortieren', 'Separar productos caducados en despensa o baño', 'Separar productos caducados en alacena o baño'), minutes: 10, eqKey: 'task.check_fridge' }] },
  { day: 4, focus: loc('Sapatos em ordem', 'Shoes organized', 'Schuhe ordnen', 'Zapatos ordenados', 'Zapatos ordenados'), missions: [{ title: loc('Organizar os sapatos e limpar pares com poeira', 'Organize shoes and wipe dusty pairs', 'Schuhe ordnen und staubige Paare abwischen', 'Organizar los zapatos y limpiar los pares con polvo', 'Organizar los zapatos y limpiar los pares con polvo'), minutes: 10 }] },
  { day: 5, focus: loc('Brilho nos espelhos', 'Sparkling mirrors', 'Saubere Spiegel', 'Espejos relucientes', 'Espejos relucientes'), missions: [{ title: loc('Limpar os espelhos da casa com pano de microfibra', 'Clean household mirrors with a microfiber cloth', 'Alle Spiegel zu Hause streifenfrei reinigen', 'Limpiar los espejos de casa con paño de microfibra', 'Limpiar los espejos de casa con paño de microfibra'), minutes: 8, eqKey: 'task.wipe_bathroom_sink' }] },
  { day: 6, focus: loc('Geladeira prática', 'Practical fridge', 'Aufgeräumter Kühlschrank', 'Nevera organizada', 'Refrigerador organizado'), missions: [{ title: loc('Organizar a geladeira por categorias e limpar prateleiras', 'Organize the fridge by zones and wipe shelves', 'Kühlschrank nach Zonen ordnen und Böden abwischen', 'Organizar la nevera por categorías y limpiar baldas', 'Organizar el refrigerador por categorías y limpiar repisas'), minutes: 15, eqKey: 'task.check_fridge' }] },
  { day: 7, focus: loc('Revisão da semana 1', 'Week 1 review', 'Wochenrückblick 1', 'Revisión semana 1', 'Revisión semana 1'), missions: [{ title: loc('Revisar a organização da semana e manter superfícies livres', 'Review the week’s progress and keep surfaces clear', 'Wochenorganisation prüfen und Flächen frei halten', 'Revisar la organización de la semana y despejar superficies', 'Revisar la organización de la semana y despejar superficies'), minutes: 10 }] },
  { day: 8, focus: loc('Cama e travesseiros', 'Bedding refresh', 'Bettwäsche auffrischen', 'Ropa de cama', 'Ropa de cama'), missions: [{ title: loc('Trocar fronhas, arejar o quarto e arrumar a cama', 'Swap pillowcases, air bedroom, and make the bed', 'Kissenbezüge wechseln, lüften und Bett machen', 'Cambiar fundas, ventilar y hacer la cama', 'Cambiar fundas, ventilar y tender la cama'), minutes: 10, eqKey: 'task.make_beds' }] },
  { day: 9, focus: loc('Potes e tampas', 'Containers & lids', 'Dosen und Deckel', 'Táperes y tapas', 'Toppers y tapas'), missions: [{ title: loc('Parear potes plásticos e reciclar peças sem tampa', 'Match food containers and recycle lidless pieces', 'Vorratsdosen zuordnen und deckellose aussortieren', 'Emparejar táperes y reciclar los que no tienen tapa', 'Emparejar toppers y reciclar los que no tienen tapa'), minutes: 12 }] },
  { day: 10, focus: loc('Bolsa ou mochila do dia a dia', 'Daily bag reset', 'Alltagstasche ordnen', 'Bolso o mochila diaria', 'Bolsa o mochila diaria'), missions: [{ title: loc('Esvaziar bolsa/mochila, jogar papéis e organizar itens', 'Empty everyday bag, toss receipts, and repack essentials', 'Tasche leeren, Belege entsorgen und neu packen', 'Vaciar bolso o mochila y organizar lo imprescindible', 'Vaciar bolsa o mochila y organizar lo indispensable'), minutes: 8 }] },
  { day: 11, focus: loc('Micro-ondas e cafeteira', 'Microwave & coffee spot', 'Mikrowelle & Kaffeeecke', 'Microondas y zona café', 'Microondas y zona café'), missions: [{ title: loc('Limpar o interior do micro-ondas e o cantinho do café', 'Clean microwave interior and coffee station', 'Mikrowelle innen und Kaffeeecke reinigen', 'Limpiar el interior del microondas y el rincón del café', 'Limpiar el interior del microondas y el rincón del café'), minutes: 10, eqKey: 'task.clean_microwave' }] },
  { day: 12, focus: loc('Toalhas dobradas', 'Towels neat', 'Handtücher falten', 'Toallas dobladas', 'Toallas dobladas'), missions: [{ title: loc('Dobrar e empilhar toalhas por tamanho no banheiro ou armário', 'Fold and stack towels neatly by size', 'Handtücher nach Größe falten und stapeln', 'Doblar y apilar las toallas por tamaño', 'Doblar y apilar las toallas por tamaño'), minutes: 10, eqKey: 'task.change_towels' }] },
  { day: 13, focus: loc('Maçanetas e interruptores', 'Handles & switches', 'Griffe & Lichtschalter', 'Pomos e interruptores', 'Manijas e interruptores'), missions: [{ title: loc('Higienizar interruptores de luz e maçanetas da casa', 'Sanitize light switches and door handles', 'Lichtschalter und Türgriffe hygienisch abwischen', 'Desinfectar interruptores y pomos de las puertas', 'Desinfectar apagadores y manijas de las puertas'), minutes: 8 }] },
  { day: 14, focus: loc('Revisão da semana 2', 'Week 2 review', 'Wochenrückblick 2', 'Revisión semana 2', 'Revisión semana 2'), missions: [{ title: loc('Consolidar os novos hábitos e eliminar acúmulos da sala', 'Review week 2 habits and clear living room surfaces', 'Gewohnheiten der 2. Woche festigen und Wohnzimmer ordnen', 'Repasar la semana 2 y despejar el salón', 'Repasar la semana 2 y despejar la sala'), minutes: 12, eqKey: 'task.tidy_living_room' }] },
  { day: 15, focus: loc('Armário de produtos de limpeza', 'Cleaning caddy tidy', 'Putzschrank ordnen', 'Armario de limpieza', 'Clóset de limpieza'), missions: [{ title: loc('Organizar produtos de limpeza e conferir o que falta comprar', 'Organize cleaning supplies and note low stock', 'Putzmittel sortieren und Fehlbestand notieren', 'Ordenar productos de limpieza y anotar faltantes', 'Ordenar productos de limpieza y anotar lo que falta'), minutes: 12 }] },
  { day: 16, focus: loc('Mesa de trabalho ou estudos', 'Desk & cables', 'Schreibtisch & Kabel', 'Escritorio y cables', 'Escritorio y cables'), missions: [{ title: loc('Organizar cabos, canetas e limpar tela/teclado', 'Tidy cables, pens, and wipe screen/keyboard', 'Kabel und Stifte ordnen sowie Bildschirm abwischen', 'Ordenar cables, bolígrafos y limpiar teclado', 'Ordenar cables, plumas y limpiar teclado'), minutes: 12, room: 'office', eqKey: 'task.wipe_desk', alt: { title: loc('Organizar documentos e cadernos em uma pasta única', 'Gather documents and notebooks into one tidy folder', 'Dokumente und Hefte in einem Ordner sammeln', 'Agrupar documentos y libretas en una carpeta', 'Agrupar documentos y libretas en una carpeta'), minutes: 10 } }] },
  { day: 17, focus: loc('Tapetes e cantinhos do chão', 'Rugs & floor corners', 'Teppiche & Ecken', 'Alfombras y rincones', 'Tapetes y rincones'), missions: [{ title: loc('Aspirar ou varrer tapetes e cantinhos da sala', 'Vacuum or sweep rugs and living room corners', 'Teppiche und Ecken im Wohnzimmer saugen/fegen', 'Aspirar o barrer alfombras y esquinas del salón', 'Aspirar o barrer tapetes y esquinas de la sala'), minutes: 12, eqKey: 'task.vacuum_living' }] },
  { day: 18, focus: loc('Prateleira de livros e objetos', 'Bookshelf refresh', 'Bücherregal auffrischen', 'Estantería ordenada', 'Librero ordenado'), missions: [{ title: loc('Tirar o pó de uma estante e alinhar livros', 'Dust one shelf and straighten books', 'Ein Regal abstauben und Bücher ausrichten', 'Quitar el polvo de una estantería y alinear libros', 'Sacudir un librero y alinear los libros'), minutes: 10 }] },
  { day: 19, focus: loc('Box e azulejos do banheiro', 'Shower & tiles', 'Dusche & Fliesen', 'Mampara y azulejos', 'Cancel y azulejos'), missions: [{ title: loc('Lavar box, ralo e cantinhos do banheiro', 'Clean shower glass, drain, and tile corners', 'Duschwand, Abfluss und Fliesen reinigen', 'Limpiar mampara, desagüe y azulejos del baño', 'Limpiar cancel, coladera y azulejos del baño'), minutes: 15, eqKey: 'task.scrub_shower' }] },
  { day: 20, focus: loc('Despensa visível', 'Visible pantry shelves', 'Übersichtliche Vorräte', 'Despensa a la vista', 'Alacena a la vista'), missions: [{ title: loc('Agrupar grãos, massas e temperos na despensa', 'Group grains, pasta, and spices in pantry', 'Vorräte und Gewürze in der Speisekammer gruppieren', 'Agrupar cereales, pastas y especias en la despensa', 'Agrupar granos, pastas y especias en la alacena'), minutes: 15, eqKey: 'task.organize_pantry' }] },
  { day: 21, focus: loc('Revisão da semana 3', 'Week 3 review', 'Wochenrückblick 3', 'Revisión semana 3', 'Revisión semana 3'), missions: [{ title: loc('Conferir pontos que voltaram a acumular e ajustar em 10 min', 'Spot-check clutter hotspots for 10 minutes', 'Unruhige Ecken 10 Minuten lang nachbessern', 'Revisar puntos de acumulación durante 10 minutos', 'Revisar puntos de acumulación durante 10 minutos'), minutes: 10 }] },
  { day: 22, focus: loc('Guarda-roupa funcional', 'Functional closet section', 'Kleiderschrank-Sektion', 'Sección del armario', 'Sección del clóset'), missions: [{ title: loc('Organizar uma prateleira de calças ou malhas', 'Tidy one shelf of pants or knitwear', 'Ein Fach mit Hosen oder Pullovern ordnen', 'Ordenar una balda de pantalones o jerséis', 'Ordenar una repisa de pantalones o suéteres'), minutes: 12, eqKey: 'task.organize_wardrobe' }] },
  { day: 23, focus: loc('Área de serviço leve', 'Calm laundry area', 'Ordentliche Waschküche', 'Lavandería en calma', 'Lavandería en calma'), missions: [{ title: loc('Limpar filtro da máquina e organizar pregadores', 'Clean washer lint/seal and sort clothespins', 'Flusensieb reinigen und Wäscheklammern ordnen', 'Limpiar filtro de lavadora y ordenar pinzas', 'Limpiar filtro de lavadora y ordenar pinzas'), minutes: 10, eqKey: 'task.wash_clothes' }] },
  { day: 24, focus: loc('Farmacinha doméstica', 'Home medicine kit', 'Hausapotheke prüfen', 'Botiquín del hogar', 'Botiquín del hogar'), missions: [{ title: loc('Conferir validades na caixa de remédios e curativos', 'Check expiry dates in first-aid & medicine box', 'Haltbarkeit in der Hausapotheke prüfen', 'Revisar caducidades del botiquín', 'Revisar caducidades del botiquín'), minutes: 10 }] },
  { day: 25, focus: loc('Fogão e exaustor', 'Stovetop & hood wipe', 'Herd & Dunstabzug', 'Placa y campana', 'Estufa y campana'), missions: [{ title: loc('Desengordurar bocas do fogão e frente do exaustor', 'Degrease stovetop burners and range hood front', 'Herdplatten und Dunstabzugshaube entfetten', 'Desengrasar fuegos y frontal de la campana', 'Desengrasar quemadores y frente de la campana'), minutes: 12 }] },
  { day: 26, focus: loc('Cantinho dos pets ou plantas', 'Pets or plants care', 'Haustier- oder Pflanzenecke', 'Rincón de mascotas o plantas', 'Rincón de mascotas o plantas'), missions: [{ title: loc('Higienizar comedouros e brinquedos dos pets', 'Wash pet bowls and tidy pet toys', 'Fressnäpfe reinigen und Spielzeug ordnen', 'Lavar comederos y ordenar juguetes de mascotas', 'Lavar platos y ordenar juguetes de mascotas'), minutes: 10, pets: true, alt: { title: loc('Tirar folhas secas e regar plantas da casa', 'Trim dry leaves and water indoor plants', 'Trockene Blätter entfernen und Pflanzen gießen', 'Retirar hojas secas y regar las plantas', 'Quitar hojas secas y regar las plantas'), minutes: 8, eqKey: 'task.sweep_outdoor' } }] },
  { day: 27, focus: loc('Documentos digitais e físicos', 'Key documents organized', 'Wichtige Dokumente', 'Documentos clave', 'Documentos clave'), missions: [{ title: loc('Guardar documentos importantes em uma pasta identificada', 'File important papers into a labeled folder', 'Wichtige Dokumente in einem beschrifteten Ordner abheften', 'Archivar documentos importantes en una carpeta', 'Archivar documentos importantes en una carpeta'), minutes: 12 }] },
  { day: 28, focus: loc('Janelas e cortinas', 'Windows & sills', 'Fenster & Bänke', 'Ventanas y alféizares', 'Ventanas y repisas'), missions: [{ title: loc('Limpar peitoris de janela e sacudir poeira das cortinas', 'Wipe window sills and shake out curtains', 'Fensterbänke abwischen und Vorhänge ausschütteln', 'Limpiar alféizares y sacudir cortinas', 'Limpiar repisas de ventanas y sacudir cortinas'), minutes: 12 }] },
  { day: 29, focus: loc('Desapego pré-conclusão', 'Pre-finale declutter', 'Kleines Ausmisten', 'Desapego final', 'Depuración final'), missions: [{ title: loc('Separar 5 itens que não usa mais para doar ou reciclar', 'Pick 5 unused items to donate or recycle', '5 ungenutzte Dinge zum Spenden oder Recyceln aussortieren', 'Separar 5 objetos sin uso para donar o reciclar', 'Separar 5 objetos sin uso para donar o reciclar'), minutes: 10 }] },
  { day: 30, focus: loc('Casa leve concluída!', 'Light home celebration!', 'Geschafft: Leichtes Zuhause!', '¡Hogar ligero completado!', '¡Casa ligera completada!'), missions: [{ title: loc('Fazer ronda final pela casa e celebrar os 30 dias!', 'Do a joyful walk-through of your tidy home!', 'Abschlussrunde durch das ordentliche Zuhause drehen!', 'Hacer el repaso final por toda la casa y celebrar', 'Hacer el repaso final por toda la casa y celebrar'), minutes: 10 }, { title: loc('Planejar sua manutenção leve de 15 min para o próximo mês', 'Set your light 15-min upkeep plan for next month', 'Leichten 15-Minuten-Plan für nächsten Monat festlegen', 'Definir tu rutina de mantenimiento para el próximo mes', 'Definir tu rutina de mantenimiento para el próximo mes'), minutes: 5, mandatory: false }] },
]);

// 4. 7 DIAS DE COZINHA IMPECÁVEL (7 days)
const DAYS_7_KITCHEN = buildDays('k7', [
  { day: 1, focus: loc('Pia e escorredor livres', 'Sink & drying rack clear', 'Spüle & Abtropfgestell', 'Fregadero y escurridor', 'Tarja y escurridor'), missions: [{ title: loc('Lavar toda a louça, secar o escorredor e polir a torneira', 'Wash dishes, dry rack, and polish faucet', 'Geschirr spülen, Gestell trocknen, Hahn polieren', 'Fregar platos, secar escurridor y dar brillo al grifo', 'Lavar trastes, secar escurridor y limpiar llave'), minutes: 12, eqKey: 'task.clean_sink' }] },
  { day: 2, focus: loc('Bancada minimalista', 'Minimalist counter', 'Minimalistische Platte', 'Encimera minimalista', 'Barra minimalista'), missions: [{ title: loc('Remover itens parados da bancada e limpar com pano úmido', 'Clear non-daily items off counter and wipe down', 'Arbeitsplatte leeren und feucht abwischen', 'Despejar encimera y pasar un paño húmedo', 'Despejar la barra y pasar un trapo húmedo'), minutes: 10, eqKey: 'task.tidy_counter' }] },
  { day: 3, focus: loc('Fogão e forno sem respingos', 'Spotless stovetop', 'Sauberer Herd', 'Placa impecable', 'Estufa impecable'), missions: [{ title: loc('Limpar grades do fogão e porta do forno ou airfryer', 'Clean stovetop grates and oven/airfryer door', 'Herdroste und Ofen- oder Airfryer-Tür reinigen', 'Limpiar quemadores y puerta del horno o freidora', 'Limpiar parrillas de la estufa y puerta del horno'), minutes: 14 }] },
  { day: 4, focus: loc('Geladeira em dia', 'Fresh fridge check', 'Frischer Kühlschrank', 'Nevera al día', 'Refri al día'), missions: [{ title: loc('Conferir validades, limpar gaveta de legumes e puxadores', 'Check expiry dates, wipe crisper drawer and handles', 'Haltbarkeit prüfen, Gemüsefach und Griffe wischen', 'Revisar caducidades, limpiar cajón de verduras y tiradores', 'Revisar caducidades, limpiar cajón de verduras y jaladeras'), minutes: 12, eqKey: 'task.check_fridge' }] },
  { day: 5, focus: loc('Gaveta de talheres e panos', 'Cutlery & dish towels', 'Besteck & Geschirrtücher', 'Cubiertos y paños', 'Cubiertos y trapos'), missions: [{ title: loc('Limpar divisor de talheres e trocar panos de prato', 'Wipe cutlery tray and swap kitchen towels', 'Besteckkasten auswischen und Geschirrtücher wechseln', 'Limpiar cubertero y cambiar paños de cocina', 'Limpiar organizador de cubiertos y cambiar trapos'), minutes: 10 }] },
  { day: 6, focus: loc('Despensa e lixeira', 'Pantry & trash bin', 'Vorräte & Mülleimer', 'Despensa y cubo', 'Alacena y bote'), missions: [{ title: loc('Agrupar alimentos abertos e higienizar a lixeira da cozinha', 'Group open dry goods and sanitize kitchen bin', 'Angebrochene Vorräte ordnen und Mülleimer reinigen', 'Agrupar alimentos abiertos e higienizar el cubo de basura', 'Agrupar alimentos abiertos e higienizar el bote de basura'), minutes: 12, eqKey: 'task.take_out_trash' }] },
  { day: 7, focus: loc('Chão e acabamento final', 'Kitchen floor & finish', 'Küchenboden & Finale', 'Suelo y toque final', 'Piso y toque final'), missions: [{ title: loc('Varrer e passar pano no chão da cozinha', 'Sweep and mop the kitchen floor', 'Küchenboden fegen und wischen', 'Barrer y fregar el suelo de la cocina', 'Barrer y trapear el piso de la cocina'), minutes: 12, eqKey: 'task.sweep_kitchen' }] },
]);

// 5. 7 DIAS DE GUARDA-ROUPA ORGANIZADO (7 days)
const DAYS_7_WARDROBE = buildDays('w7', [
  { day: 1, focus: loc('Camisetas em dobra vertical', 'Vertical-fold t-shirts', 'T-Shirts vertikal falten', 'Camisetas en vertical', 'Playeras en vertical'), missions: [{ title: loc('Dobrar camisetas em fileira visível na gaveta', 'Fold t-shirts upright so every piece is visible', 'T-Shirts aufrecht gefaltet in der Schublade ordnen', 'Doblar camisetas en vertical para ver todas', 'Doblar playeras en vertical para ver todas'), minutes: 15, eqKey: 'task.organize_wardrobe' }] },
  { day: 2, focus: loc('Cabides e camisas', 'Hangers & shirts', 'Bügel & Hemden', 'Perchas y camisas', 'Ganchos y camisas'), missions: [{ title: loc('Alinhar cabides na mesma direção e agrupar por tipo', 'Face hangers the same way and group by type', 'Kleiderbügel gleich ausrichten und sortieren', 'Alinear perchas en el mismo sentido y agrupar prendas', 'Alinear ganchos en el mismo sentido y agrupar prendas'), minutes: 12 }] },
  { day: 3, focus: loc('Calças, shorts e saias', 'Pants, shorts & skirts', 'Hosen & Röcke', 'Pantalones y faldas', 'Pantalones y faldas'), missions: [{ title: loc('Organizar a prateleira de baixo e separar peças paradas', 'Organize bottoms shelf and set aside unworn items', 'Hosenfach ordnen und ungetragene Teile aussortieren', 'Ordenar pantalones y apartar prendas sin uso', 'Ordenar pantalones y apartar prendas que no usas'), minutes: 14 }] },
  { day: 4, focus: loc('Meias e peças íntimas', 'Socks & intimates', 'Socken & Unterwäsche', 'Calcetines y ropa interior', 'Calcetines y ropa interior'), missions: [{ title: loc('Parear meias, descartar furadas e organizar gaveta íntima', 'Pair socks, discard worn ones, and tidy intimates drawer', 'Socken paaren, kaputte aussortieren, Wäschefach ordnen', 'Emparejar calcetines y ordenar el cajón íntimo', 'Emparejar calcetines y ordenar el cajón interior'), minutes: 12 }] },
  { day: 5, focus: loc('Roupas de cama e banho', 'Linens & towels', 'Bettwäsche & Handtücher', 'Sábanas y toallas', 'Sábanas y toallas'), missions: [{ title: loc('Guardar conjuntos de lençol dentro da própria fronha', 'Store sheet sets tucked inside matching pillowcases', 'Bettwäsche-Sets platzsparend im Kissenbezug verstauen', 'Guardar juegos de sábanas dentro de su funda', 'Guardar juegos de sábanas dentro de su funda'), minutes: 14 }] },
  { day: 6, focus: loc('Acessórios e bolsas', 'Accessories & bags', 'Accessoires & Taschen', 'Accesorios y bolsos', 'Accesorios y bolsas'), missions: [{ title: loc('Organizar cintos, lenços, bonés e bolsas em caixa ou gancho', 'Organize belts, scarves, caps, and bags', 'Gürtel, Schals, Mützen und Taschen ordnen', 'Ordenar cinturones, pañuelos, gorras y bolsos', 'Ordenar cinturones, bufandas, gorras y bolsas'), minutes: 12 }] },
  { day: 7, focus: loc('Sacola de doação pronta', 'Donation bag ready', 'Spendetasche fertigmachen', 'Bolsa de donación lista', 'Bolsa de donación lista'), missions: [{ title: loc('Revisar peças separadas na semana e fechar sacola de doação', 'Review separated clothes and seal donation bag', 'Aussortierte Kleidung prüfen und Spendentasche packen', 'Revisar prendas apartadas y cerrar bolsa de donación', 'Revisar prendas apartadas y cerrar bolsa de donación'), minutes: 10 }] },
]);

// 6. 7 DIAS DE BANHEIRO EM DIA (7 days)
const DAYS_7_BATHROOM = buildDays('b7', [
  { day: 1, focus: loc('Pia e espelho sem manchas', 'Spotless sink & mirror', 'Sauberes Becken & Spiegel', 'Lavabo y espejo limpios', 'Lavabo y espejo limpios'), missions: [{ title: loc('Higienizar pia, torneira e espelho em 6 minutos', 'Wipe bathroom sink, faucet, and mirror in 6 min', 'Waschbecken, Armatur und Spiegel in 6 Min. reinigen', 'Limpiar lavabo, grifo y espejo en 6 min', 'Limpiar lavabo, llave y espejo en 6 min'), minutes: 6, eqKey: 'task.wipe_bathroom_sink' }] },
  { day: 2, focus: loc('Vaso sanitário e lixeira', 'Toilet & bin refresh', 'WC & Mülleimer', 'Inodoro y papelera', 'WC y bote'), missions: [{ title: loc('Higienizar vaso sanitário e esvaziar a lixeira do banheiro', 'Sanitize toilet and empty bathroom bin', 'Toilette reinigen und Bad-Mülleimer leeren', 'Desinfectar inodoro y vaciar papelera del baño', 'Desinfectar WC y vaciar bote del baño'), minutes: 8, eqKey: 'task.clean_toilet' }] },
  { day: 3, focus: loc('Box e ralo limpos', 'Shower glass & drain', 'Duschwand & Abfluss', 'Mampara y desagüe', 'Cancel y coladera'), missions: [{ title: loc('Limpar vidro do box e remover fios do ralo', 'Clean shower glass and clear the drain', 'Duschglas reinigen und Abfluss säubern', 'Limpiar mampara y desagüe de la ducha', 'Limpiar cancel y coladera de la regadera'), minutes: 12, eqKey: 'task.scrub_shower' }] },
  { day: 4, focus: loc('Gaveta de higiene', 'Toiletries drawer', 'Badschublade', 'Cajón de aseo', 'Cajón de aseo'), missions: [{ title: loc('Organizar escovas, pastas e descartar cosméticos vencidos', 'Organize toiletries and discard expired items', 'Pflegeprodukte ordnen und Abgelaufenes entsorgen', 'Ordenar productos de aseo y tirar los caducados', 'Ordenar productos de aseo y tirar los caducados'), minutes: 10 }] },
  { day: 5, focus: loc('Toalhas e tapete', 'Towels & bath mat', 'Handtücher & Badematte', 'Toallas y alfombrilla', 'Toallas y tapete'), missions: [{ title: loc('Trocar toalhas de banho e rosto e sacudir tapete', 'Replace bath/hand towels and shake out bath mat', 'Handtücher wechseln und Badematte ausschütteln', 'Cambiar toallas y sacudir la alfombrilla', 'Cambiar toallas y sacudir el tapete'), minutes: 8, eqKey: 'task.change_towels' }] },
  { day: 6, focus: loc('Azulejos e prateleiras', 'Tiles & shower caddy', 'Fliesen & Duschablage', 'Azulejos y estante', 'Azulejos y repisa'), missions: [{ title: loc('Limpar suporte de shampoos e respingos nos azulejos', 'Wipe shampoo caddy and splash marks on tiles', 'Duschablage und Fliesen abwischen', 'Limpiar estante de ducha y azulejos', 'Limpiar repisa de regadera y azulejos'), minutes: 10 }] },
  { day: 7, focus: loc('Piso e aroma suave', 'Floor & fresh finish', 'Boden & Frische-Finish', 'Suelo y toque fresco', 'Piso y toque fresco'), missions: [{ title: loc('Passar pano úmido no piso do banheiro e conferir estoque de papel', 'Mop bathroom floor and restock toilet paper', 'Badboden wischen und Toilettenpapier auffüllen', 'Fregar el suelo del baño y reponer papel', 'Trapear el piso del baño y reponer papel'), minutes: 8 }] },
]);

// 7. 5 DIAS DE ORGANIZAÇÃO EM 15 MINUTOS (5 days)
const DAYS_5_15MIN = buildDays('m5', [
  { day: 1, focus: loc('15 min na sala', '15 min in living room', '15 Min. im Wohnzimmer', '15 min en el salón', '15 min en la sala'), missions: [{ title: loc('Cronometrar 15 min recolhendo itens e alinhando a sala', 'Set a 15-min timer to clear and straighten the living room', '15-Min.-Timer stellen und das Wohnzimmer ordnen', 'Cronometrar 15 min recogiendo y ordenando el salón', 'Poner 15 min en el reloj recogiendo y ordenando la sala'), minutes: 15, eqKey: 'task.tidy_living_room' }] },
  { day: 2, focus: loc('15 min na cozinha', '15 min in kitchen', '15 Min. in der Küche', '15 min en la cocina', '15 min en la cocina'), missions: [{ title: loc('Sprint de 15 min: pia, bancada e lixo', '15-min sprint: sink, counter, and trash', '15-Min.-Sprint: Spüle, Platte und Müll', 'Sprint de 15 min: fregadero, encimera y basura', 'Sprint de 15 min: tarja, barra y basura'), minutes: 15, eqKey: 'task.tidy_counter' }] },
  { day: 3, focus: loc('15 min no quarto', '15 min in bedroom', '15 Min. im Schlafzimmer', '15 min en el dormitorio', '15 min en la recámara'), missions: [{ title: loc('Cama feita + 1 gaveta ou cadeira zerada em 15 min', 'Make bed + clear one chair or drawer in 15 min', 'Bett machen + einen Stuhl oder eine Schublade in 15 Min.', 'Hacer cama + despejar silla o cajón en 15 min', 'Tender cama + despejar silla o cajón en 15 min'), minutes: 15, eqKey: 'task.make_beds' }] },
  { day: 4, focus: loc('15 min no banheiro e entrada', '15 min bath & entry', '15 Min. Bad & Flur', '15 min baño y entrada', '15 min baño y entrada'), missions: [{ title: loc('Express de 15 min: espelho, pia do banheiro e sapatos da entrada', '15-min express: mirror, vanity, and entry shoes', '15-Min.-Express: Spiegel, Becken und Flurschuhe', 'Exprés 15 min: espejo, lavabo y zapatos de entrada', 'Exprés 15 min: espejo, lavabo y zapatos de entrada'), minutes: 15, eqKey: 'task.wipe_bathroom_sink' }] },
  { day: 5, focus: loc('15 min na papelada ou mesa', '15 min desk or paper', '15 Min. Schreibtisch', '15 min escritorio o papeles', '15 min escritorio o papeles'), missions: [{ title: loc('Organizar mesa de trabalho, contas e chaves em 15 min', 'Tidy desk, mail, and keys in 15 min', 'Schreibtisch, Post und Schlüssel in 15 Min. ordnen', 'Ordenar escritorio, correo y llaves en 15 min', 'Ordenar escritorio, correo y llaves en 15 min'), minutes: 15, eqKey: 'task.wipe_desk' }] },
]);

// 8. 10 DIAS DE DESAPEGO DE OBJETOS (10 days)
const DAYS_10_DECLUTTER = buildDays('d10', [
  { day: 1, focus: loc('Roupas que não servem mais', 'Clothes that no longer fit', 'Kleidung, die nicht mehr passt', 'Ropa que ya no usas', 'Ropa que ya no usas'), missions: [{ title: loc('Separar 3 peças de roupa sem uso há mais de 1 ano', 'Pick 3 clothes unworn for over a year to donate', '3 Kleidungsteile aussortieren, die über 1 Jahr nicht getragen wurden', 'Separar 3 prendas sin usar más de 1 año para donar', 'Separar 3 prendas sin usar más de 1 año para donar'), minutes: 10, eqKey: 'task.organize_wardrobe' }] },
  { day: 2, focus: loc('Canecas e potes sobrando', 'Extra mugs & containers', 'Übrige Tassen & Dosen', 'Tazas y táperes de más', 'Tazas y toppers de más'), missions: [{ title: loc('Desapegar de canecas lascadas ou potes sem par', 'Let go of chipped mugs or mismatched food containers', 'Angeschlagene Tassen und einzelne Dosen aussortieren', 'Desprenderse de tazas dañadas o táperes sin tapa', 'Deshacerse de tazas despostilladas o toppers sin tapa'), minutes: 10 }] },
  { day: 3, focus: loc('Cabos antigos e eletrônicos', 'Old cables & gadgets', 'Alte Kabel & Elektronik', 'Cables antiguos y aparatos', 'Cables viejos y aparatos'), missions: [{ title: loc('Separar carregadores de aparelhos antigos para descarte correto', 'Gather obsolete cables/chargers for e-waste recycling', 'Veraltete Kabel und Ladegeräte fürs Recycling sammeln', 'Separar cables obsoletos para punto limpio', 'Separar cables obsoletos para reciclaje electrónico'), minutes: 10 }] },
  { day: 4, focus: loc('Revistas, panfletos e caixas vazias', 'Old magazines & empty boxes', 'Alte Zeitschriften & Kartons', 'Revistas y cajas vacías', 'Revistas y cajas vacías'), missions: [{ title: loc('Reciclar caixas de papelão guardadas sem utilidade', 'Recycle empty product boxes taking up closet space', 'Leere Produktkartons aus Schränken recyceln', 'Reciclar cajas vacías guardadas sin uso', 'Reciclar cajas vacías guardadas sin uso'), minutes: 8 }] },
  { day: 5, focus: loc('Amostras e frascos no banheiro', 'Bathroom samples & minis', 'Bad-Proben & Fläschchen', 'Muestras y botes del baño', 'Muestras y envases del baño'), missions: [{ title: loc('Descartar amostras vencidas e escovas antigas no banheiro', 'Toss expired samples and worn brushes in bathroom', 'Abgelaufene Proben und alte Bürsten im Bad entsorgen', 'Tirar muestras caducadas y cepillos viejos del baño', 'Tirar muestras caducadas y cepillos viejos del baño'), minutes: 9 }] },
  { day: 6, focus: loc('Livros já lidos para compartilhar', 'Books ready to share', 'Bücher zum Weitergeben', 'Libros para compartir', 'Libros para compartir'), missions: [{ title: loc('Escolher 2 livros já lidos para doar ou presentear', 'Pick 2 already-read books to donate or gift', '2 gelesene Bücher zum Verschenken oder Spenden wählen', 'Elegir 2 libros ya leídos para donar o regalar', 'Elegir 2 libros ya leídos para donar o regalar'), minutes: 10 }] },
  { day: 7, focus: loc('Bolsas, sacolas e brindes', 'Totes & promo bags', 'Stoffbeutel & Taschen', 'Bolsas y regalos promocionales', 'Bolsas y promocionales'), missions: [{ title: loc('Ficar apenas com as sacolas reutilizáveis que cabem em 1 dobra', 'Keep only reusable bags that fit neatly in one pouch', 'Nur so viele Stoffbeutel behalten, wie in eine Tasche passen', 'Quedarse solo con las bolsas reutilizables necesarias', 'Quedarse solo con las bolsas reutilizables necesarias'), minutes: 8 }] },
  { day: 8, focus: loc('Canetas secas e papéis velhos', 'Dried pens & old notes', 'Alte Stifte & Notizen', 'Bolis secos y notas viejas', 'Plumas secas y notas viejas'), missions: [{ title: loc('Testar canetas e descartar as que falham e papéis antigos', 'Test pens, toss dry ones, and recycle old notes', 'Stifte testen, leere wegwerfen, alte Notizen recyceln', 'Probar bolígrafos y tirar los secos y notas antiguas', 'Probar plumas y tirar las secas y notas viejas'), minutes: 10 }] },
  { day: 9, focus: loc('Roupas de cama/banho gastas', 'Worn linens & towels', 'Alte Tücher & Laken', 'Ropa blanca gastada', 'Blancos desgastados'), missions: [{ title: loc('Transformar toalha velha em pano de chão ou doar para abrigo pet', 'Repurpose worn towels into rags or donate to a shelter', 'Alte Handtücher als Putzlappen nutzen oder Tierheim spenden', 'Reutilizar toallas viejas como trapos o donarlas', 'Reusar toallas viejas como trapos o donarlas'), minutes: 10 }] },
  { day: 10, focus: loc('Entrega das doações', 'Deliver donations', 'Spenden abgeben', 'Entregar donaciones', 'Entregar donaciones'), missions: [{ title: loc('Colocar a sacola de doação perto da porta ou entregar hoje', 'Move donation bag by the front door or drop it off today', 'Spendentüte an die Tür stellen oder heute abgeben', 'Dejar la bolsa de donación junto a la puerta o entregarla hoy', 'Dejar la bolsa de donación junto a la puerta o entregarla hoy'), minutes: 10 }] },
]);

// 9. DESAFIO FAMILIAR SEMANAL (Collective Demo)
const DAYS_7_FAMILY = buildDays('fam7', [
  { day: 1, focus: loc('Abertura em equipe', 'Team kickoff', 'Team-Auftakt', 'Inicio en equipo', 'Inicio en equipo'), missions: [{ title: loc('Cada membro assume 1 tarefa rápida hoje (Modo demonstração)', 'Each member takes 1 quick task today (Demo mode)', 'Jedes Mitglied übernimmt heute 1 kurze Aufgabe (Demo)', 'Cada miembro asume 1 tarea rápida hoy (Demo)', 'Cada miembro toma 1 tarea rápida hoy (Demo)'), minutes: 10 }] },
  { day: 2, focus: loc('Cozinha colaborativa', 'Team kitchen', 'Gemeinsame Küche', 'Cocina colaborativa', 'Cocina en equipo'), missions: [{ title: loc('Alguém tira o lixo e alguém organiza a bancada', 'One takes out trash while another clears the counter', 'Einer bringt den Müll raus, einer räumt die Platte', 'Uno saca la basura y otro ordena la encimera', 'Uno saca la basura y otro ordena la barra'), minutes: 10, eqKey: 'task.tidy_counter' }] },
  { day: 3, focus: loc('Sala compartilhada', 'Shared living room', 'Gemeinsames Wohnzimmer', 'Salón compartido', 'Sala compartida'), missions: [{ title: loc('Rodada de 5 min em família para guardar objetos da sala', '5-minute family pickup in the living room', '5-Minuten-Familienrunde im Wohnzimmer', 'Ronda familiar de 5 min ordenando el salón', 'Ronda familiar de 5 min ordenando la sala'), minutes: 8, eqKey: 'task.tidy_living_room' }] },
  { day: 4, focus: loc('Quartos em ordem', 'Tidy bedrooms', 'Ordentliche Schlafzimmer', 'Dormitorios en orden', 'Recámaras en orden'), missions: [{ title: loc('Cada pessoa arruma a própria cama ao levantar', 'Everyone makes their own bed after waking up', 'Jeder macht morgens sein eigenes Bett', 'Cada persona hace su cama al levantarse', 'Cada persona tiende su cama al levantarse'), minutes: 5, eqKey: 'task.make_beds' }] },
  { day: 5, focus: loc('Cesto de roupas', 'Laundry teamwork', 'Wäsche-Teamwork', 'Colada en equipo', 'Lavandería en equipo'), missions: [{ title: loc('Separar e dobrar as roupas limpas juntos', 'Sort and fold clean clothes together', 'Saubere Wäsche gemeinsam falten', 'Doblar y guardar la ropa limpia juntos', 'Doblar y guardar la ropa limpia juntos'), minutes: 12, eqKey: 'task.fold_laundry' }] },
  { day: 6, focus: loc('Preparo do fim de semana', 'Weekend prep', 'Wochenend-Vorbereitung', 'Preparar fin de semana', 'Preparar fin de semana'), missions: [{ title: loc('Conferir itens de limpeza e geladeira juntos', 'Check cleaning supplies and fridge together', 'Putzmittel und Kühlschrank gemeinsam prüfen', 'Revisar productos de limpieza y nevera juntos', 'Revisar productos de limpieza y refri juntos'), minutes: 10, eqKey: 'task.check_fridge' }] },
  { day: 7, focus: loc('Celebração em família', 'Family celebration', 'Familienfeier', 'Celebración en familia', 'Celebración en familia'), missions: [{ title: loc('Revisar a conquista semanal e escolher uma recompensa em casa', 'Review weekly progress and enjoy your family reward', 'Wochenerfolg feiern und gemeinsame Belohnung genießen', 'Celebrar el logro semanal en familia', 'Celebrar el logro semanal en familia'), minutes: 10 }] },
]);

// 10. DESAFIO SEMANAL DA COMUNIDADE (Collective Demo)
const DAYS_5_COMMUNITY = buildDays('com5', [
  { day: 1, focus: loc('Dia 1 · Pia limpa à noite', 'Day 1 · Evening sink reset', 'Tag 1 · Abends leere Spüle', 'Día 1 · Fregadero limpio', 'Día 1 · Tarja limpia'), missions: [{ title: loc('Deixar a pia da cozinha limpa antes de dormir (Comunidade Demo)', 'Leave the kitchen sink clean before bed (Community Demo)', 'Küchenspüle vor dem Schlafen leeren (Community-Demo)', 'Dejar el fregadero limpio antes de dormir (Demo)', 'Dejar la tarja limpia antes de dormir (Demo)'), minutes: 8, eqKey: 'task.clean_sink' }] },
  { day: 2, focus: loc('Dia 2 · 5 min na entrada', 'Day 2 · 5-min entryway', 'Tag 2 · 5 Min. Flur', 'Día 2 · 5 min en la entrada', 'Día 2 · 5 min en la entrada'), missions: [{ title: loc('Deixar a entrada da casa livre e acolhedora', 'Keep your entryway clear and welcoming', 'Eingangsbereich frei und einladend halten', 'Dejar la entrada despejada y acogedora', 'Dejar la entrada despejada y acogedora'), minutes: 6 }] },
  { day: 3, focus: loc('Dia 3 · Cama arrumada', 'Day 3 · Bed made early', 'Tag 3 · Bett gemacht', 'Día 3 · Cama hecha', 'Día 3 · Cama tendida'), missions: [{ title: loc('Arrumar a cama logo pela manhã', 'Make your bed right in the morning', 'Bett direkt am Morgen machen', 'Hacer la cama por la mañana', 'Tender la cama por la mañana'), minutes: 5, eqKey: 'task.make_beds' }] },
  { day: 4, focus: loc('Dia 4 · Mesa livre', 'Day 4 · Clear table', 'Tag 4 · Freier Tisch', 'Día 4 · Mesa despejada', 'Día 4 · Mesa despejada'), missions: [{ title: loc('Manter a mesa principal livre de papéis hoje', 'Keep your main table free of clutter today', 'Haupttisch heute frei von Papieren halten', 'Mantener la mesa principal despejada hoy', 'Mantener la mesa principal despejada hoy'), minutes: 8 }] },
  { day: 5, focus: loc('Dia 5 · Fechamento coletivo', 'Day 5 · Community wrap-up', 'Tag 5 · Gemeinsamer Abschluss', 'Día 5 · Cierre colectivo', 'Día 5 · Cierre colectivo'), missions: [{ title: loc('Concluir uma micro-organização de 10 minutos e celebrar constância', 'Finish a 10-minute tidy sprint and celebrate consistency', '10-Minuten-Ordnungssprint abschließen und Dranbleiben feiern', 'Completar un sprint de 10 min y celebrar la constancia', 'Completar un sprint de 10 min y celebrar la constancia'), minutes: 10 }] },
]);

export const INITIAL_CHALLENGE_TEMPLATES: ChallengeTemplate[] = [
  {
    id: 'ch-7-days',
    slug: '7-dias-casa-organizada',
    title: loc(
      '7 dias de casa organizada',
      '7 Days to an Organized Home',
      '7 Tage organisiertes Zuhause',
      '7 días de casa organizada',
      '7 días de casa organizada'
    ),
    description: loc(
      'Uma semana inteira de pequenas vitórias práticas para destravar sua rotina.',
      'A full week of light, practical wins to kick-start your home routine.',
      'Eine ganze Woche voller kleiner Erfolge für mehr Leichtigkeit.',
      'Una semana entera de pequeñas victorias prácticas para tu hogar.',
      'Una semana entera de pequeñas victorias prácticas para tu casa.'
    ),
    durationDays: 7,
    difficulty: 'easy',
    estimatedDailyMinutes: 10,
    xpReward: 300,
    badgeId: 'b-ch-home7',
    illustrationId: 'house_7',
    accent: 'sage',
    isActive: true,
    isCollective: false,
    isDemoOnly: false,
    version: 1,
    days: DAYS_7_HOUSE,
  },
  {
    id: 'ch-15-clutter',
    slug: '15-dias-sem-acumular-bagunca',
    title: loc(
      '15 dias sem acumular bagunça',
      '15 Days Clutter-Free',
      '15 Tage ohne Chaos-Stau',
      '15 días sin acumular desorden',
      '15 días sin acumular desorden'
    ),
    description: loc(
      'Micro-hábitos diários para impedir que objetos se acumulem nas áreas comuns.',
      'Daily micro-habits to stop clutter before it piles up in shared spaces.',
      'Tägliche Mikro-Gewohnheiten gegen Unordnung in Wohnbereichen.',
      'Microhábitos diarios para evitar que el desorden se acumule.',
      'Microhábitos diarios para evitar que el desorden se acumule.'
    ),
    durationDays: 15,
    difficulty: 'medium',
    estimatedDailyMinutes: 10,
    xpReward: 550,
    badgeId: 'b-org-extra',
    illustrationId: 'clutter_15',
    accent: 'peach',
    isActive: true,
    isCollective: false,
    isDemoOnly: false,
    version: 1,
    days: DAYS_15_CLUTTER,
  },
  {
    id: 'ch-30-days',
    slug: '30-dias-de-organizacao',
    title: loc(
      '30 dias de organização',
      '30-Day Home Organization',
      '30 Tage Hausorganisation',
      '30 días de organización',
      '30 días de organización'
    ),
    description: loc(
      'Um plano guiado de 30 dias com missões únicas para transformar a casa sem exaustão.',
      'A guided 30-day plan with unique daily missions to transform your home calmly.',
      'Ein 30-Tage-Plan mit täglichen Missionen für ein ruhiges Zuhause.',
      'Un plan guiado de 30 días con misiones únicas para transformar tu hogar.',
      'Un plan guiado de 30 días con misiones únicas para transformar tu casa.'
    ),
    durationDays: 30,
    difficulty: 'medium',
    estimatedDailyMinutes: 12,
    xpReward: 1500,
    badgeId: 'b-ch-home30',
    illustrationId: 'organize_30',
    accent: 'peach',
    isActive: true,
    isCollective: false,
    isDemoOnly: false,
    version: 1,
    days: DAYS_30_ORGANIZE,
  },
  {
    id: 'ch-kitchen',
    slug: '7-dias-cozinha-impecavel',
    title: loc(
      '7 dias de cozinha impecável',
      '7 Days Sparkling Kitchen',
      '7 Tage makellose Küche',
      '7 días de cocina impecable',
      '7 días de cocina impecable'
    ),
    description: loc(
      'Pia limpa, bancada livre, fogão cuidado e geladeira organizada passo a passo.',
      'Clear sink, tidy counters, spotless stove, and an organized fridge step by step.',
      'Saubere Spüle, freie Arbeitsfläche, Herd und Kühlschrank Schritt für Schritt.',
      'Fregadero limpio, encimera despejada, placa y nevera paso a paso.',
      'Tarja limpia, barra despejada, estufa y refrigerador paso a paso.'
    ),
    durationDays: 7,
    difficulty: 'easy',
    estimatedDailyMinutes: 12,
    xpReward: 250,
    badgeId: 'b-kitchen',
    illustrationId: 'kitchen_7',
    accent: 'sage',
    isActive: true,
    isCollective: false,
    isDemoOnly: false,
    version: 1,
    days: DAYS_7_KITCHEN,
  },
  {
    id: 'ch-wardrobe',
    slug: '7-dias-guarda-roupa-organizado',
    title: loc(
      '7 dias de guarda-roupa organizado',
      '7 Days Organized Wardrobe',
      '7 Tage geordneter Kleiderschrank',
      '7 días de armario organizado',
      '7 días de clóset organizado'
    ),
    description: loc(
      'Organize gavetas, cabides e roupas sem pressa, uma categoria por dia.',
      'Organize drawers, hangers, and outfits calmly, one category per day.',
      'Schubladen, Bügel und Kleidung entspannt Kategorie für Kategorie ordnen.',
      'Organiza cajones, perchas y prendas sin prisas, una categoría al día.',
      'Organiza cajones, ganchos y ropa sin prisas, una categoría al día.'
    ),
    durationDays: 7,
    difficulty: 'medium',
    estimatedDailyMinutes: 14,
    xpReward: 280,
    badgeId: 'b-bedroom',
    illustrationId: 'wardrobe_7',
    accent: 'peach',
    isActive: true,
    isCollective: false,
    isDemoOnly: false,
    version: 1,
    days: DAYS_7_WARDROBE,
  },
  {
    id: 'ch-bathroom',
    slug: '7-dias-banheiro-em-dia',
    title: loc(
      '7 dias de banheiro em dia',
      '7 Days Fresh Bathroom',
      '7 Tage frisches Badezimmer',
      '7 días de baño al día',
      '7 días de baño al día'
    ),
    description: loc(
      'Cuidados rápidos de poucos minutos para manter o banheiro sempre leve e fresco.',
      'Quick daily care routines to keep your bathroom effortlessly fresh.',
      'Kurze Pflege-Routinen für ein stets frisches Badezimmer.',
      'Cuidados rápidos de pocos minutos para mantener el baño siempre fresco.',
      'Cuidados rápidos de pocos minutos para mantener el baño siempre fresco.'
    ),
    durationDays: 7,
    difficulty: 'easy',
    estimatedDailyMinutes: 10,
    xpReward: 220,
    badgeId: 'b-bathroom',
    illustrationId: 'bathroom_7',
    accent: 'sage',
    isActive: true,
    isCollective: false,
    isDemoOnly: false,
    version: 1,
    days: DAYS_7_BATHROOM,
  },
  {
    id: 'ch-15min',
    slug: '5-dias-organizacao-em-15-minutos',
    title: loc(
      '5 dias de organização em 15 minutos',
      '5 Days of 15-Minute Tidy',
      '5 Tage Ordnung in 15 Minuten',
      '5 días de orden en 15 minutos',
      '5 días de orden en 15 minutos'
    ),
    description: loc(
      'Sprints cronometrados de 15 minutos em um cômodo por dia para dias corridos.',
      'Focused 15-minute sprints in one room per day for busy schedules.',
      'Fokussierte 15-Minuten-Sprints pro Raum für volle Tage.',
      'Sprints de 15 minutos en una estancia al día para jornadas ajetreadas.',
      'Sprints de 15 minutos en un cuarto al día para días ocupados.'
    ),
    durationDays: 5,
    difficulty: 'easy',
    estimatedDailyMinutes: 15,
    xpReward: 200,
    badgeId: 'b-fast15',
    illustrationId: 'fast_15',
    accent: 'peach',
    isActive: true,
    isCollective: false,
    isDemoOnly: false,
    version: 1,
    days: DAYS_5_15MIN,
  },
  {
    id: 'ch-declutter',
    slug: '10-dias-desapego-de-objetos',
    title: loc(
      '10 dias de desapego de objetos',
      '10 Days Mindful Declutter',
      '10 Tage bewusstes Ausmisten',
      '10 días de desapego de objetos',
      '10 días de desapego de objetos'
    ),
    description: loc(
      'Libere espaço real separando itens sem uso para doação ou descarte consciente.',
      'Free up real space by parting with unused items for donation or recycling.',
      'Schaffe Platz, indem du Ungenutztes zum Spenden oder Recyceln aussortierst.',
      'Libera espacio real apartando objetos sin uso para donar o reciclar.',
      'Libera espacio real apartando objetos sin uso para donar o reciclar.'
    ),
    durationDays: 10,
    difficulty: 'medium',
    estimatedDailyMinutes: 10,
    xpReward: 350,
    badgeId: 'b-declutter',
    illustrationId: 'declutter_10',
    accent: 'sage',
    isActive: true,
    isCollective: false,
    isDemoOnly: false,
    version: 1,
    days: DAYS_10_DECLUTTER,
  },
  {
    id: 'ch-family',
    slug: 'desafio-familiar-semanal',
    title: loc(
      'Desafio familiar semanal',
      'Weekly Family Challenge',
      'Wöchentliche Familien-Challenge',
      'Reto familiar semanal',
      'Reto familiar semanal'
    ),
    description: loc(
      'Casa brilhando em equipe com tarefas divididas entre todos (Demonstração local).',
      'Teamwork at home with shared chores across family members (Local demo).',
      'Teamwork zu Hause mit aufgeteilten Aufgaben (Lokale Demo).',
      'Casa reluciente en equipo con tareas compartidas (Demostración local).',
      'Casa reluciente en equipo con tareas compartidas (Demostración local).'
    ),
    durationDays: 7,
    difficulty: 'easy',
    estimatedDailyMinutes: 10,
    xpReward: 400,
    badgeId: 'b-family',
    illustrationId: 'family_week',
    accent: 'peach',
    isActive: true,
    isCollective: true,
    isDemoOnly: true,
    version: 1,
    days: DAYS_7_FAMILY,
  },
  {
    id: 'ch-community',
    slug: 'desafio-semanal-comunidade',
    title: loc(
      'Desafio semanal da comunidade',
      'Weekly Community Challenge',
      'Wöchentliche Community-Challenge',
      'Reto semanal de la comunidad',
      'Reto semanal de la comunidad'
    ),
    description: loc(
      'Meta coletiva de 5 dias de micro-rotinas leves (Demonstração até sincronização real).',
      'Collective 5-day light habit goal (Demo until live multi-user sync).',
      'Gemeinsames 5-Tage-Ziel (Demo bis zur Live-Synchronisierung).',
      'Meta colectiva de 5 días de hábitos ligeros (Demo hasta sincronización real).',
      'Meta colectiva de 5 días de hábitos ligeros (Demo hasta sincronización real).'
    ),
    durationDays: 5,
    difficulty: 'easy',
    estimatedDailyMinutes: 8,
    xpReward: 300,
    badgeId: 'b-community',
    illustrationId: 'community_week',
    accent: 'sage',
    isActive: true,
    isCollective: true,
    isDemoOnly: true,
    version: 1,
    days: DAYS_5_COMMUNITY,
  },
];
