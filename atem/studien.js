// Atem – Sicherheit und Studienlage
//
// Grundsatz: Jede Aussage hier steht auf einer genannten Studie, und Gegenbefunde
// stehen daneben. Wo die Datenlage dünn ist, sagt die App das.

// quelle 'offiziell' = Ausschlüsse aus FAQ und Lehrmaterial der Wim-Hof-Methode
// quelle 'app'       = zusätzliche Vorsicht, die diese App ergänzt
const SICHERHEIT = [
  { id: 'schwanger', text: 'Schwangerschaft', quelle: 'offiziell' },
  { id: 'epilepsie', text: 'Epilepsie oder Krampfanfälle', quelle: 'offiziell' },
  { id: 'herz',      text: 'Herzerkrankung, Angina, Herzschwäche oder früherer Schlaganfall', quelle: 'offiziell' },
  { id: 'blutdruck', text: 'Bluthochdruck', quelle: 'offiziell' },
  { id: 'niere',     text: 'Nierenversagen, Raynaud-Syndrom Typ II oder Kälteurtikaria', quelle: 'offiziell' },
  { id: 'op',        text: 'Kürzlich operiert', quelle: 'offiziell' },
  { id: 'psyche',    text: 'Psychose, Schizophrenie, bipolare oder dissoziative Störung', quelle: 'offiziell' },
  { id: 'panik',     text: 'Panikattacken oder häufige Ohnmacht', quelle: 'app' },
  { id: 'gefaess',   text: 'Aneurysma oder schwere Lungenerkrankung', quelle: 'app' },
];

const BELEG = {
  3: { name: 'Gut untersucht', text: 'Mehrere kontrollierte Studien oder Meta-Analysen' },
  2: { name: 'Erste gute Hinweise', text: 'Einzelne oder kleine kontrollierte Studien' },
  1: { name: 'Noch dünn', text: 'Wenige Daten oder widersprüchliche Ergebnisse' },
};

