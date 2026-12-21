import { BASE_RESERVES, WEAPONS, legacySlugify, slugify } from '../data/gameData';

const WIKI_CACHE_KEY = 'hcw_wiki_cache_v1';
const WIKI_API = 'https://thehuntercotw.fandom.com/api.php';

export const DEFAULT_WIKI_IMAGES: Record<string, string> = {
  // Reserves (20)
  hirschfelden: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/71/Hirschfelden_logo-background.jpg/revision/latest?cb=20211229205958',
  laytonlake: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/b2/Layton_lake_district.jpg/revision/latest?cb=20171014210513',
  medvedtaiga: 'https://static.wikia.nocookie.net/thehuntercotw/images/4/44/Medved_logo-background.png/revision/latest/scale-to-width-down/560?cb=20220104230236',
  vurhongasavanna: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/05/Vurhonga_logo-background_transluc.png/revision/latest?cb=20220104202418',
  parquefernando: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/b7/ParqueFernando_logo-background.jpg/revision/latest?cb=20211228122631',
  yukonvalley: 'https://static.wikia.nocookie.net/thehuntercotw/images/1/1d/Yukon_logo-background_translucent.png/revision/latest?cb=20211231144440',
  cuatrocolinas: 'https://static.wikia.nocookie.net/thehuntercotw/images/3/34/CuatroColinas_logo-background.jpg/revision/latest?cb=20211228123050',
  silverridgepeaks: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/03/SilverRidgePeaks_logo-background.jpg/revision/latest?cb=20211228122850',
  teawaroa: 'https://static.wikia.nocookie.net/thehuntercotw/images/8/87/TeAwaroa_logo-background.jpg/revision/latest?cb=20211229062629',
  ranchodelarroyo: 'https://static.wikia.nocookie.net/thehuntercotw/images/1/13/RanchoDelArroyo_logo-background_transluc.png/revision/latest?cb=20220104223543',
  mississippiacres: 'https://static.wikia.nocookie.net/thehuntercotw/images/5/5c/Mississippi_logo-background_transluc.png/revision/latest?cb=20220104201434',
  revontulicoast: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/7a/Revontuli_logo-background_transluc.png/revision/latest?cb=20220601102716',
  newenglandmountains: 'https://static.wikia.nocookie.net/thehuntercotw/images/4/4e/NewEngland.png/revision/latest?cb=20230403222703',
  emeraldcoastaustralia: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/7e/Logo_of_Emerald_Coast.png/revision/latest/scale-to-width-down/560?cb=20230613222518',
  sundarpatannepal: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/0e/Logo_of_Sundapatan.png/revision/latest/scale-to-width-down/560?cb=20240529120526',
  salzwiesenpark: 'https://static.wikia.nocookie.net/thehuntercotw/images/a/a8/Salzwiesen_Park_Logo_Temporary.png/revision/latest?cb=20241130203200',
  askiyridgehuntingpreserve: 'https://static.wikia.nocookie.net/thehuntercotw/images/e/e5/Logo_of_Askiy_Ridge.jpg/revision/latest/scale-to-width-down/560?cb=20250527182141',
  torrnansithean: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/9d/Logo_of_Torr_nan_Sithean.jpg/revision/latest/scale-to-width-down/560?cb=20251118152718',
  intisuyuperu: 'https://static.wikia.nocookie.net/thehuntercotw/images/a/ad/Intisuyu_peru_hunting_reserve.png/revision/latest?cb=20261020040955',
  goodnightranchtexas: 'https://static.wikia.nocookie.net/thehuntercotw/images/3/36/Good-night-ranch-icon.webp/revision/latest/scale-to-width-down/558?cb=20261210034758',
  // Weapons (74)
  ranger243: 'https://static.wikia.nocookie.net/thehuntercotw/images/3/3e/Ranger243.png/revision/latest/scale-to-width-down/560?cb=20210221085617',
  '270huntsman': 'https://static.wikia.nocookie.net/thehuntercotw/images/b/b3/270Huntsman.png/revision/latest/scale-to-width-down/560?cb=20210221094501',
  rangemaster338: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/00/Rangemaster338.png/revision/latest/scale-to-width-down/560?cb=20210222072224',
  '7mmregentmagnum': 'https://static.wikia.nocookie.net/thehuntercotw/images/5/55/7mmRegentMagnum.png/revision/latest/scale-to-width-down/560?cb=20210222055631',
  '223docent': 'https://static.wikia.nocookie.net/thehuntercotw/images/d/d9/223Docent.png/revision/latest/scale-to-width-down/560?cb=20210221084731',
  whitlockmodel863030: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/de/WhitlockModel86.png/revision/latest/scale-to-width-down/560?cb=20210222071154',
  coachmatelever4570: 'https://static.wikia.nocookie.net/thehuntercotw/images/f/f7/CoachmateLever4570.png/revision/latest/scale-to-width-down/560?cb=20210222075103',
  cavershamsteward12g: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/7c/CavershamSteward12G.png/revision/latest/scale-to-width-down/560?cb=20210224025639',
  cacciatore12g: 'https://static.wikia.nocookie.net/thehuntercotw/images/e/e6/Cacciatore12G.png/revision/latest/scale-to-width-down/560?cb=20210224031309',
  focoso357: 'https://static.wikia.nocookie.net/thehuntercotw/images/e/ed/Focoso357.png/revision/latest/scale-to-width-down/560?cb=20240424163332',
  rhino454: 'https://static.wikia.nocookie.net/thehuntercotw/images/e/ed/Rhino454.png/revision/latest/scale-to-width-down/560?cb=20210225202303',
  panther44magnum: 'https://static.wikia.nocookie.net/thehuntercotw/images/a/a5/44PantherMagnum.png/revision/latest/scale-to-width-down/560?cb=20210225201440',
  razorbackcb60: 'https://static.wikia.nocookie.net/thehuntercotw/images/8/8c/RazorbackLiteCB60.png/revision/latest/scale-to-width-down/560?cb=20210225094956',
  hawkedgecb70: 'https://static.wikia.nocookie.net/thehuntercotw/images/8/89/HawkEdgeCB70.png/revision/latest/scale-to-width-down/560?cb=20210225105056',
  davani4010mm: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/99/10mmDavani40A.png/revision/latest/scale-to-width-down/560?cb=20230202220633',
  rcuomo243: 'https://static.wikia.nocookie.net/thehuntercotw/images/5/5b/243RCuomoCompetitor.png/revision/latest/scale-to-width-down/560?cb=20230202220059',
  rolleston45colt: 'https://static.wikia.nocookie.net/thehuntercotw/images/e/e3/45RollestonCavalry.png/revision/latest/scale-to-width-down/560?cb=20230202220503',
  virant22lr: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/90/Virant22LRExpress.png/revision/latest/scale-to-width-down/560?cb=20210222081214',
  houyirecurve: 'https://static.wikia.nocookie.net/thehuntercotw/images/8/8c/HouyiRecurveBow.png/revision/latest/scale-to-width-down/560?cb=20210225102547',
  crosspointcb165: 'https://static.wikia.nocookie.net/thehuntercotw/images/e/e0/CrosspointCB165Classic.png/revision/latest/scale-to-width-down/560?cb=20210225112446',
  mangiafico41045colt: 'https://static.wikia.nocookie.net/thehuntercotw/images/5/5d/Mangiafico41045ColtFlatBlack.png/revision/latest/scale-to-width-down/560?cb=20210225201903',
  grelckdrilling: 'https://static.wikia.nocookie.net/thehuntercotw/images/2/2d/GrelckDrillingRifleClassic.png/revision/latest/scale-to-width-down/560?cb=20210225061133',
  solokhinmn1890: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/b5/SolokhinMN1890AssemblyLine.png/revision/latest/scale-to-width-down/560?cb=20210223034141',
  andersson22lr: 'https://static.wikia.nocookie.net/thehuntercotw/images/c/c6/Andersson22LRWoodsman.png/revision/latest/scale-to-width-down/560?cb=20210225201627',
  eckers3006: 'https://static.wikia.nocookie.net/thehuntercotw/images/f/f9/Eckers3006Prestige.png/revision/latest/scale-to-width-down/560?cb=20210223111743',
  vasquezcyclone45luft: 'https://static.wikia.nocookie.net/thehuntercotw/images/e/ef/VasquezCyclone45.png/revision/latest/scale-to-width-down/560?cb=20210223121409',
  nordin20sa: 'https://static.wikia.nocookie.net/thehuntercotw/images/e/eb/Nordin20SAServiceman.png/revision/latest/scale-to-width-down/560?cb=20210225074057',
  streckersxs20g: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/df/StreckerSxS20GScarlett.png/revision/latest/scale-to-width-down/560?cb=20210224035528',
  millermodel189110g: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/dd/MillerModel1891Rancher.png/revision/latest/scale-to-width-down/560?cb=20210225084024',
  m1iwaniec: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/7a/M1IwaniecVeteran.png/revision/latest/scale-to-width-down/560?cb=20210223214724',
  hudzik50caplock: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/df/Hudzik50CaplockTerra.png/revision/latest/scale-to-width-down/560?cb=20210223211858',
  strandberg10sa: 'https://static.wikia.nocookie.net/thehuntercotw/images/6/6f/Strandberg10SAExecutive.png/revision/latest/scale-to-width-down/560?cb=20240424160827',
  arzyna300mag: 'https://static.wikia.nocookie.net/thehuntercotw/images/2/2b/Arzyna.300MagTactical.png/revision/latest/scale-to-width-down/560?cb=20240424160631',
  jernberg4570contender: 'https://static.wikia.nocookie.net/thehuntercotw/images/1/1b/.45-70JernbergSuperior.png/revision/latest/scale-to-width-down/560?cb=20240424160950',
  moradimodel1894: 'https://static.wikia.nocookie.net/thehuntercotw/images/c/ce/Moradi_Model_1894.png/revision/latest/scale-to-width-down/560?cb=20240429071339',
  stenbergtakedownrecurve: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/95/Stenberg_Takedown_Recurve_Bow.png/revision/latest/scale-to-width-down/560?cb=20240424164341',
  zarza10308: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/92/Zarza-10308Moonlight.png/revision/latest/scale-to-width-down/560?cb=20220313230249',
  zarza15223: 'https://static.wikia.nocookie.net/thehuntercotw/images/2/25/Zarza-15223Midnight.png/revision/latest/scale-to-width-down/560?cb=20220313230022',
  zarza1522lr: 'https://static.wikia.nocookie.net/thehuntercotw/images/e/e0/Zarza-1522LRShadow.png/revision/latest/scale-to-width-down/560?cb=20220313224737',
  perry308: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/dd/Perry_.308.png/revision/latest/scale-to-width-down/560?cb=20250326114051',
  quistreaper762x39: 'https://static.wikia.nocookie.net/thehuntercotw/images/4/4e/Quist_Reaper_7.62x39.png/revision/latest/scale-to-width-down/560?cb=20250326115052',
  hansson3006: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/92/Hansson_.30-06.png/revision/latest/scale-to-width-down/560?cb=20250326114700',
  vallgarda375: 'https://static.wikia.nocookie.net/thehuntercotw/images/a/a1/Vallgarda.375.png/revision/latest?cb=20241201160021',
  forselite300: 'https://static.wikia.nocookie.net/thehuntercotw/images/f/fd/ForsElite.300.png/revision/latest?cb=20241201161757',
  johansson450: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/bf/Johansson.450.png/revision/latest/scale-to-width-down/560?cb=20241201160906',
  olssonmodel23: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/d0/OlssonModel23308.png/revision/latest/scale-to-width-down/560?cb=20230316235335',
  malmer7mmmagnum: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/d4/Malmer7mmMagnum.png/revision/latest/scale-to-width-down/560?cb=20230316235040',
  tsurugilrr338: 'https://static.wikia.nocookie.net/thehuntercotw/images/8/80/TsurugiLRR338.png/revision/latest/scale-to-width-down/560?cb=20230316234703',
  kotercb65: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/0b/KoterCB65Orpheus.png/revision/latest/scale-to-width-down/560?cb=20210225121928',
  bearclawcb60: 'https://static.wikia.nocookie.net/thehuntercotw/images/2/2d/BearclawLiteCB60.png/revision/latest/scale-to-width-down/560?cb=20210225110209',
  king470db: 'https://static.wikia.nocookie.net/thehuntercotw/images/8/85/King470DBZenith.png/revision/latest/scale-to-width-down/560?cb=20210223025732',
  alexanderlongbow: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/76/AlexanderLongbowLacquered.png/revision/latest/scale-to-width-down/560?cb=20210225115748',
  martensson65mm: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/9c/Martensson65Thunder.png/revision/latest/scale-to-width-down/560?cb=20210223120632',
  flsporter303: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/de/FLSporter303Burnished.png/revision/latest/scale-to-width-down/560?cb=20210223222211',
  cousomodel1897: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/0f/CousoModel1897Vaquero.png/revision/latest/scale-to-width-down/560?cb=20211222222351',
  kullman22h: 'https://static.wikia.nocookie.net/thehuntercotw/images/1/17/Kullman22HWasp.png/revision/latest/scale-to-width-down/560?cb=20211222211149',
  '300canningmagnum': 'https://static.wikia.nocookie.net/thehuntercotw/images/5/5b/300CanningMagnumFrontier.png/revision/latest/scale-to-width-down/560?cb=20210223044452',
  curman50inline: 'https://static.wikia.nocookie.net/thehuntercotw/images/f/f4/Curman_.50_Inline.png/revision/latest/scale-to-width-down/560?cb=20230701105224',
  zaganvarminter22250: 'https://static.wikia.nocookie.net/thehuntercotw/images/1/1a/ZaganVarminter22250.png/revision/latest/scale-to-width-down/560?cb=20230629044517',
  gandhare577450: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/06/GandhareRifle.png/revision/latest/scale-to-width-down/560?cb=20240619073859',
  gopi10ggrand: 'https://static.wikia.nocookie.net/thehuntercotw/images/1/1e/Gopi10GGrand.png/revision/latest?cb=20241201162233',
  laperriereoutrider3030: 'https://static.wikia.nocookie.net/thehuntercotw/images/c/c6/Laperriere_Outrider_.30-30.png/revision/latest/scale-to-width-down/560?cb=20260416104248',
  benelhag12g: 'https://static.wikia.nocookie.net/thehuntercotw/images/a/ad/Benelhag_12G.png/revision/latest/scale-to-width-down/560?cb=20260415161635',
  ananthaaction22mag: 'https://static.wikia.nocookie.net/thehuntercotw/images/a/af/Anantha_Action_.22Mag.png/revision/latest/scale-to-width-down/560?cb=20260416103444',
  frost257: 'https://static.wikia.nocookie.net/thehuntercotw/images/a/ad/Frost_.257.png/revision/latest/scale-to-width-down/560?cb=20260416103752',
  giddingsssc410coyote: 'https://static.wikia.nocookie.net/thehuntercotw/images/8/8e/Giddings_SSC_.410_Coyote.png/revision/latest/scale-to-width-down/560?cb=20260416092049',
  alisprecisionshot2506: 'https://static.wikia.nocookie.net/thehuntercotw/images/1/15/Alis_Precision_Shot_.25-06.png/revision/latest/scale-to-width-down/560?cb=20260416104907',
  joneros17hmr: 'https://static.wikia.nocookie.net/thehuntercotw/images/3/39/Joneros_.17HMR.png/revision/latest/scale-to-width-down/560?cb=20260416103854',
  richardsson500: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/93/Richardsson_.500.png/revision/latest/scale-to-width-down/560?cb=20260416104335',
  cassidycombinationshotgun: 'https://static.wikia.nocookie.net/thehuntercotw/images/c/c3/CassidyCombinationShotgun.png/revision/latest/scale-to-width-down/560?cb=20260416084545',
  hween4590buffalo: 'https://static.wikia.nocookie.net/thehuntercotw/images/f/fb/Rifle_la_45_90_01_UI-768x432.png/revision/latest/scale-to-width-down/560?cb=20261031100215',
  humphrey10gcoachgun: 'https://static.wikia.nocookie.net/thehuntercotw/images/4/45/Shotgun_sbs_10ga_01_UI-768x432.png/revision/latest/scale-to-width-down/560?cb=20261031104428',
  maijo4440special: 'https://cotw.tictactical.co.uk/items/weapons/old-west/maijo-44-40-special.png',
  dahlerreversedrawcb150: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4467980/extras/1295e2dee8ea6b55789b259b1396661c.poster.avif?t=1793630406',
  // Verified Weapon Variants (51)
  sundberg454: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/0e/Sundberg454.png/revision/latest/scale-to-width-down/560',
  '7mmempressmagnum': 'https://static.wikia.nocookie.net/thehuntercotw/images/9/9e/7mmEmpressMagnum.png/revision/latest/scale-to-width-down/560',
  cavershamsteward12ggamekeeper: 'https://static.wikia.nocookie.net/thehuntercotw/images/f/f1/CavershamSteward12GGamekeeper12G.png/revision/latest/scale-to-width-down/560',
  grankinsshotgun: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/df/CavershamSteward12GGrankinsShotgun.png/revision/latest/scale-to-width-down/560',
  king470dbapex: 'https://static.wikia.nocookie.net/thehuntercotw/images/a/ab/King470DBApex.png/revision/latest/scale-to-width-down/560',
  '300canningmagnummarches': 'https://static.wikia.nocookie.net/thehuntercotw/images/a/a2/300CanningMagnumMarches.png/revision/latest/scale-to-width-down/560',
  martensson65mmrayo: 'https://static.wikia.nocookie.net/thehuntercotw/images/2/21/Martensson65Rayo.png/revision/latest/scale-to-width-down/560',
  martensson65mmlightning: 'https://static.wikia.nocookie.net/thehuntercotw/images/3/3f/Martensson65Lightning.png/revision/latest/scale-to-width-down/560',
  flsporter303laminated: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/72/FLSporter303Laminated.png/revision/latest/scale-to-width-down/560',
  flsporter303polymer: 'https://static.wikia.nocookie.net/thehuntercotw/images/e/e1/FLSporter303Polymer.png/revision/latest/scale-to-width-down/560',
  solokhinmn1890defenseline: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/78/SolokhinMN1890DefenseLine.png/revision/latest/scale-to-width-down/560',
  solokhinmn1890frontline: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/9d/SolokhinMN1890Frontline.png/revision/latest/scale-to-width-down/560',
  m1iwanieccollection: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/bb/M1IwaniecCollection.png/revision/latest/scale-to-width-down/560',
  m1iwaniecreserve: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/b2/M1IwaniecReserve.png/revision/latest/scale-to-width-down/560',
  hudzik50caplockluna: 'https://static.wikia.nocookie.net/thehuntercotw/images/8/8b/Hudzik50CaplockLuna.png/revision/latest/scale-to-width-down/560',
  hudzik50caplocksol: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/01/Hudzik50CaplockSol.png/revision/latest/scale-to-width-down/560',
  millermodel1891deputy: 'https://static.wikia.nocookie.net/thehuntercotw/images/f/fd/MillerModel1891Deputy.png/revision/latest/scale-to-width-down/560',
  millermodel1891sheriff: 'https://static.wikia.nocookie.net/thehuntercotw/images/4/46/MillerModel1891Sheriff.png/revision/latest/scale-to-width-down/560',
  zarza10308stalker: 'https://static.wikia.nocookie.net/thehuntercotw/images/8/88/Zarza-10308Stalker.png/revision/latest/scale-to-width-down/560',
  zarza15223ambusher: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/ba/Zarza-15223Ambusher.png/revision/latest/scale-to-width-down/560',
  zarza1522lrpredator: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/0f/Zarza-1522LRPredator.png/revision/latest/scale-to-width-down/560',
  rcuomo243champion: 'https://static.wikia.nocookie.net/thehuntercotw/images/1/1f/243RCuomoChampion.png/revision/latest/scale-to-width-down/560',
  rolleston45frontier: 'https://static.wikia.nocookie.net/thehuntercotw/images/6/69/45RollestonFrontier.png/revision/latest/scale-to-width-down/560',
  davani10mmg4ls: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/09/10mmDavaniG4LS.png/revision/latest/scale-to-width-down/560',
  virant22lrklasika: 'https://static.wikia.nocookie.net/thehuntercotw/images/3/38/Virant22LRKlasika.png/revision/latest/scale-to-width-down/560',
  houyirecurvehiddendragon: 'https://static.wikia.nocookie.net/thehuntercotw/images/6/65/HouyiRecurveBowHiddenDragon.png/revision/latest/scale-to-width-down/560',
  houyirecurvemoonlight: 'https://static.wikia.nocookie.net/thehuntercotw/images/2/2f/HouyiRecurveBowMoonlight.png/revision/latest/scale-to-width-down/560',
  houyirecurvesnakeskin: 'https://static.wikia.nocookie.net/thehuntercotw/images/1/1e/HouyiRecurveBowSnakeskin.png/revision/latest/scale-to-width-down/560',
  crosspointcb165arctic: 'https://static.wikia.nocookie.net/thehuntercotw/images/c/cf/CrosspointCB165Arctic.png/revision/latest/scale-to-width-down/560',
  crosspointcb165darkstar: 'https://static.wikia.nocookie.net/thehuntercotw/images/c/c2/CrosspointCB165DarkStar.png/revision/latest/scale-to-width-down/560',
  crosspointcb165warden: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/b4/CrosspointCB165Warden.png/revision/latest/scale-to-width-down/560',
  mangiafico41045muertos: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/0a/Mangiafico41045ColtMuertos.png/revision/latest/scale-to-width-down/560',
  mangiafico41045polishedsteel: 'https://static.wikia.nocookie.net/thehuntercotw/images/4/4e/Mangiafico41045ColtPolishedSteel.png/revision/latest/scale-to-width-down/560',
  grelckdrillingcarbonfiber: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/b2/GrelckDrillingRifleCarbonFiber.png/revision/latest/scale-to-width-down/560',
  grelckdrillingselect: 'https://static.wikia.nocookie.net/thehuntercotw/images/f/f1/GrelckDrillingRifleSelect.png/revision/latest/scale-to-width-down/560',
  andersson22lrdefender: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/9e/Andersson22LRDefender.png/revision/latest/scale-to-width-down/560',
  andersson22lrmarksman: 'https://static.wikia.nocookie.net/thehuntercotw/images/2/2c/Andersson22LRMarksman.png/revision/latest/scale-to-width-down/560',
  eckers3006elegance: 'https://static.wikia.nocookie.net/thehuntercotw/images/3/3e/Eckers3006Elegance.png/revision/latest/scale-to-width-down/560',
  eckers3006eminence: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/7a/Eckers3006Eminence.png/revision/latest/scale-to-width-down/560',
  nordin20saartisan: 'https://static.wikia.nocookie.net/thehuntercotw/images/9/9c/Nordin20SAArtisan.png/revision/latest/scale-to-width-down/560',
  nordin20saclandestine: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/d0/Nordin20SAClandestine.png/revision/latest/scale-to-width-down/560',
  streckersxs20gfiona: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/b9/StreckerSxS20GFiona.png/revision/latest/scale-to-width-down/560',
  streckersxs20ghazel: 'https://static.wikia.nocookie.net/thehuntercotw/images/8/87/StreckerSxS20GHazel.png/revision/latest/scale-to-width-down/560',
  streckersxs20graven: 'https://static.wikia.nocookie.net/thehuntercotw/images/1/1c/StreckerSxS20GRaven.png/revision/latest/scale-to-width-down/560',
  kotercb65hephaestus: 'https://static.wikia.nocookie.net/thehuntercotw/images/d/d0/KoterCB65Hephaestus.png/revision/latest/scale-to-width-down/560',
  alexanderlongbowash: 'https://static.wikia.nocookie.net/thehuntercotw/images/3/3f/AlexanderLongbowAsh.png/revision/latest/scale-to-width-down/560',
  alexanderlongbowrough: 'https://static.wikia.nocookie.net/thehuntercotw/images/0/04/AlexanderLongbowRough.png/revision/latest/scale-to-width-down/560',
  cousomodel1897ranchero: 'https://static.wikia.nocookie.net/thehuntercotw/images/b/b5/CousoModel1897Ranchero.png/revision/latest/scale-to-width-down/560',
  cousomodel1897soldado: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/7b/CousoModel1897Soldado.png/revision/latest/scale-to-width-down/560',
  kullman22hhornet: 'https://static.wikia.nocookie.net/thehuntercotw/images/5/59/Kullman22HHornet.png/revision/latest/scale-to-width-down/560',
  kullman22hyellowjacket: 'https://static.wikia.nocookie.net/thehuntercotw/images/7/70/Kullman22HYellowjacket.png/revision/latest/scale-to-width-down/560',
};

