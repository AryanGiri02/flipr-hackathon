import { useState, useEffect } from 'react'
import api from './api';
import './App.css'
import { SAMPLE_FLEET } from './data/fleet';
import { getRealDistance } from './data/distanceMatrix';
import TruckFleet from './components/TruckFleet'; 
// COMPONENTS
import LoginScreen from './components/LoginScreen'
import DealerInbox from './components/DealerInbox'
// NEW COMPONENTS IMPORTED HERE
import ShipmentForm from './components/ShipmentForm'
import FleetResults from './components/FleetResults'
import AddTruckForm from './components/AddTruckForm'

function App() {
  // --- STATE ---
  const [userRole, setUserRole] = useState(null);
  const [message, setMessage] = useState('')
  const [matches, setMatches] = useState([])
  const [lastSearch, setLastSearch] = useState(null);
  const [bookings, setBookings] = useState([]);

  // Form States
  const [truck, setTruck] = useState({ plate_number: '', max_weight: '', length: '', width: '', height: '', route_stops: '', cost_per_km: '', fuel_type: 'Diesel' })
  const [shipment, setShipment] = useState({ origin: '', destination: '', deadline: '', items: [{ description: 'Box 1', length: '', width: '', height: '', weight: '', quantity: '' }] })

  // --- INIT & AUTH ---
  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role) setUserRole(role);
  }, []);

  useEffect(() => {
    if (userRole) fetchBookings();
    if (userRole === 'dealer') fetchTrucks();
  }, [userRole]);

  // Add this near your other useEffects
  useEffect(() => {
    if (!userRole) return;

    const interval = setInterval(() => {
      fetchBookings(); // Refresh Orders
      
      // ✅ FIX: Also refresh the Fleet List if I am a Dealer
      // This makes the "Available / In Transit" badge update live!
      if (userRole === 'dealer') {
          fetchTrucks(); 
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [userRole]);// Re-run if login state changes

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setUserRole(null);
    setMatches([]);
    setBookings([]);
  };

  // Inside App()
  const metrics = {
  total: bookings.length,
  // Optimization Rate = % of shipments that aren't 'PENDING' or 'CANCELLED'
  optRate: bookings.length > 0 
    ? ((bookings.filter(b => b.status !== 'PENDING' && b.status !== 'CANCELLED').length / bookings.length) * 100).toFixed(0) 
    : 0,
  inTransit: bookings.filter(b => b.status === 'IN_TRANSIT').length
};

const [trucks, setTrucks] = useState([]); // <--- Add this new state

const fetchTrucks = () => {
    api.get('/trucks')
      .then(res => setTrucks(res.data || []))
      .catch(err => console.error("Failed to fetch fleet", err));
  };
  // --- API HELPERS ---
  const fetchBookings = () => {
    const token = localStorage.getItem('token'); // Get the token saved during login

    api.get('/bookings')
      .then(res => setBookings(res.data || []))
      .catch(err => {
        console.error(err);
        if (err.response?.status === 401) handleLogout(); // Logout if token is expired/invalid
      });
  };

  // --- HANDLERS (Logic stays here) ---
  const handleCancelBooking = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      const res = await api.patch(`/bookings/${id}/cancel`);
      alert("✅ " + res.data.message);
      fetchBookings();
    } catch (error) {
      alert("❌ Error: " + (error.response?.data?.error || "Failed to cancel"));
    }
  };

  const handleLoadDemoData = async () => {
    setMessage("🧹 Cleaning old data...")
    try {
      await api.delete('/trucks')
      setMessage("⏳ Importing fresh fleet...")
      for (const truck of SAMPLE_FLEET) {
        await api.post('/trucks', { ...truck, dimensions: { length: truck.length, width: truck.width, height: truck.height }, is_available: true })
      }
      setMessage("✅ Fleet Reset & Ready!")
    } catch (error) { setMessage("❌ Error during import.") }
  };

  const handleAddTruck = async (e) => {
    e.preventDefault()
    try {
      await api.post('/trucks', {
        plate_number: truck.plate_number,
        max_weight: Number(truck.max_weight),
        dimensions: { length: Number(truck.length), width: Number(truck.width), height: Number(truck.height) },
        route_stops: truck.route_stops.split(',').map(s => s.trim()),
        cost_per_km: Number(truck.cost_per_km),
        fuel_type: truck.fuel_type,
        is_available: true
      })
      setMessage(`✅ Truck Added: ${truck.plate_number}`)
      setTruck({ plate_number: '', max_weight: '', length: '', width: '', height: '', route_stops: '', cost_per_km: '', fuel_type: 'Diesel' })
    } catch (error) { setMessage('❌ Error: Could not add truck') }
  }

  const handleOptimize = async (e) => {
    e.preventDefault()
    if (shipment.items.length === 0 || !shipment.items[0].weight) { setMessage("⚠️ Cargo is empty!"); return; }
    setMessage("🔄 Optimizing...");

    const safeDeadline = new Date();
      safeDeadline.setDate(safeDeadline.getDate() + 7);
    try {
      const formattedItems = shipment.items.map(item => ({ description: item.description, length: Number(item.length), width: Number(item.width), height: Number(item.height), weight: Number(item.weight), quantity: Number(item.quantity) }))
      const res = await api.post('/optimize', { origin: shipment.origin, destination: shipment.destination, deadline: safeDeadline.toISOString(), items: formattedItems })

      const uniqueMatches = Object.values((res.data.matches || []).reduce((acc, match) => { if (!acc[match.truck.plate_number]) acc[match.truck.plate_number] = match; return acc; }, {}));
      setMatches(uniqueMatches)
      setLastSearch({ origin: shipment.origin, destination: shipment.destination });
      setMessage(uniqueMatches.length ? `✅ Found ${uniqueMatches.length} trucks!` : "❌ No suitable trucks found.");
    } catch (error) { setMessage('❌ Error: Optimization failed') }
  }

  const handleDeleteShipment = async (id) => {
    if (!window.confirm("Permanently delete this shipment record?")) return;
    try {
      await api.delete(`/bookings/${id}`); // Ensure you have this route in main.go
      alert("🗑️ Shipment Deleted");
      fetchBookings();
    } catch (error) {
      alert("❌ Error deleting shipment");
    }
  };
  const handleDeleteBooking = async (id) => {
    if (!window.confirm("Permanently delete this shipment record?")) return;
    try {
        await api.delete(`/bookings/${id}`);
        alert("🗑️ Shipment Deleted");
        fetchBookings();
    } catch (error) {
        alert("❌ Error: " + (error.response?.data?.error || "Failed to delete"));
    }
};

  const handleBook = async (match) => {

    const smartDetails = match.bookingDetails || {}; 
    const bookingStartTime = smartDetails.startTime || new Date().toISOString();
    const bookingDeadline = smartDetails.endTime || null;
    // if (bookings.some(b => b.truck_id === match.truck.plate_number && b.status === 'PENDING')) { 
    //     alert("⚠️ Already booked!"); return; 
    // }

    const distanceKm = getRealDistance(shipment.origin, shipment.destination);
    const calculatedPrice = distanceKm * match.truck.cost_per_km;
    
    // Parse items to numbers
    const formattedItems = shipment.items.map(item => ({
        description: item.description,
        length: Number(item.length),
        width: Number(item.width),
        height: Number(item.height),
        weight: Number(item.weight),
        quantity: Number(item.quantity)
    }));

    // Calculate Totals (Task 3 requirement)
    const totalWeight = formattedItems.reduce((sum, item) => sum + (item.weight * item.quantity), 0);
    const totalVolume = formattedItems.reduce((sum, item) => sum + (item.length * item.width * item.height * item.quantity), 0);

    try {
        await api.post('/bookings', {
            truck_id: match.truck.plate_number,
            truck_plate: match.truck.plate_number,
            origin: shipment.origin,
            destination: shipment.destination,
            total_price: calculatedPrice,
            items: formattedItems,
            total_weight: totalWeight,
            total_volume: totalVolume, // Send Volume
            status: "PENDING",
            start_time: bookingStartTime, 
            deadline: bookingDeadline
        });
        alert(`✅ Sent to Dealer!`);
        fetchBookings();
    } catch (error) {
        alert("❌ Booking Failed: " + (error.response?.data?.error || error.message));
    }
};


  // --- RENDER ---
  if (!userRole) return <LoginScreen onLogin={setUserRole} />;

  // Add this logic before the return statement
  const totalShipments = bookings.length;
  const completedShipments = bookings.filter(b => b.status === 'DELIVERED').length;
  const activeShipments = bookings.filter(b => b.status === 'IN_TRANSIT' || b.status === 'APPROVED').length;

  // Optimization %: For the demo, we calculate how many bookings resulted in an 'Approved' state
  const optimizationRate = totalShipments > 0
    ? ((bookings.filter(b => b.status !== 'PENDING' && b.status !== 'CANCELLED').length / totalShipments) * 100).toFixed(0)
    : 0;

  return (
    <div className="container">
      {/* HEADER */}
      <div className="header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1>🚚 {userRole === 'warehouse' ? 'Warehouse Dashboard' : 'Dealer Portal'}</h1>
          <button onClick={handleLogout} className="btn-secondary" style={{ fontSize: '0.8em', padding: '5px 15px' }}>⬅ Logout</button>
        </div>
        {message && <p className="alert">{message}</p>}
      </div>

      {/* WAREHOUSE VIEW */}
      {userRole === 'warehouse' && (
        <>
          <div className="grid">
            <ShipmentForm shipment={shipment} setShipment={setShipment} handleOptimize={handleOptimize} />

            <div className="card">
              <DealerInbox bookings={bookings} isReadOnly={true} onCancel={handleCancelBooking} refreshBookings={fetchBookings}/>
            </div>
          </div>
          <FleetResults matches={matches} lastSearch={lastSearch} handleBook={handleBook} />

          {/* METRICS BAR */}
          <div className="metrics-grid" style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
            <div className="card" style={{ flex: 1, textAlign: 'center' }}>
              <h3>📦 Total Shipments</h3>
              <p style={{ fontSize: '2em', fontWeight: 'bold' }}>{metrics.total}</p>
            </div>
            <div className="card" style={{ flex: 1, textAlign: 'center' }}>
              <h3>📈 Active Orders %</h3>
              <p style={{ fontSize: '2em', fontWeight: 'bold', color: '#10b981' }}>{metrics.optRate}%</p>
            </div>
            <div className="card" style={{ flex: 1, textAlign: 'center' }}>
              <h3>🚚 In Transit</h3>
              <p style={{ fontSize: '2em', fontWeight: 'bold', color: '#3b82f6' }}>{metrics.inTransit}</p>
            </div>
          </div>
        </>
      )}

      {/* DEALER VIEW */}
      {userRole === 'dealer' && (
        <>
          <div style={{ marginBottom: '20px' }}>
            <button onClick={handleLoadDemoData} className="btn-secondary">📥 Reset & Import Demo Fleet</button>
          </div>
          
          <div className="grid">
            {/* LEFT COLUMN: Truck Management (Add + List) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* 1. Add New Truck */}
                <AddTruckForm 
                    truck={truck} 
                    setTruck={setTruck} 
                    handleAddTruck={async (e) => {
                        await handleAddTruck(e);
                        fetchTrucks(); // Refresh list immediately after adding
                    }} 
                />

                {/* 2. My Fleet List (Edit/Delete) */}
                <TruckFleet 
                    trucks={trucks} 
                    refreshTrucks={fetchTrucks} 
                />
            </div>

            {/* RIGHT COLUMN: Order Management */}
            <div>
                <DealerInbox 
                    bookings={bookings} 
                    refreshBookings={fetchBookings}
                    refreshTrucks={fetchTrucks} 
                    isReadOnly={false} 
                />
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default App