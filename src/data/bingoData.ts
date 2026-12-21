import { Lang } from './gameData';
import { BINGO_TASKS_EXTRA } from './bingoTasksExtra';

export type BingoCategory = 'trophy' | 'distance' | 'weapon' | 'species' | 'stealth' | 'tactical';
export type BingoDifficulty = 'easy' | 'medium' | 'hard';

export interface BingoTask {
  id: string;
  cat: BingoCategory;
  diff: BingoDifficulty;
  text: Record<Lang, string>;
}

const mk = (
  id: string,
  cat: BingoCategory,
  diff: BingoDifficulty,
  de: string,
  en: string,
  fr: string,
  es: string,
  ru: string
): BingoTask => ({
  id,
  cat,
  diff,
  text: { de, en, fr, es, ru },
});

// EXACTLY 150 unique micro-tasks across 6 categories & 3 difficulties
export const BINGO_TASKS: BingoTask[] = [
  // --- TROPHY (18) ---
  mk('b001', 'trophy', 'easy', '1 Bronze-Trophäe erlegen', 'Harvest 1 Bronze trophy', 'Prélever 1 trophée Bronze', 'Abatir 1 trofeo Bronce', 'Добыть 1 бронзовый трофей'),
  mk('b002', 'trophy', 'easy', '2 Silber-Trophäen erlegen', 'Harvest 2 Silver trophies', 'Prélever 2 trophées Argent', 'Abatir 2 trofeos Plata', 'Добыть 2 серебряных трофея'),
  mk('b003', 'trophy', 'medium', '1 Gold-Trophäe mit 100 % Check', '1 Gold trophy with 100% check', '1 trophée Or à 100 %', '1 trofeo Oro con 100 %', '1 золотой трофей со 100% проверкой'),
  mk('b004', 'trophy', 'hard', '1 Diamant- oder Gold-Trophäe', '1 Diamond or Gold trophy', '1 trophée Diamant ou Or', '1 trofeo Diamante u Oro', '1 бриллиантовый или золотой трофей'),
  mk('b005', 'trophy', 'hard', '1 Diamant-Trophäe erlegen', 'Harvest 1 Diamond trophy', 'Prélever 1 trophée Diamant', 'Abatir 1 trofeo Diamante', 'Добыть 1 бриллиантовый трофей'),
  mk('b006', 'trophy', 'medium', '3 Silber+ Tiere in Serie', '3 Silver+ harvests in a row', '3 prises Argent+ de suite', '3 capturas Plata+ seguidas', '3 добычи Серебро+ подряд'),
  mk('b007', 'trophy', 'hard', '1 ungewöhnliche / seltene Fellart', '1 uncommon or rare fur type', '1 pelage peu commun ou rare', '1 pelaje poco común o raro', '1 редкий или необычный окрас'),
  mk('b008', 'trophy', 'hard', '1 Albino, Piebald oder Melanistic', '1 Albino, Piebald or Melanistic', '1 Albinos, Pie ou Mélanique', '1 Albino, Piebald o Melanístico', '1 альбинос, пегий или меланист'),
  mk('b009', 'trophy', 'easy', '5× voller Harvest Check (100 %)', '5× full 100% Harvest Check', '5× vérification 100 %', '5× evaluación completa 100 %', '5× проверка добычи 100%'),
  mk('b010', 'trophy', 'medium', 'Tier mit Gewicht über 200 kg', 'Harvest an animal over 200 kg', 'Animal de plus de 200 kg', 'Animal de más de 200 kg', 'Добыть зверя тяжелее 200 кг'),
  mk('b011', 'trophy', 'hard', 'Tier mit Gewicht über 500 kg', 'Harvest an animal over 500 kg', 'Animal de plus de 500 kg', 'Animal de más de 500 kg', 'Добыть зверя тяжелее 500 кг'),
  mk('b012', 'trophy', 'easy', 'Tier unter 5 kg erlegen', 'Harvest an animal under 5 kg', 'Animal de moins de 5 kg', 'Animal de menos de 5 kg', 'Добыть зверя легче 5 кг'),
  mk('b013', 'trophy', 'medium', 'Gold-Trophäe eines Raubtiers', 'Gold trophy from a predator', 'Trophée Or d’un prédateur', 'Trofeo Oro de depredador', 'Золотой трофей хищника'),
  mk('b014', 'trophy', 'medium', 'Gold-Trophäe eines Hirschs', 'Gold trophy from a deer species', 'Trophée Or d’un cervidé', 'Trofeo Oro de un cérvido', 'Золотой трофей оленьего'),
  mk('b015', 'trophy', 'medium', 'Weibliches Tier mit seltener Farbe', 'Female with non-common fur', 'Femelle au pelage spécial', 'Hembra con pelaje especial', 'Самка с необычным окрасом'),
  mk('b016', 'trophy', 'easy', '1 Tier über 1000 $ Wert', '1 harvest worth over $1,000', '1 prise valant plus de 1 000 $', '1 captura de más de 1.000 $', '1 добыча дороже 1 000 $'),
  mk('b017', 'trophy', 'hard', 'Trophäen-Paar: 1× Silber + 1× Gold', 'Pair: 1 Silver + 1 Gold same run', 'Paire : 1 Argent + 1 Or', 'Par: 1 Plata + 1 Oro', 'Пара: 1 Серебро + 1 Золото'),
  mk('b018', 'trophy', 'hard', '2× Gold in derselben Karte', '2 Gold trophies on this board', '2 trophées Or sur cette grille', '2 trofeos Oro en esta tabla', '2 золотых трофея за игру'),

  // --- DISTANCE & SHOT (18) ---
  mk('b019', 'distance', 'easy', 'Abschuss über 100 m', 'Kill shot over 100 m', 'Tir réussi à plus de 100 m', 'Disparo a más de 100 m', 'Выстрел дальше 100 м'),
  mk('b020', 'distance', 'medium', 'Abschuss über 150 m', 'Kill shot over 150 m', 'Tir réussi à plus de 150 m', 'Disparo a más de 150 m', 'Выстрел дальше 150 м'),
  mk('b021', 'distance', 'medium', 'Abschuss über 200 m', 'Kill shot over 200 m', 'Tir réussi à plus de 200 m', 'Disparo a más de 200 m', 'Выстрел дальше 200 м'),
  mk('b022', 'distance', 'hard', 'Abschuss über 300 m', 'Kill shot over 300 m', 'Tir réussi à plus de 300 m', 'Disparo a más de 300 m', 'Выстрел дальше 300 м'),
  mk('b023', 'distance', 'hard', 'Abschuss über 350 m', 'Kill shot over 350 m', 'Tir réussi à plus de 350 m', 'Disparo a más de 350 m', 'Выстрел дальше 350 м'),
  mk('b024', 'distance', 'easy', 'Nahkampf: Abschuss unter 30 m', 'Close shot under 30 m', 'Tir à moins de 30 m', 'Disparo a menos de 30 m', 'Выстрел ближе 30 м'),
  mk('b025', 'distance', 'medium', 'Extrem nah: unter 15 m', 'Point-blank shot under 15 m', 'Tir à moins de 15 m', 'Disparo a menos de 15 m', 'Выстрел ближе 15 м'),
  mk('b026', 'distance', 'medium', 'Doppel-Lungentreffer', 'Double-lung shot', 'Double poumon', 'Doble pulmón', 'Двойное попадание в лёгкие'),
  mk('b027', 'distance', 'hard', 'Herzschuss (sofort tot)', 'Clean heart shot (instant)', 'Tir au cœur (net)', 'Tiro al corazón limpio', 'Чистый выстрел в сердце'),
  mk('b028', 'distance', 'medium', 'Lebertreffer als Kill-Organ', 'Liver shot kill', 'Tir au foie mortel', 'Impacto letal en hígado', 'Попадание в печень'),
  mk('b029', 'distance', 'hard', 'Wirbelsäulen-Treffer (Nacken)', 'Neck/spine vital shot', 'Tir cervical net', 'Tiro letal al cuello', 'Точный выстрел в шею'),
  mk('b030', 'distance', 'easy', '3× Soforttod (0 m Flucht)', '3× instant drop (0 m run)', '3× mort instantanée', '3× muerte instantánea', '3× мгновенное падение'),
  mk('b031', 'distance', 'medium', 'Laufendes / trabendes Tier erlegen', 'Harvest a trotting/running animal', 'Animal en mouvement', 'Animal en movimiento', 'Добыть бегущего зверя'),
  mk('b032', 'distance', 'hard', 'Frontal-Herzschuss über 100 m', 'Frontal heart shot over 100 m', 'Cœur de face à 100 m+', 'Corazón frontal a 100 m+', 'Фронтально в сердце с 100 м+'),
  mk('b033', 'distance', 'easy', 'Broadside-Lunge mit 1 Schuss', '1-shot broadside lung kill', 'Poumon de flanc en 1 tir', 'Pulmón lateral de 1 tiro', 'Боковой выстрел в лёгкое'),
  mk('b034', 'distance', 'hard', '2 Vögel im Flug getroffen', '2 birds shot mid-air', '2 oiseaux abattus en vol', '2 aves abatidas al vuelo', '2 птицы сбиты в полёте'),
  mk('b035', 'distance', 'medium', 'Fuchs / Kojote über 150 m', 'Fox/coyote shot over 150 m', 'Renard/coyote à 150 m+', 'Zorro/coyote a 150 m+', 'Лиса / койот с 150 м+'),
  mk('b036', 'distance', 'hard', 'Schuss durch hohes Gras / Busch', 'Clean vital shot through brush', 'Tir vital dans les fourrés', 'Tiro vital entre arbustos', 'Точный выстрел сквозь кусты'),

  // --- WEAPON & STYLE (18) ---
  mk('b037', 'weapon', 'easy', 'Abschuss mit einem Gewehr', '1 kill with a rifle', '1 prise à la carabine', '1 captura con rifle', '1 добыча из винтовки'),
  mk('b038', 'weapon', 'easy', 'Abschuss mit Schrotflinte', '1 kill with a shotgun', '1 prise au fusil', '1 captura con escopeta', '1 добыча из дробовика'),
  mk('b039', 'weapon', 'medium', 'Abschuss mit Handfeuerwaffe', '1 kill with a handgun', '1 prise à l’arme de poing', '1 captura con arma corta', '1 добыча из пистолета'),
  mk('b040', 'weapon', 'medium', 'Abschuss mit Bogen', '1 kill with a bow', '1 prise à l’arc', '1 captura con arco', '1 добыча из лука'),
  mk('b041', 'weapon', 'medium', 'Abschuss mit Armbrust', '1 kill with a crossbow', '1 prise à l’arbalète', '1 captura con ballesta', '1 добыча из арбалета'),
  mk('b042', 'weapon', 'medium', 'Abschuss mit Vorderlader', '1 kill with a muzzleloader', '1 prise au fusil à poudre noire', '1 captura con avancarga', '1 добыча из дульнозарядного'),
  mk('b043', 'weapon', 'medium', 'Abschuss mit Luftgewehr', '1 kill with an air rifle', '1 prise à la carabine à air', '1 captura con rifle de aire', '1 добыча из пневматики'),
  mk('b044', 'weapon', 'hard', 'Kill ohne Zielfernrohr (Kimme & Korn)', 'Kill with open iron sights', 'Tir sans lunette (mire ouverte)', 'Tiro con mira abierta', 'Выстрел с открытого прицела'),
  mk('b045', 'weapon', 'medium', 'Flinten-Slug über 50 m', 'Shotgun slug kill over 50 m', 'Balle slug à plus de 50 m', 'Posta slug a más de 50 m', 'Пулей из дробовика с 50 м+'),
  mk('b046', 'weapon', 'hard', 'Bogen-Kill über 60 m', 'Bow kill over 60 m', 'Tir à l’arc à plus de 60 m', 'Tiro con arco a más de 60 m', 'Из лука дальше 60 м'),
  mk('b047', 'weapon', 'hard', 'Revolver-Kill auf Klasse 6+', 'Revolver kill on Class 6+', 'Revolver sur classe 6+', 'Revólver en clase 6+', 'Револьвер по классу 6+'),
  mk('b048', 'weapon', 'easy', '2 Kills mit derselben Waffe', '2 kills with the same weapon', '2 prises même arme', '2 capturas misma arma', '2 добычи одним оружием'),
  mk('b049', 'weapon', 'medium', 'Klasse-1-Vogel mit .22LR', 'Class 1 bird with .22LR', 'Oiseau classe 1 au .22LR', 'Ave clase 1 con .22LR', 'Птица 1 класса из .22LR'),
  mk('b050', 'weapon', 'hard', '3 verschiedene Waffentypen nutzen', 'Use 3 different weapon types', 'Utiliser 3 types d’armes', 'Usar 3 tipos de armas', '3 разных типа оружия'),
  mk('b051', 'weapon', 'medium', 'Großwild (Kl. 7+) mit Pfeil', 'Big game (Cl. 7+) with arrow', 'Grand gibier (cl. 7+) à la flèche', 'Caza mayor (cl. 7+) con flecha', 'Крупная дичь (кл. 7+) стрелой'),
  mk('b052', 'weapon', 'easy', 'Schrot-Schwarm: 2 Vögel schnell', '2 birds quickly with shotgun', '2 oiseaux vite au fusil', '2 aves rápido con escopeta', '2 птицы быстро дробью'),
  mk('b053', 'weapon', 'hard', 'Einzelschuss-Gewehr ohne Fehlschuss', 'Single-shot rifle, zero misses', 'Carabine à 1 coup sans raté', 'Rifle monotiro sin fallos', 'Однозарядка без промахов'),
  mk('b054', 'weapon', 'medium', 'Pistole unter 25 m (Vital)', 'Handgun vital hit under 25 m', 'Arme de poing vitale <25 m', 'Arma corta vital <25 m', 'Пистолет в убойную <25 м'),

  // --- SPECIES & TRACKS (18) ---
  mk('b055', 'species', 'easy', '1 Tier der Klasse 1–2', '1 Class 1–2 animal', '1 animal classe 1–2', '1 animal clase 1–2', '1 зверь класса 1–2'),
  mk('b056', 'species', 'easy', '1 Tier der Klasse 3–4', '1 Class 3–4 animal', '1 animal classe 3–4', '1 animal clase 3–4', '1 зверь класса 3–4'),
  mk('b057', 'species', 'easy', '1 Tier der Klasse 5–6', '1 Class 5–6 animal', '1 animal classe 5–6', '1 animal clase 5–6', '1 зверь класса 5–6'),
  mk('b058', 'species', 'medium', '1 Tier der Klasse 7–9', '1 Class 7–9 animal', '1 animal classe 7–9', '1 animal clase 7–9', '1 зверь класса 7–9'),
  mk('b059', 'species', 'medium', '1 Raubtier (Fuchs/Wolf/Bär/Löwe…)', '1 Predator species', '1 espèce prédatrice', '1 especie depredadora', '1 хищник любого вида'),
  mk('b060', 'species', 'easy', '1 Ente oder Gans erlegen', 'Harvest 1 duck or goose', 'Prélever 1 canard ou oie', 'Abatir 1 pato o ganso', 'Добыть утку или гуся'),
  mk('b061', 'species', 'easy', '1 Hirschart erlegen', 'Harvest 1 deer species', 'Prélever 1 cervidé', 'Abatir 1 cérvido', 'Добыть любого оленя'),
  mk('b062', 'species', 'medium', '1 Wildschwein / Schweineart', 'Harvest 1 boar/hog species', 'Prélever 1 sanglier/cochon', 'Abatir 1 jabalí', 'Добыть кабана'),
  mk('b063', 'species', 'medium', '1 Bär, Bison oder Büffel', 'Harvest 1 bear, bison or buffalo', 'Ours, bison ou buffle', 'Oso, bisonte o búfalo', 'Медведь, бизон или буйвол'),
  mk('b064', 'species', 'easy', '1 Hase / Kaninchen', 'Harvest 1 hare or rabbit', 'Prélever 1 lièvre/lapin', 'Abatir 1 liebre/conejo', 'Добыть зайца или кролика'),
  mk('b065', 'species', 'medium', '1 Fasan, Pute oder Schneehuhn', '1 pheasant, turkey or grouse', 'Faisan, dinde ou lagopède', 'Faisán, pavo o urogallo', 'Фазан, индейка или тетерев'),
  mk('b066', 'species', 'easy', '3 verschiedene Tierarten erlegen', 'Harvest 3 different species', 'Prélever 3 espèces différentes', 'Abatir 3 especies distintas', 'Добыть 3 разных вида'),
  mk('b067', 'species', 'medium', '5 verschiedene Tierarten erlegen', 'Harvest 5 different species', 'Prélever 5 espèces différentes', 'Abatir 5 especies distintas', 'Добыть 5 разных видов'),
  mk('b068', 'species', 'hard', '2 verschiedene Raubtiere', '2 different predator species', '2 prédateurs différents', '2 depredadores distintos', '2 разных хищника'),
  mk('b069', 'species', 'easy', 'Tier über Spur verfolgt (200 m+)', 'Track animal 200 m+ before kill', 'Pister sur 200 m+ avant tir', 'Rastrear 200 m+ antes del tiro', 'Выследить зверя 200 м+'),
  mk('b070', 'species', 'medium', 'Blutspur über 150 m erfolgreich', 'Recover blood trail 150 m+', 'Piste de sang 150 m+', 'Rastro de sangre 150 m+', 'Кровяной след 150 м+'),
  mk('b071', 'species', 'hard', 'Altes Männchen (Max-Schwierigkeit)', 'Max-difficulty level male', 'Mâle niveau max', 'Macho nivel máximo', 'Самец макс. уровня'),
  mk('b072', 'species', 'medium', 'Tier am Wasser (Trinkzone)', 'Harvest at a Drink Zone', 'Prise à la zone d’eau', 'Captura en abrevadero', 'Добыть у водопоя'),

  // --- STEALTH & STALK (14) ---
  mk('b073', 'stealth', 'easy', 'Abschuss im Liegen (Prone)', 'Shot while prone', 'Tir couché', 'Disparo tumbado', 'Выстрел лёжа'),
  mk('b074', 'stealth', 'easy', 'Abschuss in der Hocke (Crouch)', 'Shot while crouched', 'Tir accroupi', 'Disparo agachado', 'Выстрел сидя'),
  mk('b075', 'stealth', 'medium', 'Ohne Warnruf anpirschen (<35 m)', 'Stalk within 35 m unalerted', 'Approche <35 m sans alerte', 'Acercarse <35 m sin alerta', 'Подойти <35 м без тревоги'),
  mk('b076', 'stealth', 'hard', 'Ohne Fernglas-Spot erlegen', 'Harvest without spotting first', 'Prise sans repérage jumelles', 'Captura sin avistar antes', 'Добыть без бинокля'),
  mk('b077', 'stealth', 'medium', 'Mit günstigem Wind (Gegenwind)', 'Harvest strictly into the wind', 'Prise face au vent', 'Captura viento de cara', 'Подход строго против ветра'),
  mk('b078', 'stealth', 'easy', 'Ohne Sprint zur Beute pirschen', 'No sprinting on this stalk', 'Aucun sprint sur l’approche', 'Sin esprintar en el acecho', 'Без бега на сближении'),
  mk('b079', 'stealth', 'medium', 'Tier per Lockpfeife angelockt', 'Lure kill using a caller', 'Prise attirée à l’appeau', 'Captura con reclamo', 'Добыть с помощью манка'),
  mk('b080', 'stealth', 'hard', 'Ohne Geruchsentferner (<25 m)', 'Under 25 m, no scent cover', '<25 m sans anti-odeur', '<25 m sin antiolor', '<25 м без нейтрализатора'),
  mk('b081', 'stealth', 'medium', 'Nachtjagd zwischen 22:00–04:00', 'Night kill (22:00–04:00)', 'Chasse de nuit (22h–04h)', 'Caza nocturna (22:00–04:00)', 'Ночная охота (22:00–04:00)'),
  mk('b082', 'stealth', 'easy', 'Morgengrauen-Kill (05:00–07:30)', 'Dawn kill (05:00–07:30)', 'Prise à l’aube (05h–07h30)', 'Al amanecer (05:00–07:30)', 'На рассвете (05:00–07:30)'),
  mk('b083', 'stealth', 'medium', 'Kill bei Regen, Nebel oder Schnee', 'Kill in rain, fog or snow', 'Prise sous pluie/brouillard/neige', 'En lluvia, niebla o nieve', 'В дождь, туман или снег'),
  mk('b084', 'stealth', 'hard', '2 Tiere derselben Herde ohne Flucht', '2 from same herd unspooked', '2 du même troupeau sans fuite', '2 de la misma manada sin huida', '2 из стада без паники'),
  mk('b085', 'stealth', 'medium', 'Tier im Ruhegebiet (Rest Zone)', 'Harvest at a Rest Zone', 'Prise en zone de repos', 'Captura en zona de descanso', 'Добыть в зоне отдыха'),
  mk('b086', 'stealth', 'easy', 'Tier beim Fressen (Feed Zone)', 'Harvest at a Feed Zone', 'Prise en zone de nourrissage', 'Captura en zona de comida', 'Добыть на кормёжке'),

  // --- TACTICAL & MAP (14) ---
  mk('b087', 'tactical', 'medium', 'Abschuss aus einem Hochsitz', 'Kill from a hunting stand', 'Tir depuis un mirador', 'Tiro desde puesto alto', 'Выстрел с вышки'),
  mk('b088', 'tactical', 'medium', 'Abschuss aus einem Tarnzelt', 'Kill from a ground blind', 'Tir depuis une tente d’affût', 'Tiro desde puesto suelo', 'Выстрел из засидки'),
  mk('b089', 'tactical', 'medium', 'Abschuss vom Dreibein (Tripod)', 'Kill from a tripod stand', 'Tir depuis un trépied', 'Tiro desde trípode', 'Выстрел с трипода'),
  mk('b090', 'tactical', 'easy', '2 Kills in unter 3 Minuten', '2 harvests in under 3 minutes', '2 prises en moins de 3 min', '2 capturas en menos de 3 min', '2 добычи быстрее 3 минут'),
  mk('b091', 'tactical', 'hard', '3 Kills in unter 2 Minuten', '3 harvests in under 2 minutes', '3 prises en moins de 2 min', '3 capturas en menos de 2 min', '3 добычи быстрее 2 минут'),
  mk('b092', 'tactical', 'easy', 'Neue Need Zone entdeckt', 'Discover a new Need Zone', 'Découvrir une nouvelle zone', 'Descubrir nueva zona', 'Открыть новую зону'),
  mk('b093', 'tactical', 'easy', 'Aussichtsturm / Außenposten', 'Unlock an outpost/lookout', 'Débloquer un avant-poste', 'Desbloquear un puesto', 'Открыть вышку / аванпост'),
  mk('b094', 'tactical', 'medium', 'Kill ohne Schnellreise davor', 'No fast travel before kill', 'Aucun voyage rapide avant', 'Sin viaje rápido previo', 'Без быстрого перемещения'),
  mk('b095', 'tactical', 'easy', 'Foto im Kamera-Modus schießen', 'Take a wildlife camera photo', 'Prendre 1 photo animalière', 'Hacer 1 foto de fauna', 'Сделать фото зверя'),
  mk('b096', 'tactical', 'medium', 'Jagdhund-Einsatz zur Suche', 'Track or retrieve using a dog', 'Utiliser un chien de chasse', 'Usar un perro de caza', 'Использовать охот. собаку'),
  mk('b097', 'tactical', 'medium', 'Abschuss von über 30 m Höhe', 'Elevated shot (ridge/cliff)', 'Tir en surplomb (falaise)', 'Tiro desde altura', 'Выстрел с возвышенности'),
  mk('b098', 'tactical', 'hard', 'Ohne HUD-Marker (Kompass aus)', 'Kill with minimal/no HUD', 'Tir avec HUD minimal', 'Captura con HUD mínimo', 'Добыча без меток HUD'),
  mk('b099', 'tactical', 'easy', '500 m+ zu Fuß zum Zielgebiet', 'Walk 500 m+ before shooting', 'Marcher 500 m+ avant tir', 'Caminar 500 m+ antes del tiro', 'Пройти 500 м+ пешком'),
  mk('b100', 'tactical', 'hard', 'Clean Sweep: 3 Schuss = 3 Kills', 'Clean Sweep: 3 shots = 3 kills', '3 tirs = 3 prises nettes', '3 tiros = 3 capturas limpias', '3 выстрела = 3 добычи'),
  ...BINGO_TASKS_EXTRA,
];