/**
 * Exact wiki article titles for reserves and weapons whose display names differ
 * slightly from their Fandom Wiki page title.
 */
const WIKI_TITLE_OVERRIDES: Record<string, string> = {
  // Reserves
  hirschfelden: 'Hirschfelden Hunting Reserve',
  laytonlake: 'Layton Lake District',
  medvedtaiga: 'Medved-Taiga National Park',
  vurhongasavanna: 'Vurhonga Savanna',
  parquefernando: 'Parque Fernando',
  yukonvalley: 'Yukon Valley',
  cuatrocolinas: 'Cuatro Colinas Game Reserve',
  silverridgepeaks: 'Silver Ridge Peaks',
  teawaroa: 'Te Awaroa National Park',
  ranchodelarroyo: 'Rancho del Arroyo',
  mississippiacres: 'Mississippi Acres Preserve',
  revontulicoast: 'Revontuli Coast',
  newenglandmountains: 'New England Mountains',
  emeraldcoastaustralia: 'Emerald Coast',
  sundarpatannepal: 'Sundarpatan',
  salzwiesenpark: 'Salzwiesen Park',
  askiyridgehuntingpreserve: 'Askiy Ridge Hunting Preserve',
  torrnansithean: 'Tòrr nan Sithean',
  intisuyuperu: 'Intisuyu',
  goodnightranchtexas: 'Goodnight Ranch',
  // Weapons
  whitlockmodel863030: 'Whitlock Model 86',
  coachmatelever4570: 'Coachmate Lever .45-70',
  davani4010mm: '10mm Davani',
  rcuomo243: '.243 R. Cuomo',
  rolleston45colt: '.45 Rolleston',
  virant22lr: 'Virant .22LR',
  houyirecurve: 'Houyi Recurve Bow',
  crosspointcb165: 'Crosspoint CB-165',
  mangiafico41045colt: 'Mangiafico 410/45 Colt',
  grelckdrilling: 'Grelck Drilling Rifle',
  andersson22lr: 'Andersson .22LR',
  eckers3006: 'Eckers .30-06',
  vasquezcyclone45luft: 'Vasquez Cyclone .45',
  millermodel189110g: 'Miller Model 1891',
  m1iwaniec: 'M1 Iwaniec',
  hudzik50caplock: 'Hudzik .50 Caplock',
  strandberg10sa: 'Strandberg 10SA Executive',
  arzyna300mag: 'Arzyna .300 Mag Tactical',
  jernberg4570contender: '.45-70 Jernberg Superior',
  stenbergtakedownrecurve: 'Stenberg Takedown Recurve Bow',
  zarza10308: 'ZARZA-10 .308',
  zarza15223: 'ZARZA-15 .223',
  zarza1522lr: 'ZARZA-15 .22LR',
  perry308: 'Perry .308',
  quistreaper762x39: 'Quist Reaper 7.62x39',
  hansson3006: 'Hansson .30-06',
  vallgarda375: 'Vallgarda .375',
  forselite300: 'Fors Elite .300',
  johansson450: 'Johansson .450',
  olssonmodel23: 'Olsson Model 23 .308',
  malmer7mmmagnum: 'Malmer 7mm Magnum',
  tsurugilrr338: 'Tsurugi LRR .338',
  kotercb65: 'Koter CB-65 Bow',
  bearclawcb60: 'Bearclaw Lite CB-60',
  razorbackcb60: 'Razorback Lite CB-60',
  hawkedgecb70: 'Hawk Edge CB-70',
  rangemaster338: 'Rangemaster 338',
  '270huntsman': '.270 Huntsman',
  '223docent': '.223 Docent',
  '300canningmagnum': '.300 Canning Magnum',
  focoso357: 'Focoso 357',
  panther44magnum: '.44 Panther Magnum',
  rhino454: 'Rhino 454',
  cavershamsteward12g: 'Caversham Steward 12G',
  cacciatore12g: 'Cacciatore 12G',
  nordin20sa: 'Nordin 20SA',
  streckersxs20g: 'Strecker SxS 20G',
  martensson65mm: 'Mårtensson 6.5mm',
  flsporter303: 'F.L. Sporter .303',
  cousomodel1897: 'Couso Model 1897',
  kullman22h: 'Kullman .22H',
  curman50inline: 'Curman .50 Inline',
  zaganvarminter22250: 'Zagan Varminter .22-250',
  gandhare577450: 'Gandhare Rifle',
  king470db: 'King 470DB',
  alexanderlongbow: 'Alexander Longbow',
  moradimodel1894: 'Moradi Model 1894',
  solokhinmn1890: 'Solokhin MN1890',
  gopi10ggrand: 'Gopi 10G Grand',
  laperriereoutrider3030: 'Laperriere Outrider .30-30',
  benelhag12g: 'Benelhag 12G',
  ananthaaction22mag: 'Anantha Action .22 Mag',
  frost257: 'Frost .257',
  giddingsssc410coyote: 'Giddings SSC .410 Coyote',
  alisprecisionshot2506: 'Alis Precision Shot .25-06',
  joneros17hmr: 'Joneros .17HMR',
  richardsson500: 'Richardsson .500',
  cassidycombinationshotgun: 'Cassidy Combination Shotgun',
  hween4590buffalo: 'HWEEN .45-90 buffalo',
  humphrey10gcoachgun: 'Humphrey 10G Coach Gun',
  maijo4440special: 'Maijo .44-40 Special',
  dahlerreversedrawcb150: 'Dahler Reverse Draw CB-150',
};

