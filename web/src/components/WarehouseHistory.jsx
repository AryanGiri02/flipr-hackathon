import React, { useState } from 'react';
import TrackingMap from './TrackingMap';

const WarehouseHistory = ({ bookings, refreshBookings }) => {
  const [trackingShipment, setTrackingShipment] = useState(null);

  // Helper to format dates
  const formatDate = (str) => {
    if (!str) return '-';
    // If the date is valid, format it nicely
    const date = new Date(str);
    if (isNaN(date.getTime())) return 'Pending';
    
    return date.toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="card" style={{ marginTop: '0' }}> {/* Reduced margin to fit grid */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3>📦 My Shipment History</h3>
        <button 
            onClick={refreshBookings} 
            className="btn-secondary" 
            style={{fontSize: '0.8em', padding: '5px 10px'}}
        >
          🔄 Refresh
        </button>
      </div>

      {bookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8', border: '2px dashed #e2e8f0', borderRadius: '8px' }}>
          <p style={{ fontSize: '2em', marginBottom: '10px' }}>📭</p>
          <p>No shipments booked yet.</p>
          <p style={{ fontSize: '0.9em' }}>Use the calculator to find a truck!</p>
        </div>
      ) : (
        <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
            <thead style={{ position: 'sticky', top: 0, background: 'white', zIndex: 1 }}>
                <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left', color: '#64748b' }}>
                <th style={{ padding: '10px' }}>Route</th>
                <th>Status</th>
                <th>Schedule</th>
                <th>Action</th>
                </tr>
            </thead>
            <tbody>
                {bookings.slice().reverse().map((b) => ( // Show newest first
                <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    
                    {/* ROUTE */}
                    <td style={{ padding: '12px 10px' }}>
                    <div style={{ fontWeight: 'bold', color: '#334155' }}>
                        {b.origin} <span style={{color:'#cbd5e1'}}>➝</span> {b.destination}
                    </div>
                    <div style={{ fontSize: '0.75em', color: '#94a3b8', marginTop: '2px' }}>
                        ID: {b.id ? b.id.substring(0, 6).toUpperCase() : '???'}
                    </div>
                    </td>

                    {/* STATUS BADGE */}
                    <td>
                    <span style={{
                        padding: '4px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '0.75em',
                        textTransform: 'uppercase', letterSpacing: '0.5px',
                        backgroundColor: 
                        b.status === 'IN_TRANSIT' ? '#e0f2fe' : 
                        b.status === 'DELIVERED' ? '#dcfce7' : 
                        b.status === 'APPROVED' ? '#fef3c7' : 
                        b.status === 'CANCELLED' ? '#fee2e2' : '#f1f5f9',
                        color: 
                        b.status === 'IN_TRANSIT' ? '#0284c7' : 
                        b.status === 'DELIVERED' ? '#166534' : 
                        b.status === 'APPROVED' ? '#d97706' : 
                        b.status === 'CANCELLED' ? '#991b1b' : '#64748b'
                    }}>
                        {b.status.replace('_', ' ')}
                    </span>
                    </td>

                    {/* SCHEDULE */}
                    <td>
                    <div style={{ fontSize: '0.85em' }}>
                        {b.status === 'DELIVERED' ? (
                            <div style={{ color: '#166534' }}>Delivered</div>
                        ) : (
                            <>
                                <div style={{ color: '#64748b', fontSize: '0.8em' }}>Est. Arrival:</div>
                                <div style={{ fontWeight: 'bold', color: '#0f172a' }}>
                                {formatDate(b.estimated_arrival)}
                                </div>
                            </>
                        )}
                    </div>
                    </td>

                    {/* ACTIONS */}
                    <td>
                    {b.status === 'IN_TRANSIT' && (
                        <button 
                        onClick={() => setTrackingShipment(b)}
                        style={{
                            background: '#6366f1', color: 'white', border: 'none',
                            padding: '6px 12px', borderRadius: '6px', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8em'
                        }}
                        >
                        🗺️ Track
                        </button>
                    )}
                    {b.status === 'PENDING' && (
                        <span style={{ fontSize: '0.8em', color: '#cbd5e1', fontStyle: 'italic' }}>Waiting...</span>
                    )}
                    </td>

                </tr>
                ))}
            </tbody>
            </table>
        </div>
      )}

      {/* RENDER TRACKING MODAL */}
      {trackingShipment && (
        <TrackingMap 
          shipment={trackingShipment} 
          onClose={() => setTrackingShipment(null)} 
        />
      )}
    </div>
  );
};

export default WarehouseHistory;