import { Lang } from './gameData';
import type { BingoCategory, BingoDifficulty, BingoTask } from './bingoData';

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

// 50 ADDITIONAL unique Bingo micro-tasks (b101 - b150) -> 150 total with b001-b100
export const BINGO_TASKS_EXTRA: BingoTask[] = [
  // --- TROPHY (18: b101-b118) ---
  mk('b101', 'trophy', 'hard', 'Diamant-Raubtier erlegen', 'Harvest a Diamond predator', 'Prélever un prédateur Diamant', 'Abatir un depredador Diamante', 'Добыть бриллиантового хищника'),
  mk('b102', 'trophy', 'hard', 'Diamant-Vogel erlegen', 'Harvest a Diamond bird', 'Prélever un oiseau Diamant', 'Abatir un ave Diamante', 'Добыть бриллиантовую птицу'),
  mk('b103', 'trophy', 'medium', 'Gold-Ente oder Gold-Gans', 'Gold duck or goose trophy', 'Canard ou oie Or', 'Pato o ganso Oro', 'Золотая утка или гусь'),
  mk('b104', 'trophy', 'medium', 'Gold-Wildschwein erlegen', 'Harvest a Gold boar/hog', 'Sanglier ou cochon Or', 'Jabalí trofeo Oro', 'Золотой кабан'),
  mk('b105', 'trophy', 'hard', 'Trophäenwertung über 300', 'Trophy rating over 300', 'Score trophée > 300', 'Puntuación trofeo > 300', 'Рейтинг трофея выше 300'),
  mk('b106', 'trophy', 'medium', 'Trophäenwertung über 150', 'Trophy rating over 150', 'Score trophée > 150', 'Puntuación trofeo > 150', 'Рейтинг трофея выше 150'),
  mk('b107', 'trophy', 'easy', '1 Tier über 100 kg Gewicht', 'Harvest an animal over 100 kg', 'Animal de plus de 100 kg', 'Animal de más de 100 kg', 'Добыть зверя тяжелее 100 кг'),
  mk('b108', 'trophy', 'medium', '1 Tier über 700 kg Gewicht', 'Harvest an animal over 700 kg', 'Animal de plus de 700 kg', 'Animal de más de 700 kg', 'Добыть зверя тяжелее 700 кг'),
  mk('b109', 'trophy', 'hard', '3× Gold in einer Bingo-Runde', '3 Gold trophies on this board', '3 trophées Or sur la grille', '3 trofeos Oro en la partida', '3 золотых трофея за игру'),
  mk('b110', 'trophy', 'easy', '1 Tier mit über 700 $ Erlös', '1 harvest worth over $700', '1 prise valant > 700 $', '1 captura de más de 700 $', '1 добыча дороже 700 $'),
  mk('b111', 'trophy', 'hard', '1 Tier mit über 1500 $ Erlös', '1 harvest worth over $1,500', '1 prise valant > 1 500 $', '1 captura de más de 1.500 $', '1 добыча дороже 1 500 $'),
  mk('b112', 'trophy', 'medium', 'Leucistic, dilute oder spirit Fell', 'Leucistic, dilute or spirit fur', 'Pelage leucistique/dilué/esprit', 'Pelaje leucístico/diluido/espíritu', 'Окрас лейцист, размытый или дух'),
  mk('b113', 'trophy', 'hard', 'Piebald-Trophäe (Silber oder besser)', 'Piebald Silver+ trophy', 'Pie Argent ou mieux', 'Piebald Plata o mejor', 'Пегий трофей Серебро+'),
  mk('b114', 'trophy', 'medium', 'Weibliches Tier mit Silber-Wert', 'Harvest a heavy female (max wt)', 'Femelle de poids maximal', 'Hembra de peso máximo', 'Самка максимального веса'),
  mk('b115', 'trophy', 'easy', 'Geweihträger-Männchen (3+ Enden)', 'Antlered male (level 2+)', 'Mâle à bois (niveau 2+)', 'Macho con astas (nivel 2+)', 'Рогатый самец (уровень 2+)'),
  mk('b116', 'trophy', 'hard', 'Mythen-Stufe (8 - Mythical) erlegen', 'Harvest a Level 8 - Mythical', 'Abattre un niveau 8 Mythique', 'Abatir un nivel 8 Mítico', 'Добыть уровень 8 Мифический'),
  mk('b117', 'trophy', 'hard', 'Legendäres Tier (9 - Legendary)', 'Harvest a Level 9 - Legendary', 'Abattre un niveau 9 Légendaire', 'Abatir un nivel 9 Legendario', 'Добыть уровень 9 Легендарный'),
  mk('b118', 'trophy', 'easy', 'Kein kaputtes Trophäenorgan (10×)', 'Zero ruined trophy organs (3×)', '0 organe trophée abîmé (3×)', '0 órganos trofeo dañados (3×)', 'Без порчи трофея (3×)'),

  // --- DISTANCE & SHOT (18: b119-b136) ---
  mk('b119', 'distance', 'easy', 'Abschuss zwischen 50–100 m', 'Kill shot between 50–100 m', 'Tir réussi entre 50–100 m', 'Disparo entre 50–100 m', 'Выстрел на 50–100 м'),
  mk('b120', 'distance', 'medium', 'Abschuss über 250 m', 'Kill shot over 250 m', 'Tir réussi à plus de 250 m', 'Disparo a más de 250 m', 'Выстрел дальше 250 м'),
  mk('b121', 'distance', 'hard', 'Weitschuss über 400 m', 'Long shot over 400 m', 'Tir longue distance > 400 m', 'Tiro lejano de más de 400 m', 'Дальний выстрел > 400 м'),
  mk('b122', 'distance', 'hard', 'Extrem-Nahkampf unter 10 m', 'Extreme close shot under 10 m', 'Tir ultra proche < 10 m', 'Disparo extremo < 10 m', 'В упор ближе 10 м'),
  mk('b123', 'distance', 'medium', 'Herz- oder Doppel-Lunge auf 150 m+', 'Heart or double-lung at 150 m+', 'Cœur/double poumon à 150 m+', 'Corazón/doble pulmón a 150 m+', 'Сердце/2 лёгких с 150 м+'),
  mk('b124', 'distance', 'hard', 'Leber + Lunge mit einer Kugel', 'Liver + lung combo shot', 'Combo foie + poumon', 'Combo hígado + pulmón', 'Комбо печень + лёгкое'),
  mk('b125', 'distance', 'medium', 'Schuss bergauf (Steilhang)', 'Uphill vital kill shot', 'Tir vital en montée', 'Tiro vital cuesta arriba', 'Выстрел в гору в убойную'),
  mk('b126', 'distance', 'medium', 'Schuss bergab (Kamm/Tal)', 'Downhill vital kill shot', 'Tir vital en descente', 'Tiro vital cuesta abajo', 'Выстрел под уклон в убойную'),
  mk('b127', 'distance', 'easy', '2× Broadside-Lungentreffer', '2× clean broadside lung shots', '2× poumons de flanc nets', '2× pulmones laterales limpios', '2× боковое попадание в лёгкое'),
  mk('b128', 'distance', 'hard', '1× Lungenschuss von schräg vorn', 'Quartering-to lung vital shot', 'Poumon de trois-quarts face', 'Pulmón de frente en ángulo', 'Лёгкое с угла спереди'),
  mk('b129', 'distance', 'hard', '1× Lungenschuss von schräg hinten', 'Quartering-away lung vital shot', 'Poumon de trois-quarts arrière', 'Pulmón de espaldas en ángulo', 'Лёгкое в угон под углом'),
  mk('b130', 'distance', 'easy', '2× Soforttod (0 m Fluchtweg)', '2× instant drop (0 m trail)', '2× mort nette (0 m fuite)', '2× caída instantánea (0 m)', '2× падение на месте (0 м)'),
  mk('b131', 'distance', 'medium', '3× Vitaltreffer ohne Fehlschuss', '3 vital hits in a row', '3 tirs vitaux d’affilée', '3 tiros vitales seguidos', '3 убойных попадания подряд'),
  mk('b132', 'distance', 'hard', '5× Vitaltreffer ohne Fehlschuss', '5 vital hits in a row', '5 tirs vitaux d’affilée', '5 tiros vitales seguidos', '5 убойных попаданий подряд'),
  mk('b133', 'distance', 'medium', 'Flugvogel auf über 35 m', 'Flying bird shot over 35 m', 'Oiseau en vol à 35 m+', 'Ave en vuelo a 35 m+', 'Птица в полёте с 35 м+'),
  mk('b134', 'distance', 'hard', 'Rennendes Raubtier gestoppt', 'Stop a fleeing/charging predator', 'Stopper un prédateur en fuite', 'Abatir depredador a la carrera', 'Добыть бегущего хищника'),
  mk('b135', 'distance', 'medium', 'Schnell-Double: 2 Kills unter 15 s', 'Double kill within 15 seconds', 'Doublé en moins de 15 s', 'Doblete en menos de 15 s', 'Дуплет быстрее 15 секунд'),
  mk('b136', 'distance', 'hard', 'Triple-Schlag aus derselben Position', '3 harvests from one spot', '3 prises du même poste', '3 capturas desde el mismo sitio', '3 добычи с одной точки'),

  // --- WEAPON & STYLE (18: b137-b154) ---
  mk('b137', 'weapon', 'easy', 'Kill mit Unterhebelrepetierer', '1 kill with a lever-action', '1 prise à levier de sous-garde', '1 captura con rifle palanca', '1 добыча из рычажной винтовки'),
  mk('b138', 'weapon', 'medium', 'Kill mit Drilling / Kombinationswaffe', '1 kill with a drilling gun', '1 prise au drilling', '1 captura con rifle drilling', '1 добыча из дриллинга'),
  mk('b139', 'weapon', 'medium', 'Kill mit Einzellader-Pistole', '1 kill with a break-action handgun', '1 prise pistolet basculant', '1 captura pistola monotiro', '1 добыча из однозарядного пистолета'),
  mk('b140', 'weapon', 'hard', 'Langbogen (Recurve/Trad.) Kill', 'Traditional/recurve bow kill', '1 prise à l’arc traditionnel', '1 captura con arco recurvo', 'Добыча из традиционного лука'),
  mk('b141', 'weapon', 'medium', 'Bogen-Kill unter 20 m', 'Bow kill under 20 m', 'Tir à l’arc à moins de 20 m', 'Tiro con arco a < 20 m', 'Из лука ближе 20 м'),
  mk('b142', 'weapon', 'hard', 'Bogen-Herzschuss', 'Bow heart shot', 'Tir à l’arc au cœur', 'Corazón con arco', 'Выстрел из лука в сердце'),
  mk('b143', 'weapon', 'medium', 'Schrotflinte mit Buckshot (<25 m)', 'Shotgun buckshot kill (<25 m)', 'Chevrotine < 25 m', 'Postas buckshot < 25 m', 'Картечью ближе 25 м'),
  mk('b144', 'weapon', 'easy', 'Flinte mit Birdshot (Vogel)', 'Shotgun birdshot bird kill', 'Oiseau au petit plomb', 'Ave con perdigón birdshot', 'Птица мелкой дробью'),
  mk('b145', 'weapon', 'hard', 'Vorderlader-Kill über 150 m', 'Muzzleloader kill over 150 m', 'Poudre noire à plus de 150 m', 'Avancarga a más de 150 m', 'Дульнозарядное с 150 м+'),
  mk('b146', 'weapon', 'medium', 'Luftgewehr-Kill auf Fuchs/Hase', 'Air rifle kill (hare/fox)', 'Carabine à air sur lièvre/renard', 'Aire comprimido en liebre/zorro', 'Пневматика по зайцу/лисе'),
  mk('b147', 'weapon', 'hard', 'Soft-Point Munition Vitaltreffer', 'Vital kill using soft-point ammo', 'Tir vital balle soft-point', 'Tiro vital munición expansiva', 'Убойный выстрел пулей Soft-Point'),
  mk('b148', 'weapon', 'easy', 'Polymer-Tip Lungentreffer', 'Lung kill with polymer-tip ammo', 'Poumon en Polymer-Tip', 'Pulmón con Polymer-Tip', 'Лёгкое пулей Polymer-Tip'),
  mk('b149', 'weapon', 'hard', 'Kimme & Korn über 75 m', 'Iron sights kill over 75 m', 'Mire ouverte à plus de 75 m', 'Mira abierta a más de 75 m', 'Открытый прицел с 75 м+'),
  mk('b150', 'weapon', 'medium', 'Red-Dot Kill auf laufendes Tier', 'Red-dot kill on moving game', 'Point rouge sur cible mobile', 'Punto rojo en movimiento', 'Коллиматор по бегущему зверю'),
];
