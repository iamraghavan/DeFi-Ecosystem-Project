import React, { useState } from 'react';
import { Grid, Column, Tile, TextInput, Button, InlineNotification } from '@carbon/react';
import { ethers } from 'ethers';
import axios from 'axios';
import contractConfig from '../contractConfig.json';
import MockTokenABI from '../MockToken.json';

const Swap = ({ theme }) => {
  const [ethAmount, setEthAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isDark = theme === 'g100' || !theme;
  const bgColor = isDark ? '#262626' : '#ffffff';
  const inputBg = isDark ? '#393939' : '#f4f4f4';
  const textColor = isDark ? '#ffffff' : '#161616';
  const subTextColor = isDark ? '#c6c6c6' : '#525252';

  const handleSwap = async () => {
    if (!ethAmount || isNaN(ethAmount) || ethAmount <= 0) {
      setErrorMsg("Please enter a valid ETH amount");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const tokenContract = new ethers.Contract(contractConfig.tokenAddress, MockTokenABI, signer);
      
      const receiveAmount = (parseFloat(ethAmount) * 1000).toString();
      
      const mintTx = await tokenContract.mint(signer.address, ethers.parseEther(receiveAmount));
      const receipt = await mintTx.wait();

      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        await axios.post('http://localhost:8080/api/transactions', {
          type: 'swap',
          amount: parseFloat(receiveAmount),
          token: 'EGS',
          txHash: receipt.hash,
          status: 'completed'
        }, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
      }

      setSuccessMsg(`Successfully swapped ${ethAmount} ETH for ${receiveAmount} EGS!`);
      setEthAmount('');
    } catch (error) {
      setErrorMsg("Swap failed. Check MetaMask.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid style={{ marginTop: '5rem', justifyContent: 'center' }}>
      <Column lg={6} md={8} sm={4}>
        <Tile style={{ 
          backgroundColor: bgColor, 
          borderTop: '4px solid #8a3ffc', 
          padding: '2.5rem', 
          borderRadius: '8px',
          boxShadow: isDark ? 'none' : '0 4px 12px rgba(0,0,0,0.1)',
          border: isDark ? 'none' : '1px solid #e0e0e0'
        }}>
          <h2 style={{ marginBottom: '0.5rem', color: textColor }}>Swap Assets</h2>
          <p style={{ color: subTextColor, marginBottom: '2rem' }}>Exchange ETH for EGSCOIN instantly.</p>

          {errorMsg && <InlineNotification kind="error" title="Error" subtitle={errorMsg} style={{ marginBottom: '1rem' }} />}
          {successMsg && <InlineNotification kind="success" title="Success" subtitle={successMsg} style={{ marginBottom: '1rem' }} />}

          <div style={{ backgroundColor: inputBg, padding: '1.5rem', borderRadius: '8px', marginBottom: '1rem' }}>
            <p style={{ color: subTextColor, fontSize: '12px' }}>You Pay</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
              <input 
                type="number" 
                placeholder="0.0" 
                value={ethAmount}
                onChange={(e) => setEthAmount(e.target.value)}
                style={{ 
                  backgroundColor: 'transparent', 
                  border: 'none', 
                  color: textColor, 
                  fontSize: '2rem', 
                  outline: 'none', 
                  width: '70%',
                  fontWeight: 'bold'
                }}
              />
              <span style={{ color: textColor, fontWeight: 600, fontSize: '1.2rem' }}>ETH</span>
            </div>
          </div>

          <div style={{ textAlign: 'center', margin: '-0.5rem 0 0.5rem 0', position: 'relative', zIndex: 10 }}>
            <div style={{ 
              backgroundColor: inputBg, 
              width: '40px', 
              height: '40px', 
              borderRadius: '50%', 
              margin: '0 auto', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              border: `4px solid ${bgColor}`,
              color: subTextColor
            }}>
              ↓
            </div>
          </div>

          <div style={{ backgroundColor: inputBg, padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
            <p style={{ color: subTextColor, fontSize: '12px' }}>You Receive (Est.)</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
              <h2 style={{ color: textColor, fontWeight: 'bold' }}>
                {ethAmount ? (parseFloat(ethAmount) * 1000).toFixed(2) : '0.00'}
              </h2>
              <span style={{ color: textColor, fontWeight: 600, fontSize: '1.2rem' }}>EGS</span>
            </div>
          </div>

          <Button 
            onClick={handleSwap} 
            disabled={loading} 
            style={{ width: '100%', height: '4rem', fontSize: '1.2rem', borderRadius: '4px' }}
          >
            {loading ? 'Executing Swap...' : 'Swap Tokens Now'}
          </Button>

          <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: isDark ? '#333333' : '#f4f4f4', borderRadius: '4px' }}>
            <p style={{ fontSize: '12px', color: subTextColor, display: 'flex', justifyContent: 'space-between' }}>
              <span>Exchange Rate</span>
              <span style={{ color: textColor }}>1 ETH = 1,000 EGS</span>
            </p>
            <p style={{ fontSize: '12px', color: subTextColor, display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
              <span>Slippage Tolerance</span>
              <span style={{ color: textColor }}>0.5%</span>
            </p>
          </div>
        </Tile>
      </Column>
    </Grid>
  );
};

export default Swap;
