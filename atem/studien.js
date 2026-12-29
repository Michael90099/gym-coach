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
    fazit: 'Spürbare Kurzzeiteffekte auf Energie und Stress, eindrucksvolle Laborbefunde zum Immunsystem. Ob daraus langfristig Gesundheit wird, ist offen.',
    dafuer: [
      ['404 gesunde Erwachsene übten 29 Tage die Wim-Hof-Methode mit Kälte oder meditierten. Die Wim-Hof-Gruppen berichteten direkt nach dem Üben mehr Energie, Klarheit und Stressbewältigung.', 'fox2025'],
      ['Trainierte Männer schütteten nach einer Endotoxin-Injektion mehr Adrenalin aus, zeigten weniger Entzündungsbotenstoffe und weniger Grippesymptome.', 'kox2014'],
      ['Eine Folgestudie führte den Adrenalinanstieg auf die Atemübung zurück. Kälte allein änderte wenig, beides zusammen dämpfte die Entzündung am stärksten.', 'zwaag2022'],
    ],
    dagegen: [
      ['15 Tage tägliches Üben veränderten bei jungen Männern weder Blutdruck noch Herzratenvariabilität noch Stress.', 'ketelhut2023'],
      ['Bei 84 Frauen mit hoher Belastung half die Methode, eine Kontrollgruppe mit langsamer Atmung und warmen Duschen aber ebenfalls.', 'blades2024'],
      ['Die erste systematische Übersicht fand acht kleine Studien und nennt die Ergebnisse vielversprechend, aber zu unsicher für klare Schlüsse.', 'almahayni2024'],
    ],
  },
  seufzen: {
    fazit: 'Fünf Minuten am Tag hoben die Stimmung stärker als gleich lange Meditation. Bisher ist das eine einzelne Studie.',
    dafuer: [['Einen Monat lang täglich fünf Minuten: Die Atemübungen verbesserten die Stimmung mehr als Achtsamkeit, am deutlichsten das zyklische Seufzen. Auch die Atemfrequenz in Ruhe sank.', 'balban2023']],
    dagegen: [['Eine größere Wiederholung der Studie steht noch aus.', null]],
  },
  resonanz: {
    fazit: 'Senkt den oberen Blutdruckwert kurzfristig und erhöht die Herzratenvariabilität während des Übens. Gegen Stress ist die Lage gemischt.',
    dafuer: [
      ['31 Studien mit 1.133 Personen: Langsames Atmen senkte unmittelbar den systolischen Blutdruck und veränderte die Herzratenvariabilität.', 'shao2024'],
      ['Zwölf Studien mit 785 Personen: Atemarbeit insgesamt senkte Stress leicht bis mittel.', 'fincham2023meta'],
      ['Zwölf Wochen langsames Atmen senkten Angstwerte. Ob das Ausatmen länger war als das Einatmen, machte keinen deutlichen Unterschied.', 'ratio2025'],
    ],
    dagegen: [['In einer Studie mit 400 Personen half Atmen mit 5,5 Zügen pro Minute nicht mehr als ein Placebo mit 12 Zügen.', 'fincham2023placebo']],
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
      ['Meditationsneulinge mit App hatten über acht Wochen im Alltag weniger Stress und grübelten weniger.', 'headspace2025'],
    ],
    dagegen: [['18 Monate Meditation verlangsamten die Zellalterung nicht, gemessen an der Telomerlänge bei 137 älteren Menschen.', 'agewell2025']],
  },
  bodyscan: {
    fazit: 'Kurze geführte Tiefenentspannung verbessert Wohlbefinden und Cortisolverlauf ein wenig. Die Effekte sind klein.',
    dafuer: [['Zwei Monate Yoga Nidra mit 11 oder 30 Minuten: weniger Cortisol und ein günstigerer Tagesverlauf, dazu kleine Verbesserungen im Befinden.', 'moszeik2025']],
    dagegen: [['Verglichen mit Musikhören fiel der Vorteil kleiner aus als gegenüber einer Warteliste.', 'moszeik2025']],
  },
  metta: {
    fazit: 'Gut für Wärme und Milde. Die bekannte Anti-Aging-Schlagzeile steht auf dünnem Eis.',
    dafuer: [['In einer Studie mit 142 Personen verkürzten sich die Telomere in der Metta-Gruppe über zwölf Wochen nicht deutlich, in den anderen Gruppen teils schon.', 'lenguyen2019']],
    dagegen: [['Die längere Age-Well-Studie über 18 Monate fand durch Meditation keinen Schutz der Telomere.', 'agewell2025']],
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
  ratio2025:     ['Studie zum Atemverhältnis', 'PubMed Central', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10395759/'],
  jama2025:      ['Digitale Meditation im Beruf 2025', 'JAMA Network Open', 'https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2829186'],
  headspace2025: ['Headspace-Studie 2025', 'PubMed', 'https://pubmed.ncbi.nlm.nih.gov/40257119/'],
  moszeik2025:   ['Moszeik u. a. 2025', 'Stress and Health', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12080877/'],
  lenguyen2019:  ['Le Nguyen u. a. 2019', 'Psychoneuroendocrinology', 'https://escholarship.org/content/qt6fh510sx/qt6fh510sx.pdf'],
  agewell2025:   ['Age-Well-Studie 2025', 'Biological Psychiatry: GOS', 'https://discovery.ucl.ac.uk/id/eprint/10207469/'],
};
