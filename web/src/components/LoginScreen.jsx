import React, { useState } from 'react';
import api from '../api';

const LoginScreen = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ 
    email: '', password: '', role: 'warehouse',
    // New fields
    company_name: '', manager_name: '', location: '',
    service_area: '', truck_types: '' // Initialize as string for input
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Prepare payload: Remove empty fields to keep DB clean
    const payload = { ...formData };

    if (isLogin) {
        // For login, we only need email/pass
        delete payload.company_name; delete payload.manager_name; delete payload.location;
        delete payload.service_area; delete payload.truck_types;
        delete payload.role; // Login doesn't need role in payload usually, but okay if kept
    } else {
        // For signup, clean based on role
        if (formData.role === 'warehouse') {
             delete payload.service_area; delete payload.truck_types;
        } else {
             // DEALER CLEANUP
             delete payload.company_name; delete payload.manager_name; delete payload.location;

             // 🟢 FIX: Convert "Box, Flatbed" string -> ["Box", "Flatbed"] Array
             // The Go backend will fail if this is sent as a string.
             if (payload.truck_types && typeof payload.truck_types === 'string') {
                 payload.truck_types = payload.truck_types.split(',').map(type => type.trim()).filter(t => t !== "");
             } else {
                 payload.truck_types = []; // Fallback empty array
             }
        }
    }

    const endpoint = isLogin ? '/login' : '/signup';

    try {
      // NOTE: Ensure your backend runs on port 8080
      const res = await api.post(`${endpoint}`, payload);
      
      if (isLogin) {
        const { token, role } = res.data;
        localStorage.setItem('token', token);
        localStorage.setItem('role', role);
        onLogin(role);
      } else {
        alert("✅ Account created! Please log in.");
        setIsLogin(true);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Something went wrong");
    }
  };

  return (
    <div className="login-container" style={{ maxWidth: '400px', margin: '50px auto', padding: '30px', border: '1px solid #334155', borderRadius: '10px', backgroundColor: '#1e293b', color: 'white' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
        {isLogin ? '🔐 Login' : '📝 Join Flipr Logistics'}
      </h2>
      
      {error && <p style={{ color: '#ef4444', textAlign: 'center', backgroundColor: '#450a0a', padding: '10px', borderRadius: '5px' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        
        <input name="email" type="email" placeholder="Email Address" onChange={handleChange} required style={inputStyle} />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} required style={inputStyle} />

        {/* --- DYNAMIC FIELDS --- */}
        {!isLogin && (
          <>
            <select name="role" value={formData.role} onChange={handleChange} style={inputStyle}>
              <option value="warehouse">🏭 Warehouse Manager</option>
              <option value="dealer">🚚 Fleet Dealer</option>
            </select>

            {formData.role === 'warehouse' ? (
              <>
                <input name="company_name" placeholder="Company Name" onChange={handleChange} required style={inputStyle} />
                <input name="manager_name" placeholder="Manager Name" onChange={handleChange} required style={inputStyle} />
                <input name="location" placeholder="Location (City)" onChange={handleChange} required style={inputStyle} />
              </>
            ) : (
              <>
                <input name="service_area" placeholder="Service Area (e.g. Delhi NCR)" onChange={handleChange} required style={inputStyle} />
                <input name="truck_types" placeholder="Truck Types (e.g. Open, Container)" onChange={handleChange} required style={inputStyle} />
                <p style={{fontSize: '0.8rem', color: '#94a3b8', marginTop: '-10px'}}>* Separate multiple types with commas</p>
              </>
            )}
          </>
        )}

        <button type="submit" style={{ padding: '12px', borderRadius: '5px', backgroundColor: '#3b82f6', color: 'white', fontWeight: 'bold', border: 'none', cursor: 'pointer', marginTop: '10px' }}>
          {isLogin ? 'Login' : 'Create Account'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9em', color: '#94a3b8' }}>
        {isLogin ? "New here?" : "Already have an account?"} 
        <span onClick={() => setIsLogin(!isLogin)} style={{ color: '#3b82f6', cursor: 'pointer', marginLeft: '5px', fontWeight: 'bold' }}>
          {isLogin ? 'Sign Up' : 'Login'}
        </span>
      </p>
    </div>
  );
};

const inputStyle = { padding: '12px', borderRadius: '5px', border: '1px solid #475569', backgroundColor: '#0f172a', color: 'white' };

export default LoginScreen;