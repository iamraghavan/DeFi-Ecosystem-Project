import React, { useState, useEffect } from 'react';
import { Grid, Column, Tile, TextInput, Button, Select, SelectItem, InlineNotification } from '@carbon/react';
import { ethers } from 'ethers';
import axios from 'axios';

import contractConfig from '../contractConfig.json';
import MockTokenABI from '../MockToken.json';
import DeFiStakingABI from '../DeFiStaking.json';

const Staking = ({ theme }) => {
  const [amount, setAmount] = useState('');
  const [stakedBalance, setStakedBalance] = useState('0.00');
  const [tokenBalance, setTokenBalance] = useState('0.00');
  const [earnedRewards, setEarnedRewards] = useState('0.00');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isDark = theme === 'g100' || !theme;
  const bgColor = isDark ? '#262626' : '#ffffff';
  const textColor = isDark ? '#ffffff' : '#161616';
  const subTextColor = isDark ? '#c6c6c6' : '#525252';

  const loadBlockchainData = async () => {
    if (!window.ethereum || !contractConfig.stakingAddress) return;
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const stakingContract = new ethers.Contract(contractConfig.stakingAddress, DeFiStakingABI, signer);
      const tokenContract = new ethers.Contract(contractConfig.tokenAddress, MockTokenABI, signer);
      
      try {
        const earned = await stakingContract.earned(signer.address);
        setEarnedRewards(parseFloat(ethers.formatEther(earned)).toFixed(4));

        const staked = await stakingContract.balanceOf(signer.address);
        setStakedBalance(parseFloat(ethers.formatEther(staked)).toFixed(2));

        const bal = await tokenContract.balanceOf(signer.address);
        setTokenBalance(parseFloat(ethers.formatEther(bal)).toFixed(2));
      } catch (e) {
        console.log("Contract data read error.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadBlockchainData();
    const interval = setInterval(loadBlockchainData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleMint = async () => {
    if (!window.ethereum) return;
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const tokenContract = new ethers.Contract(contractConfig.tokenAddress, MockTokenABI, signer);
      
      const mintTx = await tokenContract.mint(signer.address, ethers.parseEther("1000"));
      const receipt = await mintTx.wait();
      
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        await axios.post('http://localhost:8080/api/transactions', {
          type: 'receive',
          amount: 1000,
          token: 'EGS',
          txHash: receipt.hash,
          status: 'completed'
        }, { headers: { Authorization: `Bearer ${userInfo.token}` } });
      }
      
      setSuccessMsg("1000 EGS added to your account!");
      loadBlockchainData();
    } catch (err) {
      setErrorMsg("Failed to get free tokens.");
    } finally {
      setLoading(false);
    }
  };

  const handleStake = async () => {
    if (!amount || isNaN(amount)) return;
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const stakingContract = new ethers.Contract(contractConfig.stakingAddress, DeFiStakingABI, signer);
      const tokenContract = new ethers.Contract(contractConfig.tokenAddress, MockTokenABI, signer);
      
      const amountWei = ethers.parseEther(amount);
      const approveTx = await tokenContract.approve(contractConfig.stakingAddress, amountWei);
      await approveTx.wait();
      
      const stakeTx = await stakingContract.stake(amountWei);
      const receipt = await stakeTx.wait();
      
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        await axios.post('http://localhost:8080/api/transactions', {
          type: 'stake',
          amount: parseFloat(amount),
          token: 'EGS',
          txHash: receipt.hash,
          status: 'completed'
        }, { headers: { Authorization: `Bearer ${userInfo.token}` } });
      }
      
      setSuccessMsg(`Successfully staked ${amount} EGS!`);
      setAmount('');
      loadBlockchainData();
    } catch (err) {
      setErrorMsg("Staking failed. Check balance.");
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!amount || isNaN(amount)) return;
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const stakingContract = new ethers.Contract(contractConfig.stakingAddress, DeFiStakingABI, signer);
      
      const withdrawTx = await stakingContract.withdraw(ethers.parseEther(amount));
      const receipt = await withdrawTx.wait();
      
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        await axios.post('http://localhost:8080/api/transactions', {
          type: 'unstake',
          amount: parseFloat(amount),
          token: 'EGS',
          txHash: receipt.hash,
          status: 'completed'
        }, { headers: { Authorization: `Bearer ${userInfo.token}` } });
      }
      
      setSuccessMsg(`Withdrawn ${amount} EGS!`);
      setAmount('');
      loadBlockchainData();
    } catch (err) {
      setErrorMsg("Withdrawal failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleClaimReward = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const stakingContract = new ethers.Contract(contractConfig.stakingAddress, DeFiStakingABI, signer);
      
      const tx = await stakingContract.getReward();
      const receipt = await tx.wait();
      
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        await axios.post('http://localhost:8080/api/transactions', {
          type: 'reward',
          amount: parseFloat(earnedRewards),
          token: 'EGS',
          txHash: receipt.hash,
          status: 'completed'
        }, { headers: { Authorization: `Bearer ${userInfo.token}` } });
      }
      
      setSuccessMsg("Rewards claimed successfully!");
      loadBlockchainData();
    } catch (err) {
      setErrorMsg("Claim failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid style={{ marginTop: '2rem', paddingBottom: '3rem' }}>
      <Column lg={16} md={8} sm={4}>
        <h1 style={{ marginBottom: '0.5rem', fontWeight: 600, color: textColor }}>Manage Staking</h1>
        <p style={{ color: subTextColor, marginBottom: '2rem' }}>Lock your EGSCOIN to earn passive rewards over time.</p>
      </Column>
      
      <Column lg={8} md={8} sm={4}>
        <Tile style={{ backgroundColor: bgColor, borderTop: '4px solid #0f62fe', border: isDark ? 'none' : '1px solid #e0e0e0', borderRadius: '4px' }}>
          <h3 style={{ marginBottom: '1.5rem', color: textColor }}>Stake / Withdraw</h3>
          
          {errorMsg && <InlineNotification kind="error" title="Error" subtitle={errorMsg} style={{ marginBottom: '1rem' }} />}
          {successMsg && <InlineNotification kind="success" title="Success" subtitle={successMsg} style={{ marginBottom: '1rem' }} />}

          <div style={{ marginBottom: '1.5rem' }}>
            <Select id="staking-plan" labelText="Select Staking Plan" defaultValue="30" theme={isDark ? "g100" : "white"}>
              <SelectItem value="30" text="30 Days (5% APY)" />
              <SelectItem value="90" text="90 Days (12% APY)" />
              <SelectItem value="180" text="180 Days (25% APY)" />
            </Select>
          </div>
          
          <TextInput 
            id="stake-amount" 
            labelText="Amount (EGSCOIN)" 
            placeholder="0.00" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            theme={isDark ? "g100" : "white"}
          />
          
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <Button onClick={handleStake} disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Processing...' : 'Stake Tokens'}
            </Button>
            <Button kind="secondary" onClick={handleWithdraw} disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Processing...' : 'Withdraw / Unstake'}
            </Button>
          </div>
        </Tile>

        <Tile style={{ marginTop: '1.5rem', backgroundColor: isDark ? '#002d9c' : '#edf5ff', color: isDark ? '#ffffff' : '#002d9c', borderRadius: '4px' }}>
          <h4 style={{ marginBottom: '0.5rem' }}>💡 Staking Tip</h4>
          <p style={{ fontSize: '14px', color: isDark ? '#e5f6ff' : '#0043ce' }}>
            Higher staking durations provide significantly better APY rewards. Rewards are calculated per block and updated every 10 seconds.
          </p>
        </Tile>
      </Column>
      
      <Column lg={8} md={8} sm={4}>
        <Tile style={{ backgroundColor: bgColor, borderTop: '4px solid #198038', border: isDark ? 'none' : '1px solid #e0e0e0', borderRadius: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ color: textColor }}>Your Wallet</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {parseFloat(tokenBalance) <= 0 && (
                <Button kind="tertiary" size="sm" onClick={handleMint} disabled={loading}>
                  Get Free EGS
                </Button>
              )}
            </div>
          </div>
          <p style={{ color: subTextColor }}>EGSCOIN Balance:</p>
          <h2 style={{ color: textColor, marginTop: '0.5rem' }}>{tokenBalance} EGS</h2>
          
          <hr style={{ margin: '2rem 0', borderColor: isDark ? '#393939' : '#e0e0e0' }} />
          
          <h3 style={{ marginBottom: '1rem', color: textColor }}>Staked Assets</h3>
          <div style={{ backgroundColor: isDark ? '#393939' : '#f4f4f4', padding: '1rem', borderRadius: '4px', marginBottom: '1rem' }}>
            <p style={{ color: subTextColor, fontSize: '12px' }}>Currently Locked:</p>
            <h4 style={{ color: textColor }}>{stakedBalance} EGS</h4>
          </div>
          
          <div style={{ backgroundColor: isDark ? '#393939' : '#f4f4f4', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
            <p style={{ color: subTextColor, fontSize: '12px' }}>Claimable Rewards:</p>
            <h4 style={{ color: '#24a148' }}>{earnedRewards} EGS</h4>
          </div>
          
          <Button kind="primary" size="lg" onClick={handleClaimReward} disabled={loading || parseFloat(earnedRewards) <= 0} style={{ width: '100%' }}>
             Claim All Rewards
          </Button>
        </Tile>
      </Column>
    </Grid>
  );
};

export default Staking;
