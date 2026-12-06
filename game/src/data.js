// STARFALL CARTOGRAPHER — world data.
// Every star system, planet, site and anomaly in the charted Reach.
// All names, places and fiction are original to this game.

export const FUEL_PER_LY = 6; // fuel units per light-year of route
export const ORE_PRICE = 12; // credits per unit of ore sold
export const FUEL_PRICE = 3; // credits per unit of fuel bought

// Galaxy-map positions are normalised 0..1 across the chart.
export const SYSTEMS = [
  {
    id: 'solara', name: 'SOLARA', x: 0.16, y: 0.62, color: '#ffd27a', starClass: 'G2V yellow dwarf',
    blurb: 'Home system. Warm, mapped, and the only place the charts are finished.',
    planets: [
      { id: 'aurel', name: 'Aurel', orbit: 150, size: 17, color: '#c98f4e', type: 'Arid world', ore: 3, fuel: 0, desc: 'Rust-red dunes under a thin sky. Iron ore lies open on the surface.' },
      { id: 'brine', name: 'Brine', orbit: 235, size: 22, color: '#3f8fb5', type: 'Ocean world', ore: 2, fuel: 2, desc: 'One unbroken ocean. Storms brew hydrogen ice on the far side.' },
      { id: 'kess', name: 'Kess', orbit: 320, size: 13, color: '#9aa3ad', type: 'Airless moon', ore: 4, fuel: 1, desc: 'A cratered moon that never kept an atmosphere. Rich in nickel.' },
    ],
    sites: [
      { id: 'kess-station', name: 'Kess Station', kind: 'station', x: 0.30, y: 0.42, desc: 'The Reach\'s only fuel depot. Trade ore and refuel here.' },
      { id: 'shattered-ring', name: 'The Shattered Ring', kind: 'asteroids', x: 0.42, y: 0.70, desc: 'A broken moon\'s debris belt. Slow flight, rich ore, dented hulls.' },
      { id: 'old-beacon', name: 'Old Beacon', kind: 'anomaly', x: 0.10, y: 0.30, desc: 'A pre-Collapse beacon still pinging a dead frequency.' },
    ],
  },
  {
    id: 'veyl', name: 'VEYL', x: 0.34, y: 0.28, color: '#7ad7ff', starClass: 'B8V blue giant',
    blurb: 'A young blue star. Its planets are cold, bright and barely touched.',
    planets: [
      { id: 'veyl-1', name: 'Veyl I', orbit: 140, size: 14, color: '#dfe8ee', type: 'Ice world', ore: 2, fuel: 3, desc: 'Glaciers of frozen methane. Fuel ice can be cut straight from the plains.' },
      { id: 'veyl-2', name: 'Veyl II', orbit: 225, size: 19, color: '#7fae8a', type: 'Boreal world', ore: 3, fuel: 1, desc: 'Pine-dark forests under aurora light. Survey teams want its seed vaults.' },
      { id: 'veyl-3', name: 'Veyl III', orbit: 330, size: 34, color: '#e8b25e', type: 'Gas giant', ore: 1, fuel: 5, desc: 'A banded giant with six moons. Scoop fuel from the high clouds.' },
    ],
    sites: [
      { id: 'whisper-relay', name: 'Whisper Relay', kind: 'anomaly', x: 0.55, y: 0.22, desc: 'A relay that repeats a whisper in no known language.' },
      { id: 'frost-vault', name: 'Frost Vault', kind: 'derelict', x: 0.62, y: 0.55, desc: 'A frozen survey vault, door ajar, lights still on inside.' },
      { id: 'veyl-belt', name: 'Veyl Belt', kind: 'asteroids', x: 0.24, y: 0.78, desc: 'Slow ice rocks. Good ore if your hull can take the bumps.' },
    ],
  },
  {
    id: 'tharros', name: 'THARROS', x: 0.55, y: 0.55, color: '#ff9a5e', starClass: 'K1V orange dwarf',
    blurb: 'A flare star. Pirates love it: the storms hide their drives.',
    planets: [
      { id: 'tharros-prime', name: 'Tharros Prime', orbit: 170, size: 21, color: '#b5502e', type: 'Volcanic world', ore: 5, fuel: 1, desc: 'Lava rivers, ash skies, and the richest ore veins in the Reach.' },
      { id: 'ashen-moon', name: 'Ashen Moon', orbit: 260, size: 12, color: '#6b6f75', type: 'Volcanic moon', ore: 4, fuel: 0, desc: 'A moon still cooling from a collision. Sulphur vents everywhere.' },
    ],
    sites: [
      { id: 'burning-choir', name: 'Burning Choir', kind: 'flare', x: 0.48, y: 0.30, desc: 'A flare zone. Solar storms strip shields and fry sensors.' },
      { id: 'pirate-cache', name: 'Pirate Cache', kind: 'derelict', x: 0.70, y: 0.68, desc: 'A hollowed freighter. Somebody\'s stash is still bolted inside.' },
      { id: 'ember-field', name: 'Ember Field', kind: 'asteroids', x: 0.35, y: 0.82, desc: 'Glowing cinders drift here. Ore, if you can stand the heat.' },
    ],
  },
  {
    id: 'nyx', name: 'NYX DEEP', x: 0.74, y: 0.24, color: '#c9a7ff', starClass: 'M3V red dwarf',
    blurb: 'Far from any lane. The dark between stars is the whole point here.',
    planets: [
      { id: 'nyx-1', name: 'Nyx I', orbit: 130, size: 15, color: '#4a4f6e', type: 'Twilight world', ore: 3, fuel: 2, desc: 'Locked to its star: one side burning, one side frozen. Life hides in the line.' },
      { id: 'nyx-2', name: 'Nyx II', orbit: 240, size: 18, color: '#2e3348', type: 'Dark world', ore: 4, fuel: 3, desc: 'Barely lit. Its caves hold crystal that drinks starlight.' },
    ],
    sites: [
      { id: 'eventide-derelict', name: 'Eventide Derelict', kind: 'derelict', x: 0.80, y: 0.45, desc: 'A colony ship, intact, empty, crew log ending mid-sentence.' },
      { id: 'void-bloom', name: 'Void Bloom', kind: 'anomaly', x: 0.60, y: 0.12, desc: 'A flower of light that opens only when nobody looks at it.' },
      { id: 'nyx-belt', name: 'Nyx Belt', kind: 'asteroids', x: 0.88, y: 0.70, desc: 'Black rocks in black space. Radar is the only way to see them.' },
    ],
  },
  {
    id: 'kestrel', name: 'KESTREL REACH', x: 0.88, y: 0.58, color: '#ffe066', starClass: 'F5V yellow-white star',
    blurb: 'The trade crossroads. Credits move faster here than anywhere else.',
    planets: [
      { id: 'kestrel-1', name: 'Kestrel I', orbit: 145, size: 16, color: '#a8793f', type: 'Desert world', ore: 4, fuel: 1, desc: 'Dune seas and buried cities. Traders pay well for its relics.' },
      { id: 'kestrel-2', name: 'Kestrel II', orbit: 230, size: 20, color: '#5e9e6a', type: 'Garden world', ore: 2, fuel: 2, desc: 'The greenest world in the Reach. Its survey data sells high.' },
      { id: 'kestrel-3', name: 'Kestrel III', orbit: 325, size: 15, color: '#8a6fb5', type: 'Storm world', ore: 3, fuel: 2, desc: 'Permanent hurricane. Flying low here is a dare, not a plan.' },
    ],
    sites: [
      { id: 'trade-hub', name: 'Trade Hub Kestrel', kind: 'station', x: 0.76, y: 0.40, desc: 'The Reach\'s biggest market. Best ore prices, priciest fuel.' },
      { id: 'ion-storm', name: 'Ion Storm', kind: 'flare', x: 0.90, y: 0.80, desc: 'A charged storm that scrambles nav and drains batteries.' },
      { id: 'wreck-of-meridian', name: 'Wreck of the Meridian', kind: 'derelict', x: 0.66, y: 0.72, desc: 'A luxury liner that never arrived. Its safe is still sealed.' },
    ],
  },
  {
    id: 'orpheus', name: 'ORPHEUS DRIFT', x: 0.42, y: 0.82, color: '#6fe8c9', starClass: 'A0V white star',
    blurb: 'A system drifting out of the Reach. Its signal fades a little every year.',
    planets: [
      { id: 'orpheus-1', name: 'Orpheus I', orbit: 160, size: 18, color: '#7fb8a4', type: 'Marsh world', ore: 2, fuel: 3, desc: 'Shallow seas and singing reeds. The reeds are worth a fortune.' },
      { id: 'orpheus-2', name: 'Orpheus II', orbit: 270, size: 24, color: '#c9b458', type: 'Ringed world', ore: 3, fuel: 2, desc: 'A pale giant with bright rings. Ice miners work the ring gaps.' },
    ],
    sites: [
      { id: 'ghost-signal', name: 'Ghost Signal', kind: 'anomaly', x: 0.30, y: 0.68, desc: 'A signal that answers back a second before you send it.' },
      { id: 'crystal-fields', name: 'Crystal Fields', kind: 'asteroids', x: 0.58, y: 0.88, desc: 'Asteroids grown through with singing crystal. Fragile, priceless.' },
    ],
  },
  {
    id: 'halcyon', name: 'HALCYON VERGE', x: 0.68, y: 0.86, color: '#ff7a9e', starClass: 'G8V orange dwarf',
    blurb: 'The far edge. Beyond it, the charts are blank and the stars are few.',
    planets: [
      { id: 'halcyon-1', name: 'Halcyon I', orbit: 150, size: 16, color: '#b5a27a', type: 'Steppe world', ore: 3, fuel: 1, desc: 'Wind-combed grass plains under a rose sky. Quiet. Too quiet.' },
      { id: 'halcyon-2', name: 'Halcyon II', orbit: 235, size: 20, color: '#4e7a9e', type: 'Deep world', ore: 2, fuel: 4, desc: 'A world ocean with no shore. Fuel skimmers work the wave crests.' },
      { id: 'halcyon-3', name: 'Halcyon III', orbit: 330, size: 13, color: '#e8e4d8', type: 'Snow world', ore: 4, fuel: 2, desc: 'White to the horizon. Something under the ice keeps pinging.' },
    ],
    sites: [
      { id: 'halcyon-gate', name: 'Halcyon Gate', kind: 'anomaly', x: 0.72, y: 0.66, desc: 'A ring that is not a ring. It hums when a ship passes through.' },
      { id: 'long-silence', name: 'The Long Silence', kind: 'derelict', x: 0.52, y: 0.92, desc: 'A listening post that heard something once, then never again.' },
      { id: 'verge-belt', name: 'Verge Belt', kind: 'asteroids', x: 0.84, y: 0.90, desc: 'The last rocks before the blank. Old ore, cold hands.' },
    ],
  },
];

