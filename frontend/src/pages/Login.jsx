import React, { useState } from 'react';
import { Grid, Column, Tile, TextInput, PasswordInput, Button, InlineNotification } from '@carbon/react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      
      const config = {
        headers: {
          'Content-Type': 'application/json',
        },
      };

      const { data } = await axios.post(
        'http://localhost:8080/api/auth/login',
        { email, password },
        config
      );

      localStorage.setItem('userInfo', JSON.stringify(data));
      // Optionally trigger an event to update global App state
      window.dispatchEvent(new Event('authChange'));
      navigate('/'); 
    } catch (error) {
      setErrorMsg(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Grid style={{ width: '100%' }}>
        <Column lg={{ span: 4, offset: 6 }} md={6} sm={4}>
          <Tile style={{ backgroundColor: '#262626', borderTop: '4px solid #0f62fe', padding: '2.5rem' }}>
            <h2 style={{ marginBottom: '0.5rem', color: '#ffffff' }}>Sign In</h2>
            <p style={{ color: '#c6c6c6', marginBottom: '2rem' }}>Access your DeFi portfolio</p>
            
            {errorMsg && (
              <InlineNotification
                kind="error"
                title="Login Failed"
                subtitle={errorMsg}
                style={{ marginBottom: '1rem', width: '100%' }}
              />
            )}
            <TextInput 
              id="email" 
              labelText="Email Address" 
              placeholder="Enter your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ marginBottom: '1.5rem' }}
              theme="g100"
            />
            <PasswordInput 
              id="password" 
              labelText="Password" 
              placeholder="Enter your password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ marginBottom: '2rem' }}
              theme="g100"
            />
            <Button onClick={handleLogin} disabled={loading} style={{ width: '100%', marginBottom: '1.5rem' }}>
              {loading ? 'Logging in...' : 'Login Now'}
            </Button>
            <p style={{ color: '#c6c6c6', textAlign: 'center' }}>
              Don't have an account? <Link to="/register" style={{ color: '#4589ff', textDecoration: 'none' }}>Register here</Link>
            </p>
          </Tile>
        </Column>
      </Grid>
    </div>
  );
};

export default Login;