const BEFUNDE = {
  whm: {
    fazit: 'Direkt nach dem Üben fühlen sich viele wacher und klarer, und im Labor dämpft die Methode Entzündungen. Ob daraus langfristig Gesundheit wird, ist offen.',
    dafuer: [
      ['404 gesunde Erwachsene übten 29 Tage die Wim-Hof-Methode mit Kälte oder meditierten. Die Wim-Hof-Gruppen berichteten direkt nach dem Üben mehr Energie, Klarheit und Stressbewältigung.', 'fox2025'],
      ['12 Freiwillige trainierten 10 Tage Atmung, Kälte und Meditation. Nach einer Endotoxin-Injektion hatten sie mehr Adrenalin, weniger Entzündungsbotenstoffe und weniger Grippesymptome als 12 Untrainierte.', 'kox2014'],
      ['Eine Folgestudie führte den Adrenalinanstieg auf die Atemübung zurück. Kälte allein änderte wenig, beides zusammen dämpfte die Entzündung am stärksten.', 'zwaag2022'],
    ],
    dagegen: [
      ['Nach den 29 Tagen gab es zwischen Wim Hof und Meditation kaum bleibende Unterschiede. Der Vorteil zeigte sich vor allem direkt nach dem Üben.', 'fox2025'],
      ['15 Tage tägliches Üben veränderten bei 42 Teilnehmenden weder Blutdruck noch Herzratenvariabilität noch Stress.', 'ketelhut2023'],
      ['Bei 84 belasteten Frauen sanken Stress und depressive Symptome, mit langsamer Atmung und warmen Duschen aber genauso stark. Nur das Grübeln nahm mit Wim Hof stärker ab.', 'blades2024'],
      ['Eine systematische Übersicht fand acht kleine Studien. Sie nennt die Ergebnisse zur Entzündung vielversprechend, die Qualität der Studien aber sehr niedrig.', 'almahayni2024'],
    ],
  },
  seufzen: {
    fazit: 'Fünf Minuten am Tag hoben die Stimmung stärker als gleich lange Meditation. Bisher ist das eine einzelne Studie.',
    dafuer: [['Einen Monat lang täglich fünf Minuten: Die Atemübungen verbesserten die Stimmung mehr als Achtsamkeit, am deutlichsten das zyklische Seufzen. Auch die Atemfrequenz sank.', 'balban2023'],
      ['Die Teilnehmenden übten im Schnitt an rund 20 von 28 Tagen. Du musst also nicht perfekt sein.', 'balban2023']],
    dagegen: [['Eine größere Wiederholung der Studie steht noch aus.', null]],
  },
  resonanz: {
    fazit: 'Senkt den oberen Blutdruckwert kurzfristig und erhöht die Herzratenvariabilität während des Übens. Gegen Stress ist die Lage gemischt.',
    dafuer: [
      ['31 Studien mit 1.133 Personen: Langsames Atmen senkte unmittelbar den systolischen Blutdruck und veränderte die Herzratenvariabilität.', 'shao2024'],
      ['Zwölf Studien mit 785 Personen: Atemarbeit insgesamt senkte Stress leicht bis mittel.', 'fincham2023meta'],
      ['Zwölf Wochen langsames Atmen senkten bei 100 Personen die Angstwerte. Ob das Ausatmen länger war als das Einatmen, machte keinen deutlichen Unterschied.', 'birdee2023'],
    ],
    dagegen: [['In einer Studie mit 400 Personen half Atmen mit 5,5 Zügen pro Minute nicht mehr als ein Placebo mit 12 Zügen. Beide Gruppen verbesserten sich.', 'fincham2023placebo'],
      ['Nach den zwölf Wochen war die Herzratenvariabilität unverändert.', 'birdee2023']],
  },
  box: {
    fazit: 'Beliebt und leicht zu lernen, aber kaum einzeln untersucht. Gut, um sich zu sammeln.',
    dafuer: [['In der Stanford-Studie verbesserte auch Box-Atmung die Stimmung, das zyklische Seufzen aber stärker.', 'balban2023']],
    dagegen: [['Eigene große Studien nur zur Box-Atmung fehlen.', null]],
  },
  achtsamkeit: {
    fazit: 'Die am breitesten untersuchte Methode hier. Schon fünf bis zehn Minuten am Tag senken Stress messbar, auch per App.',
    dafuer: [
      ['1.458 Beschäftigte: Digitale Meditation senkte Stress nach acht Wochen deutlich gegenüber einer Warteliste. Wer 5 bis 10 Minuten am Tag übte, hatte mehr davon als bei unter 5 Minuten.', 'jama2025'],
      ['138 Hochschulbeschäftigte: Mit 10 Minuten App-Meditation am Tag sanken Stress und Grübeln im Alltag schon nach zwei Wochen und blieben bis Woche acht niedriger.', 'headspace2025'],
    ],
    dagegen: [['18 Monate Meditation bremsten die Zellalterung nicht, gemessen an der Telomerlänge in einer Studie mit 137 Menschen ab 65.', 'agewell2025']],
  },
  bodyscan: {
    fazit: 'Kurze geführte Tiefenentspannung verbessert Wohlbefinden und Cortisolverlauf ein wenig. Die Effekte sind klein.',
    dafuer: [['Zwei Monate Yoga Nidra: Regelmäßiges Üben ging mit weniger Cortisol und einem günstigeren Tagesverlauf einher. Schon 11 Minuten verbesserten das Befinden gegenüber einer Warteliste.', 'moszeik2025']],
    dagegen: [['Die Effekte waren sehr klein. Gegenüber Musikhören besserten sich durch die Kurzform nur depressive Symptome etwas.', 'moszeik2025']],
  },
  metta: {
    fazit: 'Gut für Wärme und Milde. Die bekannte Anti-Aging-Schlagzeile steht auf dünnem Eis.',
    dafuer: [['In einer Studie mit 142 Personen verkürzten sich die Telomere über zwölf Wochen in der Metta-Gruppe nicht deutlich, mit Achtsamkeit oder ohne Übung schon.', 'lenguyen2019']],
    dagegen: [['Andere Forschende haben genau diese Studie öffentlich angezweifelt: Außergewöhnliche Behauptungen brauchen überzeugende Belege.', 'friedman2020'],
      ['Die längere Age-Well-Studie über 18 Monate fand durch Meditation keinen Schutz der Telomere.', 'agewell2025']],
  },
};

