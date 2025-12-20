import React, { useState } from 'react';
import api from '../api'; // Ensure you have an axios instance or use axios directly

const TruckFleet = ({ trucks, refreshTrucks }) => {
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});

  // --- ACTIONS ---
  const handleDelete = async (id) => {
    if (!window.confirm("⚠️ Are you sure? This will permanently remove the truck.")) return;
    try {
      await api.delete(`/trucks/${id}`);
      refreshTrucks();
    } catch (error) {
      alert("❌ Failed to delete truck");
    }
  };

  const startEdit = (truck) => {
    setEditingId(truck.id);
    setFormData({
      route_stops: truck.route_stops ? truck.route_stops.join(', ') : '',
      cost_per_km: truck.cost_per_km
    });
  };

  const saveEdit = async (id) => {
    try {
      // Convert string back to array for the backend
      const updates = {
        ...formData,
        route_stops: formData.route_stops.split(',').map(s => s.trim()).filter(s => s)
      };
      
      await api.put(`/trucks/${id}`, updates);
      setEditingId(null);
      refreshTrucks();
    } catch (error) {
      alert("❌ Failed to update truck");
    }
  };

  return (
    <div className="card" style={{ marginTop: '20px' }}>
      <h2>🚛 My Fleet ({trucks.length})</h2>
      
      {trucks.length === 0 ? (
        <p style={{color: '#aaa'}}>No trucks in fleet. Add one above!</p>
      ) : (
        <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '0.9em'}}>
          <thead>
            <tr style={{textAlign: 'left', borderBottom: '1px solid #ddd'}}>
              <th style={{padding: '8px'}}>Plate</th>
              <th>Capacity</th>
              <th>Route / Stops</th>
              <th>Cost/Km</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {trucks.map(truck => (
              <tr key={truck.id} style={{borderBottom: '1px solid #eee'}}>
                
                {/* 1. PLATE */}
                <td style={{padding: '8px', fontWeight: 'bold'}}>{truck.plate_number}</td>
                
                {/* 2. CAPACITY */}
                <td>
                    <div>{truck.max_weight} kg</div>
                    <div style={{fontSize: '0.8em', color: '#888'}}>
                        {truck.dimensions?.length}x{truck.dimensions?.width}x{truck.dimensions?.height}m
                    </div>
                </td>

                {/* 3. ROUTE (Editable) */}
                <td>
                  {editingId === truck.id ? (
                    <input 
                      value={formData.route_stops}
                      onChange={e => setFormData({...formData, route_stops: e.target.value})}
                      placeholder="Delhi, Mumbai..."
                      style={{width: '100%'}}
                    />
                  ) : (
                    <div style={{maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}} title={truck.route_stops?.join(', ')}>
                      {truck.route_stops?.slice(0, 3).join(', ')} {truck.route_stops?.length > 3 && '...'}
                    </div>
                  )}
                </td>

                {/* 4. COST (Editable) */}
                <td>
                  {editingId === truck.id ? (
                    <input 
                      type="number"
                      value={formData.cost_per_km}
                      onChange={e => setFormData({...formData, cost_per_km: Number(e.target.value)})}
                      style={{width: '60px'}}
                    />
                  ) : (
                    <span>₹{truck.cost_per_km}</span>
                  )}
                </td>

                {/* 5. STATUS */}
                <td>
                   <span style={{
                     padding: '2px 6px', borderRadius: '4px', fontSize: '0.8em',
                     backgroundColor: truck.is_available ? '#dcfce7' : '#fee2e2',
                     color: truck.is_available ? '#166534' : '#991b1b'
                   }}>
                     {truck.is_available ? 'Idle' : 'Busy'}
                   </span>
                </td>

                {/* 6. ACTIONS */}
                <td>
                   {editingId === truck.id ? (
                     <div style={{display: 'flex', gap: '5px'}}>
                       <button onClick={() => saveEdit(truck.id)} style={{background: '#22c55e', color:'white', border:'none', padding:'4px', borderRadius:'3px'}}>💾</button>
                       <button onClick={() => setEditingId(null)} style={{background: '#94a3b8', color:'white', border:'none', padding:'4px', borderRadius:'3px'}}>✕</button>
                     </div>
                   ) : (
                     <div style={{display: 'flex', gap: '5px'}}>
                       <button onClick={() => startEdit(truck)} style={{background: '#3b82f6', color:'white', border:'none', padding:'4px 8px', borderRadius:'3px'}}>✎</button>
                       <button onClick={() => handleDelete(truck.id)} style={{background: '#ef4444', color:'white', border:'none', padding:'4px 8px', borderRadius:'3px'}}>🗑️</button>
                     </div>
                   )}
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default TruckFleet;