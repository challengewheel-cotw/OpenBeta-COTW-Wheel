import { Lang } from './gameData';

export type NeedZoneType = 'drink' | 'feed' | 'rest';
export type NeedZoneWindow = [number, number]; // [startHour, endHour] in 0..24 (0.5 = :30)

export interface NeedZoneSchedule {
  drink: NeedZoneWindow[];
  feed: NeedZoneWindow[];
  rest: NeedZoneWindow[];
}

export type SpeciesCategory = 'great_one' | 'predator' | 'big_game' | 'small_game' | 'bird';

export interface SpeciesGuideEntry {
  id: string;
  names: Record<Lang, string>;
  category: SpeciesCategory;
  animalClass: number;
  maxLevel: number;
  isGreatOne: boolean;
  trophy: {
    silver: number;
    gold: number;
    diamond: number;
  };
  rareFurs: string[];
  veryRareFurs: string[];
  fabledFurs: string[];
  reserves: string[];
  imageUrl: string;
  isPredator: boolean;
  defaultZones: NeedZoneSchedule;
  reserveZones?: Record<string, NeedZoneSchedule>;
}

export const getZonesForReserve = (
  species: SpeciesGuideEntry,
  reserveName?: string
): NeedZoneSchedule => {
  if (reserveName && species.reserveZones && species.reserveZones[reserveName]) {
    return species.reserveZones[reserveName];
  }
  return species.defaultZones;
};

export const isHourInWindows = (hour: number, windows: NeedZoneWindow[]): boolean => {
  const h = ((hour % 24) + 24) % 24;
  return windows.some(([start, end]) => {
    if (start === 0 && end >= 24) return true;
    if (start < end) return h >= start && h < end;
    // Wrap around midnight (e.g. 21 -> 3)
    return h >= start || h < end;
  });
};

export const getActiveZonesAtHour = (
  schedule: NeedZoneSchedule,
  hour: number
): NeedZoneType[] => {
  const active: NeedZoneType[] = [];
  if (isHourInWindows(hour, schedule.drink)) active.push('drink');
  if (isHourInWindows(hour, schedule.feed)) active.push('feed');
  if (isHourInWindows(hour, schedule.rest)) active.push('rest');
  return active;
};

