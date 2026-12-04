/* ================= B2 ================= */
lesson({ id: 'b2-n-deklination', lvl: 'B2', t: 'N-deklinacija', d: 'der Kollege → den Kollegen: muške imenice koje dobijaju -n u svim padežima osim nominativa.', b: [
  P('Mala grupa <b>muških</b> imenica dobija <b>-(e)n</b> u akuzativu, dativu i genitivu jednine (i u celoj množini).'),
  TBL('Padež|der Kollege|der Student|der Mensch|der Herr', 'Nom.|der Kollege|der Student|der Mensch|der Herr', 'Akk.|den Kollege<b>n</b>|den Student<b>en</b>|den Mensch<b>en</b>|den Herr<b>n</b>', 'Dat.|dem Kollege<b>n</b>|dem Student<b>en</b>|dem Mensch<b>en</b>|dem Herr<b>n</b>', 'Gen.|des Kollege<b>n</b>|des Student<b>en</b>|des Mensch<b>en</b>|des Herr<b>n</b>', 'Množina|die Kollege<b>n</b>|die Student<b>en</b>|die Mensch<b>en</b>|die Herr<b>en</b>'),
  H('Koje imenice?'),
  TBL('Grupa|Primeri', 'muške na <b>-e</b> (osobe i životinje)|der Junge, der Kollege, der Kunde, der Neffe, der Löwe, der Affe, der Russe, der Serbe', 'strane reči na <b>-ent, -ant, -ist, -at, -oge, -nom</b>|der Student, der Präsident, der Elefant, der Polizist, der Journalist, der Kandidat, der Soldat, der Biologe, der Astronom', 'nekoliko drugih|der Mensch, der Herr, der Nachbar, der Bauer, der Held, der Prinz, der Bär'),
  WARN('Grupa sa <b>-ns</b> u genitivu: der Name → des Name<b>ns</b>, der Gedanke → des Gedanke<b>ns</b>, der Glaube, der Buchstabe, der Wille. A <b>das Herz</b>: das Herz, das Herz, dem Herz<b>en</b>, des Herz<b>ens</b>.'),
  TIP('U pismu: <i>Sehr geehrte<b>r</b> Herr Müller</i> (nominativ), ali <i>Ich schreibe Herr<b>n</b> Müller</i> (dativ) – na koverti: <i>Herrn Peter Müller</i>!'),
  EX('Ich habe einen neuen Kollegen. | Imam novog kolegu.', 'Kennst du den Jungen da? | Znaš li onog dečaka?', 'Der Arzt hilft dem Patienten. | Lekar pomaže pacijentu.', 'Ich spreche mit unserem Nachbarn. | Pričam sa našim komšijom.', 'Das Auto des Präsidenten ist schwarz. | Predsednikov auto je crn.'),
  H('🎯 Proveri znanje'),
  FILL('Ich frage den Student___.', 'en'),
  FILL('Wir helfen dem Kunde___.', 'n'),
  MC('Ich habe den ___ gesehen.', 'Herr|Herrn|Herren', 1),
  MC('Das ist das Büro des ___.', 'Kollege|Kollegen|Kolleges', 1),
  MC('Wie ist der Name ___ Hundes? (pazi – Hund NIJE n-deklinacija)', 'des Hunden|des Hundes|der Hund', 1)
]});

