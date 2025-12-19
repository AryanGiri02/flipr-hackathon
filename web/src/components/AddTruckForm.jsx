import React from 'react';

const AddTruckForm = ({ truck, setTruck, handleAddTruck }) => {
  return (
    <div className="card">
      <h2>➕ Add Single Truck</h2>
      <form onSubmit={handleAddTruck}>
        <input placeholder="Plate (e.g. T-101)" value={truck.plate_number} onChange={e => setTruck({ ...truck, plate_number: e.target.value })} required />
        <div className="row">
          <input type="number" placeholder="L" value={truck.length} onChange={e => setTruck({ ...truck, length: e.target.value })} required />
          <input type="number" placeholder="W" value={truck.width} onChange={e => setTruck({ ...truck, width: e.target.value })} required />
          <input type="number" placeholder="H" value={truck.height} onChange={e => setTruck({ ...truck, height: e.target.value })} required />
        </div>
        <input type="number" placeholder="Max Weight (kg)" value={truck.max_weight} onChange={e => setTruck({ ...truck, max_weight: e.target.value })} required />
        <input placeholder="Route Stops" value={truck.route_stops} onChange={e => setTruck({ ...truck, route_stops: e.target.value })} required />
        <div className="row">
          <input type="number" placeholder="Cost/Km" value={truck.cost_per_km} onChange={e => setTruck({ ...truck, cost_per_km: e.target.value })} required />
          <select value={truck.fuel_type} onChange={e => setTruck({ ...truck, fuel_type: e.target.value })}>
            <option value="Diesel">Diesel</option>
            <option value="Electric">Electric</option>
            <option value="Petrol">Petrol</option>
          </select>
        </div>
        <button type="submit">Add Truck</button>
      </form>
    </div>
  );
};

export default AddTruckForm;