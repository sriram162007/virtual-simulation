import type { NpcId, ShameerExpression } from '../types/game';

export interface DialogueLine {
  speaker: 'SHAMEER' | 'VIKRAM ANNA' | 'ELENA VANCE' | 'AARAV MEHTA' | 'ROHAN MALHOTRA' | 'NARRATOR';
  speakerRole: string;
  npcId?: NpcId;
  shameerExpression: ShameerExpression;
  text: string; // Pure natural Tanglish
  durationMs: number;
}

export interface EpisodeScene {
  id: string;
  number: string;
  timeOfDay: string;
  title: string;
  location: string;
  actionNow: string; // Clear "Ippo enna pandraru?" badge
  backgroundImage: string;
  shameerOutfit: string;
  ambientGlow: string;
  metricLabel: string;
  metricValue: string;
  cameraNote: string;
  shotPrompt: string; // Exportable prompt for video editing / AI generation
  lines: DialogueLine[];
}

export const SHAMEER_PROFILE = {
  name: 'Shameer',
  title: 'Billionaire Founder & CEO',
  company: 'ZCloud Digitech',
  companyTagline: 'Next-Gen Digital Agency & SaaS Conglomerate',
  headquarters: 'Virex Bay, Sovereign Republic of Aureon',
  netWorthLabel: '₹1,840 Cr',
  teamSizeLabel: '540+ Team',
  globalClientsLabel: '112 Fortune & Enterprise Clients',
};

export const EPISODE_META = {
  seriesName: 'WHAT IF…',
  episodeCode: 'EP 01',
  title: 'Orae Night-la Billionaire — Shameer × ZCloud Digitech',
  hook: 'Inga normal life… aana indha AI World-la Shameer oru Billionaire!',
};