lesson({ id: 'b2-konj1', lvl: 'B2', t: 'Konjunktiv I – indirektni govor', d: 'Er sagt, er sei krank. Kako novine prenose tuđe reči.', b: [
  P('Konjunktiv I se koristi za <b>indirektni govor</b> – uglavnom u <b>novinama, vestima i formalnom pisanju</b>. Pokazuje da prenosiš tuđe reči i ne garantuješ da su tačne.'),
  TBL('Lice|sein|haben|können|kommen (pravilo: osnova + e)', 'ich|sei|(hätte)|könne|(käme)', 'du|sei(e)st|habest|könnest|kommest', 'er/sie/es|<b>sei</b>|<b>habe</b>|<b>könne</b>|<b>komme</b>', 'wir|seien|(hätten)|(könnten)|(kämen)', 'ihr|seiet|habet|könnet|kommet', 'sie/Sie|seien|(hätten)|(könnten)|(kämen)'),
  TIP('U praksi ti treba skoro samo <b>3. lice</b> (er/sie/es): osnova + <b>-e</b> (er komme, er habe, er wisse, er müsse, er werde) i <b>sei</b>. Kad je Konj. I isti kao indikativ (npr. „sie haben”), koristi se Konj. II (sie hätten).'),
  H('Vremena u indirektnom govoru'),
  TBL('Direktno|Indirektno', '„Ich <b>bin</b> krank.”|Er sagt, er <b>sei</b> krank.', '„Ich <b>habe</b> keine Zeit.”|Sie sagt, sie <b>habe</b> keine Zeit.', '„Ich <b>war</b> zu Hause.” / „Ich habe gearbeitet.”|Er sagt, er <b>sei</b> zu Hause <b>gewesen</b> / er <b>habe gearbeitet</b>.', '„Ich <b>werde</b> kommen.”|Sie sagt, sie <b>werde</b> kommen.', '„<b>Komm</b> bitte!” (imperativ)|Er sagt, ich <b>solle</b> kommen.', '„<b>Hast</b> du Zeit?” (pitanje)|Sie fragt, <b>ob</b> ich Zeit <b>habe</b>.'),
  P('U svakodnevnom govoru Nemci za indirektni govor koriste <b>indikativ</b> ili <b>Konj. II</b>: <i>Er hat gesagt, dass er krank ist / er wäre krank.</i>'),
  EX('Der Minister sagte, die Lage sei stabil. | Ministar je rekao da je situacija stabilna.', 'Die Polizei teilte mit, der Täter habe das Haus verlassen. | Policija je saopštila da je počinilac napustio kuću.', 'Sie behauptet, sie wisse nichts davon. | Ona tvrdi da ne zna ništa o tome.', 'Er meinte, er komme später. | Rekao je da dolazi kasnije.'),
  H('🎯 Proveri znanje'),
  FILL('Er sagt, er ___ müde. (sein)', 'sei'),
  FILL('Sie sagt, sie ___ keine Zeit. (haben)', 'habe'),
  FILL('Der Sprecher sagte, das Projekt ___ teuer. (werden)', 'werde'),
  MC('„Ich habe das Geld genommen.” → Er sagt, …', 'er habe das Geld genommen.|er hat das Geld genommen habe.|er sei das Geld genommen.', 0),
  MC('„Ruf mich an!” → Sie sagt, ich ___ sie anrufen.', 'solle|sei|habe', 0)
]});

