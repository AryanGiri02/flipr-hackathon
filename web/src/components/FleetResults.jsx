import React, { useState } from 'react';
import { getRealDistance } from '../data/distanceMatrix';

const FleetResults = ({ matches, lastSearch, handleBook }) => {
  const [selectedTruckPlate, setSelectedTruckPlate] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [bookingDate, setBookingDate] = useState("");
  const [isConflict, setIsConflict] = useState(false);
  const [arrivalTime, setArrivalTime] = useState(null);
  const [isEditingDate, setIsEditingDate] = useState(false);
  
  // ✅ NEW: State for Hover Effect
  const [hoveredCard, setHoveredCard] = useState(null);

  if (!matches || matches.length === 0) return null;

  // --- 1. Selection & Auto-Fill ---
  const handleSelectTruck = async (truck) => {
    if (selectedTruckPlate === truck.plate_number) {
      setSelectedTruckPlate(null);
      return;
    }

    setSelectedTruckPlate(truck.plate_number);
    setIsConflict(false);
    setIsEditingDate(false);
    setSchedule([]);
    setArrivalTime(null);

    // Default Date Logic
    let initialDate = new Date();
    if (lastSearch?.date) {
      const searchD = new Date(lastSearch.date);
      initialDate.setFullYear(searchD.getFullYear(), searchD.getMonth(), searchD.getDate());
      initialDate.setHours(9, 0, 0, 0);
    }

    const tzOffset = initialDate.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(initialDate - tzOffset)).toISOString().slice(0, 16);

    setBookingDate(localISOTime);

    const dist = getRealDistance(lastSearch?.origin, lastSearch?.destination) || 0;
    calculateArrival(localISOTime, dist, []);

    try {
      const response = await fetch(`https://flipr-hackathon-bbfm.onrender.com/trucks/${truck.plate_number}/schedule`);
      if (response.ok) {
        const data = await response.json();
        const safeSchedule = Array.isArray(data) ? data : [];
        setSchedule(safeSchedule);
        calculateArrival(localISOTime, dist, safeSchedule);
      }
    } catch (error) {
      console.error("Failed to load schedule", error);
    }
  };

  // --- 2. Logic ---
  const calculateArrival = (dateStr, dist, currentSchedule) => {
    if (!dateStr) return;

    const speed = 60;
    const durationHours = (dist || 0) / speed;
    const start = new Date(dateStr);
    const end = new Date(start.getTime() + durationHours * 3600000);

    setArrivalTime(end);

    const hasConflict = currentSchedule.some(slot => {
      const busyStart = new Date(slot.start);
      const busyEnd = new Date(slot.end);
      return start < busyEnd && end > busyStart;
    });
    setIsConflict(hasConflict);
  };

  const handleDateChange = (e, dist) => {
    setBookingDate(e.target.value);
    calculateArrival(e.target.value, dist, schedule);
  };

  const handleConfirm = (match) => {
    handleBook({
      ...match,
      bookingDetails: {
        startTime: new Date(bookingDate).toISOString(),
        endTime: arrivalTime,
        truckId: match.truck.plate_number
      }
    });
  };

  return (
    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h3 style={{ marginBottom: '10px', color: '#e2e8f0', borderLeft: '4px solid #3b82f6', paddingLeft: '10px' }}>
        Recommended Fleet ({matches.length})
      </h3>

      {matches.map((match) => {
        const dist = getRealDistance(lastSearch?.origin, lastSearch?.destination) || 0;
        const tripCost = dist * (match.truck.cost_per_km || 0);
        const isSelected = selectedTruckPlate === match.truck.plate_number;
        
        // ✅ HOVER CHECK
        const isHovered = hoveredCard === match.truck.plate_number;

        return (
          <div 
            key={match.truck.plate_number} 
            // ✅ NEW: Event Listeners for Hover
            onMouseEnter={() => setHoveredCard(match.truck.plate_number)}
            onMouseLeave={() => setHoveredCard(null)}
            style={{
              border: isSelected ? '2px solid #10b981' : '1px solid #334155',
              borderRadius: '12px',
              backgroundColor: '#1e293b',
              color: 'white',
              overflow: 'hidden',
              cursor: 'pointer', // Indicates it's interactive
              // ✅ NEW: Dynamic Styles for Hover Animation
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: isHovered && !isSelected ? 'translateY(-5px)' : 'translateY(0)',
              boxShadow: isHovered 
                ? '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)' 
                : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
          >

            {/* --- TOP ROW: UPDATED GRID FOR SCORE --- */}
            <div style={{
              display: 'grid',
              // ✅ GRID UPDATE: Added column for Score (1.5fr auto auto auto)
              gridTemplateColumns: '1.5fr auto auto auto', 
              alignItems: 'center',
              padding: '20px',
              gap: '20px'
            }}>

              {/* 1. Truck Info */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#f8fafc', fontWeight: '700' }}>
                    {match.truck.plate_number}
                  </h3>
                  {!match.truck.is_available && (
                    <span style={{ fontSize: '0.65rem', backgroundColor: '#f59e0b', color: '#000', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                      IN TRANSIT
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '6px' }}>
                  {match.truck.fuel_type} Truck • {match.truck.max_weight}kg Capacity
                </div>
              </div>

              {/* 2. ✅ NEW: HUGE OPTIMIZATION SCORE */}
              <div style={{ textAlign: 'center', paddingRight: '15px', borderRight: '1px solid #334155' }}>
                <div style={{ 
                    fontSize: '2.5rem', // Big Font
                    fontWeight: '800', 
                    lineHeight: '1',
                    color: match.total_score > 80 ? '#10b981' : '#3b82f6' 
                }}>
                  {match.total_score?.toFixed(0)}%
                </div>
                <div style={{ fontSize: '0.65rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '4px' }}>
                  Optimization Score
                </div>
              </div>

              {/* 3. Price */}
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#34d399', fontSize: '1.4rem', fontWeight: 'bold' }}>
                  ₹{tripCost.toLocaleString()}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Est. for {dist} km
                </div>
              </div>

              {/* 4. Button */}
              <div>
                <button
                  onClick={() => handleSelectTruck(match.truck)}
                  style={{
                    backgroundColor: isSelected ? '#475569' : '#3b82f6',
                    color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px',
                    cursor: 'pointer', fontWeight: '600', minWidth: '110px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    transition: 'background 0.2s'
                  }}
                >
                  {isSelected ? "Close" : "Select"}
                </button>
              </div>
            </div>

            {/* --- EXPANDED BOOKING UI (UNCHANGED LOGIC) --- */}
            {isSelected && (
              <div style={{
                backgroundColor: '#0f172a',
                padding: '25px',
                borderTop: '1px solid #334155',
                display: 'grid',
                gridTemplateColumns: '1.5fr 1fr',
                gap: '30px',
                animation: 'fadeIn 0.3s ease-in-out' // Smooth open animation
              }}>
                <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }`}</style>

                {/* LEFT: SCHEDULE */}
                <div>
                  <h4 style={{ margin: '0 0 12px 0', color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    📅 Truck Schedule
                  </h4>
                  <div style={{ backgroundColor: '#1e293b', borderRadius: '8px', padding: '15px', border: '1px solid #334155', minHeight: '100px', fontSize: '0.9rem' }}>
                    {(!schedule || schedule.length === 0) ? (
                      <div style={{ color: '#4ade80', display: 'flex', alignItems: 'center', gap: '8px', height: '100%', justifyContent: 'center' }}>
                        <span>✅</span> Truck is completely free today
                      </div>
                    ) : (
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {schedule.map((slot, idx) => (
                          <li key={idx} style={{
                            padding: '10px',
                            borderBottom: '1px solid #334155',
                            color: '#f87171',
                            fontSize: '0.85rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            backgroundColor: 'rgba(248, 113, 113, 0.1)',
                            borderRadius: '4px',
                            marginBottom: '5px'
                          }}>
                            <span style={{ fontWeight: 'bold', display:'flex', alignItems:'center', gap:'5px' }}>🚫 BUSY</span>
                            <span style={{ textAlign: 'right', color: '#cbd5e1' }}>
                              {new Date(slot.start).toLocaleString([], { hour: '2-digit', minute: '2-digit' })} 
                              {' ➝ '} 
                              {new Date(slot.end).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* RIGHT: ACTION PANEL */}
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Departure Time:</span>
                      {!isEditingDate && (
                        <button onClick={() => setIsEditingDate(true)} style={{ background: 'none', border: 'none', color: '#60a5fa', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}>
                          Edit Time
                        </button>
                      )}
                    </div>

                    {!isEditingDate ? (
                      <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white', borderBottom: '1px dashed #475569', paddingBottom: '5px' }}>
                        {new Date(bookingDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </div>
                    ) : (
                      <input
                        type="datetime-local"
                        value={bookingDate}
                        onChange={(e) => handleDateChange(e, dist)}
                        style={{
                          width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #64748b',
                          backgroundColor: '#334155', color: 'white', fontSize: '1rem', outline: 'none'
                        }}
                      />
                    )}

                    {arrivalTime && (
                      <div style={{ marginTop: '12px', padding: '10px', borderRadius: '6px', backgroundColor: isConflict ? 'rgba(248, 113, 113, 0.2)' : 'rgba(52, 211, 153, 0.1)', border: isConflict ? '1px solid #ef4444' : '1px solid #10b981' }}>
                        <div style={{ fontSize: '0.85rem', color: isConflict ? '#fca5a5' : '#6ee7b7', fontWeight: 'bold', marginBottom: '2px' }}>
                           {isConflict ? "⚠️ TIME CONFLICT" : "✅ ESTIMATED ARRIVAL"}
                        </div>
                        <div style={{ color: 'white', fontSize: '0.9rem' }}>
                          {isConflict ? "Truck is busy during this slot." : arrivalTime.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleConfirm(match)}
                    disabled={!bookingDate || isConflict}
                    style={{
                      width: '100%', marginTop: '20px',
                      backgroundColor: !bookingDate || isConflict ? '#475569' : '#10b981',
                      color: 'white', border: 'none', padding: '15px', borderRadius: '8px',
                      cursor: (!bookingDate || isConflict) ? 'not-allowed' : 'pointer',
                      fontWeight: 'bold', fontSize: '1rem',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
                      transition: 'all 0.2s'
                    }}
                  >
                    {isConflict ? "Select Valid Time" : "Confirm Booking"}
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FleetResults;