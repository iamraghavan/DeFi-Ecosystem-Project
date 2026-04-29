import React, { useState } from 'react';
import { Grid, Column, Tile, TextInput, Button, InlineNotification } from '@carbon/react';
import { ethers } from 'ethers';
import axios from 'axios';
import contractConfig from '../contractConfig.json';
import MockTokenABI from '../MockToken.json';

const SendReceive = () => {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSend = async () => {
    if (!recipient || !ethers.isAddress(recipient)) {
      setErrorMsg("Please enter a valid recipient wallet address");
      return;
    }
    if (!amount || isNaN(amount) || amount <= 0) {
      setErrorMsg("Please enter a valid amount to send");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const tokenContract = new ethers.Contract(contractConfig.tokenAddress, MockTokenABI, signer);

      const parsedAmount = ethers.parseEther(amount.toString());
      
      // Perform the transfer on the blockchain
      const tx = await tokenContract.transfer(recipient, parsedAmount);
      const receipt = await tx.wait();

      // Log the transaction in our backend
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        await axios.post('http://localhost:8080/api/transactions', {
          type: 'send',
          amount: parseFloat(amount),
          token: 'EGS',
          txHash: receipt.hash,
          status: 'completed'
        }, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
      }

      setSuccessMsg(`Successfully sent ${amount} EGS to ${recipient.substring(0, 6)}...`);
      setAmount('');
      setRecipient('');
    } catch (error) {
      console.error(error);
      setErrorMsg("Transfer failed. Check your balance and MetaMask.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid style={{ marginTop: '2rem', justifyContent: 'center' }}>
      <Column lg={8} md={8} sm={4}>
        <Tile shadow>
          <h2 style={{ marginBottom: '1.5rem' }}>Send EGSCOIN</h2>
          <p style={{ marginBottom: '2rem', color: '#525252' }}>Transfer tokens directly to another wallet address.</p>
          
          {errorMsg && <InlineNotification kind="error" title="Error" subtitle={errorMsg} style={{ marginBottom: '1rem' }} />}
          {successMsg && <InlineNotification kind="success" title="Success" subtitle={successMsg} style={{ marginBottom: '1rem' }} />}

          <TextInput 
            id="recipient-address" 
            labelText="Recipient Wallet Address" 
            placeholder="0x..." 
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            style={{ marginBottom: '1.5rem' }}
          />

          <TextInput 
            id="send-amount" 
            labelText="Amount (EGS)" 
            placeholder="0.00" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ marginBottom: '2rem' }}
          />

          <Button onClick={handleSend} disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Processing Transfer...' : 'Send Now'}
          </Button>
        </Tile>
      </Column>
    </Grid>
  );
};

export default SendReceive;