lesson({ id: 'b2-doppel', lvl: 'B2', t: 'Dvodelni veznici', d: 'sowohl…als auch, weder…noch, entweder…oder, nicht nur…sondern auch, je…desto, zwar…aber.', b: [
  TBL('Veznik|Značenje|Primer',
    '<b>sowohl … als auch</b>|i … i|Ich spreche <b>sowohl</b> Englisch <b>als auch</b> Deutsch.',
    '<b>weder … noch</b>|ni … ni|Er trinkt <b>weder</b> Kaffee <b>noch</b> Tee.',
    '<b>entweder … oder</b>|ili … ili|<b>Entweder</b> wir fahren jetzt, <b>oder</b> wir bleiben hier.',
    '<b>nicht nur … sondern auch</b>|ne samo … nego i|Sie ist <b>nicht nur</b> klug, <b>sondern auch</b> lustig.',
    '<b>zwar … aber</b>|doduše … ali|Die Wohnung ist <b>zwar</b> klein, <b>aber</b> gemütlich.',
    '<b>je … desto / umso</b>|što … to|<b>Je</b> mehr ich übe, <b>desto</b> besser spreche ich.',
    '<b>einerseits … andererseits</b>|s jedne strane … s druge strane|<b>Einerseits</b> ist der Job gut bezahlt, <b>andererseits</b> ist er stressig.',
    '<b>bald … bald</b>|čas … čas|<b>Bald</b> regnet es, <b>bald</b> scheint die Sonne.'),
  H('je … desto – poseban red reči'),
  P('<b>je</b> + komparativ → zavisna rečenica (glagol na kraj); <b>desto</b> + komparativ → glagol odmah iza: <i><b>Je</b> länger ich in Deutschland <b>lebe</b>, <b>desto</b> besser <b>verstehe</b> ich die Kultur.</i>'),
  TIP('Ovi veznici čine tvoj govor mnogo „pametnijim” – odličan su način da zvučiš kao B2/C1 na ispitu ili razgovoru za posao. Kod <b>weder … noch</b> nemoj dodatno „nicht” – već je negacija!'),
  H('🎯 Proveri znanje'),
  MC('Ich habe ___ Zeit ___ Geld. (ni … ni)', 'weder … noch|entweder … oder|sowohl … als auch', 0),
  MC('Je älter er wird, ___ ruhiger ist er.', 'so|desto|als', 1),
  FILL('Sie spricht nicht nur Deutsch, ___ auch Französisch.', 'sondern'),
  FILL('Das Hotel war ___ teuer, aber sehr schön. (doduše)', 'zwar'),
  ORDER('Je|mehr|ich|lese,|desto|mehr|Wörter|kenne|ich', 'Što više čitam, to više reči znam.'),
  MC('Entweder du hilfst mir, ___ ich mache es allein.', 'noch|oder|aber', 1)
]});

lesson({ id: 'b2-passiversatz', lvl: 'B2', t: 'Zustandspassiv i zamene za pasiv', d: 'Die Tür ist geschlossen. Das lässt sich machen. Das ist zu machen. Machbar.', b: [
  H('Zustandspassiv: sein + Partizip II (stanje)'),
  P('Dok „werden-pasiv” opisuje <b>proces</b>, „sein-pasiv” opisuje <b>rezultat / stanje</b>:'),
  TBL('Proces (werden)|Stanje (sein)', 'Die Tür <b>wird</b> geschlossen. (Neko zatvara vrata.)|Die Tür <b>ist</b> geschlossen. (Vrata su zatvorena.)', 'Das Essen <b>wird</b> gekocht.|Das Essen <b>ist</b> fertig gekocht.', 'Der Laden <b>wird</b> um 20 Uhr geöffnet.|Der Laden <b>ist</b> bis 20 Uhr geöffnet.'),
  H('Zamene za pasiv (sa značenjem „može / mora”)'),
  TBL('Konstrukcija|Značenje|Primer|= Pasiv sa modalom',
    '<b>sich lassen</b> + infinitiv|može se|Das Problem <b>lässt sich</b> lösen.|Das Problem kann gelöst werden.',
    '<b>sein + zu</b> + infinitiv|može / mora se|Das Problem <b>ist</b> leicht <b>zu lösen</b>. Der Antrag <b>ist</b> bis Montag <b>abzugeben</b>.|kann / muss … werden',
    'pridev na <b>-bar / -lich</b>|može se|Das Problem ist <b>lösbar</b>. Das ist <b>verständlich</b>.|kann … werden',
    '<b>man</b>|neko, se|<b>Man</b> kann das Problem lösen.|—',
    '<b>es gibt … zu</b> + inf.|ima nešto da se uradi|Es gibt viel zu tun.|—'),
  TIP('<b>-bar</b> je super za proširenje rečnika: essbar (jestiv), trinkbar, waschbar, erreichbar (dostižan / dostupan), machbar (izvodljiv), unvorstellbar (nezamisliv). „Ich bin telefonisch erreichbar” = dostupna sam telefonom.'),
  EX('Das Fenster lässt sich nicht öffnen. | Prozor ne može da se otvori.', 'Diese Aufgabe ist bis morgen zu erledigen. | Ovaj zadatak treba završiti do sutra.', 'Das ist kaum zu glauben! | Teško je poverovati!', 'Ist das machbar? | Da li je to izvodljivo?', 'Der Supermarkt ist sonntags geschlossen. | Supermarket je nedeljom zatvoren.'),
  H('🎯 Proveri znanje'),
  MC('„Ovaj tekst se lako prevodi.”', 'Dieser Text lässt sich leicht übersetzen.|Dieser Text lässt leicht übersetzt.|Dieser Text ist leicht übersetzen.', 0),
  MC('Das Wasser ist nicht trinkbar = …', 'Das Wasser kann nicht getrunken werden.|Das Wasser wird nicht getrunken.|Das Wasser trinkt man nicht gern.', 0),
  FILL('Die Rechnung ist sofort zu ___. (bezahlen)', 'bezahlen'),
  MC('Die Bank ___ heute geschlossen. (stanje)', 'wird|ist|hat', 1)
]});

