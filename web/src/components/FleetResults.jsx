import React from 'react';
import { getRealDistance } from '../data/distanceMatrix';

const FleetResults = ({ matches, lastSearch, handleBook }) => {
  if (matches.length === 0) return null;

  return (
    <div className="results-panel" style={{ marginTop: '20px' }}>
      <h3 style={{ marginBottom: '15px' }}>Recommended Fleet ({matches.length})</h3>
      {matches.map((match) => {

        
        // --- CALCULATION (Preserved from your code) ---
        const dist = getRealDistance(lastSearch?.origin, lastSearch?.destination);
        const tripCost = dist * match.truck.cost_per_km;

        return (
          <div key={match.truck.plate_number} className="truck-card">
            {/* LEFT: Truck Info */}
            <div>
    <h3>
      🚛 {match.truck.plate_number} 
      
      {/* ⚠️ NEW: BUSY STATUS BADGE */}
      {!match.truck.is_available && (
        <span style={{ 
          fontSize: '0.6em', 
          backgroundColor: '#f59e0b', // Amber/Orange warning color
          color: 'black', 
          padding: '2px 6px', 
          borderRadius: '4px', 
          marginLeft: '8px',
          verticalAlign: 'middle'
        }}>
          Currently In Transit
        </span>
      )}
    </h3>
              <p style={{ color: '#aaa', fontSize: '0.9em' }}>
                {match.truck.fuel_type} • {match.truck.max_weight}kg Cap
              </p>
              
              <div style={{ marginTop: '5px' }}>
                {/* BIGGER SCORE BADGE (Preserved Styling) */}
                <span
                  className="bg-blue-600 text-white px-4 py-2 rounded-full text-lg font-bold shadow-xl cursor-help transition-transform hover:scale-110 flex items-center gap-2"
                  title={`
  📊 Breakdown:
  • Utilization: ${match.util_score?.toFixed(0)}%
  • Eco-Friendly: ${match.eco_score?.toFixed(0)}%
  • Cost Savings: ${match.cost_score?.toFixed(0)}%
  • Route Effic.: ${match.dist_score?.toFixed(0)}%
                  `.trim()}
                >
                  <span>⭐</span>
                  Score: {match.total_score.toFixed(1)}
                </span>
                {/* FUEL ICONS */}
                {match.truck.fuel_type === "Electric" || match.truck.fuel_type === "CNG"
                  ? <span title="Eco-Friendly"> 🍃</span>
                  : <span title="Standard Fuel"> ⛽</span>
                }
              </div>
            </div>

            {/* MIDDLE: Price Display */}
            <div style={{ textAlign: 'center', padding: '0 15px', borderLeft: '1px solid #334155', borderRight: '1px solid #334155' }}>
              <p style={{ fontSize: '0.8em', color: '#94a3b8', marginBottom: '0' }}>Est. Cost</p>
              <h2 style={{ color: '#10b981', margin: '0' }}>₹{tripCost.toLocaleString()}</h2>
              <p style={{ fontSize: '0.7em', color: '#64748b', marginTop: '2px' }}>
                ({dist} km)
              </p>
            </div>

            

            {/* RIGHT: Action */}
            <button
              onClick={() => handleBook(match)}
              className="book-btn"
              style={{ backgroundColor: '#10b981', border: 'none', color: 'white', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Book ➔
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default FleetResults;