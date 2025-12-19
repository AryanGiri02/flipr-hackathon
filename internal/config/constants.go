package config
// --- 2. EMISSION FACTORS (CO2 kg per km) ---
// Approximate values for logic
const (
	EmissionDiesel   = 2.6
	EmissionPetrol   = 2.3
	EmissionCNG      = 1.8
	EmissionElectric = 0
)

// --- 3. DEADLINE ASSUMPTIONS ---
const (
	AvgSpeedHighway = 60.0 // km/h
	AvgSpeedCity    = 30.0 // km/h
	StopDelay       = 2.0  // Hours added per route stop
)

// --- 4. SCORING WEIGHTS (Total = 1.0) ---
const (
    // SUM = 1.0 (100%)
    WeightUtilization = 0.25 // 25% - How full is the truck?
    WeightDistance    = 0.25 // 25% - How direct/fast is the route?
    WeightCost        = 0.25 // 25% - Is it cheap?
    WeightEco         = 0.25 // 25% - Is it green?
    
)