lesson({ id: 'b2-partizip', lvl: 'B2', t: 'Partizip I i II kao pridev', d: 'das weinende Kind, das gekochte Ei – kratko i elegantno.', b: [
  P('Participi mogu da stoje ispred imenice kao pridevi (sa pridevskim nastavcima).'),
  TBL('Partizip|Kako se gradi|Značenje|Primer', '<b>Partizip I</b>|infinitiv + <b>-d</b>|aktivno, istovremeno (onaj koji radi)|das weinen<b>d</b>e Kind (dete koje plače), die steigen<b>d</b>en Preise (rastuće cene)', '<b>Partizip II</b>|ge…t / ge…en|pasivno, završeno (ono što je urađeno)|das <b>gekochte</b> Ei (kuvano jaje), die <b>gestohlenen</b> Sachen (ukradene stvari)'),
  EX('Ich habe kochendes Wasser auf den Tee gegossen. | Prelila sam čaj ključalom vodom.', 'Das ist ein spannendes Buch. | Ovo je napeta knjiga.', 'Die reparierte Uhr funktioniert wieder. | Popravljeni sat ponovo radi.', 'Sie kam lachend ins Zimmer. | Ušla je u sobu smejući se. (kao prilog)', 'Der Zug fährt mit zehn Minuten Verspätung auf dem gegenüberliegenden Gleis ab. | Voz polazi sa 10 min zakašnjenja sa koloseka preko puta.'),
  TIP('Mnogi Partizip I su postali obični pridevi: spannend (napeto), überzeugend (ubedljivo), entscheidend (odlučujuće), dringend (hitno), anstrengend (naporno), folgend (sledeći), ausreichend (dovoljno).'),
  H('Prošireni particip (C1)'),
  P('U pisanom jeziku ispred imenice može stajati cela „rečenica”: <i>die <b>seit Jahren steigenden</b> Preise</i> (cene koje rastu godinama), <i>das <b>von meiner Oma gebackene</b> Brot</i> (hleb koji je ispekla moja baka). Čitaj ga od člana do imenice, pa se vrati unazad.'),
  H('🎯 Proveri znanje'),
  MC('„dete koje spava”', 'das geschlafene Kind|das schlafende Kind|das schlafte Kind', 1),
  MC('„ukradeni bicikl”', 'das stehlende Fahrrad|das gestohlene Fahrrad|das gestehlte Fahrrad', 1),
  FILL('Das ist ein sehr ___ Film. (spannen + d + pridevski nastavak, ein … Film)', 'spannender'),
  FILL('Ich esse gern ___ Eier. (kochen – Partizip II, bez člana)', 'gekochte')
]});

