import React, { useEffect, useState } from 'react';
import { getRealDistance } from '../data/distanceMatrix';

const TrackingMap = ({ shipment, onClose }) => {
  const [progress, setProgress] = useState(0);
  const [eta, setEta] = useState('');
  const [distance, setDistance] = useState(0);

  // --- CONFIG: Realism vs Demo ---
  // For the hackathon, we force every trip to take 2 MINUTES total.
  // This ensures you can actually see the truck move.
  const DEMO_TRIP_DURATION_MINUTES = 2; 

  useEffect(() => {
    // 1. Get Distance (Visual only)
    const dist = getRealDistance(shipment.origin, shipment.destination);
    setDistance(dist);

    const updatePosition = () => {
      // A. If delivered, force 100%
      if (shipment.status === 'DELIVERED') {
        setProgress(100);
        setEta('Arrived');
        return;
      }

      // B. Determine Start Time
      // We use 'updated_at' because that timestamp is set when the Dealer approves/starts the trip.
      // If the trip is just PENDING, it hasn't started.
      if (shipment.status === 'PENDING') {
        setProgress(0);
        setEta('Waiting for Dealer...');
        return;
      }

      const startTime = new Date(shipment.updated_at).getTime();
      const now = Date.now();
      const durationMs = DEMO_TRIP_DURATION_MINUTES * 60 * 1000;

      // C. Calculate Progress
      const elapsedMs = now - startTime;
      let calculatedProgress = (elapsedMs / durationMs) * 100;

      // D. Clamping
      if (calculatedProgress < 0) calculatedProgress = 0;
      if (calculatedProgress > 99) calculatedProgress = 99; // Don't show 100% until status changes

      setProgress(calculatedProgress);

      // E. Update ETA Text
      const remainingMs = durationMs - elapsedMs;
      if (remainingMs <= 0) {
        setEta('Arriving now...');
      } else {
        const mins = Math.ceil(remainingMs / 60000);
        const secs = Math.ceil((remainingMs % 60000) / 1000);
        setEta(`${mins}m ${secs}s left`);
      }
    };

    // Run immediately on mount (fixes the "jumping" bug)
    updatePosition();
    
    // Run every second
    const interval = setInterval(updatePosition, 1000);
    return () => clearInterval(interval);
  }, [shipment]);

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        
        <div style={styles.header}>
          <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
             <h3 style={{margin:0}}>📍 Live Tracking</h3>
             <span style={styles.badge}>{shipment.status.replace('_', ' ')}</span>
          </div>
          <button onClick={onClose} style={styles.closeBtn}>✖</button>
        </div>

        {/* MAP AREA */}
        <div style={styles.mapContainer}>
          <div style={styles.routeLine}>
            {/* Moving Truck */}
            <div style={{ ...styles.truckIcon, left: `${progress}%` }}>
              <div style={{ transform: 'scaleX(-1)', display: 'inline-block' }}>🚚</div>
              <div style={styles.tooltip}>{progress.toFixed(0)}%</div>
            </div>
            
            {/* End Points */}
            <div style={{...styles.point, left: '0%'}}>
                🏠<div style={styles.cityLabel}>{shipment.origin}</div>
            </div>
            <div style={{...styles.point, right: '0%'}}>
                🏁<div style={styles.cityLabel}>{shipment.destination}</div>
            </div>
          </div>
        </div>

        {/* INFO GRID */}
        <div style={styles.infoGrid}>
          <div style={styles.infoBox}>
            <span style={styles.label}>Est. Time Left</span>
            <span style={{fontWeight: 'bold', color: '#10b981', fontSize: '1.1em'}}>{eta}</span>
          </div>
          <div style={styles.infoBox}>
            <span style={styles.label}>Total Distance</span>
            <span>{distance} km</span>
          </div>
          <div style={styles.infoBox}>
            <span style={styles.label}>Trip ID</span>
            <span>#{shipment.id.substring(0,6)}</span>
          </div>
        </div>

      </div>
    </div>
  );
};

// --- STYLES ---
const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modal: { backgroundColor: 'white', padding: '25px', borderRadius: '16px', width: '550px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' },
  closeBtn: { background: '#f1f5f9', border: 'none', fontSize: '1.2em', cursor: 'pointer', color: '#64748b', width:'32px', height:'32px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center' },
  badge: { fontSize: '0.7em', backgroundColor: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '12px', fontWeight: 'bold' },
  mapContainer: { position: 'relative', height: '140px', backgroundColor: '#f8fafc', borderRadius: '12px', marginBottom: '25px', padding: '0 40px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center' },
  routeLine: { position: 'relative', width: '100%', height: '6px', backgroundColor: '#cbd5e1', borderRadius: '4px' },
  truckIcon: { position: 'absolute', top: '-28px', transform: 'translateX(-50%)', fontSize: '2.5em', transition: 'left 1s linear', zIndex: 10, cursor: 'pointer' },
  point: { position: 'absolute', top: '-12px', transform: 'translateY(-50%)', textAlign: 'center', fontSize: '1.5em' },
  cityLabel: { fontSize: '0.4em', fontWeight: 'bold', color: '#475569', marginTop: '4px', textTransform: 'uppercase' },
  tooltip: { fontSize: '0.3em', backgroundColor: '#1e293b', color: 'white', padding: '2px 6px', borderRadius: '4px', position: 'absolute', top: '-18px', left: '50%', transform: 'translateX(-50%)' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' },
  infoBox: { display:'flex', flexDirection:'column', alignItems:'center', backgroundColor: '#f8fafc', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0' },
  label: { fontSize: '0.7em', color: '#64748b', marginBottom: '5px', textTransform: 'uppercase', fontWeight: 'bold' }
};

export default TrackingMap;