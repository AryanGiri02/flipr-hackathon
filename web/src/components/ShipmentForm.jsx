import React from 'react';
import { CITIES } from '../data/cities'; // Import it

const ShipmentForm = ({ shipment, setShipment, handleOptimize }) => {

    // Helper functions moved inside to keep App.jsx clean
    const addItem = () => {
        setShipment({ ...shipment, items: [...shipment.items, { description: '', length: '', width: '', height: '', weight: '', quantity: '' }] });
    };

    const updateItem = (index, field, value) => {
        const newItems = [...shipment.items];
        newItems[index][field] = value;
        setShipment({ ...shipment, items: newItems });
    };

    const removeItem = (index) => {
        const newItems = shipment.items.filter((_, i) => i !== index);
        setShipment({ ...shipment, items: newItems });
    };

    return (
        <div className="card">
            <h2>🔍 Find Trucks</h2>
            <form onSubmit={handleOptimize}>
                <div className="row">
                    {/* ORIGIN DROPDOWN */}
                    <select
                        value={shipment.origin}
                        onChange={e => setShipment({ ...shipment, origin: e.target.value })}
                        required
                        className="city-select" // You can add styling for this class
                    >
                        <option value="">Select Origin</option>
                        {CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                    </select>

                    {/* DESTINATION DROPDOWN */}
                    <select
                        value={shipment.destination}
                        onChange={e => setShipment({ ...shipment, destination: e.target.value })}
                        required
                        className="city-select"
                    >
                        <option value="">Select Destination</option>
                        {CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                    </select>
                </div>
                <input type="date" value={shipment.deadline} onChange={e => setShipment({ ...shipment, deadline: e.target.value })} required />

                <div className="items-section">
                    <h3 style={{ fontSize: '1rem', marginBottom: '10px', color: '#aaa' }}>📦 Cargo Details</h3>
                    {shipment.items.map((item, index) => (
                        <div key={index} className="item-row">
                            <div className="row small-gap">
                                <input placeholder="Item" value={item.description} onChange={e => updateItem(index, 'description', e.target.value)} style={{ flex: 2 }} />
                                <input type="number" placeholder="Qty" value={item.quantity} onChange={e => updateItem(index, 'quantity', e.target.value)} style={{ flex: 1 }} />
                                {shipment.items.length > 1 && <button type="button" onClick={() => removeItem(index)} className="btn-icon">✖</button>}
                            </div>
                            <div className="row small-gap">
                                <input type="number" placeholder="L" value={item.length} onChange={e => updateItem(index, 'length', e.target.value)} />
                                <input type="number" placeholder="W" value={item.width} onChange={e => updateItem(index, 'width', e.target.value)} />
                                <input type="number" placeholder="H" value={item.height} onChange={e => updateItem(index, 'height', e.target.value)} />
                                <input type="number" placeholder="Kg" value={item.weight} onChange={e => updateItem(index, 'weight', e.target.value)} />
                            </div>
                        </div>
                    ))}
                    <button type="button" onClick={addItem} className="btn-secondary small">+ Add Item</button>
                </div>
                <button type="submit" className="btn-optimize">🚀 Find Best Truck</button>
            </form>
        </div>
    );
};

export default ShipmentForm;