lesson({ id: 'b2-partikeln', lvl: 'B2', t: 'Modalne čestice – zvuči kao Nemac!', d: 'doch, mal, ja, eben, halt, denn, wohl, schon – male reči koje menjaju ton rečenice.', b: [
  P('Modalne čestice nemaju tačan prevod, ali daju rečenici <b>emociju i ton</b>. Bez njih nemački zvuči kao iz udžbenika; sa njima – prirodno! Uvek su nenaglašene.'),
  TBL('Čestica|Funkcija|Primer|Otprilike',
    '<b>mal</b>|ublažava molbu|Komm <b>mal</b> her! Kannst du <b>mal</b> helfen?|„de dođi”, „ajde pomozi”',
    '<b>doch</b>|naglašava, podseća, ohrabruje|Komm <b>doch</b> mit! Das weißt du <b>doch</b>!|„ma hajde”, „pa znaš to”',
    '<b>ja</b>|poznata stvar / iznenađenje|Das ist <b>ja</b> toll! Du bist <b>ja</b> schon da!|„pa to je super!”, „pa ti si već tu!”',
    '<b>denn</b>|u pitanjima: interes, prijateljski ton|Was ist <b>denn</b> los? Wie heißt du <b>denn</b>?|„pa šta je bilo?”',
    '<b>eben / halt</b>|tako je, ne može se promeniti|Das ist <b>halt</b> so. Dann nehmen wir <b>eben</b> den Bus.|„eto, tako je”',
    '<b>wohl</b>|pretpostavka|Er ist <b>wohl</b> krank.|„verovatno”',
    '<b>schon</b>|ohrabrenje, uverenje|Das klappt <b>schon</b>! Das wird <b>schon</b>.|„biće to dobro”',
    '<b>eigentlich</b>|uzgred, u stvari|Wie spät ist es <b>eigentlich</b>?|„uzgred, koliko je sati?”',
    '<b>bloß / nur</b>|upozorenje, pojačanje|Mach das <b>bloß</b> nicht!|„nemoj slučajno”',
    '<b>aber</b>|iznenađenje, pojačanje|Das ist <b>aber</b> schön!|„baš je lepo!”'),
  TIP('Najkorisnije kombinacije za svakodnevicu: <b>„Komm doch mal vorbei!”</b> (Svrati nekad!), <b>„Was ist denn los?”</b> (Šta je bilo?), <b>„Das ist halt so.”</b> (Tako je kako je.), <b>„Mach dir keine Sorgen, das wird schon!”</b> (Ne brini, biće dobro!).'),
  EX('Setz dich doch! | Sedi, molim te! (srdačno)', 'Hör mal! | Čuj! / Slušaj!', 'Wo warst du denn? | Pa gde si bio?', 'Du hast ja recht. | Pa imaš pravo.', 'Na ja, so ist das Leben eben. | E pa, takav je život.', 'Das hast du aber gut gemacht! | Baš si to dobro uradila!', 'Ruf mich doch mal an! | Pozovi me nekad!'),
  H('🎯 Proveri znanje'),
  MC('Prijateljsko pitanje: „Šta je bilo?”', 'Was ist los?|Was ist denn los?|Was ist doch los?', 1),
  MC('Ohrabrenje: „Biće dobro!”', 'Das wird schon!|Das wird ja!|Das wird mal!', 0),
  MC('Ljubazna molba: „Dodaj mi so.”', 'Gib mir halt das Salz.|Gib mir mal das Salz.|Gib mir wohl das Salz.', 1),
  MC('„Tako je kako je.”', 'Das ist halt so.|Das ist denn so.|Das ist mal so.', 0),
  MC('Pretpostavka: „Verovatno je u gužvi.”', 'Er steht ja im Stau.|Er steht wohl im Stau.|Er steht mal im Stau.', 1)
]});

