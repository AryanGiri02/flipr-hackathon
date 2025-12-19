// --- STRICT 10 CITIES ONLY ---
// Delhi, Mumbai, Bangalore, Chennai, Kolkata, Hyderabad, Pune, Ahmedabad, Jaipur, Surat

export const SAMPLE_FLEET = [
  // --- 1. LONG HAUL (North <-> West) ---
  { 
    plate_number: "NL-01-GOLD", 
    max_weight: 20000, dimensions: { length: 12, width: 2.8, height: 3 },
    length: 12, width: 2.8, height: 3, 
    route_stops: ["Delhi", "Jaipur", "Ahmedabad", "Mumbai"], 
    cost_per_km: 1, fuel_type: "Electric" 
  },
  { 
    plate_number: "GJ-10-WST", 
    max_weight: 15000, dimensions: { length: 10, width: 2.6, height: 2.8 },
    length: 10, width: 2.6, height: 2.8, 
    route_stops: ["Ahmedabad", "Surat", "Mumbai", "Pune"], 
    cost_per_km: 65, fuel_type: "Diesel" 
  },

  // --- 2. LONG HAUL (West <-> South) ---
  { 
    plate_number: "MH-20-EXP", 
    max_weight: 18000, dimensions: { length: 12, width: 2.8, height: 3 },
    length: 12, width: 2.8, height: 3, 
    route_stops: ["Mumbai", "Pune", "Hyderabad", "Bangalore"], 
    cost_per_km: 75, fuel_type: "Diesel" 
  },
  { 
    plate_number: "KA-21-EXP", 
    max_weight: 12000, dimensions: { length: 9, width: 2.5, height: 2.6 },
    length: 9, width: 2.5, height: 2.6, 
    route_stops: ["Bangalore", "Chennai", "Hyderabad"], 
    cost_per_km: 60, fuel_type: "Diesel" 
  },

  // --- 3. LONG HAUL (South <-> East) ---
  { 
    plate_number: "TN-30-CST", 
    max_weight: 16000, dimensions: { length: 11, width: 2.7, height: 2.9 },
    length: 11, width: 2.7, height: 2.9, 
    route_stops: ["Chennai", "Hyderabad", "Kolkata"], 
    cost_per_km: 70, fuel_type: "Diesel" 
  },
  { 
    plate_number: "WB-31-CST", 
    max_weight: 14000, dimensions: { length: 10, width: 2.6, height: 2.8 },
    length: 10, width: 2.6, height: 2.8, 
    route_stops: ["Kolkata", "Hyderabad", "Bangalore"], 
    cost_per_km: 68, fuel_type: "Diesel" 
  },

  // --- 4. LONG HAUL (East <-> North) ---
  { 
    plate_number: "DL-40-NTH", 
    max_weight: 20000, dimensions: { length: 12, width: 2.8, height: 3 },
    length: 12, width: 2.8, height: 3, 
    route_stops: ["Kolkata", "Delhi", "Jaipur"], 
    cost_per_km: 78, fuel_type: "Petrol" 
  },

  // --- 5. REGIONAL CONNECTORS (Short Hops between adjacent Hubs) ---
  { 
    plate_number: "RJ-50-REG", 
    max_weight: 5000, dimensions: { length: 6, width: 2.2, height: 2.2 },
    length: 6, width: 2.2, height: 2.2, 
    route_stops: ["Delhi", "Jaipur"], 
    cost_per_km: 40, fuel_type: "CNG" 
  },
  { 
    plate_number: "MH-51-REG", 
    max_weight: 4000, dimensions: { length: 5, width: 2.1, height: 2.1 },
    length: 5, width: 2.1, height: 2.1, 
    route_stops: ["Mumbai", "Pune"], 
    cost_per_km: 35, fuel_type: "Electric" 
  },
  { 
    plate_number: "KA-52-REG", 
    max_weight: 4500, dimensions: { length: 5.5, width: 2.2, height: 2.3 },
    length: 5.5, width: 2.2, height: 2.3, 
    route_stops: ["Bangalore", "Chennai"], 
    cost_per_km: 38, fuel_type: "Electric" 
  },
  { 
    plate_number: "GJ-53-REG", 
    max_weight: 8000, dimensions: { length: 7, width: 2.4, height: 2.5 },
    length: 7, width: 2.4, height: 2.5, 
    route_stops: ["Ahmedabad", "Surat", "Mumbai"], 
    cost_per_km: 50, fuel_type: "Diesel" 
  },
  { 
    plate_number: "TS-54-REG", 
    max_weight: 9000, dimensions: { length: 7.5, width: 2.5, height: 2.6 },
    length: 7.5, width: 2.5, height: 2.6, 
    route_stops: ["Hyderabad", "Bangalore"], 
    cost_per_km: 55, fuel_type: "Diesel" 
  }
];