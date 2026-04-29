import React, { useState } from 'react';
import { Grid, Column, Tile, TextInput, PasswordInput, Button, InlineNotification } from '@carbon/react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const connectMetaMask = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWalletAddress(accounts[0]);
      } catch (error) {
        console.error("MetaMask connection failed", error);
      }
    } else {
      alert("MetaMask is not installed in your browser. Please install the MetaMask extension!");
      window.open('https://metamask.io/download/', '_blank');
    }
  };

  const handleRegister = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      
      const config = {
        headers: {
          'Content-Type': 'application/json',
        },
      };

      const { data } = await axios.post(
        'http://localhost:8080/api/auth/register',
        { name, email, password, walletAddress },
        config
      );

      // Successfully registered, store token and redirect
      localStorage.setItem('userInfo', JSON.stringify(data));
      navigate('/'); // Redirect to dashboard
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
    <Grid style={{ marginTop: '5rem', justifyContent: 'center' }}>
      <Column lg={6} md={6} sm={4}>
        <Tile>
          <h2 style={{ marginBottom: '1.5rem' }}>Create an Account</h2>
          {errorMsg && (
            <InlineNotification
              kind="error"
              title="Registration Failed"
              subtitle={errorMsg}
              style={{ marginBottom: '1rem', width: '100%' }}
            />
          )}
          <TextInput 
            id="name" 
            labelText="Full Name" 
            placeholder="Enter your full name" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ marginBottom: '1rem' }}
          />
          <TextInput 
            id="email" 
            labelText="Email Address" 
            placeholder="Enter your email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ marginBottom: '1rem' }}
          />
          <PasswordInput 
            id="password" 
            labelText="Password" 
            placeholder="Create a password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ marginBottom: '1rem' }}
          />
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'flex-end' }}>
            <TextInput 
              id="wallet" 
              labelText="Wallet Address" 
              placeholder="0x..." 
              value={walletAddress}
              readOnly
              style={{ flex: 1 }}
            />
            <Button kind="secondary" onClick={connectMetaMask}>Connect MetaMask</Button>
          </div>
          <Button onClick={handleRegister} disabled={loading} style={{ width: '100%', marginBottom: '1rem' }}>
            {loading ? 'Registering...' : 'Register'}
          </Button>
          <p>Already have an account? <Link to="/login">Login here</Link></p>
        </Tile>
      </Column>
    </Grid>
  );
};

export default Register;