lesson({ id: 'b2-subjektiv-modal', lvl: 'B2', t: 'Modalni glagoli – pretpostavke', d: 'Er muss krank sein. Sie soll reich sein. Er will das gewusst haben.', b: [
  P('Modalni glagoli mogu da izraze i <b>koliko si siguran</b> u nešto (subjektivno značenje):'),
  TBL('Modal|Sigurnost|Primer|Srpski',
    '<b>muss</b>|~95% – sigurno|Er <b>muss</b> krank sein.|Mora da je bolestan.',
    '<b>dürfte</b>|~75% – verovatno|Er <b>dürfte</b> krank sein.|Verovatno je bolestan.',
    '<b>kann</b>|~50% – moguće|Er <b>kann</b> krank sein.|Može biti da je bolestan.',
    '<b>könnte</b>|~30% – možda|Er <b>könnte</b> krank sein.|Možda je bolestan.',
    '<b>kann nicht</b>|nemoguće|Das <b>kann nicht</b> sein!|To ne može biti!',
    '<b>soll</b>|kaže se, navodno|Sie <b>soll</b> sehr reich sein.|Kažu da je vrlo bogata.',
    '<b>will</b>|tvrdi on sam (sumnja)|Er <b>will</b> Arzt sein.|Tvrdi da je lekar.'),
  P('Za prošlost: modal + <b>Partizip II + haben/sein</b>: <i>Er <b>muss</b> den Zug <b>verpasst haben</b>.</i> (Mora da je propustio voz.) <i>Sie <b>soll</b> gestern in Berlin <b>gewesen sein</b>.</i> (Navodno je juče bila u Berlinu.)'),
  H('🎯 Proveri znanje'),
  MC('„Mora da je umorna.” (sigurno)', 'Sie muss müde sein.|Sie soll müde sein.|Sie will müde sein.', 0),
  MC('„Navodno je bivši ministar.”', 'Er muss ein Ex-Minister sein.|Er soll ein Ex-Minister sein.|Er darf ein Ex-Minister sein.', 1),
  MC('„Mora da je zaboravio.”', 'Er muss vergessen haben.|Er muss es vergessen haben.|Er hat vergessen müssen.', 1),
  MC('„To ne može biti istina!”', 'Das muss nicht wahr sein!|Das kann nicht wahr sein!|Das soll nicht wahr sein!', 1)
]});

/* ================= C1 ================= */
lesson({ id: 'c1-nominal', lvl: 'C1', t: 'Nominalni stil', d: 'Verbalni → nominalni: weil es regnet → wegen des Regens. Jezik akademskih i službenih tekstova.', b: [
  P('Formalni nemački (posao, fakultet, službe, novine) voli <b>imenice umesto glagola</b>. Rečenice postaju kraće, gušće i „ozbiljnije”. Na C1 nivou treba da umeš da pretvaraš jedno u drugo.'),
  TBL('Verbalni stil (zavisna rečenica)|Nominalni stil (predlog + imenica)',
    'Weil es stark <b>regnete</b>, …|<b>Wegen</b> des starken <b>Regens</b> …',
    'Obwohl er krank <b>war</b>, …|<b>Trotz</b> seiner <b>Krankheit</b> …',
    'Als wir <b>ankamen</b>, …|<b>Bei</b> unserer <b>Ankunft</b> …',
    'Nachdem er das Studium <b>beendet hatte</b>, …|<b>Nach</b> der <b>Beendigung</b> seines Studiums …',
    'Bevor Sie <b>abreisen</b>, …|<b>Vor</b> Ihrer <b>Abreise</b> …',
    'Während sie <b>studierte</b>, …|<b>Während</b> ihres <b>Studiums</b> …',
    'Wenn Sie Fragen <b>haben</b>, …|<b>Bei</b> <b>Fragen</b> …',
    'Damit die Kosten <b>sinken</b>, …|<b>Zur Senkung</b> der Kosten …',
    'Um Energie zu <b>sparen</b>, …|<b>Zum Sparen</b> von Energie / <b>Zur Energieeinsparung</b> …',
    'Indem man Sport <b>treibt</b>, …|<b>Durch</b> sportliche <b>Betätigung</b> …',
    'Falls es <b>regnet</b>, …|<b>Im Falle</b> von Regen / <b>Bei</b> Regen …'),
  H('Kako se pravi imenica od glagola?'),
  TBL('Način|Primeri', 'infinitiv kao imenica (das)|das Lesen, das Sparen, das Rauchen', 'osnova bez nastavka (der)|anfangen → der Anfang, besuchen → der Besuch, kaufen → der Kauf', '<b>-ung</b> (die)|entscheiden → die Entscheidung, senken → die Senkung, erklären → die Erklärung', 'promena vokala|gehen → der Gang, sprechen → die Sprache, fliegen → der Flug', '<b>-e</b>|reisen → die Reise, fragen → die Frage, suchen → die Suche'),
  WARN('Subjekat i objekat glagola postaju <b>genitiv</b> ili prisvojna zamenica: <i>Die Regierung senkt die Steuern → die Senkung <b>der Steuern</b> durch die Regierung</i>. <i>Er kommt an → <b>seine</b> Ankunft</i>.'),
  TIP('Nominalni stil = pisanje. U govoru preteruj sa njim i zvučaćeš kao birokrata. 😄 Ali razumeti ga moraš: pisma iz Jobcentra, ugovori, vesti su puni ovoga!'),
  H('🎯 Proveri znanje'),
  MC('„Weil er krank war” → nominalno:', 'Wegen seiner Krankheit|Trotz seiner Krankheit|Bei seiner Krankheit', 0),
  MC('„Bei Ihrer Ankunft” → verbalno:', 'Wenn Sie ankommen|Weil Sie ankommen|Damit Sie ankommen', 0),
  FILL('entscheiden → die ___', 'Entscheidung'),
  FILL('Nach ___ Beendigung des Studiums … (die Beendigung – nach + dativ)', 'der'),
  MC('„Obwohl es kalt war” →', 'Wegen der Kälte|Trotz der Kälte|Bei der Kälte', 1)
]});

