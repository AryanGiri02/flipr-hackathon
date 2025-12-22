import React, { useState } from 'react';
import api from '../api';

const DealerInbox = ({ bookings, isReadOnly, refreshBookings,refreshTrucks, onCancel }) => {
  // State for "View Details" Modal
  const [selectedShipment, setSelectedShipment] = useState(null);

  // --- ANALYTICS ---
  const totalRevenue = bookings.reduce((sum, b) => {
    const activeStatuses = ['APPROVED', 'IN_TRANSIT', 'DELIVERED'];
    return sum + (activeStatuses.includes(b.status) ? b.total_price : 0);
  }, 0);
  const activeTrips = bookings.filter(b => ['APPROVED', 'IN_TRANSIT'].includes(b.status)).length;
  const co2Saved = bookings.reduce((sum, b) => sum + (b.status === 'DELIVERED' ? (b.total_weight * 0.1) : 0), 0); 

  // --- ACTIONS ---
  const handleStatus = async (id, newStatus) => {
    try {
      await api.patch(`/bookings/${id}`, { status: newStatus });
      refreshBookings(); 
      if (refreshTrucks) refreshTrucks();
      if (newStatus === 'DELIVERED') alert("✅ Trip Completed! CO2 Savings Report Generated.");
    } catch (error) {
      alert(error.response?.data?.error || "❌ Error updating status");
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm("⚠️ Are you sure? This will delete ALL revenue and trip history.")) return;
    try {
        await api.delete('/bookings');
        alert("🧹 Dashboard Reset Successful!");
        refreshBookings(); 
    } catch (error) {
        alert("❌ Failed to reset");
    }
  };

  return (
    <div className="dealer-dashboard">
      
      {/* 1. VIEW DETAILS CARD (Kept this because it's useful!) */}
      {selectedShipment && (
        <div className="card" style={{ marginTop: '20px', border: '2px solid #3b82f6', padding:'15px', borderRadius:'8px', position: 'relative' }}>
          <button 
            onClick={() => setSelectedShipment(null)} 
            style={{position: 'absolute', top: '10px', right: '10px', background:'none', border:'none', fontSize:'1.2em', cursor:'pointer'}}
          >
            ✖
          </button>
          <h3>📦 Shipment #{selectedShipment.id.substring(0,8)}</h3>
          
          <div className="grid" style={{ gap: '10px', marginTop: '10px' }}>
             <p><strong>📍 Route:</strong> {selectedShipment.origin} ➝ {selectedShipment.destination}</p>
             <p><strong>🚛 Truck:</strong> {selectedShipment.truck_plate}</p>
             <p><strong>⚖️ Total Weight:</strong> {selectedShipment.total_weight} kg</p>
             <p><strong>💰 Est. Price:</strong> ₹{selectedShipment.total_price}</p>
          </div>

          <h4 style={{marginTop: '15px', borderBottom: '1px solid #eee'}}>Cargo Items:</h4>
          <ul style={{marginTop: '5px', paddingLeft: '20px'}}>
            {selectedShipment.items?.map((item, i) => (
              <li key={i}>{item.description} — {item.quantity} x ({item.weight}kg)</li>
            ))}
          </ul>
        </div>
      )}

      {/* 2. ANALYTICS (Dealer Only) */}
      {!isReadOnly && (
          <div style={{marginBottom: '20px'}}>
              <div style={{ display: 'flex', gap: '15px', marginBottom: '10px' }}>
                <div className="stat-card" style={{ flex: 1, padding: '15px', backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155' }}>
                    <h3 style={{ color: '#94a3b8', fontSize: '0.9em' }}>💰 Total Revenue</h3>
                    <p style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#10b981' }}>₹{totalRevenue.toLocaleString()}</p>
                </div>
                <div className="stat-card" style={{ flex: 1, padding: '15px', backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155' }}>
                    <h3 style={{ color: '#94a3b8', fontSize: '0.9em' }}>🚚 Active Fleet</h3>
                    <p style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#3b82f6' }}>{activeTrips} Trucks</p>
                </div>
                <div className="stat-card" style={{ flex: 1, padding: '15px', backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155' }}>
                    <h3 style={{ color: '#94a3b8', fontSize: '0.9em' }}>🌱 CO₂ Saved</h3>
                    <p style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#f59e0b' }}>{co2Saved.toFixed(1)} kg</p>
                </div>
              </div>
              <button onClick={handleClearHistory} style={{backgroundColor: 'transparent', border: '1px solid #ef4444', color: '#ef4444', padding: '5px 10px', fontSize: '0.8em', cursor: 'pointer', borderRadius: '4px', width: '100%'}}>
                🗑️ Reset Dashboard Metrics
              </button>
          </div>
      )}

      {/* 3. TABLE */}
      <h2>{isReadOnly ? "📦 My Shipments" : "📥 Incoming Orders"}</h2>

      {bookings.length === 0 ? (
        <p style={{ color: '#aaa', textAlign: 'center' }}>No orders found.</p>
      ) : (
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead>
            <tr style={{textAlign: 'left', borderBottom: '1px solid #334155'}}>
              <th style={{padding: '10px'}}>Order ID</th>
              <th>Truck</th>
              <th>Route</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} style={{borderBottom: '1px solid #1e293b'}}>
                
                {/* ID (Click to view details) */}
                <td 
                  onClick={() => setSelectedShipment(b)}
                  title="Click to view full details"
                  style={{ fontSize: '0.8em', fontFamily: 'monospace', padding: '10px', color:'#3b82f6', cursor:'pointer', textDecoration:'underline' }}
                >
                  {b.id.substring(0, 8)}...
                </td>
                
                <td>{b.truck_plate}</td>
                <td>{b.origin} ➝ {b.destination}</td>
                
                {/* STATUS BADGE */}
                <td>
                  <span style={{
                    backgroundColor: 
                        b.status === 'APPROVED' ? '#10b981' : 
                        b.status === 'IN_TRANSIT' ? '#3b82f6' :
                        b.status === 'DELIVERED' ? '#64748b' : 
                        b.status === 'REJECTED' ? '#ef4444' : 
                        b.status === 'CANCELLED' ? '#ef4444' : '#f59e0b', 
                    padding: '4px 8px', borderRadius: '4px', fontSize: '0.8em', color: '#fff', fontWeight: 'bold'
                  }}>
                    {b.status.replace('_', ' ')}
                  </span>
                </td>

                {/* ACTIONS */}
                <td>
                    <div style={{display:'flex', gap:'5px'}}>
                            
                        {/* WAREHOUSE: Cancel Only (If Pending) */}
                        {isReadOnly && b.status === 'PENDING' && (
                            <button onClick={() => onCancel(b.id)} title="Cancel Shipment" style={{background: '#ef4444', color:'white', border:'none', padding:'5px 10px', borderRadius:'4px', cursor:'pointer'}}>
                                🗑️ Cancel
                            </button>
                        )}

                        {/* DEALER: Approve/Reject/Status */}
                        {!isReadOnly && (
                            <>
                                {b.status === 'PENDING' && (
                                    <>
                                        <button onClick={() => handleStatus(b.id, 'APPROVED')} title="Approve" style={{backgroundColor: '#10b981', border:'none', color:'white', padding:'5px 10px', borderRadius:'4px', cursor:'pointer'}}>✓</button>
                                        <button onClick={() => handleStatus(b.id, 'REJECTED')} title="Reject" style={{backgroundColor: '#ef4444', border:'none', color:'white', padding:'5px 10px', borderRadius:'4px', cursor:'pointer'}}>✕</button>
                                    </>
                                )}
                                {/* {b.status === 'APPROVED' && (
                                        <button onClick={() => handleStatus(b.id, 'IN_TRANSIT')} style={{backgroundColor: '#3b82f6', border:'none', color:'white', padding:'5px 10px', borderRadius:'4px', cursor:'pointer'}}>Start Trip</button>
                                )}
                                {b.status === 'IN_TRANSIT' && (
                                        <button onClick={() => handleStatus(b.id, 'DELIVERED')} style={{backgroundColor: '#f59e0b', border:'none', color:'white', padding:'5px 10px', borderRadius:'4px', cursor:'pointer'}}>Complete</button>
                                )} */}
                            </>
                        )}
                    </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DealerInbox;