export const formatHour = (h: number): string => {
  const norm = h === 24 ? 24 : ((h % 24) + 24) % 24;
  const hh = Math.floor(norm);
  const mm = Math.round((norm - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};

export const formatWindows = (windows: NeedZoneWindow[]): string => {
  if (!windows.length) return '—';
  return windows.map(([s, e]) => `${formatHour(s)}–${formatHour(e)}`).join(', ');
};

export const SPECIES_GUIDE: SpeciesGuideEntry[] = [
  {
    "id": "moose",
    "names": {
      "de": "Elch",
      "en": "Moose",
      "fr": "Élan",
      "es": "Alce",
      "ru": "Лось"
    },
    "category": "great_one",
    "animalClass": 8,
    "maxLevel": 5,
    "isGreatOne": true,
    "trophy": {
      "silver": 86.22,
      "gold": 194.09,
      "diamond": 274.99
    },
    "rareFurs": [
      "Piebald",
      "Mosaic"
    ],
    "veryRareFurs": [
      "Acromelanistic",
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [
      "Two Tone",
      "Birch",
      "Spruce",
      "Ashen",
      "Speckled",
      "Oak"
    ],
    "reserves": [
      "Layton Lake",
      "Medved-Taiga",
      "Yukon Valley",
      "Te Awaroa",
      "Revontuli Coast",
      "New England Mountains",
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/2/27/Moose.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          12,
          16
        ]
      ],
      "feed": [
        [
          4,
          8
        ],
        [
          16,
          24
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          8,
          12
        ]
      ]
    }
  },
  {
    "id": "black_bear",
    "names": {
      "de": "Schwarzbär",
      "en": "Black Bear",
      "fr": "Ours noir",
      "es": "Oso negro",
      "ru": "Чёрный медведь"
    },
    "category": "great_one",
    "animalClass": 7,
    "maxLevel": 9,
    "isGreatOne": true,
    "trophy": {
      "silver": 14.3,
      "gold": 19.2,
      "diamond": 22.8
    },
    "rareFurs": [
      "Cinnamon"
    ],
    "veryRareFurs": [
      "Blonde",
      "Brown"
    ],
    "fabledFurs": [
      "Chestnut",
      "Glacier",
      "Spirit",
      "Spotted"
    ],
    "reserves": [
      "Layton Lake",
      "Silver Ridge Peaks",
      "Mississippi Acres",
      "New England Mountains",
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/c/c4/BlackBear.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          4,
          8
        ]
      ],
      "feed": [
        [
          0,
          4
        ],
        [
          20,
          24
        ]
      ],
      "rest": [
        [
          8,
          20
        ]
      ]
    }
  },
  {
    "id": "jaguar",
    "names": {
      "de": "Jaguar",
      "en": "Jaguar",
      "fr": "Jaguar",
      "es": "Jaguar",
      "ru": "Ягуар"
    },
    "category": "great_one",
    "animalClass": 6,
    "maxLevel": 9,
    "isGreatOne": true,
    "trophy": {
      "silver": 35,
      "gold": 40,
      "diamond": 43.75
    },
    "rareFurs": [
      "Pseudo Melanistic",
      "Piebald",
      "Leucistic"
    ],
    "veryRareFurs": [
      "Albino"
    ],
    "fabledFurs": [
      "Umbrafade",
      "Ivorybark",
      "Rosewash",
      "Tapestry",
      "Vellum",
      "Giltdusk",
      "Porcelain"
    ],
    "reserves": [
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/f/fc/Jaguar.jpg/revision/latest/scale-to-width-down/640?cb=20261014225203",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          21,
          24
        ]
      ],
      "feed": [
        [
          0,
          6
        ]
      ],
      "rest": [
        [
          15,
          18
        ]
      ]
    }
  },
  {
    "id": "gray_wolf",
    "names": {
      "de": "Grauwolf",
      "en": "Gray Wolf",
      "fr": "Loup gris",
      "es": "Lobo gris",
      "ru": "Серый волк"
    },
    "category": "great_one",
    "animalClass": 6,
    "maxLevel": 9,
    "isGreatOne": true,
    "trophy": {
      "silver": 32,
      "gold": 36,
      "diamond": 39
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Dark Gray",
      "Eggwhite",
      "Red Brown",
      "Acromelanistic",
      "Albino",
      "Melanistic",
      "Melanistic Charcoal"
    ],
    "fabledFurs": [],
    "reserves": [
      "Yukon Valley",
      "Medved-Taiga",
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/97/GrayWolf.png/revision/latest/scale-to-width-down/640?cb=20250619025958",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          0,
          3
        ]
      ],
      "feed": [
        [
          3,
          6
        ],
        [
          18,
          24
        ]
      ],
      "rest": [
        [
          6,
          18
        ]
      ]
    }
  },
  {
    "id": "red_deer",
    "names": {
      "de": "Rothirsch",
      "en": "Red Deer",
      "fr": "Cerf élaphe",
      "es": "Ciervo rojo",
      "ru": "Благородный олень"
    },
    "category": "great_one",
    "animalClass": 6,
    "maxLevel": 9,
    "isGreatOne": true,
    "trophy": {
      "silver": 90.5,
      "gold": 182.25,
      "diamond": 251.07
    },
    "rareFurs": [
      "Piebald Variation 1",
      "Piebald Variation 2"
    ],
    "veryRareFurs": [
      "Albino",
      "Erythristic",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [
      "Spotted"
    ],
    "reserves": [
      "Hirschfelden",
      "Parque Fernando",
      "Cuatro Colinas",
      "Te Awaroa",
      "Emerald Coast Australia",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/97/RedDeer.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          6,
          10
        ]
      ],
      "feed": [
        [
          13,
          21
        ]
      ],
      "rest": [
        [
          0,
          6
        ],
        [
          10,
          13
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "scimitar_horned_oryx",
    "names": {
      "de": "Säbelantilope",
      "en": "Scimitar-Horned Oryx",
      "fr": "Oryx dammah",
      "es": "Órice de cimitarra",
      "ru": "Сахарский орикс"
    },
    "category": "great_one",
    "animalClass": 6,
    "maxLevel": 5,
    "isGreatOne": true,
    "trophy": {
      "silver": 99.68,
      "gold": 130.43,
      "diamond": 153.49
    },
    "rareFurs": [
      "Leucistic",
      "Piebald"
    ],
    "veryRareFurs": [
      "Melanistic",
      "Albino"
    ],
    "fabledFurs": [
      "Caliche",
      "Haboob",
      "Sandweaver",
      "Sirocco",
      "Thunderstone",
      "Wadi"
    ],
    "reserves": [
      "Goodnight Ranch (Texas)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/72/Scimitar_Horned_Oryx.jpg/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          21,
          24
        ]
      ],
      "feed": [
        [
          0,
          6
        ],
        [
          18,
          21
        ]
      ],
      "rest": [
        [
          6,
          18
        ]
      ]
    }
  },
  {
    "id": "mule_deer",
    "names": {
      "de": "Maultierhirsch",
      "en": "Mule Deer",
      "fr": "Cerf mulet",
      "es": "Ciervo mulo",
      "ru": "Чернохвостый олень"
    },
    "category": "great_one",
    "animalClass": 5,
    "maxLevel": 5,
    "isGreatOne": true,
    "trophy": {
      "silver": 98.36,
      "gold": 220.54,
      "diamond": 312.17
    },
    "rareFurs": [
      "Dilute"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic",
      "Piebald Variation 1",
      "Piebald Variation 2"
    ],
    "fabledFurs": [],
    "reserves": [
      "Parque Fernando",
      "Silver Ridge Peaks",
      "Rancho del Arroyo",
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/b/bd/MuleDeer.png/revision/latest/scale-to-width-down/640?cb=20250619025557",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          15,
          18.5
        ]
      ],
      "feed": [
        [
          0,
          6.5
        ],
        [
          21,
          0.5
        ]
      ],
      "rest": [
        [
          6,
          15.5
        ],
        [
          18,
          21.5
        ]
      ]
    },
    "reserveZones": {
      "Askiy Ridge": {
        "drink": [
          [
            15,
            18
          ]
        ],
        "feed": [
          [
            0,
            6
          ],
          [
            21,
            24
          ]
        ],
        "rest": [
          [
            6,
            15
          ],
          [
            18,
            21
          ]
        ]
      }
    }
  },
  {
    "id": "wild_boar",
    "names": {
      "de": "Wildschwein",
      "en": "Wild Boar",
      "fr": "Sanglier",
      "es": "Jabalí",
      "ru": "Кабан"
    },
    "category": "great_one",
    "animalClass": 5,
    "maxLevel": 5,
    "isGreatOne": true,
    "trophy": {
      "silver": 37.5,
      "gold": 98.5,
      "diamond": 144.25
    },
    "rareFurs": [
      "Blackgold",
      "Purplegrey"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [
      "Ash",
      "Brindle",
      "Butterscotch",
      "Chalk",
      "Cinder",
      "Scorch",
      "Smolder",
      "Stitch",
      "Stripple"
    ],
    "reserves": [
      "Hirschfelden",
      "Medved-Taiga",
      "Cuatro Colinas",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/74/WildBoar.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          0,
          3
        ]
      ],
      "feed": [
        [
          3,
          6
        ],
        [
          17,
          24
        ]
      ],
      "rest": [
        [
          6,
          17
        ]
      ]
    }
  },
  {
    "id": "whitetail_deer",
    "names": {
      "de": "Weißwedelhirsch",
      "en": "Whitetail Deer",
      "fr": "Cerf de Virginie",
      "es": "Ciervo cola blanca",
      "ru": "Белохвостый олень"
    },
    "category": "great_one",
    "animalClass": 4,
    "maxLevel": 3,
    "isGreatOne": true,
    "trophy": {
      "silver": 112.05,
      "gold": 193.79,
      "diamond": 255.09
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [
      "Chestnut",
      "Glacier",
      "Spirit",
      "Spotted"
    ],
    "reserves": [
      "Layton Lake",
      "Rancho del Arroyo",
      "Mississippi Acres",
      "Revontuli Coast",
      "New England Mountains",
      "Askiy Ridge",
      "Intisuyu (Peru)",
      "Goodnight Ranch (Texas)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/92/WhitetailDeer.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          8,
          12
        ]
      ],
      "feed": [
        [
          4,
          8
        ],
        [
          16,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          12,
          16
        ],
        [
          20,
          24
        ]
      ]
    },
    "reserveZones": {
      "Rancho del Arroyo": {
        "drink": [
          [
            8,
            11
          ]
        ],
        "feed": [
          [
            4,
            8
          ],
          [
            14,
            21
          ]
        ],
        "rest": [
          [
            0,
            4
          ],
          [
            11,
            14
          ],
          [
            21,
            24
          ]
        ]
      },
      "Mississippi Acres": {
        "drink": [
          [
            8,
            11
          ]
        ],
        "feed": [
          [
            4,
            8
          ],
          [
            14,
            21
          ]
        ],
        "rest": [
          [
            0,
            4
          ],
          [
            11,
            14
          ],
          [
            21,
            24
          ]
        ]
      },
      "Askiy Ridge": {
        "drink": [
          [
            8,
            12
          ]
        ],
        "feed": [
          [
            4,
            8
          ],
          [
            16,
            24
          ]
        ],
        "rest": [
          [
            0,
            4
          ],
          [
            12,
            16
          ]
        ]
      },
      "Intisuyu (Peru)": {
        "drink": [
          [
            8,
            11
          ]
        ],
        "feed": [
          [
            4,
            8
          ]
        ],
        "rest": [
          [
            11,
            14
          ]
        ]
      }
    }
  },
  {
    "id": "fallow_deer",
    "names": {
      "de": "Damhirsch",
      "en": "Fallow Deer",
      "fr": "Daim européen",
      "es": "Gamo europeo",
      "ru": "Европейская лань"
    },
    "category": "great_one",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": true,
    "trophy": {
      "silver": 104.89,
      "gold": 187.81,
      "diamond": 249.99
    },
    "rareFurs": [
      "Piebald Variation 1",
      "Piebald Variation 2",
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [
      "Painted",
      "Hooded",
      "Silver",
      "Golden",
      "Mocha"
    ],
    "reserves": [
      "Hirschfelden",
      "Te Awaroa",
      "Emerald Coast Australia",
      "Tòrr nan Sithean",
      "Goodnight Ranch (Texas)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/79/FallowDeer.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          10,
          13
        ]
      ],
      "feed": [
        [
          6,
          10
        ],
        [
          17,
          21
        ]
      ],
      "rest": [
        [
          0,
          6
        ],
        [
          13,
          17
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "himalayan_tahr",
    "names": {
      "de": "Himalaja-Tahr",
      "en": "Himalayan Tahr",
      "fr": "Tahr de l’Himalaya",
      "es": "Tahr del Himalaya",
      "ru": "Гималайский тар"
    },
    "category": "great_one",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": true,
    "trophy": {
      "silver": 61.23,
      "gold": 84.46,
      "diamond": 101.87
    },
    "rareFurs": [
      "Black",
      "Dark Brown",
      "Dark Red",
      "Red",
      "White"
    ],
    "veryRareFurs": [
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Sundarpatan Nepal",
      "Te Awaroa"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/9d/Himalayan_Tahr.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11
        ],
        [
          14,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          11,
          14
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "taruca",
    "names": {
      "de": "Taruca (Andenhirsch)",
      "en": "Taruca",
      "fr": "Taruca",
      "es": "Taruca",
      "ru": "Тарука"
    },
    "category": "great_one",
    "animalClass": 3,
    "maxLevel": 5,
    "isGreatOne": true,
    "trophy": {
      "silver": 67.39,
      "gold": 86.97,
      "diamond": 101.66
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Erythristic",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [
      "Cirrus",
      "Eclipse",
      "Saffronglow",
      "Starthistle",
      "Stormcloak"
    ],
    "reserves": [
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/f/f5/Taruca.jpg/revision/latest/scale-to-width-down/640?cb=20261011092757",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          14,
          17
        ]
      ],
      "feed": [
        [
          7,
          10
        ]
      ],
      "rest": [
        [
          10,
          14
        ]
      ]
    }
  },
  {
    "id": "roe_deer",
    "names": {
      "de": "Reh",
      "en": "Roe Deer",
      "fr": "Chevreuil",
      "es": "Corzo",
      "ru": "Косуля"
    },
    "category": "great_one",
    "animalClass": 3,
    "maxLevel": 3,
    "isGreatOne": true,
    "trophy": {
      "silver": 41.04,
      "gold": 64.37,
      "diamond": 81.86
    },
    "rareFurs": [
      "Piebald Variation 1",
      "Piebald Variation 2",
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [
      "Kindledawn",
      "Wildfire",
      "Ghostveil",
      "Moonmarked",
      "Mistbound",
      "Rustveil"
    ],
    "reserves": [
      "Hirschfelden",
      "Cuatro Colinas",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/4/4f/RoeDeer.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          14,
          17
        ]
      ],
      "feed": [
        [
          4,
          10
        ],
        [
          17,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          10,
          14
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "red_fox",
    "names": {
      "de": "Rotfuchs",
      "en": "Red Fox",
      "fr": "Renard roux",
      "es": "Zorro rojo",
      "ru": "Рыжая лисица"
    },
    "category": "great_one",
    "animalClass": 2,
    "maxLevel": 9,
    "isGreatOne": true,
    "trophy": {
      "silver": 4.66,
      "gold": 10.03,
      "diamond": 14.05
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Hirschfelden",
      "Yukon Valley",
      "New England Mountains",
      "Emerald Coast Australia",
      "Salzwiesen Park",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/d/d5/RedFox.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          17,
          20
        ]
      ],
      "feed": [
        [
          0,
          7
        ],
        [
          20,
          24
        ]
      ],
      "rest": [
        [
          7,
          17
        ]
      ]
    }
  },
  {
    "id": "ring_necked_pheasant",
    "names": {
      "de": "Jagdfasan",
      "en": "Ring-Necked Pheasant",
      "fr": "Faisan de Colchide",
      "es": "Faisán común",
      "ru": "Обыкновенный фазан"
    },
    "category": "great_one",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": true,
    "trophy": {
      "silver": 9.1,
      "gold": 15.5,
      "diamond": 20.29
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Rancho del Arroyo",
      "Hirschfelden",
      "Cuatro Colinas",
      "New England Mountains",
      "Salzwiesen Park",
      "Askiy Ridge",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/8/87/RingNeckedPheasant.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11
        ],
        [
          14,
          21
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          11,
          14
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "bengal_tiger",
    "names": {
      "de": "Bengalischer Tiger",
      "en": "Bengal Tiger",
      "fr": "Tigre du Bengale",
      "es": "Tigre de Bengala",
      "ru": "Бенгальский тигр"
    },
    "category": "predator",
    "animalClass": 9,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 36,
      "gold": 48,
      "diamond": 57
    },
    "rareFurs": [
      "Gold",
      "Pseudo-Melanistic Variation 1",
      "Pseudo-Melanistic Variation 2",
      "Pseudo-Melanistic White Variation 1",
      "Pseudo-Melanistic White Variation 2",
      "White",
      "White Stripeless",
      "Albino",
      "Melanistic"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Sundarpatan Nepal"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/79/Bengal_Tiger.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          4,
          7
        ]
      ],
      "feed": [
        [
          7,
          10
        ],
        [
          14,
          17
        ],
        [
          20,
          24
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          10,
          14
        ],
        [
          17,
          20
        ]
      ]
    }
  },
  {
    "id": "lion",
    "names": {
      "de": "Löwe",
      "en": "Lion",
      "fr": "Lion",
      "es": "León",
      "ru": "Лев"
    },
    "category": "predator",
    "animalClass": 9,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 38,
      "gold": 44,
      "diamond": 48.5
    },
    "rareFurs": [
      "Dark Brown",
      "Blonde",
      "Albino"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Vurhonga Savanna"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/4/47/Lion.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          12,
          15
        ]
      ],
      "feed": [
        [
          0,
          8
        ]
      ],
      "rest": [
        [
          8,
          12
        ],
        [
          15,
          21.5
        ]
      ]
    }
  },
  {
    "id": "wild_yak",
    "names": {
      "de": "Wilder Yak",
      "en": "Wild Yak",
      "fr": "Yak sauvage",
      "es": "Yak salvaje",
      "ru": "Дикий як"
    },
    "category": "big_game",
    "animalClass": 9,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 174.6,
      "gold": 230.96,
      "diamond": 273.23
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Gold",
      "Leucistic",
      "Albino Variation 1",
      "Albino Variation 2"
    ],
    "fabledFurs": [],
    "reserves": [
      "Sundarpatan Nepal"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/a/a0/Yak.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          8,
          12
        ]
      ],
      "feed": [
        [
          4,
          8
        ],
        [
          16,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          12,
          16
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "plains_bison",
    "names": {
      "de": "Präriebison",
      "en": "Plains Bison",
      "fr": "Bison des plaines",
      "es": "Bisonte americano",
      "ru": "Степной бизон"
    },
    "category": "big_game",
    "animalClass": 9,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 117.73,
      "gold": 155.31,
      "diamond": 183.5
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Yukon Valley"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/1/13/PlainsBison.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          8,
          12
        ]
      ],
      "feed": [
        [
          4,
          8
        ],
        [
          16,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          12,
          16
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "water_buffalo",
    "names": {
      "de": "Wasserbüffel",
      "en": "Water Buffalo",
      "fr": "Buffle d’eau",
      "es": "Búfalo de agua",
      "ru": "Азиатский буйвол"
    },
    "category": "big_game",
    "animalClass": 9,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 84.27,
      "gold": 138.15,
      "diamond": 167.54
    },
    "rareFurs": [
      "Orange",
      "Albino"
    ],
    "veryRareFurs": [
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Parque Fernando",
      "Sundarpatan Nepal"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/d/d3/WaterBuffalo.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          12,
          15.5
        ]
      ],
      "feed": [
        [
          6,
          12.5
        ],
        [
          15,
          18.5
        ]
      ],
      "rest": [
        [
          0,
          6.5
        ],
        [
          18,
          21.5
        ]
      ]
    },
    "reserveZones": {
      "Sundarpatan Nepal": {
        "drink": [
          [
            12,
            15
          ]
        ],
        "feed": [
          [
            6,
            12
          ],
          [
            15,
            18
          ]
        ],
        "rest": [
          [
            0,
            6
          ],
          [
            18,
            24
          ]
        ]
      }
    }
  },
  {
    "id": "wood_bison",
    "names": {
      "de": "Waldbison",
      "en": "Wood Bison",
      "fr": "Bison des bois",
      "es": "Bisonte de bosque",
      "ru": "Лесной бизон"
    },
    "category": "big_game",
    "animalClass": 9,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 96.76,
      "gold": 131.75,
      "diamond": 158
    },
    "rareFurs": [
      "Dark Brown",
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/4/48/WoodBison.png/revision/latest/scale-to-width-down/640?cb=20250618103938",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          8,
          12
        ]
      ],
      "feed": [
        [
          4,
          8
        ],
        [
          16,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          12,
          16
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "cape_buffalo",
    "names": {
      "de": "Kaffernbüffel",
      "en": "Cape Buffalo",
      "fr": "Buffle du Cap",
      "es": "Búfalo cafre",
      "ru": "Африканский буйвол"
    },
    "category": "big_game",
    "animalClass": 9,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 73.3,
      "gold": 117.93,
      "diamond": 151.35
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Leucistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Vurhonga Savanna"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/3/3e/CapeBuffalo.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          9,
          12
        ]
      ],
      "feed": [
        [
          6,
          9.5
        ],
        [
          12,
          18.5
        ]
      ],
      "rest": [
        [
          0,
          6.5
        ],
        [
          18,
          21.5
        ]
      ]
    }
  },
  {
    "id": "banteng",
    "names": {
      "de": "Banteng",
      "en": "Banteng",
      "fr": "Banteng",
      "es": "Banteng",
      "ru": "Бантенг"
    },
    "category": "big_game",
    "animalClass": 9,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 71.77,
      "gold": 109.04,
      "diamond": 137
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Emerald Coast Australia"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/5/50/Banteng.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          17,
          20
        ]
      ],
      "feed": [
        [
          4,
          10
        ],
        [
          14,
          17
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          10,
          14
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "european_bison",
    "names": {
      "de": "Wisent (Europ. Bison)",
      "en": "European Bison",
      "fr": "Bison d’Europe",
      "es": "Bisonte europeo",
      "ru": "Европейский зубр"
    },
    "category": "big_game",
    "animalClass": 9,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 86.53,
      "gold": 110.01,
      "diamond": 127.62
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Hirschfelden"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/6/6e/EuropeanBison.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          10,
          14
        ]
      ],
      "feed": [
        [
          4,
          10
        ],
        [
          17,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          14,
          17
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "saltwater_crocodile",
    "names": {
      "de": "Leistenkrokodil",
      "en": "Saltwater Crocodile",
      "fr": "Crocodile marin",
      "es": "Cocodrilo marino",
      "ru": "Гребнистый крокодил"
    },
    "category": "predator",
    "animalClass": 8,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 420,
      "gold": 760,
      "diamond": 1015
    },
    "rareFurs": [
      "Piebald 1",
      "Piebald 2",
      "Light Brown"
    ],
    "veryRareFurs": [
      "Leucistic",
      "Melanistic",
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Emerald Coast Australia"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/f/f8/Crocodile.jpg/revision/latest/scale-to-width-down/640?cb=20240323214347",
    "isPredator": true,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          4
        ],
        [
          20,
          24
        ]
      ],
      "rest": [
        [
          4,
          20
        ]
      ]
    }
  },
  {
    "id": "grizzly_bear",
    "names": {
      "de": "Grizzlybär",
      "en": "Grizzly Bear",
      "fr": "Grizzly",
      "es": "Oso grizzly",
      "ru": "Гризли"
    },
    "category": "predator",
    "animalClass": 8,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 52.6,
      "gold": 60.8,
      "diamond": 66.94
    },
    "rareFurs": [
      "Brown"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Yukon Valley"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/94/GrizzlyBear.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          4,
          8
        ]
      ],
      "feed": [
        [
          0,
          4
        ],
        [
          20,
          24
        ]
      ],
      "rest": [
        [
          8,
          20
        ]
      ]
    }
  },
  {
    "id": "ankole_watusi",
    "names": {
      "de": "Ankole-Watusi",
      "en": "Ankole-Watusi",
      "fr": "Ankole-Watusi",
      "es": "Ankole-Watusi",
      "ru": "Анколе-ватуси"
    },
    "category": "big_game",
    "animalClass": 8,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 303.02,
      "gold": 397.18,
      "diamond": 467.8
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Goodnight Ranch (Texas)"
    ],
    "imageUrl": "",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          6,
          9
        ]
      ],
      "feed": [
        [
          3,
          6
        ],
        [
          12,
          18
        ]
      ],
      "rest": [
        [
          0,
          3
        ],
        [
          9,
          12
        ],
        [
          18,
          24
        ]
      ]
    }
  },
  {
    "id": "american_alligator",
    "names": {
      "de": "Amerikanischer Alligator",
      "en": "American Alligator",
      "fr": "Alligator d’Amérique",
      "es": "Aligátor americano",
      "ru": "Американский аллигатор"
    },
    "category": "predator",
    "animalClass": 7,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 226,
      "gold": 378,
      "diamond": 492
    },
    "rareFurs": [
      "Piebald 1–5"
    ],
    "veryRareFurs": [
      "Melanistic",
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Mississippi Acres"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/5/5f/AmericanAlligator.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          9.5
        ],
        [
          20,
          0.5
        ]
      ],
      "rest": [
        [
          9,
          20.5
        ]
      ]
    }
  },
  {
    "id": "black_caiman",
    "names": {
      "de": "Mohrenkaiman",
      "en": "Black Caiman",
      "fr": "Caïman noir",
      "es": "Caimán negro",
      "ru": "Чёрный кайман"
    },
    "category": "predator",
    "animalClass": 7,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 244,
      "gold": 372,
      "diamond": 468
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Leucistic",
      "Melanistic",
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/3/35/Black_Caiman.webp/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          0,
          24
        ]
      ],
      "feed": [
        [
          16,
          20
        ]
      ],
      "rest": [
        [
          12,
          16
        ]
      ]
    },
    "reserveZones": {
      "Intisuyu (Peru)": {
        "drink": [],
        "feed": [
          [
            0,
            4
          ]
        ],
        "rest": [
          [
            4,
            16
          ]
        ]
      }
    }
  },
  {
    "id": "eurasian_brown_bear",
    "names": {
      "de": "Eurasischer Braunbär",
      "en": "Eurasian Brown Bear",
      "fr": "Ours brun d’Eurasie",
      "es": "Oso pardo euroasiático",
      "ru": "Евразийский бурый медведь"
    },
    "category": "predator",
    "animalClass": 7,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 18.6,
      "gold": 23.8,
      "diamond": 27.7
    },
    "rareFurs": [
      "Melanistic",
      "Albino"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Medved-Taiga",
      "Revontuli Coast"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/5/57/Bear.jpg/revision/latest/scale-to-width-down/640?cb=20240323215256",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          4,
          8.5
        ]
      ],
      "feed": [
        [
          0,
          4.5
        ],
        [
          20,
          0.5
        ]
      ],
      "rest": [
        [
          8,
          20.5
        ]
      ]
    }
  },
  {
    "id": "rocky_mountain_elk",
    "names": {
      "de": "Rocky-Mountain-Wapiti",
      "en": "Rocky Mountain Elk",
      "fr": "Wapiti des Rocheuses",
      "es": "Wapití de las Rocosas",
      "ru": "Вапити Скалистых гор"
    },
    "category": "big_game",
    "animalClass": 7,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 177.86,
      "gold": 351.32,
      "diamond": 481.41
    },
    "rareFurs": [
      "Albino",
      "Piebald Variation 1",
      "Piebald Variation 2"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Silver Ridge Peaks"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/c/c8/RockyMountainElk.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          4,
          8
        ]
      ],
      "feed": [
        [
          5,
          17
        ],
        [
          18,
          23
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          23,
          24
        ]
      ]
    }
  },
  {
    "id": "manitoban_elk",
    "names": {
      "de": "Manitoba-Wapiti",
      "en": "Manitoban Elk",
      "fr": "Wapiti du Manitoba",
      "es": "Wapití de Manitoba",
      "ru": "Манитобский вапити"
    },
    "category": "big_game",
    "animalClass": 7,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 149.13,
      "gold": 325.38,
      "diamond": 457.56
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/b/b2/ManitobanElk.png/revision/latest/scale-to-width-down/640?cb=20250618095823",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          4,
          8
        ]
      ],
      "feed": [
        [
          8,
          12
        ],
        [
          16,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          12,
          16
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "roosevelt_elk",
    "names": {
      "de": "Roosevelt-Wapiti",
      "en": "Roosevelt Elk",
      "fr": "Wapiti de Roosevelt",
      "es": "Wapití de Roosevelt",
      "ru": "Вапити Рузвельта"
    },
    "category": "big_game",
    "animalClass": 7,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 128.7,
      "gold": 272.8,
      "diamond": 380.8
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Layton Lake"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/e/ec/RooseveltElk.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          4,
          8
        ]
      ],
      "feed": [
        [
          8,
          12.5
        ],
        [
          16,
          20.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          12,
          16.5
        ],
        [
          20,
          0.5
        ]
      ]
    }
  },
  {
    "id": "sambar",
    "names": {
      "de": "Sambarhirsch",
      "en": "Sambar",
      "fr": "Sambar",
      "es": "Sambar",
      "ru": "Индийский замбар"
    },
    "category": "big_game",
    "animalClass": 7,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 67.92,
      "gold": 124.21,
      "diamond": 166.24
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Leucistic Variation 1",
      "Leucistic Variation 2",
      "Piebald Variation 1",
      "Piebald Variation 2",
      "Leucistic",
      "Piebald"
    ],
    "fabledFurs": [],
    "reserves": [
      "Emerald Coast Australia"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/a/ad/SambarDeer.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          17,
          20
        ]
      ],
      "feed": [
        [
          0,
          3
        ],
        [
          6,
          9
        ],
        [
          20,
          24
        ]
      ],
      "rest": [
        [
          3,
          6
        ],
        [
          9,
          17
        ]
      ]
    }
  },
  {
    "id": "iberian_wolf",
    "names": {
      "de": "Iberischer Wolf",
      "en": "Iberian Wolf",
      "fr": "Loup ibérique",
      "es": "Lobo ibérico",
      "ru": "Иберийский волк"
    },
    "category": "predator",
    "animalClass": 6,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 32,
      "gold": 36,
      "diamond": 39
    },
    "rareFurs": [
      "Fantasma",
      "Ogro",
      "Sombra"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Cuatro Colinas"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/1/16/IberianWolf.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          3,
          6.5
        ]
      ],
      "feed": [
        [
          0,
          3.5
        ],
        [
          18,
          21.5
        ]
      ],
      "rest": [
        [
          6,
          18.5
        ]
      ]
    }
  },
  {
    "id": "spectacled_bear",
    "names": {
      "de": "Brillenbär",
      "en": "Spectacled Bear",
      "fr": "Ours à lunettes",
      "es": "Oso de anteojos",
      "ru": "Очковый медведь"
    },
    "category": "predator",
    "animalClass": 6,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 9.6,
      "gold": 15.8,
      "diamond": 20.45
    },
    "rareFurs": [
      "Blond-Faced",
      "Piebald",
      "Isabelline"
    ],
    "veryRareFurs": [
      "Melanistic",
      "Leucistic",
      "Erythristic",
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/77/Spectacled_Bear.jpg/revision/latest/scale-to-width-down/640?cb=20260620223647",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          4,
          8
        ]
      ],
      "feed": [
        [
          8,
          12
        ]
      ],
      "rest": [
        [
          0,
          4
        ]
      ]
    },
    "reserveZones": {
      "Intisuyu (Peru)": {
        "drink": [
          [
            4,
            8
          ]
        ],
        "feed": [
          [
            8,
            12
          ],
          [
            16,
            20
          ]
        ],
        "rest": [
          [
            12,
            16
          ],
          [
            20,
            24
          ]
        ]
      }
    }
  },
  {
    "id": "mountain_reindeer",
    "names": {
      "de": "Bergrentier",
      "en": "Mountain Reindeer",
      "fr": "Renne des montagnes",
      "es": "Reno de montaña",
      "ru": "Северный олень"
    },
    "category": "big_game",
    "animalClass": 6,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 152.53,
      "gold": 311.21,
      "diamond": 430.23
    },
    "rareFurs": [
      "Leucistic",
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Medved-Taiga"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/4/43/MountainReindeer.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          4,
          8.5
        ]
      ],
      "feed": [
        [
          8,
          12.5
        ],
        [
          16,
          20.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          12,
          16.5
        ],
        [
          20,
          0.5
        ]
      ]
    }
  },
  {
    "id": "grant_caribou",
    "names": {
      "de": "Grant-Karibu",
      "en": "Grant Caribou",
      "fr": "Caribou de Grant",
      "es": "Caribú de Grant",
      "ru": "Карибу Гранта"
    },
    "category": "big_game",
    "animalClass": 6,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 152.53,
      "gold": 311.21,
      "diamond": 430.23
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Yukon Valley"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/e/e9/Grant_Caribou.png/revision/latest/scale-to-width-down/640?cb=20250618063857",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          4,
          8.5
        ]
      ],
      "feed": [
        [
          8,
          12.5
        ],
        [
          16,
          20.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          12,
          16.5
        ],
        [
          20,
          0.5
        ]
      ]
    }
  },
  {
    "id": "woodland_caribou",
    "names": {
      "de": "Waldkaribu",
      "en": "Woodland Caribou",
      "fr": "Caribou des bois",
      "es": "Caribú de los bosques",
      "ru": "Лесной карибу"
    },
    "category": "big_game",
    "animalClass": 6,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 152.53,
      "gold": 311.21,
      "diamond": 430.23
    },
    "rareFurs": [
      "Piebald Variation 1",
      "Piebald Variation 2"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/70/Woodland_Caribou.png/revision/latest/scale-to-width-down/640?cb=20250619013258",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          20,
          24
        ]
      ],
      "feed": [
        [
          4,
          8
        ],
        [
          16,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          8,
          16
        ]
      ]
    }
  },
  {
    "id": "pere_david_s_deer",
    "names": {
      "de": "Père-David-Hirsch",
      "en": "Père David's Deer",
      "fr": "Cerf du père David",
      "es": "Ciervo del padre David",
      "ru": "Олень Давида"
    },
    "category": "big_game",
    "animalClass": 6,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 169.2,
      "gold": 315.49,
      "diamond": 425.21
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Goodnight Ranch (Texas)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/a/a7/P%C3%A8re_David%27s_deer.jpg/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          6,
          9
        ]
      ],
      "feed": [
        [
          9,
          13
        ],
        [
          17,
          21
        ]
      ],
      "rest": [
        [
          0,
          6
        ],
        [
          13,
          17
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "gemsbok",
    "names": {
      "de": "Spießbock (Gemsbok)",
      "en": "Gemsbok",
      "fr": "Oryx gazelle",
      "es": "Órice del Cabo",
      "ru": "Сернобык"
    },
    "category": "big_game",
    "animalClass": 6,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 194.8,
      "gold": 276.3,
      "diamond": 337.5
    },
    "rareFurs": [
      "Gold",
      "Dark",
      "Beige"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Vurhonga Savanna"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/d/d4/Gemsbok.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          3,
          6.5
        ]
      ],
      "feed": [
        [
          0,
          3.5
        ],
        [
          6,
          10.5
        ],
        [
          20,
          0.5
        ]
      ],
      "rest": [
        [
          10,
          20.5
        ]
      ]
    }
  },
  {
    "id": "barasingha",
    "names": {
      "de": "Barasingha (Sumpfhirsch)",
      "en": "Barasingha",
      "fr": "Barasingha",
      "es": "Barasinga",
      "ru": "Барасинга"
    },
    "category": "big_game",
    "animalClass": 6,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 95.88,
      "gold": 170.26,
      "diamond": 226.05
    },
    "rareFurs": [
      "Leucistic",
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Sundarpatan Nepal"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/b/b9/Barasingha.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          12,
          15
        ]
      ],
      "feed": [
        [
          3,
          9
        ],
        [
          15,
          18
        ]
      ],
      "rest": [
        [
          0,
          3
        ],
        [
          9,
          12
        ],
        [
          18,
          24
        ]
      ]
    }
  },
  {
    "id": "south_american_tapir",
    "names": {
      "de": "Flachlandtapir",
      "en": "South American Tapir",
      "fr": "Tapir d’Amérique du Sud",
      "es": "Tapir amazónico",
      "ru": "Равнинный тапир"
    },
    "category": "big_game",
    "animalClass": 6,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 102,
      "gold": 126,
      "diamond": 144
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Leucistic",
      "Melanistic",
      "Erythristic",
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/c/cf/South_American_Tapir.jpg/revision/latest/scale-to-width-down/640?cb=20260622170808",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          0,
          24
        ]
      ],
      "feed": [
        [
          3,
          6
        ],
        [
          18,
          21
        ]
      ],
      "rest": [
        [
          14,
          18
        ]
      ]
    },
    "reserveZones": {
      "Intisuyu (Peru)": {
        "drink": [],
        "feed": [
          [
            0,
            6
          ],
          [
            18,
            24
          ]
        ],
        "rest": [
          [
            6,
            18
          ]
        ]
      }
    }
  },
  {
    "id": "nilgai",
    "names": {
      "de": "Nilgauantilope",
      "en": "Nilgai",
      "fr": "Nilgaut",
      "es": "Nilgó",
      "ru": "Нильгау"
    },
    "category": "big_game",
    "animalClass": 6,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 69.17,
      "gold": 83.87,
      "diamond": 94.89
    },
    "rareFurs": [
      "Piebald Variation 1",
      "Piebald Variation 2"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Sundarpatan Nepal"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/c/c5/Nilgai.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          8,
          12
        ]
      ],
      "feed": [
        [
          4,
          8
        ],
        [
          16,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          12,
          16
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "blue_wildebeest",
    "names": {
      "de": "Streifengnu",
      "en": "Blue Wildebeest",
      "fr": "Gnou bleu",
      "es": "Ñu azul",
      "ru": "Голубой гну"
    },
    "category": "big_game",
    "animalClass": 6,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 21.6,
      "gold": 30.8,
      "diamond": 37.6
    },
    "rareFurs": [
      "Albino",
      "Crowned"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Vurhonga Savanna"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/5/5d/BlueWildebeest.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          6,
          9.5
        ]
      ],
      "feed": [
        [
          3,
          6.5
        ],
        [
          9,
          12.5
        ],
        [
          15,
          18.5
        ]
      ],
      "rest": [
        [
          0,
          3.5
        ],
        [
          12,
          15.5
        ],
        [
          18,
          21.5
        ]
      ]
    }
  },
  {
    "id": "puma",
    "names": {
      "de": "Puma",
      "en": "Puma",
      "fr": "Puma",
      "es": "Puma",
      "ru": "Пума"
    },
    "category": "predator",
    "animalClass": 5,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 32,
      "gold": 36,
      "diamond": 39
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Parque Fernando",
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/6/63/Puma.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          21,
          0.5
        ]
      ],
      "feed": [
        [
          0,
          6.5
        ],
        [
          15,
          18.5
        ]
      ],
      "rest": [
        [
          6,
          15.5
        ],
        [
          18,
          21.5
        ]
      ]
    },
    "reserveZones": {
      "Intisuyu (Peru)": {
        "drink": [
          [
            0,
            3
          ]
        ],
        "feed": [
          [
            3,
            6
          ]
        ],
        "rest": [
          [
            12,
            15
          ]
        ]
      }
    }
  },
  {
    "id": "mountain_lion",
    "names": {
      "de": "Berglöwe (Puma)",
      "en": "Mountain Lion",
      "fr": "Couguar",
      "es": "León de montaña",
      "ru": "Пума (горный лев)"
    },
    "category": "predator",
    "animalClass": 5,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 32,
      "gold": 36,
      "diamond": 39
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Silver Ridge Peaks"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/6/63/Puma.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          0,
          3
        ],
        [
          17,
          18.5
        ]
      ],
      "feed": [
        [
          0,
          6.5
        ],
        [
          18,
          0.5
        ]
      ],
      "rest": [
        [
          8,
          17.5
        ]
      ]
    }
  },
  {
    "id": "desert_bighorn_sheep",
    "names": {
      "de": "Wüsten-Dickhornschaf",
      "en": "Desert Bighorn Sheep",
      "fr": "Mouflon du désert",
      "es": "Borrego cimarrón del desierto",
      "ru": "Пустынный толсторог"
    },
    "category": "big_game",
    "animalClass": 5,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 84.1,
      "gold": 148.57,
      "diamond": 196.93
    },
    "rareFurs": [
      "Leucistic",
      "Piebald"
    ],
    "veryRareFurs": [
      "Leucistic",
      "Piebald Variation 1",
      "Piebald Variation 2",
      "Albino",
      "Erythristic",
      "Melanistic",
      "Mosaic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Rancho del Arroyo"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/1/18/Desert_Bighorn_Sheep.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          11,
          14
        ]
      ],
      "feed": [
        [
          4,
          8
        ],
        [
          14,
          21
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          8,
          11
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "rocky_mountain_bighorn_sheep",
    "names": {
      "de": "Dickhornschaf",
      "en": "Rocky Mountain Bighorn Sheep",
      "fr": "Mouflon canadien",
      "es": "Borrego cimarrón",
      "ru": "Толсторог Скалистых гор"
    },
    "category": "big_game",
    "animalClass": 5,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 84.1,
      "gold": 148.57,
      "diamond": 196.93
    },
    "rareFurs": [
      "Leucistic",
      "Piebald Variation 1",
      "Piebald Variation 2"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Silver Ridge Peaks",
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/4/4a/Rocky_Mountain_Bighorn_Sheep.png/revision/latest/scale-to-width-down/640?cb=20250618064209",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          12,
          16
        ]
      ],
      "feed": [
        [
          3,
          9
        ],
        [
          16,
          20
        ]
      ],
      "rest": [
        [
          0,
          3
        ],
        [
          9,
          12
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "javan_rusa",
    "names": {
      "de": "Javahirsch (Rusa)",
      "en": "Javan Rusa",
      "fr": "Cerf de Java",
      "es": "Ciervo de Java",
      "ru": "Яванский олень"
    },
    "category": "big_game",
    "animalClass": 5,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 64.62,
      "gold": 112.71,
      "diamond": 148.78
    },
    "rareFurs": [
      "Albino",
      "Leucistic",
      "Piebald Variation 1",
      "Piebald Variation 2",
      "Piebald"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Emerald Coast Australia"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/71/JavanRusa.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          20,
          24
        ]
      ],
      "feed": [
        [
          0,
          3
        ],
        [
          6,
          9
        ],
        [
          17,
          20
        ]
      ],
      "rest": [
        [
          3,
          6
        ],
        [
          9,
          17
        ]
      ]
    }
  },
  {
    "id": "feral_pig",
    "names": {
      "de": "Verwildertes Schwein",
      "en": "Feral Pig",
      "fr": "Cochon sauvage",
      "es": "Cerdo cimarrón",
      "ru": "Одичавшая свинья"
    },
    "category": "big_game",
    "animalClass": 5,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 37.5,
      "gold": 98.5,
      "diamond": 144.25
    },
    "rareFurs": [
      "Pink",
      "Albino"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Te Awaroa",
      "Emerald Coast Australia"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/1/1e/FeralPig.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          0,
          3
        ]
      ],
      "feed": [
        [
          6,
          10
        ],
        [
          14,
          20
        ]
      ],
      "rest": [
        [
          3,
          6
        ],
        [
          10,
          14
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "wild_hog",
    "names": {
      "de": "Wildschwein (Hog)",
      "en": "Wild Hog",
      "fr": "Porc sauvage",
      "es": "Jabalí americano",
      "ru": "Дикий кабан (США)"
    },
    "category": "big_game",
    "animalClass": 5,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 37.5,
      "gold": 98.5,
      "diamond": 144.2
    },
    "rareFurs": [
      "Pink",
      "Albino"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Mississippi Acres"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/1/1e/FeralPig.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          3,
          6.5
        ]
      ],
      "feed": [
        [
          6,
          10.5
        ],
        [
          14,
          20.5
        ]
      ],
      "rest": [
        [
          0,
          3.5
        ],
        [
          10,
          14.5
        ],
        [
          20,
          0.5
        ]
      ]
    }
  },
  {
    "id": "snow_leopard",
    "names": {
      "de": "Schneeleopard",
      "en": "Snow Leopard",
      "fr": "Léopard des neiges",
      "es": "Leopardo de las nieves",
      "ru": "Снежный барс"
    },
    "category": "predator",
    "animalClass": 4,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 22,
      "gold": 26,
      "diamond": 29
    },
    "rareFurs": [
      "Leucistic",
      "Melanistic"
    ],
    "veryRareFurs": [
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Sundarpatan Nepal"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/2/24/Snow_Leopard.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          6
        ],
        [
          9,
          15
        ],
        [
          18,
          21
        ]
      ],
      "rest": [
        [
          6,
          9
        ],
        [
          15,
          18
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "eastern_gray_kangaroo",
    "names": {
      "de": "Östliches Graues Riesenkänguru",
      "en": "Eastern Gray Kangaroo",
      "fr": "Kangourou géant",
      "es": "Canguro gris oriental",
      "ru": "Восточный серый кенгуру"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 226,
      "gold": 378,
      "diamond": 492
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Leucistic Variation 1",
      "Leucistic Variation 2",
      "Leucistic Variation 3",
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Emerald Coast Australia"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/a/a4/EasternGrayKangaroo.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          0,
          3
        ]
      ],
      "feed": [
        [
          0.5,
          6
        ],
        [
          18,
          24
        ]
      ],
      "rest": [
        [
          6,
          18
        ]
      ]
    }
  },
  {
    "id": "sika_deer",
    "names": {
      "de": "Sikahirsch",
      "en": "Sika Deer",
      "fr": "Cerf sika",
      "es": "Ciervo sica",
      "ru": "Пятнистый олень"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 53.29,
      "gold": 136.4,
      "diamond": 198.74
    },
    "rareFurs": [
      "Red Spotted",
      "Albino"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Te Awaroa",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/3/34/SikaDeer.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          10,
          13
        ]
      ],
      "feed": [
        [
          5,
          9
        ],
        [
          14,
          21.5
        ]
      ],
      "rest": [
        [
          0,
          5.5
        ],
        [
          11.5,
          14.5
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "beceite_ibex",
    "names": {
      "de": "Beceite-Steinbock",
      "en": "Beceite Ibex",
      "fr": "Bouquetin de Beceite",
      "es": "Cabra montés de Beceite",
      "ru": "Испанский козерог (Бесейте)"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 78.01,
      "gold": 142.93,
      "diamond": 191.63
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Cuatro Colinas"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/2/23/BeceiteIbex.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          10,
          14.5
        ]
      ],
      "feed": [
        [
          0,
          4.5
        ],
        [
          17,
          21.5
        ]
      ],
      "rest": [
        [
          4,
          10.5
        ],
        [
          14,
          17.5
        ],
        [
          21,
          0.5
        ]
      ]
    }
  },
  {
    "id": "iberian_mouflon",
    "names": {
      "de": "Iberischer Mufflon",
      "en": "Iberian Mouflon",
      "fr": "Mouflon ibérique",
      "es": "Muflón ibérico",
      "ru": "Иберийский муфлон"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 97.01,
      "gold": 144.18,
      "diamond": 179.56
    },
    "rareFurs": [
      "Grey"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Cuatro Colinas"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/9e/IberianMouflon.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          18,
          21.5
        ]
      ],
      "feed": [
        [
          0,
          3.5
        ],
        [
          15,
          18.5
        ],
        [
          21,
          0.5
        ]
      ],
      "rest": [
        [
          3,
          15.5
        ]
      ]
    }
  },
  {
    "id": "blacktail_deer",
    "names": {
      "de": "Schwarzwedelhirsch",
      "en": "Blacktail Deer",
      "fr": "Cerf à queue noire",
      "es": "Ciervo cola negra",
      "ru": "Чернохвостый олень (малый)"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 76.9,
      "gold": 134.4,
      "diamond": 177.5
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Layton Lake"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/0/0c/BlacktailDeer.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          16,
          20.5
        ]
      ],
      "feed": [
        [
          4,
          8.5
        ],
        [
          12,
          16.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          8,
          12.5
        ],
        [
          20,
          0.5
        ]
      ]
    }
  },
  {
    "id": "blue_sheep",
    "names": {
      "de": "Blauschaf (Bharal)",
      "en": "Blue Sheep",
      "fr": "Bharal",
      "es": "Bharal",
      "ru": "Голубой баран"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 67.37,
      "gold": 116.92,
      "diamond": 154.08
    },
    "rareFurs": [
      "Leucistic",
      "Melanistic"
    ],
    "veryRareFurs": [
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Sundarpatan Nepal"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/7b/Blue_Sheep.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          14,
          17
        ]
      ],
      "feed": [
        [
          4,
          11
        ],
        [
          17,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          11,
          14
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "lesser_kudu",
    "names": {
      "de": "Kleiner Kudu",
      "en": "Lesser Kudu",
      "fr": "Petit koudou",
      "es": "Kudú menor",
      "ru": "Малый куду"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 107.8,
      "gold": 132.8,
      "diamond": 151.6
    },
    "rareFurs": [
      "Dusky",
      "Red Brown"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Vurhonga Savanna"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/f/f8/The_Hunter_Cot_W_F_2018-08-21_18-43-48-02.jpg/revision/latest/scale-to-width-down/640?cb=20200611190948",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          18,
          21.5
        ]
      ],
      "feed": [
        [
          0,
          7.5
        ],
        [
          21,
          0.5
        ]
      ],
      "rest": [
        [
          7,
          18.5
        ]
      ]
    }
  },
  {
    "id": "ronda_ibex",
    "names": {
      "de": "Ronda-Steinbock",
      "en": "Ronda Ibex",
      "fr": "Bouquetin de Ronda",
      "es": "Cabra montés de Ronda",
      "ru": "Испанский козерог (Ронда)"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 69.29,
      "gold": 91.4,
      "diamond": 107.98
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Cuatro Colinas"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/b/bd/RondaIbex.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          10,
          14.5
        ]
      ],
      "feed": [
        [
          0,
          4.5
        ],
        [
          17,
          21.5
        ]
      ],
      "rest": [
        [
          4,
          10.5
        ],
        [
          14,
          17.5
        ],
        [
          21,
          0.5
        ]
      ]
    }
  },
  {
    "id": "gredos_ibex",
    "names": {
      "de": "Gredos-Steinbock",
      "en": "Gredos Ibex",
      "fr": "Bouquetin de Gredos",
      "es": "Cabra montés de Gredos",
      "ru": "Испанский козерог (Гредос)"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 54.34,
      "gold": 80.53,
      "diamond": 100.17
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Cuatro Colinas"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/0/09/GredosIbex.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          10,
          14
        ]
      ],
      "feed": [
        [
          0,
          4
        ],
        [
          17,
          21
        ]
      ],
      "rest": [
        [
          4,
          10
        ],
        [
          14,
          17
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "southeastern_spanish_ibex",
    "names": {
      "de": "Südost-Steinbock",
      "en": "Southeastern Spanish Ibex",
      "fr": "Bouquetin du Sud-Est",
      "es": "Cabra montés del sureste",
      "ru": "Юго-восточный испанский козерог"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 49.73,
      "gold": 72.56,
      "diamond": 89.68
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Cuatro Colinas"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/d/dd/SoutheasternSpanishIbex.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          10,
          14.5
        ]
      ],
      "feed": [
        [
          0,
          4.5
        ],
        [
          17,
          21.5
        ]
      ],
      "rest": [
        [
          4,
          10.5
        ],
        [
          14,
          17.5
        ],
        [
          21,
          0.5
        ]
      ]
    }
  },
  {
    "id": "mountain_goat",
    "names": {
      "de": "Schneeziege",
      "en": "Mountain Goat",
      "fr": "Chèvre des montagnes",
      "es": "Cabra blanca",
      "ru": "Снежная коза"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 55.85,
      "gold": 71.48,
      "diamond": 83.2
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Silver Ridge Peaks",
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/6/66/MountainGoat.png/revision/latest/scale-to-width-down/640?cb=20250618072731",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          13
        ],
        [
          17,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          13,
          17
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "capybara",
    "names": {
      "de": "Wasserschwein (Capybara)",
      "en": "Capybara",
      "fr": "Capybara",
      "es": "Capibara",
      "ru": "Капибара"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 42,
      "gold": 56,
      "diamond": 66.5
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/5/5a/CapybaraInGame.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          4,
          7
        ],
        [
          14,
          17
        ]
      ],
      "feed": [
        [
          14,
          20
        ]
      ],
      "rest": [
        [
          10,
          14
        ]
      ]
    }
  },
  {
    "id": "warthog",
    "names": {
      "de": "Warzenschwein",
      "en": "Warthog",
      "fr": "Phacochère",
      "es": "Facóquero",
      "ru": "Бородавочник"
    },
    "category": "big_game",
    "animalClass": 4,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 24.6,
      "gold": 49.8,
      "diamond": 58.2
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Red"
    ],
    "fabledFurs": [],
    "reserves": [
      "Vurhonga Savanna"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/7f/Warthog.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          15,
          18.5
        ]
      ],
      "feed": [
        [
          6,
          15.5
        ]
      ],
      "rest": [
        [
          0,
          6.5
        ],
        [
          18,
          21.5
        ]
      ]
    }
  },
  {
    "id": "eurasian_lynx",
    "names": {
      "de": "Eurasischer Luchs",
      "en": "Eurasian Lynx",
      "fr": "Lynx boréal",
      "es": "Lince euroasiático",
      "ru": "Обыкновенная рысь"
    },
    "category": "predator",
    "animalClass": 3,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 18.58,
      "gold": 23.78,
      "diamond": 27.68
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Medved-Taiga",
      "Revontuli Coast"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/f/f7/EurasianLynx.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          3,
          6
        ]
      ],
      "feed": [
        [
          0,
          8.5
        ],
        [
          20,
          0.5
        ]
      ],
      "rest": [
        [
          8,
          20.5
        ]
      ]
    },
    "reserveZones": {
      "Revontuli Coast": {
        "drink": [
          [
            3,
            6.5
          ]
        ],
        "feed": [
          [
            0,
            3.5
          ],
          [
            6,
            9.5
          ],
          [
            20,
            0.5
          ]
        ],
        "rest": [
          [
            9,
            20.5
          ]
        ]
      }
    }
  },
  {
    "id": "axis_deer",
    "names": {
      "de": "Axishirsch",
      "en": "Axis Deer",
      "fr": "Cerf axis",
      "es": "Ciervo axis",
      "ru": "Аксис"
    },
    "category": "big_game",
    "animalClass": 3,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 72.8,
      "gold": 155.3,
      "diamond": 217.2
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Parque Fernando",
      "Emerald Coast Australia",
      "Goodnight Ranch (Texas)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/1/17/AxisDeer.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          3,
          6
        ]
      ],
      "feed": [
        [
          6,
          12
        ],
        [
          21,
          24
        ]
      ],
      "rest": [
        [
          0,
          3
        ],
        [
          12,
          21
        ]
      ]
    }
  },
  {
    "id": "vicuna",
    "names": {
      "de": "Vikunja",
      "en": "Vicuña",
      "fr": "Vigogne",
      "es": "Vicuña",
      "ru": "Викунья"
    },
    "category": "big_game",
    "animalClass": 3,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 172,
      "gold": 196,
      "diamond": 214
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Piebald",
      "Melanistic",
      "Leucistic",
      "Erythristic Isabelline",
      "Dilute Silver",
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/c/ce/Vicu%C3%B1a.jpg/revision/latest/scale-to-width-down/640?cb=20260623064332",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          4,
          8
        ]
      ],
      "feed": [
        [
          8,
          12
        ]
      ],
      "rest": [
        [
          12,
          16
        ]
      ]
    },
    "reserveZones": {
      "Intisuyu (Peru)": {
        "drink": [
          [
            4,
            8
          ]
        ],
        "feed": [
          [
            8,
            12
          ],
          [
            16,
            20
          ]
        ],
        "rest": [
          [
            0,
            4
          ],
          [
            12,
            16
          ]
        ]
      }
    }
  },
  {
    "id": "feral_goat",
    "names": {
      "de": "Verwilderte Ziege",
      "en": "Feral Goat",
      "fr": "Chèvre sauvage",
      "es": "Cabra cimarrona",
      "ru": "Одичавшая коза"
    },
    "category": "big_game",
    "animalClass": 3,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 89.44,
      "gold": 157.6,
      "diamond": 208.71
    },
    "rareFurs": [
      "Mixed Variation 1",
      "Mixed Variation 2",
      "Albino",
      "Black"
    ],
    "veryRareFurs": [
      "Albino",
      "Black"
    ],
    "fabledFurs": [],
    "reserves": [
      "Te Awaroa",
      "Emerald Coast Australia",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/e/eb/FeralGoat.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          12,
          15
        ]
      ],
      "feed": [
        [
          6,
          12
        ],
        [
          18,
          21
        ]
      ],
      "rest": [
        [
          0,
          6
        ],
        [
          15,
          18
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "collared_peccary",
    "names": {
      "de": "Halsbandpekari",
      "en": "Collared Peccary",
      "fr": "Pécari à collier",
      "es": "Pecarí de collar",
      "ru": "Ошейниковый пекари"
    },
    "category": "big_game",
    "animalClass": 3,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 37.5,
      "gold": 98.5,
      "diamond": 144.2
    },
    "rareFurs": [
      "Leucistic",
      "Ochre"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Rancho del Arroyo",
      "Parque Fernando",
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/8/8b/CollaredPeccary.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          0,
          3
        ]
      ],
      "feed": [
        [
          0,
          24
        ]
      ],
      "rest": [
        [
          0,
          20
        ]
      ]
    },
    "reserveZones": {
      "Intisuyu (Peru)": {
        "drink": [
          [
            11,
            14
          ]
        ],
        "feed": [
          [
            14,
            17
          ]
        ],
        "rest": [
          [
            3,
            7
          ]
        ]
      }
    }
  },
  {
    "id": "blackbuck",
    "names": {
      "de": "Hirschziegenantilope",
      "en": "Blackbuck",
      "fr": "Antilope cervicapre",
      "es": "Antílope negro",
      "ru": "Гарна"
    },
    "category": "big_game",
    "animalClass": 3,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 71.8,
      "gold": 106.3,
      "diamond": 132.2
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Parque Fernando"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/1/1e/Blackbuck.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          18,
          21.5
        ]
      ],
      "feed": [
        [
          3,
          9.5
        ],
        [
          15,
          18.5
        ]
      ],
      "rest": [
        [
          0,
          3.5
        ],
        [
          9,
          15.5
        ],
        [
          21,
          0.5
        ]
      ]
    },
    "reserveZones": {
      "Sundarpatan Nepal": {
        "drink": [
          [
            18,
            21
          ]
        ],
        "feed": [
          [
            6,
            12
          ],
          [
            15,
            18
          ]
        ],
        "rest": [
          [
            0,
            6
          ],
          [
            12,
            15
          ],
          [
            21,
            24
          ]
        ]
      }
    }
  },
  {
    "id": "hog_deer",
    "names": {
      "de": "Schweinshirsch",
      "en": "Hog Deer",
      "fr": "Cerf cochon",
      "es": "Ciervo porcino",
      "ru": "Свиной олень"
    },
    "category": "big_game",
    "animalClass": 3,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 49.45,
      "gold": 83.3,
      "diamond": 108.68
    },
    "rareFurs": [
      "Piebald",
      "Leucistic"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Emerald Coast Australia"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/f/f0/HogDeer.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          13,
          17
        ]
      ],
      "feed": [
        [
          4,
          7
        ],
        [
          17,
          21
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          7,
          13
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "pronghorn",
    "names": {
      "de": "Gabelbock",
      "en": "Pronghorn",
      "fr": "Antilocapre",
      "es": "Berrendo",
      "ru": "Вилорог"
    },
    "category": "big_game",
    "animalClass": 3,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 36.65,
      "gold": 77.42,
      "diamond": 108
    },
    "rareFurs": [
      "Piebald Variation 1",
      "Piebald Variation 2",
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Silver Ridge Peaks",
      "Rancho del Arroyo",
      "Askiy Ridge",
      "Goodnight Ranch (Texas)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/3/33/Pronghorn.png/revision/latest/scale-to-width-down/640?cb=20250618061928",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          18,
          21
        ]
      ],
      "feed": [
        [
          6,
          12
        ],
        [
          15,
          18
        ],
        [
          21,
          24
        ]
      ],
      "rest": [
        [
          0,
          6
        ],
        [
          12,
          15
        ]
      ]
    }
  },
  {
    "id": "springbok",
    "names": {
      "de": "Springbock",
      "en": "Springbok",
      "fr": "Springbok",
      "es": "Gacela saltarina",
      "ru": "Спрингбок"
    },
    "category": "big_game",
    "animalClass": 3,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 36.46,
      "gold": 60.51,
      "diamond": 78.55
    },
    "rareFurs": [
      "Albino"
    ],
    "veryRareFurs": [
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Vurhonga Savanna"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/e/ef/Springbok.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          14.5
        ],
        [
          18,
          21.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          14,
          18.5
        ]
      ]
    }
  },
  {
    "id": "chamois",
    "names": {
      "de": "Gämse",
      "en": "Chamois",
      "fr": "Chamois",
      "es": "Rebeco",
      "ru": "Серна"
    },
    "category": "big_game",
    "animalClass": 3,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 30.84,
      "gold": 46.36,
      "diamond": 58
    },
    "rareFurs": [
      "Leucistic"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Te Awaroa"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/4/44/Chamois.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          12.5
        ],
        [
          20,
          0.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          12,
          20.5
        ]
      ]
    }
  },
  {
    "id": "coyote",
    "names": {
      "de": "Kojote",
      "en": "Coyote",
      "fr": "Coyote",
      "es": "Coyote",
      "ru": "Койот"
    },
    "category": "predator",
    "animalClass": 2,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 38.4,
      "gold": 48.9,
      "diamond": 56.8
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Layton Lake",
      "Rancho del Arroyo",
      "New England Mountains"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/0/02/Coyote.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          0,
          4
        ]
      ],
      "feed": [
        [
          4,
          7.5
        ],
        [
          17,
          20.5
        ]
      ],
      "rest": [
        [
          7,
          17.5
        ]
      ]
    },
    "reserveZones": {
      "Rancho del Arroyo": {
        "drink": [
          [
            20,
            0.5
          ]
        ],
        "feed": [
          [
            0,
            7.5
          ],
          [
            17,
            20.5
          ]
        ],
        "rest": [
          [
            7,
            17.5
          ]
        ]
      }
    }
  },
  {
    "id": "side_striped_jackal",
    "names": {
      "de": "Streifenschakal",
      "en": "Side-Striped Jackal",
      "fr": "Chacal à flancs rayés",
      "es": "Chacal rayado",
      "ru": "Полосатый шакал"
    },
    "category": "predator",
    "animalClass": 2,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 16.8,
      "gold": 23.8,
      "diamond": 29.1
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Vurhonga Savanna"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/2/23/SideStripedJackal.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          6.5
        ],
        [
          18,
          21.5
        ]
      ],
      "rest": [
        [
          6.5,
          18.5
        ]
      ]
    }
  },
  {
    "id": "bobcat",
    "names": {
      "de": "Rotluchs",
      "en": "Bobcat",
      "fr": "Lynx roux",
      "es": "Lince rojo",
      "ru": "Рыжая рысь"
    },
    "category": "predator",
    "animalClass": 2,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 18.58,
      "gold": 23.78,
      "diamond": 27.68
    },
    "rareFurs": [
      "Blue"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "New England Mountains"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/d/d5/Bobcat_Codex.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          3,
          6
        ]
      ],
      "feed": [
        [
          0,
          3
        ],
        [
          6,
          9
        ],
        [
          20,
          24
        ]
      ],
      "rest": [
        [
          9,
          20
        ]
      ]
    }
  },
  {
    "id": "mexican_bobcat",
    "names": {
      "de": "Mexikanischer Rotluchs",
      "en": "Mexican Bobcat",
      "fr": "Lynx du Mexique",
      "es": "Lince mexicano",
      "ru": "Мексиканская рыжая рысь"
    },
    "category": "predator",
    "animalClass": 2,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 18.58,
      "gold": 23.78,
      "diamond": 27.68
    },
    "rareFurs": [
      "Blue"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Rancho del Arroyo"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/93/Bobcat.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          3,
          6.5
        ]
      ],
      "feed": [
        [
          0,
          3.5
        ],
        [
          17,
          20.5
        ]
      ],
      "rest": [
        [
          6,
          17.5
        ]
      ]
    }
  },
  {
    "id": "ocelot",
    "names": {
      "de": "Ozelot",
      "en": "Ocelot",
      "fr": "Ocelot",
      "es": "Ocelote",
      "ru": "Оцелот"
    },
    "category": "predator",
    "animalClass": 2,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 18.58,
      "gold": 23.78,
      "diamond": 27.68
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic",
      "Leucistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/0/09/OcelotInGame.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          3,
          6
        ]
      ],
      "feed": [
        [
          15,
          18
        ]
      ],
      "rest": [
        [
          15,
          18
        ]
      ]
    },
    "reserveZones": {
      "Intisuyu (Peru)": {
        "drink": [
          [
            3,
            6
          ]
        ],
        "feed": [
          [
            0,
            3
          ],
          [
            18,
            24
          ]
        ],
        "rest": [
          [
            6,
            18
          ]
        ]
      }
    }
  },
  {
    "id": "common_raccoon",
    "names": {
      "de": "Waschbär",
      "en": "Common Raccoon",
      "fr": "Raton laveur",
      "es": "Mapache",
      "ru": "Енот-полоскун"
    },
    "category": "predator",
    "animalClass": 2,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 5,
      "gold": 9,
      "diamond": 12
    },
    "rareFurs": [
      "Piebald Grey",
      "Piebald Blonde"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Mississippi Acres",
      "New England Mountains",
      "Salzwiesen Park"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/4/4a/CommonRaccoon.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          0,
          3.5
        ]
      ],
      "feed": [
        [
          3,
          6.5
        ],
        [
          10,
          13.5
        ],
        [
          20,
          0.5
        ]
      ],
      "rest": [
        [
          6,
          10.5
        ],
        [
          13,
          20.5
        ]
      ]
    }
  },
  {
    "id": "raccoon_dog",
    "names": {
      "de": "Marderhund",
      "en": "Raccoon Dog",
      "fr": "Chien viverrin",
      "es": "Perro mapache",
      "ru": "Енотовидная собака"
    },
    "category": "predator",
    "animalClass": 2,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 4.4,
      "gold": 7.2,
      "diamond": 9.29
    },
    "rareFurs": [
      "Dark Brown",
      "Orange"
    ],
    "veryRareFurs": [
      "Albino",
      "Piebald Variation 1",
      "Piebald Variation 2"
    ],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast",
      "Salzwiesen Park"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/0/01/RaccoonDog.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          0,
          3.5
        ]
      ],
      "feed": [
        [
          3,
          6.5
        ],
        [
          10,
          13.5
        ],
        [
          20,
          0.5
        ]
      ],
      "rest": [
        [
          6,
          10.5
        ],
        [
          13,
          20.5
        ]
      ]
    }
  },
  {
    "id": "gray_fox",
    "names": {
      "de": "Graufuchs",
      "en": "Gray Fox",
      "fr": "Renard gris",
      "es": "Zorro gris",
      "ru": "Серая лисица"
    },
    "category": "predator",
    "animalClass": 2,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 3.84,
      "gold": 5.32,
      "diamond": 6.43
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Piebald Variation 1",
      "Piebald Variation 2",
      "Leucistic",
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Mississippi Acres",
      "New England Mountains"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/5/59/GrayFox.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          17,
          20.5
        ]
      ],
      "feed": [
        [
          0,
          7.5
        ],
        [
          20,
          0.5
        ]
      ],
      "rest": [
        [
          7,
          17.5
        ]
      ]
    }
  },
  {
    "id": "tibetan_fox",
    "names": {
      "de": "Tibetfuchs",
      "en": "Tibetan Fox",
      "fr": "Renard du Tibet",
      "es": "Zorro tibetano",
      "ru": "Тибетская лисица"
    },
    "category": "predator",
    "animalClass": 2,
    "maxLevel": 9,
    "isGreatOne": false,
    "trophy": {
      "silver": 3.36,
      "gold": 5.08,
      "diamond": 6.37
    },
    "rareFurs": [
      "Sand",
      "Smoke"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Sundarpatan Nepal"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/75/Tibetan_Fox.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          17,
          20
        ]
      ],
      "feed": [
        [
          0,
          3
        ],
        [
          6,
          9
        ],
        [
          20,
          24
        ]
      ],
      "rest": [
        [
          3,
          6
        ],
        [
          9,
          17
        ]
      ]
    }
  },
  {
    "id": "siberian_musk_deer",
    "names": {
      "de": "Sibirisches Moschustier",
      "en": "Siberian Musk Deer",
      "fr": "Chevrotain porte-musc",
      "es": "Ciervo almizclero",
      "ru": "Сибирская кабарга"
    },
    "category": "small_game",
    "animalClass": 2,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 60,
      "gold": 168,
      "diamond": 249
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Medved-Taiga"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/0/0b/Muskder.jpg/revision/latest/scale-to-width-down/640?cb=20240324021855",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          8,
          12.5
        ]
      ],
      "feed": [
        [
          12,
          20.5
        ]
      ],
      "rest": [
        [
          0,
          8.5
        ],
        [
          20,
          0.5
        ]
      ]
    }
  },
  {
    "id": "northern_red_muntjac",
    "names": {
      "de": "Muntjak",
      "en": "Northern Red Muntjac",
      "fr": "Muntjac rouge",
      "es": "Muntíaco rojo",
      "ru": "Мунтжак"
    },
    "category": "small_game",
    "animalClass": 2,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 25.25,
      "gold": 30.96,
      "diamond": 35.24
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Leucistic Variation 1",
      "Leucistic Variation 2",
      "Melanistic",
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Sundarpatan Nepal"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/2/24/Northern_Red_Muntjac.png/revision/latest/scale-to-width-down/640?cb=20240529115901",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          15,
          18
        ]
      ],
      "feed": [
        [
          3,
          12
        ]
      ],
      "rest": [
        [
          0,
          3
        ],
        [
          12,
          15
        ],
        [
          18,
          24
        ]
      ]
    }
  },
  {
    "id": "north_american_beaver",
    "names": {
      "de": "Kanadischer Biber",
      "en": "North American Beaver",
      "fr": "Castor du Canada",
      "es": "Castor americano",
      "ru": "Канадский бобр"
    },
    "category": "small_game",
    "animalClass": 2,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 19.2,
      "gold": 25.6,
      "diamond": 30.4
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/5/5d/North_American_Beaver.png/revision/latest/scale-to-width-down/640?cb=20250618064510",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          12,
          16
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "european_badger",
    "names": {
      "de": "Europäischer Dachs",
      "en": "European Badger",
      "fr": "Blaireau européen",
      "es": "Tejón europeo",
      "ru": "Барсук"
    },
    "category": "small_game",
    "animalClass": 2,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 9,
      "gold": 13,
      "diamond": 16
    },
    "rareFurs": [
      "Dilute",
      "Erythristic Red"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic",
      "Piebald"
    ],
    "fabledFurs": [],
    "reserves": [
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/2/26/EuropeanBadger.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          3
        ],
        [
          6,
          10
        ],
        [
          18,
          24
        ]
      ],
      "rest": [
        [
          3,
          6
        ],
        [
          10,
          18
        ]
      ]
    }
  },
  {
    "id": "greater_grison",
    "names": {
      "de": "Großgrison",
      "en": "Greater Grison",
      "fr": "Grand grison",
      "es": "Hurón mayor",
      "ru": "Большой гризон"
    },
    "category": "predator",
    "animalClass": 1,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 188,
      "gold": 284,
      "diamond": 356
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/77/GreaterGrisonIcon.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [
        [
          14,
          17
        ]
      ],
      "feed": [
        [
          7,
          10
        ]
      ],
      "rest": [
        [
          0,
          4
        ]
      ]
    },
    "reserveZones": {
      "Intisuyu (Peru)": {
        "drink": [
          [
            14,
            17
          ]
        ],
        "feed": [
          [
            4,
            10
          ],
          [
            17,
            20
          ]
        ],
        "rest": [
          [
            0,
            4
          ],
          [
            10,
            14
          ],
          [
            20,
            24
          ]
        ]
      }
    }
  },
  {
    "id": "eurasian_pine_marten",
    "names": {
      "de": "Baummarder",
      "en": "Eurasian Pine Marten",
      "fr": "Martre des pins",
      "es": "Marta europea",
      "ru": "Лесная куница"
    },
    "category": "predator",
    "animalClass": 1,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 124,
      "gold": 172,
      "diamond": 208
    },
    "rareFurs": [
      "Melanistic",
      "Tawny"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Piebald Variation 1",
      "Piebald Variation 2"
    ],
    "fabledFurs": [],
    "reserves": [
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/b/b4/EurasianPineMarten.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          6,
          10
        ]
      ],
      "rest": [
        [
          3,
          6
        ],
        [
          14,
          18
        ]
      ]
    }
  },
  {
    "id": "american_mink",
    "names": {
      "de": "Amerikanischer Nerz",
      "en": "American Mink",
      "fr": "Vison d’Amérique",
      "es": "Visón americano",
      "ru": "Американская норка"
    },
    "category": "predator",
    "animalClass": 1,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 88,
      "gold": 124,
      "diamond": 151
    },
    "rareFurs": [
      "Black"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic",
      "Piebald Variation 1",
      "Piebald Variation 2",
      "Silver"
    ],
    "fabledFurs": [],
    "reserves": [
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/1/10/AmericanMink.png/revision/latest/scale-to-width-down/640",
    "isPredator": true,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          3,
          6
        ]
      ],
      "rest": [
        [
          8,
          14
        ]
      ]
    }
  },
  {
    "id": "goldeneye",
    "names": {
      "de": "Schellente",
      "en": "Goldeneye",
      "fr": "Garrot à œil d’or",
      "es": "Porrón osculado",
      "ru": "Гоголь"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 740,
      "gold": 1020,
      "diamond": 1230
    },
    "rareFurs": [
      "Eclipse",
      "Dark"
    ],
    "veryRareFurs": [
      "Leucistic Variation 1",
      "Leucistic Variation 2",
      "Hybrid Variation 1",
      "Hybrid Variation 2"
    ],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast",
      "New England Mountains",
      "Salzwiesen Park"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/1/10/Goldeneye.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7.5
        ],
        [
          9,
          11.5
        ],
        [
          13,
          15.5
        ],
        [
          17,
          19.5
        ]
      ],
      "rest": [
        [
          0,
          5.5
        ],
        [
          7,
          9.5
        ],
        [
          11,
          13.5
        ],
        [
          15,
          17.5
        ],
        [
          19,
          0.5
        ]
      ]
    }
  },
  {
    "id": "ferruginous_duck",
    "names": {
      "de": "Moorente",
      "en": "Ferruginous Duck",
      "fr": "Fuligule nyroca",
      "es": "Porrón pardo",
      "ru": "Белоглазый нырок"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 700,
      "gold": 900,
      "diamond": 1050
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Salzwiesen Park"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/d/d5/FerruginousDuck.png/revision/latest/scale-to-width-down/640?cb=20250624081455",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7
        ],
        [
          9,
          11
        ],
        [
          13,
          15
        ],
        [
          17,
          19
        ]
      ],
      "rest": [
        [
          0,
          5
        ],
        [
          7,
          9
        ],
        [
          11,
          13
        ],
        [
          15,
          17
        ],
        [
          19,
          24
        ]
      ]
    }
  },
  {
    "id": "gadwall",
    "names": {
      "de": "Schnatterente",
      "en": "Gadwall",
      "fr": "Canard chipeau",
      "es": "Ánade friso",
      "ru": "Серая утка"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 700,
      "gold": 900,
      "diamond": 1050
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Salzwiesen Park"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/a/a0/Gadwall.png/revision/latest/scale-to-width-down/640?cb=20250624080740",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7
        ],
        [
          9,
          11
        ],
        [
          13,
          15
        ],
        [
          17,
          19
        ]
      ],
      "rest": [
        [
          0,
          5
        ],
        [
          7,
          9
        ],
        [
          11,
          13
        ],
        [
          15,
          17
        ],
        [
          19,
          24
        ]
      ]
    }
  },
  {
    "id": "northern_pintail",
    "names": {
      "de": "Spießente",
      "en": "Northern Pintail",
      "fr": "Canard pilet",
      "es": "Ánade rabudo",
      "ru": "Шилохвость"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 620,
      "gold": 860,
      "diamond": 1040
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Erythristic",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/b/b1/Northern_Pintail.png/revision/latest/scale-to-width-down/640?cb=20250618062325",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7
        ],
        [
          9,
          11
        ],
        [
          13,
          15
        ],
        [
          17,
          29
        ]
      ],
      "rest": [
        [
          0,
          5
        ],
        [
          7,
          9
        ],
        [
          11,
          13
        ],
        [
          15,
          17
        ],
        [
          19,
          24
        ]
      ]
    }
  },
  {
    "id": "tufted_duck",
    "names": {
      "de": "Reiherente",
      "en": "Tufted Duck",
      "fr": "Fuligule morillon",
      "es": "Porrón moñudo",
      "ru": "Хохлатая чернеть"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 704,
      "gold": 852,
      "diamond": 963
    },
    "rareFurs": [
      "Eclipse",
      "Cream"
    ],
    "veryRareFurs": [
      "Albino",
      "Leucistic Variation 1",
      "Leucistic Variation 2"
    ],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast",
      "Salzwiesen Park"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/7c/TuftedDuck.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7.5
        ],
        [
          9,
          11.5
        ],
        [
          13,
          15.5
        ],
        [
          17,
          19.5
        ]
      ],
      "rest": [
        [
          0,
          5.5
        ],
        [
          7,
          9.5
        ],
        [
          11,
          13.5
        ],
        [
          15,
          17.5
        ],
        [
          19,
          0.5
        ]
      ]
    }
  },
  {
    "id": "eurasian_wigeon",
    "names": {
      "de": "Pfeifente",
      "en": "Eurasian Wigeon",
      "fr": "Canard siffleur",
      "es": "Silbón europeo",
      "ru": "Свиязь"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 590,
      "gold": 770,
      "diamond": 905
    },
    "rareFurs": [
      "Eclipse",
      "Dark"
    ],
    "veryRareFurs": [
      "Leucistic Variation 1",
      "Leucistic Variation 2",
      "Hybrid"
    ],
    "fabledFurs": [],
    "reserves": [
      "Vurhonga Savanna",
      "Revontuli Coast",
      "Salzwiesen Park",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/8/80/EurasianWigeon.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7.5
        ],
        [
          9,
          11.5
        ],
        [
          13,
          15.5
        ],
        [
          17,
          19.5
        ]
      ],
      "rest": [
        [
          0,
          5.5
        ],
        [
          7,
          9.5
        ],
        [
          11,
          13.5
        ],
        [
          15,
          17.5
        ],
        [
          19,
          0.5
        ]
      ]
    }
  },
  {
    "id": "willow_ptarmigan",
    "names": {
      "de": "Moorschneehuhn",
      "en": "Willow Ptarmigan",
      "fr": "Lagopède des saules",
      "es": "Lagópodo escandinavo",
      "ru": "Белая куропатка"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 506,
      "gold": 658,
      "diamond": 772
    },
    "rareFurs": [
      "White",
      "Red"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/4/4a/WillowPtarmigan.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11.5
        ],
        [
          14,
          21.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          11,
          14.5
        ],
        [
          21,
          0.5
        ]
      ]
    }
  },
  {
    "id": "rock_ptarmigan",
    "names": {
      "de": "Alpenschneehuhn",
      "en": "Rock Ptarmigan",
      "fr": "Lagopède alpin",
      "es": "Perdiz nival",
      "ru": "Тундряная куропатка"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 492,
      "gold": 616,
      "diamond": 709
    },
    "rareFurs": [
      "White"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/1/1c/RockPtarmigan.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11.5
        ],
        [
          14,
          21.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          11,
          14.5
        ],
        [
          21,
          0.5
        ]
      ]
    }
  },
  {
    "id": "wood_duck",
    "names": {
      "de": "Brautente",
      "en": "Wood Duck",
      "fr": "Canard branchu",
      "es": "Pato joyuyo",
      "ru": "Каролинская утка"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 460,
      "gold": 580,
      "diamond": 670
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Dilute Silver",
      "Erythristic Golden",
      "Leucistic",
      "Melanistic",
      "Piebald"
    ],
    "fabledFurs": [],
    "reserves": [
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/9b/WoodDuck.png/revision/latest/scale-to-width-down/640?cb=20250619012058",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7
        ],
        [
          9,
          11
        ],
        [
          13,
          15
        ],
        [
          17,
          29
        ]
      ],
      "rest": [
        [
          0,
          5
        ],
        [
          7,
          9
        ],
        [
          11,
          13
        ],
        [
          15,
          17
        ],
        [
          19,
          24
        ]
      ]
    }
  },
  {
    "id": "green_winged_teal",
    "names": {
      "de": "Amerikanische Krickente",
      "en": "Green-Winged Teal",
      "fr": "Sarcelle d’hiver (Am.)",
      "es": "Cerceta aliverde",
      "ru": "Зеленокрылый чирок"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 340,
      "gold": 420,
      "diamond": 480
    },
    "rareFurs": [
      "Piebald Variation 1",
      "Piebald Variation 2",
      "Piebald Variation 3"
    ],
    "veryRareFurs": [
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "New England Mountains",
      "Mississippi Acres"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/2/27/GreenWingedTeal.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7.5
        ],
        [
          9,
          11.5
        ],
        [
          13,
          15.5
        ],
        [
          17,
          19.5
        ]
      ],
      "rest": [
        [
          0,
          5.5
        ],
        [
          7,
          9.5
        ],
        [
          11,
          13.5
        ],
        [
          15,
          17.5
        ],
        [
          19,
          0.5
        ]
      ]
    }
  },
  {
    "id": "hazel_grouse",
    "names": {
      "de": "Haselhuhn",
      "en": "Hazel Grouse",
      "fr": "Gélinotte des bois",
      "es": "Grévol común",
      "ru": "Рябчик"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 330,
      "gold": 390,
      "diamond": 435
    },
    "rareFurs": [
      "Dark",
      "Pale"
    ],
    "veryRareFurs": [
      "Pale",
      "Hybrid"
    ],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/a/a3/HazelGrouse.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11
        ],
        [
          14,
          21
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          11,
          14
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "eurasian_teal",
    "names": {
      "de": "Krickente",
      "en": "Eurasian Teal",
      "fr": "Sarcelle d’hiver",
      "es": "Cerceta común",
      "ru": "Чирок-свистунок"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 312,
      "gold": 336,
      "diamond": 354
    },
    "rareFurs": [
      "Leucistic"
    ],
    "veryRareFurs": [
      "Hybrid Blue",
      "Hybrid Green",
      "Leucistic Variation 1",
      "Leucistic Variation 2"
    ],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast",
      "Salzwiesen Park"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/7/7e/EurasianTeal.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7.5
        ],
        [
          9,
          11.5
        ],
        [
          13,
          15.5
        ],
        [
          17,
          19.5
        ]
      ],
      "rest": [
        [
          0,
          5.5
        ],
        [
          7,
          9.5
        ],
        [
          11,
          13.5
        ],
        [
          15,
          17.5
        ],
        [
          19,
          0.5
        ]
      ]
    }
  },
  {
    "id": "bobwhite_quail",
    "names": {
      "de": "Virginiawachtel",
      "en": "Bobwhite Quail",
      "fr": "Colin de Virginie",
      "es": "Colín de Virginia",
      "ru": "Виргинская перепёлка"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 154,
      "gold": 202,
      "diamond": 238
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Mississippi Acres",
      "New England Mountains"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/9d/BobwhiteQuail.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          10.5
        ],
        [
          13,
          20.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          10,
          13.5
        ],
        [
          20,
          0.5
        ]
      ]
    }
  },
  {
    "id": "dusky_grouse",
    "names": {
      "de": "Felsengebirgshuhn",
      "en": "Dusky Grouse",
      "fr": "Tétras sombre",
      "es": "Urogallo oscuro",
      "ru": "Синий тетерев"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 88,
      "gold": 124,
      "diamond": 151
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Leucistic",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/f/f6/Dusky_Grouse.png/revision/latest/scale-to-width-down/640?cb=20250619011518",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11
        ],
        [
          14,
          21
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          11,
          14
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "stubble_quail",
    "names": {
      "de": "Stoppelwachtel",
      "en": "Stubble Quail",
      "fr": "Caille des chaumes",
      "es": "Codorniz pectoral",
      "ru": "Австралийский перепел"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 98,
      "gold": 114,
      "diamond": 126
    },
    "rareFurs": [
      "Dark Brown",
      "Albino"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Emerald Coast Australia"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/c/ce/StubbleQuail.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          10
        ],
        [
          13,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          10,
          13
        ],
        [
          20,
          24
        ]
      ]
    }
  },
  {
    "id": "black_grouse",
    "names": {
      "de": "Birkhuhn",
      "en": "Black Grouse",
      "fr": "Tétras lyre",
      "es": "Gallo lira",
      "ru": "Тетерев"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 85,
      "gold": 105,
      "diamond": 120
    },
    "rareFurs": [
      "Gold",
      "Orange"
    ],
    "veryRareFurs": [
      "Leucistic Variation 1",
      "Leucistic Variation 2",
      "Leucistic Variation 3",
      "Melanistic Variation 1",
      "Melanistic Variation 2"
    ],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast",
      "Salzwiesen Park",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/b/be/BlackGrouse.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11.5
        ],
        [
          14,
          21.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          11,
          14.5
        ],
        [
          21,
          0.5
        ]
      ]
    }
  },
  {
    "id": "red_grouse",
    "names": {
      "de": "Schottisches Moorschneehuhn",
      "en": "Red Grouse",
      "fr": "Lagopède d’Écosse",
      "es": "Lagópodo escocés",
      "ru": "Шотландская куропатка"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 57,
      "gold": 66,
      "diamond": 72.75
    },
    "rareFurs": [
      "Albino",
      "Melanistic",
      "Leucistic",
      "Piebald"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/3/31/RedGrouse.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11
        ]
      ],
      "rest": [
        [
          11,
          14
        ]
      ]
    }
  },
  {
    "id": "eurasian_woodcock",
    "names": {
      "de": "Waldschnepfe",
      "en": "Eurasian Woodcock",
      "fr": "Bécasse des bois",
      "es": "Chocha perdiz",
      "ru": "Вальдшнеп"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 25.84,
      "gold": 34.52,
      "diamond": 41.03
    },
    "rareFurs": [
      "Dark Brown",
      "Leucistic"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/8/8b/EurasianWoodcock.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          3
        ],
        [
          6,
          10
        ]
      ],
      "rest": [
        [
          3,
          6
        ]
      ]
    }
  },
  {
    "id": "mallard",
    "names": {
      "de": "Stockente",
      "en": "Mallard",
      "fr": "Canard colvert",
      "es": "Ánade real",
      "ru": "Кряква"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 9.96,
      "gold": 15.48,
      "diamond": 19.61
    },
    "rareFurs": [
      "Leucistic",
      "Melanistic",
      "Blonde"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Layton Lake",
      "Revontuli Coast",
      "New England Mountains",
      "Te Awaroa",
      "Salzwiesen Park",
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/0/00/Mallard.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7
        ],
        [
          9,
          11
        ],
        [
          13,
          15
        ],
        [
          17,
          19
        ]
      ],
      "rest": [
        [
          0,
          5
        ],
        [
          7,
          9
        ],
        [
          11,
          13
        ],
        [
          15,
          17
        ],
        [
          19,
          24
        ]
      ]
    }
  },
  {
    "id": "canada_goose",
    "names": {
      "de": "Kanadagans",
      "en": "Canada Goose",
      "fr": "Bernache du Canada",
      "es": "Barnacla canadiense",
      "ru": "Канадская казарка"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 4.4,
      "gold": 6.8,
      "diamond": 8.59
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Brown Hybrid",
      "Light Grey Leucistic",
      "Melanistic",
      "White Hybrid"
    ],
    "fabledFurs": [],
    "reserves": [
      "Hirschfelden",
      "Revontuli Coast",
      "Yukon Valley",
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/5/57/CanadaGoose.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7
        ],
        [
          9,
          11
        ],
        [
          13,
          15
        ],
        [
          17,
          19
        ]
      ],
      "rest": [
        [
          0,
          5
        ],
        [
          7,
          9
        ],
        [
          11,
          13
        ],
        [
          15,
          17
        ],
        [
          19,
          24
        ]
      ]
    }
  },
  {
    "id": "harlequin_duck",
    "names": {
      "de": "Kragenente",
      "en": "Harlequin Duck",
      "fr": "Arlequin plongeur",
      "es": "Pato arlequín",
      "ru": "Каменушка"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 5.34,
      "gold": 6.42,
      "diamond": 7.23
    },
    "rareFurs": [
      "Dark"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic",
      "Grey"
    ],
    "fabledFurs": [],
    "reserves": [
      "Yukon Valley"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/2/21/HarlequinDuck.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7
        ],
        [
          9,
          11
        ],
        [
          13,
          15
        ],
        [
          17,
          19
        ]
      ],
      "rest": []
    }
  },
  {
    "id": "european_hare",
    "names": {
      "de": "Feldhase",
      "en": "European Hare",
      "fr": "Lièvre d’Europe",
      "es": "Liebre europea",
      "ru": "Заяц-русак"
    },
    "category": "small_game",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 3,
      "gold": 5,
      "diamond": 6.5
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Cuatro Colinas"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/d/d1/EuropeanHare.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          6.5
        ],
        [
          18,
          21.5
        ]
      ],
      "rest": [
        [
          6,
          18.5
        ]
      ]
    }
  },
  {
    "id": "antelope_jackrabbit",
    "names": {
      "de": "Antilopenhase",
      "en": "Antelope Jackrabbit",
      "fr": "Lièvre antilope",
      "es": "Liebre antílope",
      "ru": "Антилоповый заяц"
    },
    "category": "small_game",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 2.8,
      "gold": 4.8,
      "diamond": 6.3
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Rancho del Arroyo"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/5/5e/AntelopeJackrabbit.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          7.5
        ],
        [
          14,
          20.5
        ]
      ],
      "rest": [
        [
          7,
          14.5
        ]
      ]
    }
  },
  {
    "id": "white_tailed_jackrabbit",
    "names": {
      "de": "Weißschwanz-Hasenkaninchen",
      "en": "White-tailed Jackrabbit",
      "fr": "Lièvre de Townsend",
      "es": "Liebre de cola blanca",
      "ru": "Белохвостый заяц"
    },
    "category": "small_game",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 2.8,
      "gold": 4.8,
      "diamond": 6.3
    },
    "rareFurs": [
      "Albino"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Layton Lake"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/d/d1/WhiteTailedJackrabbit.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          6.5
        ],
        [
          18,
          21.5
        ]
      ],
      "rest": [
        [
          6,
          18.5
        ]
      ]
    }
  },
  {
    "id": "mountain_hare",
    "names": {
      "de": "Schneehase",
      "en": "Mountain Hare",
      "fr": "Lièvre variable",
      "es": "Liebre de montaña",
      "ru": "Заяц-беляк"
    },
    "category": "small_game",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 2.8,
      "gold": 4.4,
      "diamond": 5.6
    },
    "rareFurs": [
      "Albino"
    ],
    "veryRareFurs": [
      "Molting Variation 1",
      "Molting Variation 2",
      "White"
    ],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/c/ca/MountainHare.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          13.5
        ],
        [
          17,
          21.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          13,
          17.5
        ],
        [
          21,
          0.5
        ]
      ]
    }
  },
  {
    "id": "scrub_hare",
    "names": {
      "de": "Buschhase",
      "en": "Scrub Hare",
      "fr": "Lièvre des buissons",
      "es": "Liebre de matorral",
      "ru": "Кустарниковый заяц"
    },
    "category": "small_game",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 2.4,
      "gold": 4.1,
      "diamond": 5.3
    },
    "rareFurs": [
      "Light Grey"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Vurhonga Savanna"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/0/08/ScrubHare.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          6.5
        ],
        [
          18,
          21.5
        ]
      ],
      "rest": [
        [
          6,
          18.5
        ]
      ]
    }
  },
  {
    "id": "western_capercaillie",
    "names": {
      "de": "Auerhuhn",
      "en": "Western Capercaillie",
      "fr": "Grand tétras",
      "es": "Urogallo común",
      "ru": "Глухарь"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 2.2,
      "gold": 3.6,
      "diamond": 4.64
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Leucistic Variation 1",
      "Leucistic Variation 2",
      "Pale",
      "Leucistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Medved-Taiga",
      "Revontuli Coast",
      "Tòrr nan Sithean"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/c/c2/WesternCapercaillie.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11
        ],
        [
          14,
          21
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          11,
          14
        ],
        [
          21,
          24
        ]
      ]
    }
  },
  {
    "id": "merriam_turkey",
    "names": {
      "de": "Merriam-Truthahn",
      "en": "Merriam Turkey",
      "fr": "Dindon de Merriam",
      "es": "Pavo de Merriam",
      "ru": "Индейка Мерриама"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 3.36,
      "gold": 4.08,
      "diamond": 4.62
    },
    "rareFurs": [
      "Leucistic"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Silver Ridge Peaks",
      "Te Awaroa",
      "Layton Lake"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/d/dc/MerriamsTurkey.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11
        ],
        [
          14,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          11,
          14
        ],
        [
          20,
          24
        ]
      ]
    },
    "reserveZones": {
      "Te Awaroa": {
        "drink": [],
        "feed": [
          [
            4,
            11.5
          ],
          [
            14,
            20.5
          ]
        ],
        "rest": [
          [
            0,
            4.5
          ],
          [
            11,
            14.5
          ],
          [
            20,
            24
          ]
        ]
      },
      "Layton Lake": {
        "drink": [],
        "feed": [
          [
            4,
            11
          ],
          [
            14,
            20
          ]
        ],
        "rest": [
          [
            0,
            4
          ],
          [
            11,
            14
          ]
        ]
      }
    }
  },
  {
    "id": "cinnamon_teal",
    "names": {
      "de": "Zimtente",
      "en": "Cinnamon Teal",
      "fr": "Sarcelle cannelle",
      "es": "Cerceta colorada",
      "ru": "Коричневый чирок"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 3.4,
      "gold": 4.1,
      "diamond": 4.6
    },
    "rareFurs": [
      "Melanistic",
      "Beige"
    ],
    "veryRareFurs": [],
    "fabledFurs": [],
    "reserves": [
      "Parque Fernando",
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/e/e8/CinnamonTeal.png/revision/latest/scale-to-width-down/640?cb=20250624080507",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7
        ],
        [
          9,
          11
        ],
        [
          13,
          15
        ],
        [
          17,
          19
        ]
      ],
      "rest": [
        [
          0,
          5
        ],
        [
          7,
          9
        ],
        [
          11,
          13
        ],
        [
          15,
          17
        ],
        [
          19,
          24
        ]
      ]
    },
    "reserveZones": {
      "Intisuyu (Peru)": {
        "drink": [
          [
            0,
            24
          ]
        ],
        "feed": [
          [
            7,
            9
          ]
        ],
        "rest": [
          [
            7,
            9
          ]
        ]
      }
    }
  },
  {
    "id": "eastern_wild_turkey",
    "names": {
      "de": "Östlicher Wildtruthahn",
      "en": "Eastern Wild Turkey",
      "fr": "Dindon sauvage de l’Est",
      "es": "Pavo salvaje oriental",
      "ru": "Восточная индейка"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 2.5,
      "gold": 3.7,
      "diamond": 4.6
    },
    "rareFurs": [
      "Leucistic"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Mississippi Acres",
      "New England Mountains"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/8/80/EasternWildTurkey.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11
        ],
        [
          14,
          20
        ]
      ],
      "rest": [
        [
          0,
          4
        ],
        [
          11,
          14
        ]
      ]
    }
  },
  {
    "id": "rio_grande_turkey",
    "names": {
      "de": "Rio-Grande-Truthahn",
      "en": "Rio Grande Turkey",
      "fr": "Dindon du Rio Grande",
      "es": "Pavo de Río Grande",
      "ru": "Индейка Рио-Гранде"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 3.3,
      "gold": 4,
      "diamond": 4.6
    },
    "rareFurs": [
      "Leucistic"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Rancho del Arroyo"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/92/RioGrandeTurkey.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          11.5
        ],
        [
          14,
          21.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          11,
          14
        ],
        [
          21,
          0.5
        ]
      ]
    }
  },
  {
    "id": "greylag_goose",
    "names": {
      "de": "Graugans",
      "en": "Greylag Goose",
      "fr": "Oie cendrée",
      "es": "Ánsar común",
      "ru": "Серый гусь"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 2.8,
      "gold": 3.4,
      "diamond": 3.85
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Hybrid",
      "Leucistic Variation 1",
      "Leucistic Variation 2",
      "Leucistic Variation 3",
      "Leucistic Variation 4",
      "Leucistic Variation 5"
    ],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast",
      "Sundarpatan Nepal",
      "Salzwiesen Park"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/4/4f/GreylagGoose.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7.5
        ],
        [
          9,
          11.5
        ],
        [
          13,
          15.5
        ],
        [
          17,
          19.5
        ]
      ],
      "rest": [
        [
          0,
          5.5
        ],
        [
          7,
          9.5
        ],
        [
          11,
          13.5
        ],
        [
          15,
          17.5
        ],
        [
          19,
          0.5
        ]
      ]
    },
    "reserveZones": {
      "Sundarpatan Nepal": {
        "drink": [],
        "feed": [
          [
            5,
            7
          ],
          [
            9,
            11
          ],
          [
            13,
            15
          ],
          [
            17,
            19
          ]
        ],
        "rest": [
          [
            0,
            5
          ],
          [
            7,
            9
          ],
          [
            11,
            13
          ],
          [
            15,
            17
          ],
          [
            19,
            24
          ]
        ]
      }
    }
  },
  {
    "id": "snow_goose",
    "names": {
      "de": "Schneegans",
      "en": "Snow Goose",
      "fr": "Oie des neiges",
      "es": "Ganso nival",
      "ru": "Белый гусь"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 2.8,
      "gold": 3.4,
      "diamond": 3.85
    },
    "rareFurs": [
      "Blue Morph",
      "Hybrid",
      "Intermediate Morph"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Askiy Ridge"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/9/95/Snow_Goose.png/revision/latest/scale-to-width-down/640?cb=20250619012247",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7
        ],
        [
          9,
          11
        ],
        [
          13,
          15
        ],
        [
          17,
          29
        ]
      ],
      "rest": [
        [
          0,
          5
        ],
        [
          7,
          9
        ],
        [
          11,
          13
        ],
        [
          15,
          17
        ],
        [
          19,
          24
        ]
      ]
    }
  },
  {
    "id": "woolly_hare",
    "names": {
      "de": "Hochlandhase (Woolly)",
      "en": "Woolly Hare",
      "fr": "Lièvre laineux",
      "es": "Liebre lanuda",
      "ru": "Шерстистый заяц"
    },
    "category": "small_game",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 1.74,
      "gold": 2.62,
      "diamond": 3.28
    },
    "rareFurs": [
      "White"
    ],
    "veryRareFurs": [
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Sundarpatan Nepal"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/8/8a/Woolly_Hare.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          0,
          7
        ],
        [
          17,
          24
        ]
      ],
      "rest": [
        [
          7,
          17
        ]
      ]
    }
  },
  {
    "id": "tundra_bean_goose",
    "names": {
      "de": "Tundrasaatgans",
      "en": "Tundra Bean Goose",
      "fr": "Oie des moissons",
      "es": "Ánsar campestre",
      "ru": "Гуменник"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 2.18,
      "gold": 2.74,
      "diamond": 3.16
    },
    "rareFurs": [],
    "veryRareFurs": [
      "Leucistic Variation 1",
      "Leucistic Variation 2",
      "Leucistic Variation 3"
    ],
    "fabledFurs": [],
    "reserves": [
      "Revontuli Coast",
      "Salzwiesen Park"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/2/24/TundraBeanGoose.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          7.5
        ],
        [
          9,
          11.5
        ],
        [
          13,
          15.5
        ],
        [
          17,
          19.5
        ]
      ],
      "rest": [
        [
          0,
          5.5
        ],
        [
          7,
          9.5
        ],
        [
          11,
          13.5
        ],
        [
          15,
          17.5
        ],
        [
          19,
          0.5
        ]
      ]
    }
  },
  {
    "id": "magpie_goose",
    "names": {
      "de": "Spaltfußgans",
      "en": "Magpie Goose",
      "fr": "Oie-pie",
      "es": "Ganso urraca",
      "ru": "Полулапчатый гусь"
    },
    "category": "bird",
    "animalClass": 1,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 1.76,
      "gold": 2.48,
      "diamond": 3.02
    },
    "rareFurs": [
      "Piebald Variation 1",
      "Piebald Variation 2"
    ],
    "veryRareFurs": [
      "Leucistic Variation 1",
      "Leucistic Variation 2",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Emerald Coast Australia"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/8/82/Magpie_Goose_first_look.jpg/revision/latest/scale-to-width-down/640?cb=20230531131433",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          13,
          15
        ]
      ],
      "rest": []
    }
  },
  {
    "id": "european_rabbit",
    "names": {
      "de": "Wildkaninchen",
      "en": "European Rabbit",
      "fr": "Lapin de garenne",
      "es": "Conejo europeo",
      "ru": "Европейский кролик"
    },
    "category": "small_game",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 1.24,
      "gold": 1.92,
      "diamond": 2.42
    },
    "rareFurs": [
      "Melanistic",
      "Light Grey"
    ],
    "veryRareFurs": [
      "Leucistic",
      "Albino"
    ],
    "fabledFurs": [],
    "reserves": [
      "Hirschfelden",
      "Te Awaroa",
      "Salzwiesen Park"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/a/a8/EuropeanRabbit.png/revision/latest/scale-to-width-down/640?cb=20250624080952",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          5,
          9
        ],
        [
          12,
          16
        ],
        [
          18,
          22
        ]
      ],
      "rest": [
        [
          0,
          5
        ],
        [
          9,
          12
        ],
        [
          16,
          18
        ],
        [
          22,
          24
        ]
      ]
    }
  },
  {
    "id": "eastern_cottontail_rabbit",
    "names": {
      "de": "Florida-Waldkaninchen",
      "en": "Eastern Cottontail Rabbit",
      "fr": "Lapin à queue blanche",
      "es": "Conejo cola de algodón",
      "ru": "Восточный кролик"
    },
    "category": "small_game",
    "animalClass": 1,
    "maxLevel": 3,
    "isGreatOne": false,
    "trophy": {
      "silver": 1.05,
      "gold": 1.58,
      "diamond": 1.97
    },
    "rareFurs": [
      "Leucistic Variation 1",
      "Leucistic Variation 2"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Mississippi Acres",
      "New England Mountains"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/a/a8/EasternCottontailRabbit.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [],
      "feed": [
        [
          4,
          13.5
        ],
        [
          17,
          21.5
        ]
      ],
      "rest": [
        [
          0,
          4.5
        ],
        [
          13,
          17.5
        ],
        [
          21,
          0.5
        ]
      ]
    }
  },
  {
    "id": "western_mountain_coati",
    "names": {
      "de": "Berg-Nasenbär",
      "en": "Western Mountain Coati",
      "fr": "Coati des montagnes",
      "es": "Coatí de montaña",
      "ru": "Горная носуха"
    },
    "category": "small_game",
    "animalClass": 1,
    "maxLevel": 5,
    "isGreatOne": false,
    "trophy": {
      "silver": 1.1,
      "gold": 1.3,
      "diamond": 1.45
    },
    "rareFurs": [
      "Piebald"
    ],
    "veryRareFurs": [
      "Albino",
      "Melanistic"
    ],
    "fabledFurs": [],
    "reserves": [
      "Intisuyu (Peru)"
    ],
    "imageUrl": "https://static.wikia.nocookie.net/thehuntercotw/images/b/b9/WesternMountainCoatiInGame.png/revision/latest/scale-to-width-down/640",
    "isPredator": false,
    "defaultZones": {
      "drink": [
        [
          17,
          20
        ]
      ],
      "feed": [
        [
          4,
          10
        ]
      ],
      "rest": [
        [
          10,
          14
        ]
      ]
    }
  }
];