lesson({ id: 'c1-funktionsverb', lvl: 'C1', t: 'Funkcionalni glagolski izrazi', d: 'in Frage kommen, zur Verfügung stehen, Entscheidung treffen – fraze iz poslovnog jezika.', b: [
  P('<b>Funktionsverbgefüge</b> su čvrste veze imenice i „praznog” glagola (bringen, kommen, nehmen, stellen, stehen, treffen…). Značenje nosi imenica. Vrlo česti u poslovnom i službenom jeziku.'),
  TBL('Izraz|= Glagol|Značenje|Primer',
    'eine Entscheidung treffen|entscheiden|doneti odluku|Wir müssen bald eine Entscheidung treffen.',
    'zur Verfügung stehen / stellen|verfügbar sein|biti / staviti na raspolaganje|Ich stehe Ihnen gern zur Verfügung.',
    'in Frage kommen|möglich sein|dolaziti u obzir|Das kommt nicht in Frage!',
    'Kritik üben an|kritisieren|kritikovati|Er übte Kritik an dem Plan.',
    'in Kraft treten|gültig werden|stupiti na snagu|Das Gesetz tritt im Januar in Kraft.',
    'zum Ausdruck bringen|ausdrücken|izraziti|Ich möchte meinen Dank zum Ausdruck bringen.',
    'Rücksicht nehmen auf|berücksichtigen|imati obzira prema|Bitte nehmen Sie Rücksicht auf die Nachbarn.',
    'in Anspruch nehmen|beanspruchen, nutzen|koristiti (uslugu), oduzimati (vreme)|Das nimmt viel Zeit in Anspruch.',
    'Bescheid geben / sagen|informieren|javiti, obavestiti|Gib mir bitte Bescheid!',
    'zur Sprache bringen|ansprechen|pokrenuti temu|Ich möchte ein Problem zur Sprache bringen.',
    'eine Frage stellen|fragen|postaviti pitanje|Darf ich eine Frage stellen?',
    'einen Antrag stellen|beantragen|podneti zahtev|Ich habe einen Antrag auf Elterngeld gestellt.',
    'in Verbindung stehen / setzen|kontaktieren|biti / stupiti u kontakt|Bitte setzen Sie sich mit uns in Verbindung.',
    'Abschied nehmen|sich verabschieden|oprostiti se|Wir mussten Abschied nehmen.',
    'zu Ende bringen|beenden|privesti kraju|Ich will das Projekt zu Ende bringen.',
    'in Betracht ziehen|erwägen|uzeti u obzir|Wir ziehen alle Möglichkeiten in Betracht.'),
  TIP('<b>„Gib mir Bescheid!”</b> i <b>„Ich stehe Ihnen gern zur Verfügung”</b> čućeš svaki dan na poslu u Nemačkoj. Prvo je neformalno (javi mi), drugo je standardni kraj poslovnog mejla.'),
  H('🎯 Proveri znanje'),
  MC('„To ne dolazi u obzir!”', 'Das kommt nicht in Frage!|Das stellt keine Frage!|Das steht nicht zur Frage!', 0),
  MC('Wir müssen eine Entscheidung ___.', 'machen|treffen|nehmen', 1),
  MC('Das Gesetz tritt morgen in ___.', 'Kraft|Frage|Betracht', 0),
  FILL('Gib mir bitte ___, wenn du zu Hause bist. (javi)', 'Bescheid'),
  FILL('Ich stehe Ihnen gern zur ___.', 'Verfügung|Verfuegung'),
  MC('Ich möchte einen Antrag ___.', 'stellen|machen|geben', 0)
]});

