import React, { useState, useEffect } from 'react';
import { getRealDistance } from '../data/distanceMatrix';

const FleetResults = ({ matches, lastSearch, handleBook }) => {
  const [selectedTruckPlate, setSelectedTruckPlate] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [bookingDate, setBookingDate] = useState("");
  const [isConflict, setIsConflict] = useState(false);
  const [arrivalTime, setArrivalTime] = useState(null);
  const [isEditingDate, setIsEditingDate] = useState(false); // New: Toggle for date picker

  if (!matches || matches.length === 0) return null;

  // --- 1. Selection & Auto-Fill ---
  const handleSelectTruck = async (truck) => {
    if (selectedTruckPlate === truck.plate_number) {
      setSelectedTruckPlate(null);
      return;
    }

    setSelectedTruckPlate(truck.plate_number);
    setIsConflict(false);
    setIsEditingDate(false); // Reset edit mode
    setSchedule([]);
    setArrivalTime(null);

    // ✅ INTELLIGENT DEFAULT: Use Search Date + Current Time (or 09:00 AM default)
    let initialDate = new Date();
    if (lastSearch?.date) {
      // Combine search date with current time (or default to 09:00)
      const searchD = new Date(lastSearch.date);
      initialDate.setFullYear(searchD.getFullYear(), searchD.getMonth(), searchD.getDate());
      initialDate.setHours(9, 0, 0, 0); // Default to 9 AM for cleaner UX
    }

    // Format for input: YYYY-MM-DDTHH:MM
    // We adjust for timezone offset so the input shows local time correctly
    const tzOffset = initialDate.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(initialDate - tzOffset)).toISOString().slice(0, 16);

    setBookingDate(localISOTime);

    // Calculate immediately
    const dist = getRealDistance(lastSearch?.origin, lastSearch?.destination) || 0;
    calculateArrival(localISOTime, dist, []);

    try {
      const response = await fetch(`http://localhost:8080/trucks/${truck.plate_number}/schedule`);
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
    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <h3 style={{ marginBottom: '10px', color: '#e2e8f0' }}>Recommended Fleet ({matches.length})</h3>

      {matches.map((match) => {
        const dist = getRealDistance(lastSearch?.origin, lastSearch?.destination) || 0;
        const tripCost = dist * (match.truck.cost_per_km || 0);
        const isSelected = selectedTruckPlate === match.truck.plate_number;

        return (
          <div key={match.truck.plate_number} style={{
            border: isSelected ? '1px solid #10b981' : '1px solid #334155',
            borderRadius: '10px',
            backgroundColor: '#1e293b',
            color: 'white',
            overflow: 'hidden',
            transition: 'all 0.2s ease'
          }}>

            {/* --- TOP ROW: STRICT GRID ALIGNMENT --- */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto auto', // Name | Price | Button
              alignItems: 'center',
              padding: '15px 20px',
              gap: '20px'
            }}>

              {/* 1. Truck Info */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#f8fafc', fontWeight: '700' }}>
                    {match.truck.plate_number}
                  </h3>
                  {!match.truck.is_available && (
                    <span style={{ fontSize: '0.6rem', backgroundColor: '#f59e0b', color: '#000', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                      IN TRANSIT
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
                  {match.truck.fuel_type} • {match.truck.max_weight}kg Cap • Score: <span style={{ color: '#60a5fa', fontWeight: 'bold' }}>{match.total_score?.toFixed(1)}</span>
                </div>
              </div>

              {/* 2. Price */}
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#34d399', fontSize: '1.3rem', fontWeight: 'bold' }}>
                  ₹{tripCost.toLocaleString()}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                  ({dist} km)
                </div>
              </div>

              {/* 3. Button */}
              <div>
                <button
                  onClick={() => handleSelectTruck(match.truck)}
                  style={{
                    backgroundColor: isSelected ? '#475569' : '#3b82f6',
                    color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px',
                    cursor: 'pointer', fontWeight: '600', minWidth: '100px'
                  }}
                >
                  {isSelected ? "Close" : "Select"}
                </button>
              </div>
            </div>

            {/* --- EXPANDED BOOKING UI --- */}
            {isSelected && (
              <div style={{
                backgroundColor: '#0f172a',
                padding: '20px',
                borderTop: '1px solid #334155',
                display: 'grid',
                gridTemplateColumns: '1.5fr 1fr', // Schedule on left, Action on right
                gap: '25px'
              }}>

                {/* LEFT: SCHEDULE */}
                <div>
                  <h4 style={{ margin: '0 0 10px 0', color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    📅 Availability
                  </h4>
                  <div style={{ backgroundColor: '#1e293b', borderRadius: '6px', padding: '10px', border: '1px solid #334155', minHeight: '80px', fontSize: '0.9rem' }}>
                    {(!schedule || schedule.length === 0) ? (
                      <div style={{ color: '#4ade80', display: 'flex', alignItems: 'center', gap: '8px', height: '100%' }}>
                        <span>✅</span> Available all day
                      </div>
                    ) : (
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {schedule.map((slot, idx) => (
                          <li key={idx} style={{
                            padding: '8px',
                            borderBottom: '1px solid #334155',
                            color: '#f87171',
                            fontSize: '0.85rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}>
                            <span style={{ fontWeight: 'bold' }}>🚫 BUSY</span>
                            <span style={{ textAlign: 'right' }}>
                              {new Date(slot.start).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              <br />⬇️<br />
                              {new Date(slot.end).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                { }
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>

                  {/* Date Logic: Show text by default, Input only if editing */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Departure Time:</span>
                      {!isEditingDate && (
                        <button onClick={() => setIsEditingDate(true)} style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }}>
                          Change
                        </button>
                      )}
                    </div>

                    {!isEditingDate ? (
                      <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'white' }}>
                        {new Date(bookingDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </div>
                    ) : (
                      <input
                        type="datetime-local"
                        value={bookingDate}
                        onChange={(e) => handleDateChange(e, dist)}
                        style={{
                          width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #475569',
                          backgroundColor: '#334155', color: 'white', fontSize: '0.9rem'
                        }}
                      />
                    )}

                    {arrivalTime && (
                      <div style={{ marginTop: '5px', fontSize: '0.8rem', color: isConflict ? '#f87171' : '#34d399' }}>
                        {isConflict ? "⚠️ Truck is busy at this time!" : `🏁 Arr: ${arrivalTime.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleConfirm(match)}
                    disabled={!bookingDate || isConflict}
                    style={{
                      width: '100%', marginTop: '15px',
                      backgroundColor: !bookingDate || isConflict ? '#475569' : '#10b981',
                      color: 'white', border: 'none', padding: '12px', borderRadius: '6px',
                      cursor: (!bookingDate || isConflict) ? 'not-allowed' : 'pointer',
                      fontWeight: 'bold', fontSize: '0.95rem'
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