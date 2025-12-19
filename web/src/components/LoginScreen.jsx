import React, { useState } from 'react';
import axios from 'axios';

const LoginScreen = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true); // Toggle between Login/Signup
  const [formData, setFormData] = useState({ email: '', password: '', role: 'warehouse' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const endpoint = isLogin ? '/login' : '/signup';
    const payload = isLogin 
        ? { email: formData.email, password: formData.password }
        : formData; // Signup needs role too

    try {
      const res = await axios.post(`http://localhost:8080${endpoint}`, payload);
      
      if (isLogin) {
        // SUCCESS: Login gave us a token!
        const { token, role } = res.data;
        // Save to LocalStorage (The Browser's Pocket)
        localStorage.setItem('token', token);
        localStorage.setItem('role', role);
        
        // Notify App.jsx that we are in
        onLogin(role);
      } else {
        // SUCCESS: Signup worked, now please login
        alert("✅ Account created! Please log in.");
        setIsLogin(true); // Switch to login view
      }

    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    }
  };

  return (
    <div className="login-container" style={{ maxWidth: '400px', margin: '50px auto', padding: '30px', border: '1px solid #334155', borderRadius: '10px', backgroundColor: '#1e293b' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
        {isLogin ? '🔐 Login' : '📝 Create Account'}
      </h2>
      
      {error && <p style={{ color: '#ef4444', textAlign: 'center', backgroundColor: '#450a0a', padding: '10px', borderRadius: '5px' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        
        <input 
          type="email" 
          placeholder="Email Address" 
          value={formData.email}
          onChange={(e) => setFormData({...formData, email: e.target.value})}
          required 
          style={{ padding: '12px', borderRadius: '5px', border: '1px solid #475569', backgroundColor: '#0f172a', color: 'white' }}
        />

        <input 
          type="password" 
          placeholder="Password" 
          value={formData.password}
          onChange={(e) => setFormData({...formData, password: e.target.value})}
          required 
          style={{ padding: '12px', borderRadius: '5px', border: '1px solid #475569', backgroundColor: '#0f172a', color: 'white' }}
        />

        {/* SHOW ROLE SELECTOR ONLY FOR SIGNUP */}
        {!isLogin && (
          <select 
            value={formData.role} 
            onChange={(e) => setFormData({...formData, role: e.target.value})}
            style={{ padding: '12px', borderRadius: '5px', border: '1px solid #475569', backgroundColor: '#0f172a', color: 'white' }}
          >
            <option value="warehouse">🏭 Warehouse User</option>
            <option value="dealer">👨‍💼 Fleet Dealer</option>
          </select>
        )}

        <button 
          type="submit" 
          style={{ padding: '12px', borderRadius: '5px', backgroundColor: '#3b82f6', color: 'white', fontWeight: 'bold', border: 'none', cursor: 'pointer', marginTop: '10px' }}
        >
          {isLogin ? 'Login' : 'Sign Up'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9em', color: '#94a3b8' }}>
        {isLogin ? "Don't have an account?" : "Already have an account?"} 
        <span 
          onClick={() => setIsLogin(!isLogin)} 
          style={{ color: '#3b82f6', cursor: 'pointer', marginLeft: '5px', fontWeight: 'bold' }}
        >
          {isLogin ? 'Sign Up' : 'Login'}
        </span>
      </p>
    </div>
  );
};

export default LoginScreen;