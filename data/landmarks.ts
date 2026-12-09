export type LandmarkKind = "it-park" | "metro";

export type LandmarkCity =
  | "Pune"
  | "Bengaluru"
  | "Hyderabad"
  | "Mumbai"
  | "Gurugram";

export interface Landmark {
  id: string;
  name: string;
  city: LandmarkCity;
  kind: LandmarkKind;
  lat: number;
  lng: number;
  aliases?: string[];
}

export const LANDMARKS: Landmark[] = [
  // Pune (5)
  {
    id: "pune-hinjewadi-p1",
    name: "Hinjewadi Phase 1 IT Park",
    city: "Pune",
    kind: "it-park",
    lat: 18.5913,
    lng: 73.7389,
    aliases: ["Hinjewadi", "Rajiv Gandhi Infotech Park", "Hinjawadi"],
  },
  {
    id: "pune-eon-kharadi",
    name: "EON IT Park Kharadi",
    city: "Pune",
    kind: "it-park",
    lat: 18.5529,
    lng: 73.9499,
    aliases: ["EON IT Park", "Kharadi", "EON Free Zone"],
  },
  {
    id: "pune-magarpatta",
    name: "Magarpatta Cybercity",
    city: "Pune",
    kind: "it-park",
    lat: 18.5158,
    lng: 73.9272,
    aliases: ["Magarpatta", "Hadapsar IT Park"],
  },
  {
    id: "pune-kalyani-metro",
    name: "Kalyani Nagar Metro Station",
    city: "Pune",
    kind: "metro",
    lat: 18.5484,
    lng: 73.9022,
    aliases: ["Kalyani Nagar Metro"],
  },
  {
    id: "pune-shivajinagar-metro",
    name: "Shivajinagar Metro Station",
    city: "Pune",
    kind: "metro",
    lat: 18.5308,
    lng: 73.8475,
    aliases: ["Shivajinagar Metro", "Civil Court Metro"],
  },

  // Bengaluru (5)
  {
    id: "blr-manyata",
    name: "Manyata Tech Park",
    city: "Bengaluru",
    kind: "it-park",
    lat: 13.0458,
    lng: 77.6203,
    aliases: ["Manyata", "Nagavara Tech Park"],
  },
  {
    id: "blr-itpl-whitefield",
    name: "ITPL Whitefield",
    city: "Bengaluru",
    kind: "it-park",
    lat: 12.9852,
    lng: 77.7367,
    aliases: ["ITPL", "International Tech Park Bangalore", "Whitefield IT Park"],
  },
  {
    id: "blr-ecospace",
    name: "Ecospace Bellandur",
    city: "Bengaluru",
    kind: "it-park",
    lat: 12.9279,
    lng: 77.6809,
    aliases: ["Ecospace", "RMZ Ecospace", "Bellandur"],
  },
  {
    id: "blr-indiranagar-metro",
    name: "Indiranagar Metro Station",
    city: "Bengaluru",
    kind: "metro",
    lat: 12.9784,
    lng: 77.6387,
    aliases: ["Indiranagar Metro"],
  },
  {
    id: "blr-whitefield-metro",
    name: "Whitefield (Kadugodi) Metro Station",
    city: "Bengaluru",
    kind: "metro",
    lat: 12.9959,
    lng: 77.7611,
    aliases: ["Whitefield Metro", "Kadugodi Metro"],
  },

  // Hyderabad (5)
  {
    id: "hyd-mindspace",
    name: "HITEC City Mindspace",
    city: "Hyderabad",
    kind: "it-park",
    lat: 17.4426,
    lng: 78.3812,
    aliases: ["Mindspace", "HITEC City", "Raheja Mindspace"],
  },
  {
    id: "hyd-dlf-gachibowli",
    name: "DLF Cyber City Gachibowli",
    city: "Hyderabad",
    kind: "it-park",
    lat: 17.4485,
    lng: 78.3556,
    aliases: ["DLF Gachibowli", "Gachibowli IT Park"],
  },
  {
    id: "hyd-financial-district",
    name: "Waverock Financial District",
    city: "Hyderabad",
    kind: "it-park",
    lat: 17.4193,
    lng: 78.3422,
    aliases: ["Financial District", "Nanakramguda", "Waverock"],
  },
  {
    id: "hyd-hitec-metro",
    name: "HITEC City Metro Station",
    city: "Hyderabad",
    kind: "metro",
    lat: 17.4489,
    lng: 78.3831,
    aliases: ["HITEC Metro"],
  },
  {
    id: "hyd-raidurg-metro",
    name: "Raidurg Metro Station",
    city: "Hyderabad",
    kind: "metro",
    lat: 17.4422,
    lng: 78.3772,
    aliases: ["Raidurg Metro"],
  },

  // Mumbai (5)
  {
    id: "bom-bkc",
    name: "Bandra Kurla Complex (BKC)",
    city: "Mumbai",
    kind: "it-park",
    lat: 19.0653,
    lng: 72.868,
    aliases: ["BKC", "Bandra Kurla Complex"],
  },
  {
    id: "bom-nesco",
    name: "Nesco IT Park Goregaon",
    city: "Mumbai",
    kind: "it-park",
    lat: 19.1511,
    lng: 72.8529,
    aliases: ["Nesco", "Nesco IT Park"],
  },
  {
    id: "bom-powai-hiranandani",
    name: "Hiranandani Business Park Powai",
    city: "Mumbai",
    kind: "it-park",
    lat: 19.1197,
    lng: 72.9051,
    aliases: ["Powai IT Park", "Hiranandani Powai"],
  },
  {
    id: "bom-dn-nagar-metro",
    name: "DN Nagar Metro Station",
    city: "Mumbai",
    kind: "metro",
    lat: 19.1243,
    lng: 72.8315,
    aliases: ["DN Nagar Metro", "Andheri West Metro"],
  },
  {
    id: "bom-andheri-metro",
    name: "Andheri Metro Station",
    city: "Mumbai",
    kind: "metro",
    lat: 19.1206,
    lng: 72.8482,
    aliases: ["Andheri Metro"],
  },

  // Gurugram (5)
  {
    id: "ggn-cyber-city",
    name: "DLF Cyber City Gurugram",
    city: "Gurugram",
    kind: "it-park",
    lat: 28.495,
    lng: 77.0895,
    aliases: ["Cyber City", "DLF Cyber City", "CyberHub"],
  },
  {
    id: "ggn-udyog-vihar",
    name: "Udyog Vihar Phase IV",
    city: "Gurugram",
    kind: "it-park",
    lat: 28.5008,
    lng: 77.0811,
    aliases: ["Udyog Vihar"],
  },
  {
    id: "ggn-golf-course",
    name: "One Horizon Center Golf Course Road",
    city: "Gurugram",
    kind: "it-park",
    lat: 28.4508,
    lng: 77.097,
    aliases: ["Golf Course Road", "One Horizon Center"],
  },
  {
    id: "ggn-moulsari-metro",
    name: "Moulsari Avenue Rapid Metro",
    city: "Gurugram",
    kind: "metro",
    lat: 28.4908,
    lng: 77.0942,
    aliases: ["Moulsari Avenue", "Rapid Metro"],
  },
  {
    id: "ggn-huda-metro",
    name: "Millennium City Centre Metro Station",
    city: "Gurugram",
    kind: "metro",
    lat: 28.4593,
    lng: 77.0724,
    aliases: ["HUDA City Centre", "Millennium City Centre"],
  },
];