// --- Deterministic Seeded PRNG (Mulberry32 + FNV-1a Hash) ---
export function hashStringToSeed(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateRandomSeedCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n: number) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `COTW-${pick(4)}-${pick(4)}`;
}

export function generateBingoBoard(
  seedCode: string,
  diff: 'all' | BingoDifficulty,
  cat: 'all' | BingoCategory,
  freeCenter: boolean
): { cells: Array<BingoTask | null>; poolSize: number } {
  const primaryPool = BINGO_TASKS.filter(
    (t) => (diff === 'all' || t.diff === diff) && (cat === 'all' || t.cat === cat)
  );
  const rng = mulberry32(hashStringToSeed(`${seedCode.trim().toUpperCase()}|${diff}|${cat}|${freeCenter ? 1 : 0}`));

  const shuffle = <T,>(arr: T[]): T[] => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  const needed = freeCenter ? 24 : 25;
  let chosen = shuffle(primaryPool);

  // If filter pool has fewer than needed, top up deterministically from remaining tasks
  if (chosen.length < needed) {
    const usedIds = new Set(chosen.map((t) => t.id));
    const fallback = shuffle(BINGO_TASKS.filter((t) => !usedIds.has(t.id)));
    chosen = [...chosen, ...fallback];
  }

  chosen = chosen.slice(0, needed);
  const cells: Array<BingoTask | null> = [];
  let idx = 0;
  for (let i = 0; i < 25; i++) {
    if (freeCenter && i === 12) {
      cells.push(null);
    } else {
      cells.push(chosen[idx++]);
    }
  }

  return { cells, poolSize: primaryPool.length };
}

export const BINGO_LINES: number[][] = [
  // Rows
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  // Cols
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  // Diagonals
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

export function findWinningLines(checked: boolean[]): number[][] {
  return BINGO_LINES.filter((line) => line.every((idx) => Boolean(checked[idx])));
}

export function formatTimerMs(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const totalSec = Math.floor(safe / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const ds = Math.floor((safe % 1000) / 100);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${ds}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${ds}`;
}