export const UPGRADES = [
  { id: 'engine', name: 'Engine Mk II', cost: 400, desc: '+60% thrust, faster crossings' },
  { id: 'cargo', name: 'Cargo Hold', cost: 300, desc: '+40 ore capacity' },
  { id: 'scanner', name: 'Scanner Array', cost: 350, desc: 'Scan from twice as far, +1 data per scan' },
  { id: 'shield', name: 'Shield Plating', cost: 450, desc: 'Halves hazard and pirate damage' },
];

export const MISSION_DEFS = [
  { id: 'm-scan', title: 'First Light', desc: 'Scan 3 planets', target: 3, reward: 150, kind: 'scan' },
  { id: 'm-mine', title: 'Ore Hound', desc: 'Mine 25 units of ore', target: 25, reward: 200, kind: 'mine' },
  { id: 'm-visit', title: 'Wayfarer', desc: 'Visit 4 star systems', target: 4, reward: 250, kind: 'visit' },
  { id: 'm-sites', title: 'Anomaly Hunter', desc: 'Discover 5 sites or anomalies', target: 5, reward: 300, kind: 'site' },
  { id: 'm-credits', title: 'Cartographer\'s Purse', desc: 'Hold 1,500 credits at once', target: 1500, reward: 200, kind: 'credits' },
  { id: 'm-full', title: 'Chart the Reach', desc: 'Scan 8 planets', target: 8, reward: 500, kind: 'scan' },
];

export const RANKS = [
  { at: 0, name: 'ROOKIE', medal: '—' },
  { at: 3, name: 'SURVEYOR', medal: 'BRONZE' },
  { at: 8, name: 'CARTOGRAPHER', medal: 'SILVER' },
  { at: 14, name: 'STARFALL MASTER', medal: 'GOLD' },
];

export function systemById(id) {
  return SYSTEMS.find((s) => s.id === id);
}

export function allPlanets() {
  const out = [];
  for (const s of SYSTEMS) for (const p of s.planets) out.push({ ...p, systemId: s.id, systemName: s.name });
  return out;
}

export function allSites() {
  const out = [];
  for (const s of SYSTEMS) for (const t of s.sites) out.push({ ...t, systemId: s.id, systemName: s.name });
  return out;
}

// Distance in light-years between two systems on the chart.
export function routeDistance(a, b) {
  const dx = (a.x - b.x) * 22;
  const dy = (a.y - b.y) * 22;
  return Math.max(1, Math.round(Math.sqrt(dx * dx + dy * dy) * 10) / 10);
}