lesson({ id: 'c1-konnektoren', lvl: 'C1', t: 'Napredni konektori i argumentacija', d: 'folglich, demzufolge, hingegen, indem, sodass, sofern, insofern als… za eseje i diskusije.', b: [
  P('Na nivou C1 treba da umeš da <b>argumentuješ</b>: da izneseš mišljenje, suprotstaviš stavove, izvedeš zaključak. Evo alata:'),
  TBL('Funkcija|Konektor|Red reči|Primer',
    'posledica|<b>sodass / so … dass</b>|glagol na kraj|Es regnete stark, <b>sodass</b> das Spiel ausfiel.',
    'posledica|<b>folglich, demzufolge, infolgedessen</b>|inverzija|Er hat nicht gelernt, <b>folglich</b> fiel er durch.',
    'način / sredstvo|<b>indem</b>|glagol na kraj|Man lernt eine Sprache am besten, <b>indem</b> man sie spricht.',
    'suprotnost|<b>während, wohingegen</b>|glagol na kraj|Er liebt Berge, <b>während</b> sie das Meer bevorzugt.',
    'suprotnost|<b>hingegen, dagegen, jedoch</b>|inverzija ili posle subjekta|Er ist laut. Sie <b>hingegen</b> ist ruhig.',
    'uslov|<b>sofern, falls, vorausgesetzt, dass</b>|glagol na kraj|<b>Sofern</b> nichts dazwischenkommt, komme ich.',
    'ograničenje|<b>insofern … als</b>|glagol na kraj|Er hat <b>insofern</b> recht, <b>als</b> es teuer ist.',
    'dopuštanje|<b>wenngleich, obgleich</b>|glagol na kraj|<b>Wenngleich</b> es schwierig ist, lohnt es sich.',
    'dopuštanje|<b>zwar … jedoch</b>|—|Das ist <b>zwar</b> richtig, <b>jedoch</b> nicht alles.',
    'dodavanje|<b>darüber hinaus, zudem, ferner</b>|inverzija|<b>Darüber hinaus</b> ist der Preis zu hoch.'),
  H('Fraze za mišljenje i diskusiju'),
  EX('Meiner Meinung nach … / Ich bin der Ansicht, dass … | Po mom mišljenju… / Smatram da…', 'Einerseits …, andererseits … | S jedne strane…, s druge strane…', 'Es lässt sich nicht leugnen, dass … | Ne može se poreći da…', 'Dem kann ich nur zustimmen. | S tim se mogu samo složiti.', 'Da bin ich anderer Meinung. | Tu se ne slažem.', 'Abschließend lässt sich sagen, dass … | Na kraju se može reći da…', 'Ein wichtiges Argument dafür / dagegen ist … | Važan argument za / protiv je…'),
  H('🎯 Proveri znanje'),
  MC('Man lernt am besten, ___ man viel spricht. (tako što)', 'indem|sodass|damit', 0),
  MC('Er hat zu viel gegessen, ___ ihm schlecht wurde. (tako da)', 'indem|sodass|sofern', 1),
  MC('Er ist reich. Sein Bruder ___ ist arm.', 'hingegen|sodass|indem', 0),
  FILL('Meiner Meinung ___ ist das falsch.', 'nach'),
  ORDER('Ich|bin|der|Ansicht,|dass|wir|mehr|investieren|sollten', 'Smatram da bi trebalo više da ulažemo.')
]});