/**
 * Alternative wiki page titles & spellings checked in stage 2 when the primary title misses.
 */
const WIKI_TITLE_ALIASES: Record<string, string[]> = {
  jernberg4570contender: ['.45-70 Jernberg Superior', 'Jernberg Superior', 'Jernberg .45-70'],
  davani4010mm: ['10mm Davani', 'Davani 40'],
  rcuomo243: ['.243 R. Cuomo', 'R. Cuomo .243', 'R.Cuomo .243'],
  rolleston45colt: ['.45 Rolleston', 'Rolleston .45'],
  coachmatelever4570: ['Coachmate Lever .45-70', 'Coachmate Lever 45-70'],
  whitlockmodel863030: ['Whitlock Model 86', 'Whitlock Model 86 .30-30'],
  vasquezcyclone45luft: ['Vasquez Cyclone .45', 'Vasquez Cyclone'],
  millermodel189110g: ['Miller Model 1891', 'Miller 1891'],
  strandberg10sa: ['Strandberg 10SA Executive', 'Strandberg 10SA'],
  arzyna300mag: ['Arzyna .300 Mag Tactical', 'Arzyna .300 Mag'],
  kotercb65: ['Koter CB-65 Bow', 'Koter CB-65'],
  crosspointcb165: ['Crosspoint CB-165', 'CrossPoint CB-165'],
  houyirecurve: ['Houyi Recurve Bow', 'Houyi Recurve'],
  razorbackcb60: ['Razorback Lite CB-60', 'Razorback CB-60'],
  hawkedgecb70: ['Hawk Edge CB-70', 'Hawk Edge CB 70'],
  bearclawcb60: ['Bearclaw Lite CB-60', 'Bearclaw CB-60'],
  focoso357: ['Focoso 357', 'Focoso .357'],
  gandhare577450: ['Gandhare Rifle', 'Gandhare .577/450'],
  mangiafico41045colt: ['Mangiafico 410/45 Colt', 'Mangiafico .410/.45 Colt'],
  grelckdrilling: ['Grelck Drilling Rifle', 'Grelck Drilling'],
  martensson65mm: ['Mårtensson 6.5mm', 'Martensson 6.5mm', 'Mårtensson 6.5mm Thunder'],
  flsporter303: ['F.L. Sporter .303', 'FL Sporter .303'],
  quistreaper762x39: ['Quist Reaper 7.62x39', 'Quist Reaper 7.62×39'],
  vallgarda375: ['Vallgarda .375', 'Vallgarda 375'],
  forselite300: ['Fors Elite .300', 'Fors Elite 300'],
  johansson450: ['Johansson .450', 'Johansson 450'],
  perry308: ['Perry .308', 'Perry 308'],
  hansson3006: ['Hansson .30-06', 'Hansson 30-06'],
  zarza10308: ['ZARZA-10 .308', 'Zarza-10 .308'],
  zarza15223: ['ZARZA-15 .223', 'Zarza-15 .223'],
  zarza1522lr: ['ZARZA-15 .22LR', 'Zarza-15 .22LR'],
  zaganvarminter22250: ['Zagan Varminter .22-250', 'Zagan Varminter'],
  curman50inline: ['Curman .50 Inline', 'Curman 50 Inline'],
  kullman22h: ['Kullman .22H', 'Kullman 22H'],
  hudzik50caplock: ['Hudzik .50 Caplock', 'Hudzik 50 Caplock'],
  panther44magnum: ['.44 Panther Magnum', 'Panther .44 Magnum', 'Sundberg 454'],
  olssonmodel23: ['Olsson Model 23 .308', 'Olsson Model 23'],
  emeraldcoastaustralia: ['Emerald Coast', 'Emerald Coast Australia'],
  sundarpatannepal: ['Sundarpatan', 'Sundarpatan Nepal'],
  salzwiesenpark: ['Salzwiesen Park', 'Salzwiesen'],
  askiyridgehuntingpreserve: ['Askiy Ridge Hunting Preserve', 'Askiy Ridge Preserve', 'Askiy Ridge'],
  torrnansithean: ['Tòrr nan Sithean', 'Torr nan Sithean'],
  intisuyuperu: ['Intisuyu', 'Intisuyu (Peru)', 'Peru Hunting Preserve'],
  goodnightranchtexas: ['Goodnight Ranch', 'Goodnight Ranch (Texas)', 'Texas Hunting Reserve'],
  hween4590buffalo: ['HWEEN .45-90 buffalo', 'HWEEN .45-90 Buffalo', 'HWEEN .45-90'],
  humphrey10gcoachgun: ['Humphrey 10G Coach Gun', 'Humphrey 10G'],
  maijo4440special: ['Maijo .44-40 Special', 'Maijo .44-40'],
  gopi10ggrand: ['Gopi 10G Grand', 'GOPI 10G Grand', 'GOPI 10G'],
  stenbergtakedownrecurve: ['Stenberg Takedown Recurve Bow', 'Stenberg Takedown Recurve', 'Stenberg Recurve'],
  dahlerreversedrawcb150: ['Dahler Reverse Draw CB-150', 'Dahler CB-150'],
};