const LONGEVITY = [
  ['Keine Atem- oder Meditationstechnik verlängert nachweislich das Leben.', 'Dazu gibt es keine Studie, die das zeigt. Wer etwas anderes verspricht, verkauft etwas.'],
  ['Der plausibelste Hebel ist der Blutdruck.', 'Hoher Blutdruck gehört zu den wichtigsten vermeidbaren Risiken. Langsames Atmen senkt ihn kurzfristig, wie dauerhaft, ist offen. Es ersetzt keine Behandlung.'],
  ['Weniger Stress und besserer Schlaf helfen indirekt.', 'Du triffst bessere Entscheidungen, bewegst dich mehr und erholst dich besser.'],
  ['Regelmäßigkeit schlägt Intensität.', 'Die Studien arbeiten mit 5 bis 11 Minuten am Tag über Wochen, nicht mit langen Einzelsitzungen.'],
];

const QUELLEN = {
  fox2025:       ['Fox, Biddell & King 2025', 'Scientific Reports', 'https://www.nature.com/articles/s41598-025-29187-9'],
  kox2014:       ['Kox u. a. 2014', 'PNAS', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4034215/'],
  zwaag2022:     ['Zwaag u. a. 2022', 'Psychosomatic Medicine', 'https://pubmed.ncbi.nlm.nih.gov/35213875/'],
  ketelhut2023:  ['Ketelhut u. a. 2023', 'Scientific Reports', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10579249/'],
  blades2024:    ['Blades u. a. 2024', 'Compr. Psychoneuroendocrinology', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11599992/'],
  almahayni2024: ['Almahayni & Hammond 2024', 'PLOS ONE', 'https://pubmed.ncbi.nlm.nih.gov/38478473/'],
  balban2023:    ['Balban u. a. 2023', 'Cell Reports Medicine', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9873947/'],
  shao2024:      ['Shao u. a. 2024', 'Mindfulness', 'https://link.springer.com/article/10.1007/s12671-023-02294-2'],
  fincham2023meta:    ['Fincham u. a. 2023', 'Scientific Reports, Meta-Analyse', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9828383/'],
  fincham2023placebo: ['Fincham u. a. 2023', 'Scientific Reports, Placebo-Studie', 'https://www.nature.com/articles/s41598-023-49279-8'],
  birdee2023:    ['Birdee u. a. 2023', 'Complementary Therapies in Medicine', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10395759/'],
  jama2025:      ['Radin u. a. 2025', 'JAMA Network Open', 'https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2829186'],
  headspace2025: ['Zawadzki u. a. 2025', 'Annals of Behavioral Medicine', 'https://pubmed.ncbi.nlm.nih.gov/40257119/'],
  moszeik2025:   ['Moszeik u. a. 2025', 'Stress and Health', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12080877/'],
  lenguyen2019:  ['Le Nguyen u. a. 2019', 'Psychoneuroendocrinology', 'https://pubmed.ncbi.nlm.nih.gov/31185369/'],
  friedman2020:  ['Friedman u. a. 2020', 'Psychoneuroendocrinology', 'https://pubmed.ncbi.nlm.nih.gov/31455579/'],
  agewell2025:   ['Kaliman u. a. 2025', 'Biological Psychiatry: GOS', 'https://discovery.ucl.ac.uk/id/eprint/10207469/'],
};
