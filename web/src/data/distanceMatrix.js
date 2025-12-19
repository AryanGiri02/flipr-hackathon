// A smart lookup table for major Indian Logistics Hubs
// Distances are in Kilometers (approx driving distance)

export const CITY_LOCATIONS = [
  "Delhi", "Mumbai", "Bangalore", "Chennai", "Kolkata", 
  "Hyderabad", "Pune", "Ahmedabad", "Jaipur", "Surat"
];

const DISTANCE_DATA = {
  "DELHI": {
    "MUMBAI": 1415, "BANGALORE": 2170, "CHENNAI": 2200, "KOLKATA": 1560,
    "HYDERABAD": 1580, "PUNE": 1470, "AHMEDABAD": 950, "JAIPUR": 280, "SURAT": 1180
  },
  "MUMBAI": {
    "BANGALORE": 985, "CHENNAI": 1340, "KOLKATA": 2050, "HYDERABAD": 710,
    "PUNE": 150, "AHMEDABAD": 530, "JAIPUR": 1150, "SURAT": 280
  },
  "BANGALORE": {
    "CHENNAI": 350, "KOLKATA": 1870, "HYDERABAD": 575, "PUNE": 840,
    "AHMEDABAD": 1520, "JAIPUR": 2050, "SURAT": 1280
  },
  "CHENNAI": {
    "KOLKATA": 1660, "HYDERABAD": 630, "PUNE": 1190, "AHMEDABAD": 1850,
    "JAIPUR": 2100, "SURAT": 1600
  },
  "KOLKATA": {
    "HYDERABAD": 1490, "PUNE": 1960, "AHMEDABAD": 2070, "JAIPUR": 1540, "SURAT": 1950
  },
  "HYDERABAD": {
    "PUNE": 560, "AHMEDABAD": 1240, "JAIPUR": 1480, "SURAT": 1000
  },
  "PUNE": {
    "AHMEDABAD": 660, "JAIPUR": 1280, "SURAT": 420
  },
  "AHMEDABAD": {
    "JAIPUR": 670, "SURAT": 265
  },
  "JAIPUR": {
    "SURAT": 920
  }
};

// --- SMART HELPER FUNCTION ---
// 1. Checks Direct: Delhi -> Mumbai
// 2. Checks Reverse: Mumbai -> Delhi (If direct is missing)
// 3. Defaults: 500km if unknown
export const getRealDistance = (cityA, cityB) => {
  if (!cityA || !cityB) return 0;
  
  const a = cityA.toUpperCase().trim();
  const b = cityB.toUpperCase().trim();

  if (a === b) return 0; // Same city

  // Try finding A -> B
  if (DISTANCE_DATA[a] && DISTANCE_DATA[a][b]) {
    return DISTANCE_DATA[a][b];
  }

  // Try finding B -> A (Reverse lookup)
  if (DISTANCE_DATA[b] && DISTANCE_DATA[b][a]) {
    return DISTANCE_DATA[b][a];
  }

  // Fallback default
  return 450; 
};