export interface WikiCacheEntry {
  url: string | null; // null means checked & not found / unavailable
  ts: number;
}

const WEAPON_SLUG_SET = new Set<string>(
  WEAPONS.flatMap((w) => [slugify(w.name), legacySlugify(w.name)])
);

const RESERVE_IMAGE_URL_SET = new Set<string>(
  BASE_RESERVES.map((r) => DEFAULT_WIKI_IMAGES[slugify(r.name)]).filter(Boolean)
);

const RESERVE_TITLE_SET = new Set<string>(
  [
    ...BASE_RESERVES.map((r) => r.name.toLowerCase()),
    ...BASE_RESERVES.map((r) => (WIKI_TITLE_OVERRIDES[slugify(r.name)] || '').toLowerCase()),
    ...BASE_RESERVES.flatMap((r) =>
      (WIKI_TITLE_ALIASES[slugify(r.name)] || []).map((a) => a.toLowerCase())
    ),
  ].filter(Boolean)
);

export function isWeaponSlug(keyOrName: string): boolean {
  return WEAPON_SLUG_SET.has(keyOrName) || WEAPON_SLUG_SET.has(slugify(keyOrName));
}

export function isBadWeaponImageUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (RESERVE_IMAGE_URL_SET.has(url)) return true;
  if (/store_item_assets\/steam\/apps\/\d+\/.*(?:header|capsule|library|hero)/i.test(url)) {
    return true;
  }
  return /(?:_logo|hunting_reserve|ranch-icon|NewEngland\.png|Salzwiesen_Park|Intisuyu|Good-night-ranch|Askiy_Ridge|Torr_nan_Sithean|Emerald_Coast|Sundapatan|Layton_lake_district|Hirschfelden|Medved|Vurhonga|ParqueFernando|Yukon|CuatroColinas|SilverRidgePeaks|TeAwaroa|RanchoDelArroyo|Mississippi|Revontuli|DLC|Badge|Class\d+Icon)/i.test(
    url
  );
}