export const EPISODE_SCENES: EpisodeScene[] = [
  {
    id: 'scene-01-morning',
    number: '01',
    timeOfDay: '07:00 AM',
    title: 'Penthouse Morning — Vera World, Vera Life',
    location: 'Virex Bay Penthouse HQ · 88th Floor',
    actionNow: 'Checking ZCloud Digitech global revenue while sipping morning coffee',
    backgroundImage: '/assets/founder_hq_hero.jpg',
    shameerOutfit: '/assets/portraits/shameer_tier4_sovereign.jpg',
    ambientGlow: 'rgba(212, 175, 55, 0.22)',
    metricLabel: 'Overnight SaaS MRR',
    metricValue: '₹18.4 Cr',
    cameraNote: 'Slow push-in toward panoramic glass window, golden-hour rim light.',
    shotPrompt:
      'Photorealistic UE5 cinematic shot of Shameer (curly dark hair, double-bridge glasses, full beard, amethyst pendant, black turtleneck & obsidian overcoat) standing inside his luxury 88th-floor glass penthouse overlooking Virex Bay skyline at sunrise, holographic golden financial curves glowing softly on the desk, shallow depth of field, slow push-in camera.',
    lines: [
      {
        speaker: 'NARRATOR',
        speakerRole: 'Opening Hook',
        shameerExpression: 'neutral',
        text: 'What if… namma normal life-ku badhila, orae night-la oru vera parallel world-la muzhicha epdi irukkum?',
        durationMs: 4200,
      },
      {
        speaker: 'SHAMEER',
        speakerRole: 'Founder · ZCloud Digitech',
        shameerExpression: 'smile',
        text: 'Good morning guys! Real world-la alarm adicha office povanga… aana inga naan dhaan office-aave uruvaakinen. Welcome to ZCloud Digitech.',
        durationMs: 5200,
      },
      {
        speaker: 'SHAMEER',
        speakerRole: 'Founder · ZCloud Digitech',
        shameerExpression: 'focused',
        text: 'Morning coffee mudikkiradhukulla overnight SaaS revenue ₹18.4 Crore hit aagiduchu. Oru small idea dhaan bro… ippo 540+ team global-ah run pandraanga.',
        durationMs: 5400,
      },
    ],
  },
  {
    id: 'scene-02-arrival',
    number: '02',
    timeOfDay: '08:45 AM',
    title: 'Supercar Arrival at ZCloud Tower',
    location: 'ZCloud Digitech Private Portico',
    actionNow: 'Stepping out of matte-obsidian grand tourer for morning executive rounds',
    backgroundImage: '/assets/virex_bay_hero.jpg',
    shameerOutfit: '/assets/portraits/shameer_tier4_sovereign.jpg',
    ambientGlow: 'rgba(34, 211, 238, 0.2)',
    metricLabel: 'Garage Fleet',
    metricValue: '6 Bespoke Cars',
    cameraNote: 'Low-angle hero tracking shot past glossy matte-black car hood.',
    shotPrompt:
      'Low-angle cinematic automotive shot outside ZCloud Tower glass portico at golden sunrise. Matte-obsidian luxury grand tourer parked on glossy wet stone, cyan and warm gold architectural reflections, Shameer stepping out confidently adjusting his double-bridge glasses, sleek subtle "ZCLOUD" canopy sign.',
    lines: [
      {
        speaker: 'NARRATOR',
        speakerRole: 'Scene Beat',
        shameerExpression: 'neutral',
        text: '08:45 AM — Normal-ah bus/auto wait panna vendiya time. Aana SHAMEERVERSE-la scene apdiye reverse!',
        durationMs: 4200,
      },
      {
        speaker: 'SHAMEER',
        speakerRole: 'Founder · ZCloud Digitech',
        shameerExpression: 'smile',
        text: 'Bro, show-off-ku illa… aana Traffic-la maattama 9 AM board meeting reach panna oru smooth ride venumla? Chumma oru humble flex dhaan!',
        durationMs: 5000,
      },
    ],
  },
  {
    id: 'scene-03-lobby',
    number: '03',
    timeOfDay: '09:30 AM',
    title: 'Walking Into ZCloud Digitech HQ',
    location: 'ZCloud Digitech Global Atrium',
    actionNow: 'Greeting engineering, AI & creative leads inside the 500+ team HQ',
    backgroundImage: '/assets/zcloud_hq_lobby.jpg',
    shameerOutfit: '/assets/portraits/shameer_tier3_mogul.jpg',
    ambientGlow: 'rgba(212, 175, 55, 0.24)',
    metricLabel: 'Active Team',
    metricValue: '540+ Builders',
    cameraNote: 'Wide symmetrical crane shot gliding across reflective marble floor toward glowing logo.',
    shotPrompt:
      'Grand double-height dark obsidian marble headquarters atrium with glowing gold-and-cyan 3D wall lettering reading "ZCLOUD DIGITECH". Shameer in tailored charcoal suit and black turtleneck walks confidently down the center while blurred executives and developers bustle in the background, cinematic volumetric light.',
    lines: [
      {
        speaker: 'SHAMEER',
        speakerRole: 'Founder · ZCloud Digitech',
        shameerExpression: 'speaking',
        text: 'Idhaan en pride — ZCloud Digitech Global HQ. Oru Digital Agency-ah start panni, ippo SaaS Products, Cloud Systems, AI Automation ellam ore roof kulla run pandrom.',
        durationMs: 5600,
      },
      {
        speaker: 'VIKRAM ANNA',
        speakerRole: 'Mentor & Strategic Advisor',
        npcId: 'vikram',
        shameerExpression: 'smile',
        text: 'Thambi, unga old laptop days nyabagam irukka? Ippo lobby-la nadakkum bodhe half the city un pera pesudhu. Keep your feet on the ground, head in the clouds.',
        durationMs: 5600,
      },
    ],
  },
  {
    id: 'scene-04-client-deal',
    number: '04',
    timeOfDay: '11:00 AM',
    title: 'Fortune 500 Contract Closing',
    location: 'Executive Board Suite · Floor 85',
    actionNow: 'Negotiating a multi-crore digital transformation deal with Aarav Mehta',
    backgroundImage: '/assets/founder_hq_hero.jpg',
    shameerOutfit: '/assets/portraits/shameer_tier3_mogul.jpg',
    ambientGlow: 'rgba(168, 85, 247, 0.24)',
    metricLabel: 'Deal Value',
    metricValue: '₹24.0 Cr',
    cameraNote: 'Over-the-shoulder dialogue framing alternating between Shameer and Aarav.',
    shotPrompt:
      'Intense luxury boardroom negotiation between Shameer (double-bridge glasses, curly hair, amethyst pendant, charcoal Italian suit) and Aarav Mehta (crisp navy suit). Holographic contract figures glowing softly between them, Virex Bay skyscrapers outside floor-to-ceiling windows.',
    lines: [
      {
        speaker: 'AARAV MEHTA',
        speakerRole: 'COO · Global Logistics Group',
        npcId: 'aarav',
        shameerExpression: 'focused',
        text: 'Shameer, 14 countries-la irukkura enga logistics workflows-ah automate pannanum. Agency quote ₹24 Crore. Guarantee enna?',
        durationMs: 5000,
      },
      {
        speaker: 'SHAMEER',
        speakerRole: 'Founder · ZCloud Digitech',
        shameerExpression: 'speaking',
        text: 'Aarav sir, ZCloud Digitech PPT kaati deal edukkura company illa. 90 days-la live deployment, measurable ROI. Fail aana full refund — paper-la sign pannidalaama?',
        durationMs: 5600,
      },
      {
        speaker: 'AARAV MEHTA',
        speakerRole: 'COO · Global Logistics Group',
        npcId: 'aarav',
        shameerExpression: 'smile',
        text: 'That confidence… I like it. Send the agreement over right now. Deal closed!',
        durationMs: 3800,
      },
    ],
  },
  {
    id: 'scene-05-vc-meeting',
    number: '05',
    timeOfDay: '02:00 PM',
    title: 'Rejecting a Cheap VC Buyout',
    location: 'Virex Bay Sky-Deck · Obsidian Spire',
    actionNow: 'Facing Meridian Capital investor Elena Vance on ZCloud’s valuation',
    backgroundImage: '/assets/virex_bay_hero.jpg',
    shameerOutfit: '/assets/portraits/shameer_tier4_sovereign.jpg',
    ambientGlow: 'rgba(212, 175, 55, 0.28)',
    metricLabel: 'Company Valuation',
    metricValue: '₹2,400 Cr',
    cameraNote: 'Dramatic twilight skyline behind both founders, slow orbital pan.',
    shotPrompt:
      'High-altitude twilight aerial view shifting into a tense meeting between Elena Vance (poised VC in obsidian blazer) and Shameer (midnight overcoat, double-bridge glasses, gold watch) against the glowing violet-amethyst spire skyline of Virex Bay.',
    lines: [
      {
        speaker: 'ELENA VANCE',
        speakerRole: 'Managing Partner · Meridian Capital',
        npcId: 'elena',
        shameerExpression: 'focused',
        text: 'Shameer, we’re putting ₹120 Crore on the table today for 25% of ZCloud Digitech. Think carefully — cash like this changes everything.',
        durationMs: 5200,
      },
      {
        speaker: 'SHAMEER',
        speakerRole: 'Founder · ZCloud Digitech',
        shameerExpression: 'speaking',
        text: 'Elena, respect for the offer. Aana ZCloud Digitech profitable-ah grow aagudhu. Naan ₹10K hustle mood-la illa… control vikkura idea-vum illa. Come back when the valuation hits ₹5,000 Crore.',
        durationMs: 6000,
      },
    ],
  },
  {
    id: 'scene-06-rival',
    number: '06',
    timeOfDay: '05:30 PM',
    title: 'Rival Call & Savage Reply',
    location: 'ZCloud Digitech Executive Lounge',
    actionNow: 'Handling a cocky call from rival CEO Rohan Malhotra with Vikram Anna',
    backgroundImage: '/assets/zcloud_hq_lobby.jpg',
    shameerOutfit: '/assets/portraits/shameer_tier3_mogul.jpg',
    ambientGlow: 'rgba(244, 63, 94, 0.2)',
    metricLabel: 'Market Share',
    metricValue: '#1 in Aureon',
    cameraNote: 'Snappy whip-pan energy, warm smile reaction shot on Shameer.',
    shotPrompt:
      'Stylish twilight executive lounge inside ZCloud HQ. Shameer leaning back relaxed on phone with a calm slight smirk, Vikramaditya Rao chuckling beside him while a split-screen call hints at rival CEO Rohan Malhotra.',
    lines: [
      {
        speaker: 'ROHAN MALHOTRA',
        speakerRole: 'Rival CEO · Helix Dynamics',
        npcId: 'rohan',
        shameerExpression: 'smile',
        text: 'Dei Shameer, news paathen… Fortune 500 deal eduthirukkiya? Lucky shot bro! Next quarter un clients ellam enga side thaan.',
        durationMs: 4800,
      },
      {
        speaker: 'SHAMEER',
        speakerRole: 'Founder · ZCloud Digitech',
        shameerExpression: 'smile',
        text: 'Haha Rohan, try pannu bro! Adhukulla enga cloud platform unga server-aiyum manage panna ready-ah irukku. Discount venum-na message pannu!',
        durationMs: 5200,
      },
      {
        speaker: 'VIKRAM ANNA',
        speakerRole: 'Mentor & Strategic Advisor',
        npcId: 'vikram',
        shameerExpression: 'smile',
        text: 'Aiyooo, semma burn da! Avan phone-ah cut panni iruppan inneram.',
        durationMs: 3600,
      },
    ],
  },
  {
    id: 'scene-07-jet',
    number: '07',
    timeOfDay: '09:00 PM',
    title: '40,000 ft Above the Clouds — Next Empire Move',
    location: 'ZCloud Private Jet · Global Expansion Flight',
    actionNow: 'Flying out for ZCloud Digitech’s Dubai & Singapore office launch',
    backgroundImage: '/assets/zcloud_private_jet.jpg',
    shameerOutfit: '/assets/portraits/shameer_tier4_sovereign.jpg',
    ambientGlow: 'rgba(245, 158, 11, 0.25)',
    metricLabel: 'Next Target',
    metricValue: 'Global Launch',
    cameraNote: 'Quiet luxury slow zoom-out toward oval jet window glowing over sunset clouds.',
    shotPrompt:
      'Ultra-realistic interior of a dark luxury private jet cabin flying above golden sunset clouds at 40,000 feet. Shameer wearing his bespoke obsidian overcoat and glasses, calm proud gaze out the oval window, sleek laptop glowing softly with subtle amber cabin LED strips.',
    lines: [
      {
        speaker: 'SHAMEER',
        speakerRole: 'Founder · ZCloud Digitech',
        shameerExpression: 'neutral',
        text: 'Orae naal-la 3 countries, 24 Crore deal, 540+ builders. Aana unmai sollata? Indha world-la irukkura power-ah vida… dream perusa vachirukkura mindset dhaan real superpower.',
        durationMs: 6000,
      },
      {
        speaker: 'SHAMEER',
        speakerRole: 'Founder · ZCloud Digitech',
        shameerExpression: 'smile',
        text: 'Real world-la irundhu "What If…" nu oru step edutha, enna nadakkum-nu indha night kaattiduchu. Comment pannunga — next episode-la YAARODA alternate billionaire world paakkanum?',
        durationMs: 6200,
      },
    ],
  },
];
