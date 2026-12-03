/* ==========================================================================
   levels.js — Four Distinct Archaeological Levels, Maps, Clues & Art Themes
   ========================================================================== */
(function (AH) {
  'use strict';

  const T = AH.Collision.TILES;

  const CHAR_TO_TILE = {
    '#': T.WALL,
    'T': T.TREE,
    'B': T.BUSH,
    'P': T.PILLAR,
    '~': T.WATER,
    '^': T.CHASM,
    '=': T.BRIDGE,
    '.': T.GRASS,
    ',': T.PATH,
    '_': T.STONE_FLOOR,
    'S': T.SAND,
    ':': T.SECRET_FLOOR
  };

  function parseGrid(rows) {
    return rows.map((line) => {
      const padded = line.padEnd(32, '#').slice(0, 32);
      return Array.from(padded).map((ch) => (CHAR_TO_TILE[ch] !== undefined ? CHAR_TO_TILE[ch] : T.GRASS));
    });
  }

  const LEVEL_DEFS = [
    // ========================================================================
    // LEVEL 1 — THE LOST TEMPLE (Easy)
    // ========================================================================
    {
      id: 1,
      roman: 'SITE I',
      name: 'THE LOST TEMPLE',
      difficulty: 'Easy',
      theme: 'forest',
      timeLimit: 240,
      maxEnergy: 100,
      passiveDrain: 0,
      sprintDrain: 1.5,
      digEnergyCost: 10,
      maxDurability: 5,
      startingRations: 1,
      startingWhetstones: 0,
      spawn: { col: 16, row: 15 },
      lore: 'Deep within the Emerald Canopy lies an overgrown sun temple. Recover both torn survey fragments, match the stone landmarks on your parchment map, and excavate the sun-disc relic.',
      objective: 'Collect 2 map fragments, interpret the landmarks on your map [M], and excavate the Golden Temple Relic.',
      artifact: {
        name: 'Golden Temple Relic',
        icon: 'artifact1',
        color: '#dfb65d',
        description: 'A hammered electrum sun-disc dating to the First Canopy Dynasty, used by temple astronomers to mark the vernal equinox.'
      },
      asciiGrid: [
        'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
        'TTT..######..........######..TTT',
        'TT..#______#........#______#..TT',
        'T...#______##########______#...T',
        'T..B#__P___,________,___P__#B..T',
        'T...#______,________,______#...T',
        'T..T#______,,,,,,,,,,______#T..T',
        'T...#______,________,______#...T',
        'T..B#__P___,________,___P__#B..T',
        'T...###,,####______####,,###...T',
        'T..,,,,..____,,__,,____..,,,,..T',
        'T..,..,,,____,,__,,____,,,..,..T',
        'T..,...,,____,,__,,____,,...,..T',
        'T..B..#,,###,,,__,,,###,,#..B..T',
        'TT....T......,,,,,,......T....TT',
        'TTT..TT..B...,,,,,,...B..TT..TTT',
        'TTTT.........,,,,,,.........TTTT',
        'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'
      ],
      landmarks: [
        { id: 'sun_statue', col: 7, row: 7, symbol: 'statue', label: 'Sun Statue', solid: true, inscription: 'Inscription: "The Golden Sun-Disc rests due East of my gaze, beneath four mossy flagstones."' },
        { id: 'twin_pillar_l', col: 12, row: 4, symbol: 'pillar', label: 'North Pillar', solid: false },
        { id: 'banyan', col: 18, row: 10, symbol: 'tree', label: 'Sacred Banyan', solid: true, inscription: 'Carved Bark: "Count three paces North from the Banyan roots to meet the Sun Statue\'s line."' },
        { id: 'broken_altar', col: 24, row: 6, symbol: 'altar', label: 'East Altar', solid: true }
      ],
      fragments: [
        {
          id: 'frag1_1',
          roman: 'I',
          title: 'West Courtyard Fragment',
          col: 5,
          row: 12,
          sector: 'left',
          clueTitle: 'Surveyor Note I (West)',
          clueText: 'Stand before the Sun Statue (row 7) and trace a line due East across the central temple courtyard.',
          landmarks: [
            { col: 7, row: 7, symbol: 'statue', label: 'Sun Statue' },
            { col: 12, row: 4, symbol: 'pillar', label: 'North Pillar' }
          ],
          bearings: [
            { fromCol: 7, fromRow: 7, toCol: 15.8, toRow: 7, note: 'Due East' }
          ]
        },
        {
          id: 'frag1_2',
          roman: 'II',
          title: 'East Shrine Fragment',
          col: 26,
          row: 11,
          sector: 'right',
          clueTitle: 'Surveyor Note II (East)',
          clueText: 'Locate the Sacred Banyan Tree. Count 3 paces due North where it meets the Sun Statue bearing.',
          landmarks: [
            { col: 18, row: 10, symbol: 'tree', label: 'Sacred Banyan' },
            { col: 24, row: 6, symbol: 'altar', label: 'East Altar' }
          ],
          bearings: [
            { fromCol: 18, fromRow: 10, toCol: 18, toRow: 7, note: '3 paces N' }
          ]
        }
      ],
      excavationZones: [
        { id: 'ex1_true', col: 18, row: 7, isTrueArtifact: true },
        { id: 'ex1_d1', col: 11, row: 7, isTrueArtifact: false },
        { id: 'ex1_d2', col: 23, row: 8, isTrueArtifact: false },
        { id: 'ex1_d3', col: 9, row: 14, isTrueArtifact: false }
      ],
      pickups: [
        {
          id: 'chest1_jade',
          kind: 'treasure',
          col: 4,
          row: 4,
          name: 'Jade Canopy Idol',
          bonusRation: true,
          description: 'A small moss-stained jade figurine tucked inside a stone chest.'
        }
      ],
      doors: [],
      switches: [],
      switchGroups: [],
      rotators: [],
      rotatorGroups: [],
      levers: [],
      blocks: [],
      plates: [],
      hazards: []
    },

    // ========================================================================
    // LEVEL 2 — THE FORGOTTEN RUINS (Medium)
    // ========================================================================
    {
      id: 2,
      roman: 'SITE II',
      name: 'THE FORGOTTEN RUINS',
      difficulty: 'Medium',
      theme: 'desert',
      timeLimit: 240,
      maxEnergy: 100,
      passiveDrain: 0.3,
      sprintDrain: 2.4,
      digEnergyCost: 12,
      maxDurability: 5,
      startingRations: 1,
      startingWhetstones: 0,
      spawn: { col: 4, row: 15 },
      lore: 'Windswept sandstone ruins conceal a subterranean vault. Activate the three courtyard seals in proper order, clear the collapsed western niche, and decipher all three fragments.',
      objective: 'Find 3 map fragments, solve the ordered Sun-Scarab-Crescent seals, and excavate the Bronze Medallion.',
      artifact: {
        name: 'Ancient Bronze Medallion',
        icon: 'artifact2',
        color: '#c89d47',
        description: 'A cast-bronze guild medallion etched with trade constellations, once worn by the Warden of the Sandstone Vaults.'
      },
      asciiGrid: [
        '################################',
        '#SSSSSS#______,______#:::::::::#',
        '#S,,,,S#__P___,___P__#:::::::::#',
        '#S,__,#S______,______#:::::::::#',
        '#S,__,#S______,______#:::::::::#',
        '#S,,,,SS______,,,,,,,#:::::::::#',
        '#SSSSSSS______#______#:::::::::#',
        '########,,#####,,,,,,#:::::::::#',
        '#SSSS#________,______###########',
        '#S__S#________,________________#',
        '#::::#________,________________#',
        '#::::_________,_________SSSSSS_#',
        '#::::#________,________SSSSSSSS#',
        '######____P___,____P___S,,,,,,S#',
        '#SSSSS________,________S,____,S#',
        '#S,,,,________,________S,,,,,,S#',
        '#SSSSSSSSSSSSSSSSSSSSSSSSSSSSSS#',
        '################################'
      ],
      landmarks: [
        { id: 'watchtower', col: 4, row: 3, symbol: 'pillar', label: 'Watchtower', solid: true },
        {
          id: 'ruin_tablet',
          col: 15,
          row: 8,
          symbol: 'altar',
          label: 'Seal Tablet',
          solid: true,
          inscription: 'Tablet: "First rises the Sun over the dunes, then the Scarab crosses the sand, and last watches the Crescent Moon."'
        },
        { id: 'brazier_w', col: 23, row: 3, symbol: 'brazier', label: 'West Brazier', solid: true },
        { id: 'brazier_e', col: 27, row: 3, symbol: 'brazier', label: 'East Brazier', solid: true },
        { id: 'dry_well', col: 25, row: 6, symbol: 'well', label: 'Dry Well', solid: true }
      ],
      fragments: [
        {
          id: 'frag2_1',
          roman: 'I',
          title: 'Watchtower Fragment',
          col: 7,
          row: 4,
          sector: 'west-third',
          clueTitle: 'Surveyor Note I (West)',
          clueText: 'From the Watchtower, look South to the sealed chamber gate. A heavy block hides a niche in the SW corner.',
          landmarks: [
            { col: 4, row: 3, symbol: 'pillar', label: 'Watchtower' }
          ],
          bearings: [
            { fromCol: 4, fromRow: 3, toCol: 4, toRow: 10.5, note: 'SW Niche' }
          ]
        },
        {
          id: 'frag2_2',
          roman: 'II',
          title: 'Sand Trench Fragment',
          col: 18,
          row: 14,
          sector: 'mid-third',
          clueTitle: 'Surveyor Note II (Center)',
          clueText: 'Open the Stone Gate using the Seal Tablet order. Beyond it, pass between the Twin Braziers to the Dry Well.',
          landmarks: [
            { col: 15, row: 8, symbol: 'altar', label: 'Seal Tablet' }
          ],
          bearings: [
            { fromCol: 15, fromRow: 8, toCol: 21, toRow: 5, note: 'Gate East' }
          ]
        },
        {
          id: 'frag2_3',
          roman: 'III',
          title: 'Buried Vault Fragment',
          col: 2,
          row: 11,
          sector: 'east-third',
          clueTitle: 'Surveyor Note III (Vault)',
          clueText: 'Inside the Underground Chamber, dig exactly 2 paces due East of the Dry Well.',
          landmarks: [
            { col: 23, row: 3, symbol: 'brazier', label: 'Braziers' },
            { col: 25, row: 6, symbol: 'well', label: 'Dry Well' }
          ],
          bearings: [
            { fromCol: 25, fromRow: 6, toCol: 27, toRow: 6, note: '2 paces E' }
          ]
        }
      ],
      doors: [
        { id: 'door_crypt', col: 21, row: 5, open: false, requiresKey: false, label: 'Underground Stone Gate' }
      ],
      switches: [
        { id: 'sw_sun', groupId: 'seals', col: 10, row: 9, label: 'Sun', symbol: 'SUN', active: false },
        { id: 'sw_crescent', groupId: 'seals', col: 13, row: 12, label: 'Crescent', symbol: 'MOON', active: false },
        { id: 'sw_scarab', groupId: 'seals', col: 16, row: 9, label: 'Scarab', symbol: 'SCARAB', active: false }
      ],
      switchGroups: [
        {
          id: 'seals',
          ordered: true,
          sequence: ['sw_sun', 'sw_scarab', 'sw_crescent'],
          progress: 0,
          solved: false,
          targetDoors: ['door_crypt'],
          solveMessage: 'All three seals lock! The Underground Stone Gate to the Northeast grinds open.'
        }
      ],
      blocks: [
        { id: 'blk_2', col: 6, row: 11 }
      ],
      plates: [
        { id: 'plate_2', col: 6, row: 10, triggered: false, message: 'Stone block pushed onto the plate—the Southwest Vault Niche is open!' }
      ],
      excavationZones: [
        { id: 'ex2_true', col: 27, row: 6, isTrueArtifact: true },
        { id: 'ex2_d1', col: 23, row: 6, isTrueArtifact: false },
        { id: 'ex2_d2', col: 11, row: 5, isTrueArtifact: false },
        { id: 'ex2_d3', col: 16, row: 14, isTrueArtifact: false },
        { id: 'ex2_d4', col: 25, row: 11, isTrueArtifact: false }
      ],
      pickups: [
        { id: 'whet_2', kind: 'whetstone', col: 3, row: 12, name: 'Brass Whetstone' },
        { id: 'rat_2a', kind: 'ration', col: 19, row: 2, name: 'Field Rations' },
        { id: 'rat_2b', kind: 'ration', col: 29, row: 14, name: 'Field Rations' },
        {
          id: 'chest2_seal',
          kind: 'treasure',
          col: 28,
          row: 14,
          name: 'Terracotta Guild Seal',
          description: 'An intact clay cylinder seal stamped with early desert trade marks.'
        }
      ],
      rotators: [],
      rotatorGroups: [],
      levers: [],
      hazards: []
    },

    // ========================================================================
    // LEVEL 3 — THE SUNKEN KINGDOM (Medium-Hard)
    // ========================================================================
    {
      id: 3,
      roman: 'SITE III',
      name: 'THE SUNKEN KINGDOM',
      difficulty: 'Medium-Hard',
      theme: 'coastal',
      timeLimit: 270,
      maxEnergy: 100,
      passiveDrain: 0.35,
      sprintDrain: 2.5,
      digEnergyCost: 12,
      maxDurability: 6,
      startingRations: 1,
      startingWhetstones: 0,
      spawn: { col: 3, row: 14 },
      lore: 'Tidal waters have half-submerged this ancient coastal citadel. Operate the sluice gates to drain flooded channels, unlock the reliquary, and align the three Guardian Pillars.',
      objective: 'Recover 4 fragments, drain the flooded channels, align the Guardian Pillars, and excavate the Royal Sapphire Amulet.',
      artifact: {
        name: 'Royal Sapphire Amulet',
        icon: 'artifact3',
        color: '#5da4cc',
        description: 'A deep-cut sea sapphire set in tarnished silver filigree, emblem of the maritime rulers before the great subsidence.'
      },
      asciiGrid: [
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '~#####~~########~~~~~~#########~',
        '~#___#~~#______#~~~~~~#:::::::#~',
        '~#___####______#~~~~~~#:::::::#~',
        '~#___,________,#~~~~~~#:::::::#~',
        '~##+##~~#__P___#~~~~~~#:::::::#~',
        '~#___#~~#______#~~~~~~####,####~',
        '~#___#~~###==###~~~~~~~~~~,~~~~.',
        '~#___#~~~~....~~~~~~#_____,____.',
        '~#___#~~~......~~~~~#_____,____.',
        '~#___#~~........~~~~#__________,',
        '~#___#~~..____..~~~~__________,_',
        '~#___~~~~.____.~~~~~___________,',
        '~#___~~~..____..~~~~#__________,',
        '~#___~~~........~~~~#__________,',
        '~#####~~########~~~~###########.',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~'
      ],
      landmarks: [
        {
          id: 'sea_king',
          col: 5,
          row: 8,
          symbol: 'statue',
          label: 'Sea-King Statue',
          solid: true,
          inscription: 'Sea-King Verse: "The West Guardian gazes toward the rising sun (East); the Center Pillar faces the open sea (South); the East Guardian turns inland (North)."'
        },
        { id: 'crown_mosaic', col: 27, row: 4, symbol: 'rotunda', label: 'Crown Mosaic', solid: false },
        { id: 'tidal_altar', col: 25, row: 2, symbol: 'altar', label: 'Tidal Altar', solid: true }
      ],
      fragments: [
        {
          id: 'frag3_1',
          roman: 'I',
          title: 'West Pier Fragment',
          col: 3,
          row: 10,
          sector: 'sw',
          clueTitle: 'Surveyor Note I (SW Pier)',
          clueText: 'Pull the West Sluice Lever to drain the flooded channel and cross onto the Central Tidal Island.',
          landmarks: [
            { col: 5, row: 8, symbol: 'statue', label: 'Sea-King Statue' }
          ],
          bearings: [
            { fromCol: 5, fromRow: 12, toCol: 10, toRow: 12, note: 'Drain West' }
          ]
        },
        {
          id: 'frag3_2',
          roman: 'II',
          title: 'Central Island Fragment',
          col: 13,
          row: 11,
          sector: 'se',
          clueTitle: 'Surveyor Note II (Island)',
          clueText: 'Recover the Key on the island, drain the East Passage, and set the 3 Guardian Pillars per the Sea-King\'s verse.',
          landmarks: [
            { col: 24, row: 11, symbol: 'pillar', label: 'Guardian Pillars' }
          ],
          bearings: [
            { fromCol: 15, fromRow: 11, toCol: 21, toRow: 11, note: 'East Passage' }
          ]
        },
        {
          id: 'frag3_3',
          roman: 'III',
          title: 'East Terrace Fragment',
          col: 28,
          row: 13,
          sector: 'ne',
          clueTitle: 'Surveyor Note III (NE Vault)',
          clueText: 'Inside the Sunken Royal Vault, locate the Fallen Crown Mosaic and pace 2 steps West.',
          landmarks: [
            { col: 27, row: 4, symbol: 'rotunda', label: 'Crown Mosaic' }
          ],
          bearings: [
            { fromCol: 27, fromRow: 4, toCol: 25, toRow: 4, note: '2 paces W' }
          ]
        },
        {
          id: 'frag3_4',
          roman: 'IV',
          title: 'Reliquary Fragment',
          col: 3,
          row: 2,
          sector: 'nw',
          clueTitle: 'Surveyor Note IV (Reliquary)',
          clueText: 'Step 2 paces due South from the Tidal Altar beneath the salt silt where both bearings cross.',
          landmarks: [
            { col: 25, row: 2, symbol: 'altar', label: 'Tidal Altar' }
          ],
          bearings: [
            { fromCol: 25, fromRow: 2, toCol: 25, toRow: 4, note: '2 paces S' }
          ]
        }
      ],
      doors: [
        { id: 'door_reliquary', col: 3, row: 5, open: false, requiresKey: true, label: 'Locked Reliquary Door' },
        { id: 'door_royal_vault', col: 26, row: 6, open: false, requiresKey: false, label: 'Sunken Royal Vault Gate' }
      ],
      levers: [
        {
          id: 'lever_west_sluice',
          col: 4,
          row: 12,
          pulled: false,
          oneShot: true,
          label: 'West Sluice Lever',
          drainTiles: [
            [6, 12], [7, 12], [8, 12],
            [6, 13], [7, 13], [8, 13]
          ],
          message: 'West Sluice opened! Flooded waters recede, revealing a path to the Central Island.'
        },
        {
          id: 'lever_east_sluice',
          col: 14,
          row: 14,
          pulled: false,
          oneShot: true,
          label: 'East Sluice Lever',
          drainTiles: [
            [16, 11], [17, 11], [18, 11], [19, 11],
            [16, 12], [17, 12], [18, 12], [19, 12]
          ],
          message: 'East Sluice opened! The flooded causeway to the Guardian Pillars is now passable.'
        }
      ],
      rotators: [
        { id: 'rot3_w', groupId: 'guardians', col: 22, row: 11, label: 'West Guardian', short: 'W', dir: 'N', targetDir: 'E' },
        { id: 'rot3_c', groupId: 'guardians', col: 24, row: 11, label: 'Center Pillar', short: 'C', dir: 'W', targetDir: 'S' },
        { id: 'rot3_e', groupId: 'guardians', col: 26, row: 11, label: 'East Guardian', short: 'E', dir: 'S', targetDir: 'N' }
      ],
      rotatorGroups: [
        {
          id: 'guardians',
          solved: false,
          targetDoors: ['door_royal_vault'],
          solveMessage: 'All three Guardian Pillars align (E / S / N)! The Sunken Royal Vault gate opens to the North.'
        }
      ],
      excavationZones: [
        { id: 'ex3_true', col: 25, row: 4, isTrueArtifact: true },
        { id: 'ex3_d1', col: 23, row: 3, isTrueArtifact: false },
        { id: 'ex3_d2', col: 28, row: 5, isTrueArtifact: false },
        { id: 'ex3_d3', col: 10, row: 5, isTrueArtifact: false },
        { id: 'ex3_d4', col: 14, row: 4, isTrueArtifact: false }
      ],
      pickups: [
        { id: 'key_3', kind: 'key', col: 11, row: 14, name: 'Ancient Brass Key' },
        { id: 'whet_3', kind: 'whetstone', col: 2, row: 3, name: 'Brass Whetstone' },
        { id: 'rat_3a', kind: 'ration', col: 12, row: 2, name: 'Field Rations' },
        { id: 'rat_3b', kind: 'ration', col: 29, row: 10, name: 'Field Rations' },
        {
          id: 'chest3_astrolabe',
          kind: 'treasure',
          col: 4,
          row: 2,
          name: 'Pearl Astrolabe',
          description: 'A saltwater-tarnished navigational disk inlaid with mother-of-pearl.'
        }
      ],
      switches: [],
      switchGroups: [],
      blocks: [],
      plates: [],
      hazards: []
    },

    // ========================================================================
    // LEVEL 4 — THE LAST DISCOVERY (Hard)
    // ========================================================================
    {
      id: 4,
      roman: 'SITE IV',
      name: 'THE LAST DISCOVERY',
      difficulty: 'Hard',
      theme: 'citadel',
      timeLimit: 300,
      maxEnergy: 110,
      passiveDrain: 0.35,
      sprintDrain: 2.6,
      digEnergyCost: 12,
      maxDurability: 7,
      startingRations: 1,
      startingWhetstones: 1,
      spawn: { col: 15, row: 15 },
      lore: 'The forgotten metropolis of the Star-Iron Kings guards its final diadem behind chasm bridges, patrolling stone spheres, floor traps, and a five-part royal survey.',
      objective: 'Reconstruct all 5 map fragments, avoid traps, open the Inner Sanctum, and uncover the Crown of the Forgotten King.',
      artifact: {
        name: 'Crown of the Forgotten King',
        icon: 'artifact4',
        color: '#e5b84b',
        description: 'A sovereign diadem of inlaid lapis, weathered gold, and star-iron—the final surviving insignia of the Lost Metropolis.'
      },
      asciiGrid: [
        '################################',
        '#______#^^^#________#^^^#______#',
        '#______#^^^#_::::::_#^^^#______#',
        '#______#^^^#_::::::_#^^^#______#',
        '#______^^^^#_::::::_^^^^#______#',
        '#______#^^^#_::::::_#^^^#______#',
        '#______#^^^#_::::::_#^^^#______#',
        '#__,,__#^^^####,,####^^^###,,###',
        '#__,,______#________#__________#',
        '####,,######___,,___######,,####',
        '#__________,___,,___,__________#',
        '#__________,___,,___,__________#',
        '#__,,,,,,__,___,,___,__,,,,,,__#',
        '#__________,___,,___,__________#',
        '#__________,___,,___,__________#',
        '#______#___,,,,__,,,,___#______#',
        '#______#_______,,_______#______#',
        '################################'
      ],
      landmarks: [
        {
          id: 'lion_gate',
          col: 15,
          row: 10,
          symbol: 'altar',
          label: 'Sanctum Sundial',
          solid: true,
          inscription: 'Royal Decree: "Depress both Sundial Seals (West & East) to unbar the Inner Sanctum. Push the West Basalt Block onto its plate to bridge the North Terrace."'
        },
        { id: 'king_plinth', col: 17, row: 5, symbol: 'statue', label: 'King Plinth', solid: true },
        { id: 'gold_brazier', col: 18, row: 3, symbol: 'brazier', label: 'Golden Brazier', solid: true }
      ],
      fragments: [
        {
          id: 'frag4_1',
          roman: 'I',
          title: 'Outer Plaza Fragment',
          col: 3,
          row: 14,
          sector: 'sw',
          clueTitle: 'Surveyor Note I (SW Plaza)',
          clueText: 'Watch the rolling stone spheres along the lower halls. Seek the West Wing block puzzle.',
          landmarks: [
            { col: 15, row: 10, symbol: 'altar', label: 'Sundial Court' }
          ],
          bearings: [
            { fromCol: 4, fromRow: 14, toCol: 4, toRow: 6, note: 'West Wing' }
          ]
        },
        {
          id: 'frag4_2',
          roman: 'II',
          title: 'West Wing Fragment',
          col: 2,
          row: 2,
          sector: 'nw',
          clueTitle: 'Surveyor Note II (West Wing)',
          clueText: 'Push the Basalt Block North onto its floor plate to extend the West Chasm Bridge toward the North Terrace.',
          landmarks: [
            { col: 5, row: 4, symbol: 'pillar', label: 'Chasm Plate' }
          ],
          bearings: [
            { fromCol: 5, fromRow: 4, toCol: 11, toRow: 4, note: 'Bridge E' }
          ]
        },
        {
          id: 'frag4_3',
          roman: 'III',
          title: 'Catacomb Fragment',
          col: 29,
          row: 14,
          sector: 'se',
          clueTitle: 'Surveyor Note III (SE Catacombs)',
          clueText: 'Take the Ancient Key in the Southeast alcove to unlock the Northeast Archive.',
          landmarks: [
            { col: 26, row: 7, symbol: 'pillar', label: 'Archive Gate' }
          ],
          bearings: [
            { fromCol: 27, fromRow: 14, toCol: 27, toRow: 7, note: 'Archive N' }
          ]
        },
        {
          id: 'frag4_4',
          roman: 'IV',
          title: 'Archive Fragment',
          col: 29,
          row: 2,
          sector: 'ne',
          clueTitle: 'Surveyor Note IV (NE Archive)',
          clueText: 'Press both West and East Sundial Seals to unbar the Inner Sanctum doors.',
          landmarks: [
            { col: 15, row: 7, symbol: 'altar', label: 'Sanctum Gate' }
          ],
          bearings: [
            { fromCol: 19, fromRow: 9, toCol: 15, toRow: 7, note: 'Sanctum' }
          ]
        },
        {
          id: 'frag4_5',
          roman: 'V',
          title: 'Royal Seal Center Fragment',
          col: 13,
          row: 2,
          sector: 'center-seal',
          clueTitle: 'Surveyor Note V (Royal Seal)',
          clueText: 'In the Inner Sanctum, dig 1 pace West of the Golden Brazier and 2 paces North of the King Plinth.',
          landmarks: [
            { col: 18, row: 3, symbol: 'brazier', label: 'Golden Brazier' },
            { col: 17, row: 5, symbol: 'statue', label: 'King Plinth' }
          ],
          bearings: [
            { fromCol: 18, fromRow: 3, toCol: 17, toRow: 3, note: '1 pace W' },
            { fromCol: 17, fromRow: 5, toCol: 17, toRow: 3, note: '2 paces N' }
          ]
        }
      ],
      doors: [
        { id: 'door_archive', col: 27, row: 7, open: false, requiresKey: true, label: 'Locked Archive Door' },
        { id: 'door_sanctum_l', col: 15, row: 7, open: false, requiresKey: false, label: 'Inner Sanctum Gate' },
        { id: 'door_sanctum_r', col: 16, row: 7, open: false, requiresKey: false, label: 'Inner Sanctum Gate' }
      ],
      switches: [
        { id: 'sw_4w', groupId: 'sanctum_seals', col: 12, row: 9, label: 'West Sundial Seal', symbol: 'SUN', active: false },
        { id: 'sw_4e', groupId: 'sanctum_seals', col: 19, row: 9, label: 'East Sundial Seal', symbol: 'MOON', active: false }
      ],
      switchGroups: [
        {
          id: 'sanctum_seals',
          ordered: false,
          solved: false,
          targetDoors: ['door_sanctum_l', 'door_sanctum_r'],
          solveMessage: 'Both Sundial Seals lock into place! The Inner Sanctum Gate opens!'
        }
      ],
      blocks: [
        { id: 'blk_4', col: 5, row: 6 }
      ],
      plates: [
        {
          id: 'plate_4',
          col: 5,
          row: 4,
          triggered: false,
          bridgeTiles: [
            [7, 4], [8, 4], [9, 4], [10, 4], [11, 4]
          ],
          message: 'Basalt Block seated! A stone bridge extends across the West Chasm to the North Terrace.'
        }
      ],
      levers: [
        {
          id: 'lever_east_bridge',
          col: 26,
          row: 3,
          pulled: false,
          oneShot: true,
          label: 'East Chasm Lever',
          bridgeTiles: [
            [20, 4], [21, 4], [22, 4], [23, 4]
          ],
          message: 'East Chasm Bridge extended! Direct access to the North Terrace and Sanctum.'
        }
      ],
      hazards: [
        { kind: 'patrol', col1: 3, row1: 12, col2: 10, row2: 12, speed: 1.55, phase: 0 },
        { kind: 'patrol', col1: 21, row1: 12, col2: 28, row2: 12, speed: 1.55, phase: 1.6 },
        { kind: 'spikes', col: 4, row: 8, period: 3.8, phase: 0, state: 'safe' },
        { kind: 'spikes', col: 27, row: 9, period: 3.8, phase: 1.4, state: 'safe' },
        { kind: 'spikes', col: 15, row: 13, period: 4.0, phase: 0.7, state: 'safe' }
      ],
      excavationZones: [
        { id: 'ex4_true', col: 17, row: 3, isTrueArtifact: true },
        { id: 'ex4_d1', col: 14, row: 3, isTrueArtifact: false },
        { id: 'ex4_d2', col: 14, row: 6, isTrueArtifact: false },
        { id: 'ex4_d3', col: 18, row: 6, isTrueArtifact: false },
        { id: 'ex4_d4', col: 16, row: 12, isTrueArtifact: false }
      ],
      pickups: [
        { id: 'key_4', kind: 'key', col: 26, row: 15, name: 'Obsidian Archive Key' },
        { id: 'whet_4', kind: 'whetstone', col: 29, row: 5, name: 'Brass Whetstone' },
        { id: 'rat_4a', kind: 'ration', col: 5, row: 15, name: 'Field Rations' },
        { id: 'rat_4b', kind: 'ration', col: 25, row: 6, name: 'Field Rations' },
        {
          id: 'chest4_ring',
          kind: 'treasure',
          col: 6,
          row: 2,
          name: 'Royal Signet Ring',
          description: 'A heavy gold signet engraved with the twin stars of the Metropolis.'
        },
        {
          id: 'chest4_tablet',
          kind: 'treasure',
          col: 13,
          row: 5,
          name: 'Astronomer\'s Tablet',
          description: 'A star-iron slate charting eclipse cycles above the sunken citadel.'
        }
      ],
      rotators: [],
      rotatorGroups: []
    }
  ];

  // Wait: let's double-check Level 3's door_royal_vault & Level 4's Sanctum accessibility!
  // Let's inspect Level 3 rows 5..7 cols 21..30:
  // row 5: `~##+##~~#__P___#~~~~~~#:::::::#~` (col 22..29, interior 23..29, wall at 22 & 30)
  // row 6: `~#___#~~#______#~~~~~~####,####~` -> col 26 is `,` (indices: 0:~, 1:#, 2..4:_, 5:#, 6..7:~, 8:#, 9..14:_, 15:#, 16..21:~, 22..25:#, 26:',', 27..30:#, 31:~)
  // Yes! Col 26, row 6 is `,`! And door_royal_vault is at (26, 6)!
  // Let's also check Level 3 row 5 col 3 (`door_reliquary`):
  // row 5: `~##+##~~...` -> index 3 is `+` which defaults to GRASS (walkable when door opens), and walls at 1,2,4,5! Perfect!
  // Let's check Level 4 row 7 (`####,,######___,,___######,,####`):
  // Wait: let's count indices of Level 4 row 7 carefully!
  // 0..3: `#`, 4..5: `,` (West Wing entry), 6: `#`... Wait: col 27!
  // Let's verify in Level 4 row 7:
  // `01234567890123456789012345678901`
  // `#__,,__#^^^####,,####^^^###,,###`
  // Let's check indices:
  // 0:#, 1..2:_, 3..4:,, 5..6:_, 7:#, 8..10:^, 11..14:#, 15..16:,(15,16!), 17..20:#, 21..23:^, 24..26:#, 27..28:,(27,28!), 29..31:#
  // Look! In row 7, `door_archive` is at (27,7) — wait: col 28 is ALSO `,`! So if col 28 is open, the player could walk around `door_archive` at (27,7)!
  // Great catch!! Let's fix row 7 so col 28 is `#` (single-tile doorway at col 27, row 7), AND let's check row 9:
  // `####,,######___,,___######,,####` -> wait: in row 9, col 26..27 are `,` leading to (27,8) and (27,7), AND let's make sure the Central Sanctum wall at row 7 has `door_sanctum_l` at `(15,7)` and `door_sanctum_r` at `(16,7)`!
  // And let's check Level 4 row 4 (`#______^^^^#_::::::_^^^^#______#`):
  // 0:#, 1..6:_, 7..10:^, 11:#, 12:_, 13..18::, 19:_, 20:#, 21..24:^, 25..30:_, 31:#.
  // Look at col 11 (`#`) and col 20 (`#`): if the West Chasm Bridge extends tiles `[7,4],[8,4],[9,4],[10,4],[11,4]`, then `grid[4][11]` becomes `BRIDGE` (replacing `#`), allowing passage into `(12,4)` -> `(13,2)` where `frag4_5` is! Wait: `(12,4)` is inside the Inner Sanctum (`cols 12..19, rows 2..6`), which would let the player walk into the Inner Sanctum BEFORE solving the Sundial Seals!
  // EVEN BETTER CATCH! Let's separate the **North Observation Terrace** (`cols 12..19, row 1..2` or walled off from the Inner Sanctum rows `3..6`) OR make the North Observation Terrace on the West/North side `(cols 12..19, row 1)` with a wall `#` at row 2 separating Terrace from Inner Sanctum!
  // Let's trace that cleanly:
  // Row 1: `#______^^^^#________#^^^#______#` (North Terrace at cols 12..19, row 1!)
  // Row 2: `#______^^^^##########^^^#______#` (Wall separating North Terrace from Inner Sanctum!)
  // Wait: if Bridge is at row 1 (`[7,1]..[11,1]`), then pushing `blk_4` at `(5,6)` onto `(5,4)` extends the **North Terrace Bridge** at `row 1: [7,1]..[11,1]`! That leads cleanly to `frag4_5` at `(15,1)` and `chest4_tablet` at `(18,1)`, while the Inner Sanctum (`cols 12..19, rows 3..6`) stays strictly sealed behind `door_sanctum_l (15,7)` & `door_sanctum_r (16,7)` until BOTH Sundial Seals (`sw_4w`, `sw_4e`) are pressed!
  // And what about `lever_east_bridge` at `(26,3)`? Let's have it extend `[20,1]..[24,1]` (or open a shortcut/bridge in East Wing) so the East Wing doesn't bypass the Inner Sanctum either! Even cleaner: `lever_east_bridge` extends `[20,4]..[24,4]`? No, that would enter Sanctum at row 4! Instead, let `lever_east_bridge` at `(26,3)` open `door_east_vault` or extend `[20,1]..[24,1]` to the North Terrace as an alternate route OR open a bonus vault at `(29,1)`! Putting `chest4_ring` behind `door_east_vault` or having `lever_east_bridge` extend `[20,1]..[24,1]` to the North Terrace (giving 2 ways to reach Fragment V, or keeping West Block -> West Bridge to North Terrace and East Lever -> opens `door_east_treasure` in East Wing) ensures zero sequence-breaking! Let's make `lever_east_bridge` open `door_sanctum_guard` or extend a bridge at `(20..24, 1)` so both wings feel epic, while Inner Sanctum (`rows 3..6, cols 12..19`) is ONLY entered through `(15,7)` & `(16,7)`!
  // Let's also check `blk_4` pushability in Level 4:
  // Player enters West Wing via `(3,7)`/`(4,7)` -> walks up to `(5,6)` where `blk_4` sits. Wait: `blk_4` is at `(5,6)`, player stands at `(5,7)` (wait: row 7 has `#` at col 5! Let's make col 5 `,` in row 7 so player can stand at `(5,7)` and push `blk_4` North to `(5,5)` then `(5,4)`!).

  // Let's update Level 4's ASCII grid right here before writing!
  LEVEL_DEFS[3].asciiGrid = [
    '################################',
    '#______^^^^#________#^^^^______#',
    '#______^^^^##########^^^^______#',
    '#______^^^^#_::::::_^^^^#______#',
    '#______^^^^#_::::::_^^^^#______#',
    '#______^^^^#_::::::_^^^^#______#',
    '#______^^^^#_::::::_^^^^#______#',
    '#__,,,_^^^^####,,####^^^^###,###',
    '#__,,,_____#________#______,___#',
    '####,,######___,,___######,,####',
    '#__________,___,,___,__________#',
    '#__________,___,,___,__________#',
    '#__,,,,,,__,___,,___,__,,,,,,__#',
    '#__________,___,,___,__________#',
    '#__________,___,,___,__________#',
    '#______#___,,,,__,,,,___#______#',
    '#______#_______,,_______#______#',
    '################################'
  ];

  // Verify Level 4 coordinates with this updated 32x18 grid:
  // Row 1: `0:#, 1..6:_, 7..10:^, 11:#, 12..19:_, 20:#, 21..24:^, 25..30:_, 31:#`
  //   -> West Bridge tiles: [7,1],[8,1],[9,1],[10,1],[11,1] connects West Wing (1..6,1) to North Terrace (12..19,1)!
  //   -> East Bridge tiles: [20,1],[21,1],[22,1],[23,1],[24,1] connects East Archive (25..30,1) to North Terrace (12..19,1)!
  //   -> frag4_5 at (15,1) and chest4_tablet at (18,1) on North Terrace!
  // Row 2: `#______^^^^##########^^^^______#` -> solid wall separating North Terrace from Inner Sanctum (rows 3..6, cols 12..19).
  // Row 7: `#__,,,_^^^^####,,####^^^^###,###`
  //   -> 0:#, 1..2:_, 3..5:,,, 6:_, 7..10:^, 11..14:#, 15..16:,, 17..20:#, 21..24:^, 25..27:#, 28:,(col 28!), 29..31:#
  //   -> Wait: in row 7, `,` is at col 28! And row 8 has `,` at col 27! Let's put `,` at col 27 in BOTH row 7 and row 8, and `door_archive` at (27,7)!
  LEVEL_DEFS[3].asciiGrid[7] = '#__,,,_^^^^####,,####^^^^##,####';
  // Let's check index of `,` in `#__,,,_^^^^####,,####^^^^##,####`:
  // 0:#, 1..2:_, 3..5:,,, 6:_, 7..10:^, 11..14:#, 15..16:,, 17..20:#, 21..24:^, 25..26:#, 27:,(col 27!), 28..31:#. EXACT!
  // Row 8: `#__,,,_____#________#______,___#` -> col 27 is `,`!
  // Row 9: `####,,######___,,___######,,####` -> 26..27 are `,` (open into row 8 cols 26..27, leading to (27,7) door_archive!).
  // Row 7 West Wing: cols 3,4,5 are `,`! So player walks through (5,7) -> pushes `blk_4` at `(5,6)` North to `(5,5)` -> `(5,4)`!
  // Update Level 4 landmarks/fragments/pickups to match verified coordinates:
  LEVEL_DEFS[3].fragments[4].col = 15;
  LEVEL_DEFS[3].fragments[4].row = 1;
  LEVEL_DEFS[3].pickups[5].col = 18;
  LEVEL_DEFS[3].pickups[5].row = 1;
  LEVEL_DEFS[3].plates[0].bridgeTiles = [[7, 1], [8, 1], [9, 1], [10, 1], [11, 1]];
  LEVEL_DEFS[3].levers[0].col = 26;
  LEVEL_DEFS[3].levers[0].row = 3;
  LEVEL_DEFS[3].levers[0].bridgeTiles = [[20, 1], [21, 1], [22, 1], [23, 1], [24, 1]];
  LEVEL_DEFS[3].levers[0].message = 'East Chasm Bridge extended across the abyss to the North Terrace!';
  // Check Level 4 `door_archive` at (27, 7) and `chest4_ring` at (6, 2) and `whet_4` at (29, 5) and `rat_4b` at (26, 6):
  // In row 6: `#______^^^^#_::::::_^^^^#______#` -> cols 25..30 are `_`! So (26,6) and (29,5) are clear floor!
  // In row 2: `#______^^^^##########^^^^______#` -> col 29 is `_`! So frag4_4 at (29,2) is clear floor!
  // In row 1: `#______^^^^#________#^^^^______#` -> wait: col 6 is `_`! Put `chest4_ring` at (6,2) -> row 2 col 6 is `_`! Clear!
  // In row 8: `#__,,,_____#________#______,___#` -> cols 12..19 are `_`! And in row 9: cols 12..19 are `___,,___`!
  // Wait: in row 8, col 11 is `#` and col 20 is `#`. In row 9, cols 0..3 `#`, 4..5 `,`, 6..11 `#`, 12..19 `___,,___` (Wait: `sw_4w` at (12,9) and `sw_4e` at (19,9) are inside the Sundial Court `rows 8..9, cols 12..19`, which is entered through `(15,9)` and `(16,9)`!).
  // Wait: let's check `hazards` in Level 4!
  // Spike 1 at (4,8) — row 8 col 4 is `,`, player walks over it entering West Wing.
  // Spike 2 at (27,9) — row 9 col 27 is `,`, player walks over it approaching Archive Door.
  // Spike 3 at (15,13) — row 13 col 15 is `,`, on central road (col 16 is also `,` so player can time or dodge!).
  // Wait: what about `landmarks[0]` (`lion_gate` at `(15,10)`)? In row 10: `#__________,___,,___,__________#`, col 15 and 16 are `,`. Putting `solid: true` at `(15,10)` still leaves `(16,10)`, `(14,10)`, etc. completely open!

  // Let's also double check Level 2 `door_crypt` at `(21,5)`:
  // Look at Level 2 row 5: `#S,,,,SS______,,,,,,,#:::::::::#` -> col 21 is `#`!
  // Look at Level 2 row 6: `#SSSSSSS______#______#:::::::::#` -> col 21 is `#`!
  // Look at Level 2 row 7: `########,,#####,,,,,,#:::::::::#` -> col 21 is `#`!
  // If `door_crypt` is at `(21,5)`, when `door_crypt.open` becomes `true`, does `grid[5][21]` stay `#` (WALL)?
  // YES—WAIT! In `collision.js`, `isTileSolid(tile)` checks `grid[r][c]`! If `grid[5][21]` is `#` (`WALL`), opening the door entity wouldn't make the `#` wall walkable!
  // WHAT A CRUCIAL CATCH!
  // Every door tile `(door.col, door.row)` in `asciiGrid` MUST be a walkable tile (`_` or `,` or `.`) so that when `door.open === false`, the door entity blocks movement, and when `door.open === true`, the player walks straight through!
  // Let's check ALL doors across all 4 levels right now:
  // - Level 2 `door_crypt` at `(21,5)`: row 5 col 21 MUST be `,` (currently `#`!). Let's fix row 5 of Level 2 to `#S,,,,SS______,,,,,,,_:::::::::#` (col 21 is `_`!).
  // - Level 3 `door_reliquary` at `(3,5)`: row 5 of Level 3 is `~##+##~~...` -> col 3 is `+` (grass, walkable!). Good!
  // - Level 3 `door_royal_vault` at `(26,6)`: row 6 of Level 3 is `~#___#~~#______#~~~~~~####,####~` -> col 26 is `,` (walkable!). Good!
  // - Level 4 `door_archive` at `(27,7)`: row 7 of Level 4 is `#__,,,_^^^^####,,####^^^^##,####` -> col 27 is `,` (walkable!). Good!
  // - Level 4 `door_sanctum_l` at `(15,7)` & `door_sanctum_r` at `(16,7)`: row 7 has `,,` at cols 15,16 (walkable!). Good!

  // Also check Level 3 West Sluice & East Sluice water tiles:
  // Row 12: `~#___~~~~.____.~~~~~#__________,` -> cols 6,7,8 are `~` (indices: 0:~, 1:#, 2..4:_, 5..8:~, 9:., 10..13:_, 14:., 15..19:~, 20:#...). Wait: col 5 is `~` too!
  // Look at row 12: index 5 is `~` (`~#___~~~~`), and row 13: index 5 is `~` (`~#___~~~.`)! So `drainTiles` for `lever_west_sluice` MUST include col 5 as well: `[5,12],[6,12],[7,12],[8,12],[5,13],[6,13],[7,13],[8,13]`!
  // Let's also check East Sluice in Level 3:
  // Row 11: `~#___#~~..____..~~~~#_____P____,` -> water at cols 16,17,18,19, AND `#` wall at col 20!
  // Look at col 20 in rows 8..15 of Level 3: `#` wall runs down col 20 (`#` at index 20 in rows 8,9,10,11,12,13,14,15)!
  // If col 20 is `#`, draining cols 16..19 would hit a solid `#` wall at col 20!
  // Let's make `(20,11)` and `(20,12)` `,` (doorway/archway into East Courtyard) and include `[20,11],[20,12]`? No, just make `(20,11)` and `(20,12)` `_` in `asciiGrid` (behind the water, so you can't reach it until water at `16..19` is drained)!

  LEVEL_DEFS[1].asciiGrid[5] = '#S,,,,SS______,,,,,,,,:::::::::#'; // col 21 is ','
  LEVEL_DEFS[2].levers[0].drainTiles = [
    [5, 12], [6, 12], [7, 12], [8, 12],
    [5, 13], [6, 13], [7, 13], [8, 13]
  ];
  LEVEL_DEFS[2].asciiGrid[11] = '~#___#~~..____..~~~~___________,'; // col 20 & 26 are '_'
  LEVEL_DEFS[2].asciiGrid[12] = '~#___~~~~.____.~~~~~__________,'; // col 20 is '_'
  // Fix row 12 length in Level 3 (pad/check 32 chars):
  LEVEL_DEFS[2].asciiGrid[12] = '~#___~~~~.____.~~~~~___________,';

  // One more check on Level 1 `frag1_1` (5,12) and `frag1_2` (26,11) and `chest1_jade` (4,4):
  // Level 1 row 4: `T..B#__P___,________,___P__#B..T` -> index 4 is `#`!!
  // Look! `0:T, 1:., 2:., 3:B, 4:#`! So `(4,4)` is `#` (WALL)!
  // Let's place `chest1_jade` at `(5, 4)` (inside the NW courtyard floor `_`) or `(2, 4)` (outside in the NW grove)! Wait: `(2, 4)` is `.` (NW grove, walkable from `(4,10)`/`(5,10)`!) and `(5, 4)` is `_` (inside NW courtyard). Let's put `chest1_jade` at `(5, 4)` inside the NW corner of the temple!
  // Check Level 1 `frag1_1` at `(5,12)`:
  // Row 12: `T..,...,,____,,__,,____,,...,..T` -> index 5 is `.` (walkable!).
  // Check Level 1 `frag1_2` at `(26,11)`:
  // Row 11: `T..,..,,,____,,__,,____,,,..,..T` -> index 26 is `,` (walkable!).
  // Check Level 1 `banyan` at `(18,10)`:
  // Row 10: `T..,,,,..____,,__,,____..,,,,..T` -> index 18 is `,` (reachable!).
  // Check Level 1 `sun_statue` at `(7,7)`:
  // Row 7:  `T...#______,________,______#...T` -> index 7 is `_` (reachable!).
  // Check Level 1 `broken_altar` at `(24,6)`:
  // Row 6:  `T..T#______,,,,,,,,,,______#T..T` -> index 24 is `_` (reachable!).
  LEVEL_DEFS[0].pickups[0].col = 5;
  LEVEL_DEFS[0].pickups[0].row = 4;

  // Let's check Level 2 `watchtower` at `(4,3)` and `frag2_1` at `(7,4)`:
  // Row 3: `#S,__,#S______,______#:::::::::#` -> index 4 is `_` (inside NW room entered via col 2 `,` in row 5!). Index 7 is `S` (outside in courtyard, walkable!).
  // Check Level 2 `door_crypt` at `(21,5)`:
  // Row 5: `#S,,,,SS______,,,,,,,,:::::::::#` -> index 21 is `,` (walkable!). Rows 1..4 and 6..7 at col 21 are `#`, so `(21,5)` is the ONLY entrance into the NE Underground Chamber (`cols 22..30, rows 1..7`)!
  // Check Level 2 `brazier_w` `(23,3)`, `brazier_e` `(27,3)`, `dry_well` `(25,6)`, `ex2_true` `(27,6)`: all inside `cols 22..30, rows 1..7`!
  // Check Level 2 `blk_2` at `(5,11)`:
  // Row 10: `#::::#________,________________#` -> index 5 is `#`!!
  // Look! In Level 2 row 10, index 5 is `#` (`#::::#`), row 11 index 5 is `_`, row 12 index 5 is `#` (`#::::#`).
  // So if `blk_2` is at `(5,11)`, it CANNOT be pushed North to `(5,10)` if `(5,10)` is `#`!
  // Let's make `(5,10)` `_` in Level 2 row 10 (`#::::_________...`) AND keep `(5,9)` `#` or `_` so pushing `blk_2` North from `(5,11)` to `(5,10)` lands cleanly on `plate_2` at `(5,10)` and opens the passage at `(5,11)` into the SW Niche (`cols 1..4, rows 10..12`)!
  LEVEL_DEFS[1].asciiGrid[10] = '#::::_________,________________#'; // (5,10) is '_'

  function createLevelInstance(levelId) {
    const def = LEVEL_DEFS.find((l) => l.id === levelId) || LEVEL_DEFS[0];
    return {
      id: def.id,
      roman: def.roman,
      name: def.name,
      difficulty: def.difficulty,
      theme: def.theme,
      timeLimit: def.timeLimit,
      timeLeft: def.timeLimit,
      maxEnergy: def.maxEnergy,
      energy: def.maxEnergy,
      passiveDrain: def.passiveDrain,
      sprintDrain: def.sprintDrain,
      digEnergyCost: def.digEnergyCost,
      maxDurability: def.maxDurability,
      durability: def.maxDurability,
      startingRations: def.startingRations,
      startingWhetstones: def.startingWhetstones,
      spawn: Object.assign({}, def.spawn),
      lore: def.lore,
      objective: def.objective,
      artifact: Object.assign({}, def.artifact),
      grid: parseGrid(def.asciiGrid),
      landmarks: def.landmarks.map((l) => Object.assign({}, l)),
      fragmentDefs: def.fragments.map((f) => JSON.parse(JSON.stringify(f))),
      excavationZones: def.excavationZones.map((z) => Object.assign({ dug: false }, z)),
      pickups: def.pickups.map((p) => Object.assign({ collected: false }, p)),
      doors: def.doors.map((d) => Object.assign({}, d)),
      switches: def.switches.map((s) => Object.assign({}, s)),
      switchGroups: def.switchGroups.map((g) => Object.assign({}, g)),
      rotators: def.rotators.map((r) => Object.assign({}, r)),
      rotatorGroups: def.rotatorGroups.map((g) => Object.assign({}, g)),
      levers: def.levers.map((l) => JSON.parse(JSON.stringify(l))),
      blocks: def.blocks.map((b) => Object.assign({}, b)),
      plates: def.plates.map((p) => JSON.parse(JSON.stringify(p))),
      hazards: def.hazards.map((h) => Object.assign({}, h)),
      bonusFound: 0,
      wrongDigs: 0
    };
  }

  function getLevelMetaList() {
    return LEVEL_DEFS.map((d) => ({
      id: d.id,
      roman: d.roman,
      name: d.name,
      difficulty: d.difficulty,
      theme: d.theme,
      timeLimit: d.timeLimit,
      fragmentCount: d.fragments.length,
      lore: d.lore,
      artifact: d.artifact
    }));
  }

  AH.Levels = {
    createLevelInstance,
    getLevelMetaList
  };
})(window.ArtifactHunting = window.ArtifactHunting || {});