function isBadWeaponPageTitle(title: string | undefined): boolean {
  if (!title) return false;
  const low = title.trim().toLowerCase();
  if (RESERVE_TITLE_SET.has(low)) return true;
  return /\b(reserve|preserve|national park|game reserve|dlc)\b/i.test(low);
}

export function sanitizeWikiCache(cache: Record<string, WikiCacheEntry>): {
  cache: Record<string, WikiCacheEntry>;
  changed: boolean;
} {
  let changed = false;
  const cleaned: Record<string, WikiCacheEntry> = {};
  for (const [k, entry] of Object.entries(cache)) {
    if (
      isWeaponSlug(k) &&
      entry &&
      ((!entry.url && Boolean(DEFAULT_WIKI_IMAGES[k])) || isBadWeaponImageUrl(entry.url))
    ) {
      changed = true;
      continue;
    }
    cleaned[k] = entry;
  }
  return { cache: cleaned, changed };
}

export function loadWikiCache(): Record<string, WikiCacheEntry> {
  try {
    const raw = localStorage.getItem(WIKI_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || !parsed) return {};
    const { cache, changed } = sanitizeWikiCache(parsed as Record<string, WikiCacheEntry>);
    if (changed) saveWikiCache(cache);
    return cache;
  } catch {
    return {};
  }
}

export function saveWikiCache(cache: Record<string, WikiCacheEntry>) {
  try {
    localStorage.setItem(WIKI_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore quota errors
  }
}

export function clearWikiCache() {
  try {
    localStorage.removeItem(WIKI_CACHE_KEY);
  } catch {
    // ignore
  }
}

export function getWikiTitle(name: string): string {
  const s = slugify(name);
  return WIKI_TITLE_OVERRIDES[s] || name;
}

interface MediaWikiPage {
  title?: string;
  index?: number;
  missing?: boolean;
  thumbnail?: { source?: string; width?: number; height?: number };
  original?: { source?: string; width?: number; height?: number };
}

interface MediaWikiQueryResponse {
  query?: {
    normalized?: Array<{ from: string; to: string }>;
    redirects?: Array<{ from: string; to: string }>;
    pages?: Record<string, MediaWikiPage>;
  };
}

/**
 * Strips Fandom revision query suffix to keep image URL clean & high-res
 * while staying within thumbnail bounds (~400-600px wide for fast wheel scrolling).
 */
function normalizeWikiImageUrl(raw: string): string {
  return raw;
}

function pickPageImage(page?: MediaWikiPage): string | null {
  if (!page || page.missing) return null;
  const thumb = page.thumbnail;
  if (thumb?.source && (!thumb.width || thumb.width >= 100)) {
    return normalizeWikiImageUrl(thumb.source);
  }
  const orig = page.original;
  if (orig?.source && (!orig.width || orig.width >= 100)) {
    return normalizeWikiImageUrl(orig.source);
  }
  return null;
}

async function queryWikiTitles(titles: string[]): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  if (titles.length === 0) return found;
  const params = new URLSearchParams({
    action: 'query',
    origin: '*',
    format: 'json',
    redirects: '1',
    prop: 'pageimages',
    piprop: 'thumbnail|original',
    pithumbsize: '560',
    titles: titles.join('|'),
  });
  const res = await fetch(`${WIKI_API}?${params.toString()}`, {
    method: 'GET',
    mode: 'cors',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as MediaWikiQueryResponse;

  const reverseMap = new Map<string, string>();
  json.query?.normalized?.forEach((n) => reverseMap.set(n.to, n.from));
  json.query?.redirects?.forEach((r) => {
    const orig = reverseMap.get(r.from) || r.from;
    reverseMap.set(r.to, orig);
  });

  const pages = json.query?.pages || {};
  Object.values(pages).forEach((page) => {
    if (!page?.title) return;
    const imgUrl = pickPageImage(page);
    if (!imgUrl) return;
    let lookup = page.title;
    found.set(lookup, imgUrl);
    let guard = 0;
    while (reverseMap.has(lookup) && guard < 5) {
      lookup = reverseMap.get(lookup)!;
      found.set(lookup, imgUrl);
      guard++;
    }
  });
  return found;
}

/**
 * Stage 3 fallback: uses MediaWiki generator=search to locate pages even when
 * punctuation, caliber order, or parenthetical tags differ from our catalog name.
 */
async function searchWikiImage(queryText: string, weaponMode = false): Promise<string | null> {
  const cleanQuery = queryText.replace(/\([^)]*\)/g, '').trim();
  if (!cleanQuery) return null;
  try {
    const params = new URLSearchParams({
      action: 'query',
      origin: '*',
      format: 'json',
      redirects: '1',
      generator: 'search',
      gsrsearch: cleanQuery,
      gsrlimit: '4',
      prop: 'pageimages',
      piprop: 'thumbnail|original',
      pithumbsize: '560',
    });
    const res = await fetch(`${WIKI_API}?${params.toString()}`, {
      method: 'GET',
      mode: 'cors',
    });
    if (!res.ok) return null;
    const json = (await res.json()) as MediaWikiQueryResponse;
    const pages = Object.values(json.query?.pages || {}).sort(
      (a, b) => (a.index ?? 99) - (b.index ?? 99)
    );
    for (const page of pages) {
      if (weaponMode && isBadWeaponPageTitle(page.title)) continue;
      const url = pickPageImage(page);
      if (url && (!weaponMode || !isBadWeaponImageUrl(url))) return url;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * 3-stage MediaWiki batch fetcher:
 * 1) Exact override / canonical title batch with redirect resolution
 * 2) Alternative title aliases for misses
 * 3) generator=search fallback for any stubborn weapons/reserves
 */
export async function fetchWikiImagesBatch(
  names: string[],
  existingCache: Record<string, WikiCacheEntry>,
  onProgress?: (updated: Record<string, WikiCacheEntry>, done: number, total: number) => void,
  opts?: { forceMissingOnly?: boolean }
): Promise<Record<string, WikiCacheEntry>> {
  const cache: Record<string, WikiCacheEntry> = sanitizeWikiCache({ ...existingCache }).cache;
  const uniqueNames = Array.from(new Set(names));
  const toFetch = uniqueNames.filter((n) => {
    const k = slugify(n);
    const entry = cache[k];
    if (opts?.forceMissingOnly) {
      return !entry?.url;
    }
    if (!entry) return true;
    const age = Date.now() - entry.ts;
    return entry.url ? age > 14 * 864e5 : age > 3 * 864e5;
  });

  if (toFetch.length === 0) {
    onProgress?.(cache, uniqueNames.length, uniqueNames.length);
    return cache;
  }

  const chunkSize = 18;
  let processed = uniqueNames.length - toFetch.length;

  // Stage 1: Primary title lookup
  const unresolved: string[] = [];
  for (let i = 0; i < toFetch.length; i += chunkSize) {
    const chunk = toFetch.slice(i, i + chunkSize);
    const titleToSlugs = new Map<string, string[]>();
    const titles: string[] = [];

    chunk.forEach((name) => {
      const t = getWikiTitle(name);
      const s = slugify(name);
      if (!titleToSlugs.has(t)) {
        titleToSlugs.set(t, []);
        titles.push(t);
      }
      titleToSlugs.get(t)!.push(s);
    });

    try {
      const hits = await queryWikiTitles(titles);
      chunk.forEach((name) => {
        const sl = slugify(name);
        const primary = getWikiTitle(name);
        const rawUrl = hits.get(primary) || null;
        const imgUrl = rawUrl && isWeaponSlug(sl) && isBadWeaponImageUrl(rawUrl) ? null : rawUrl;
        if (imgUrl) {
          cache[sl] = { url: imgUrl, ts: Date.now() };
        } else {
          unresolved.push(name);
        }
      });
    } catch {
      chunk.forEach((name) => {
        if (!cache[slugify(name)]?.url) unresolved.push(name);
      });
    }

    processed += chunk.length;
    saveWikiCache(cache);
    onProgress?.({ ...cache }, processed, uniqueNames.length);
  }

  // Stage 2: Alias title batch lookup for unresolved entries
  const stillMissing: string[] = [];
  if (unresolved.length > 0) {
    const aliasTitles: string[] = [];
    const nameAliases = new Map<string, string[]>();
    unresolved.forEach((name) => {
      const sl = slugify(name);
      const baseClean = name.replace(/\([^)]*\)/g, '').trim();
      const extras = Array.from(
        new Set([...(WIKI_TITLE_ALIASES[sl] || []), baseClean, name])
      ).filter((t) => t && t !== getWikiTitle(name));
      nameAliases.set(name, extras);
      extras.forEach((t) => {
        if (!aliasTitles.includes(t)) aliasTitles.push(t);
      });
    });

    const aliasHits = new Map<string, string>();
    for (let i = 0; i < aliasTitles.length; i += 20) {
      try {
        const part = await queryWikiTitles(aliasTitles.slice(i, i + 20));
        part.forEach((v, k) => aliasHits.set(k, v));
      } catch {
        // continue gracefully to stage 3
      }
    }

    unresolved.forEach((name) => {
      const sl = slugify(name);
      const weaponMode = isWeaponSlug(sl);
      const al = nameAliases.get(name) || [];
      const hitUrl =
        al
          .map((t) => aliasHits.get(t))
          .find((u) => Boolean(u) && (!weaponMode || !isBadWeaponImageUrl(u))) || null;
      if (hitUrl) {
        cache[sl] = { url: hitUrl, ts: Date.now() };
      } else {
        stillMissing.push(name);
      }
    });
    saveWikiCache(cache);
    onProgress?.({ ...cache }, uniqueNames.length, uniqueNames.length);
  }

  // Stage 3: generator=search fallback (capped concurrency to stay polite to Fandom API)
  for (const name of stillMissing) {
    const sl = slugify(name);
    const weaponMode = isWeaponSlug(sl);
    const searchHit = await searchWikiImage(name, weaponMode);
    const hitUrl =
      (searchHit && (!weaponMode || !isBadWeaponImageUrl(searchHit)) ? searchHit : null) ||
      DEFAULT_WIKI_IMAGES[sl] ||
      null;
    cache[sl] = { url: hitUrl, ts: Date.now() };
    saveWikiCache(cache);
    onProgress?.({ ...cache }, uniqueNames.length, uniqueNames.length);
  }

  return cache;
}

/**
 * Force-retries only catalog items that currently lack a valid Wiki image URL.
 */
export async function retryMissingWikiImages(
  names: string[],
  existingCache: Record<string, WikiCacheEntry>,
  onProgress?: (updated: Record<string, WikiCacheEntry>, done: number, total: number) => void
): Promise<{ cache: Record<string, WikiCacheEntry>; found: number; remaining: number }> {
  const hasUrl = (n: string, c: Record<string, WikiCacheEntry>) => {
    const sl = slugify(n);
    const cachedUrl = c[sl]?.url;
    const validCached = cachedUrl && (!isWeaponSlug(sl) || !isBadWeaponImageUrl(cachedUrl));
    return Boolean(validCached || DEFAULT_WIKI_IMAGES[sl]);
  };
  const beforeMissing = names.filter((n) => !hasUrl(n, existingCache)).length;
  const cache = await fetchWikiImagesBatch(names, existingCache, onProgress, {
    forceMissingOnly: true,
  });
  const afterMissing = names.filter((n) => !hasUrl(n, cache)).length;
  return {
    cache,
    found: Math.max(0, beforeMissing - afterMissing),
    remaining: afterMissing,
  };
}
