import React, { useState, useEffect } from 'react';
import { Grid, Column, Tile, TextInput, Button, Select, SelectItem, InlineNotification } from '@carbon/react';
import { ethers } from 'ethers';
import axios from 'axios';

import contractConfig from '../contractConfig.json';
import MockTokenABI from '../MockToken.json';
import DeFiStakingABI from '../DeFiStaking.json';

const Staking = () => {
  const [amount, setAmount] = useState('');
  const [stakedBalance, setStakedBalance] = useState('0');
  const [earnedRewards, setEarnedRewards] = useState('0');
  const [tokenBalance, setTokenBalance] = useState('0');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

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
        
        // Wait, the staking contract uses a private mapping for balances. 
        // We'll just show earned rewards for now since we didn't add a getter for staked balance.
      } catch (e) {
        console.log("Contract not deployed yet or error reading data.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadBlockchainData();
  }, []);

  const addTokenToMetaMask = async () => {
    if (!window.ethereum) {
      setErrorMsg("MetaMask not found!");
      return;
    }
    try {
      const wasAdded = await window.ethereum.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20',
          options: {
            address: contractConfig.tokenAddress,
            symbol: 'EGS',
            decimals: 18,
          },
        },
      });

      if (wasAdded) {
        setSuccessMsg("EGSCOIN was successfully added to your MetaMask!");
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("Could not add token to MetaMask. You can also add it manually using the address in contractConfig.json");
    }
  };

  const handleMint = async () => {
    if (!window.ethereum) return;
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const tokenContract = new ethers.Contract(contractConfig.tokenAddress, MockTokenABI, signer);
      
      // Mint 1000 EGSCOIN for testing
      const mintTx = await tokenContract.mint(signer.address, ethers.parseEther("1000"));
      const receipt = await mintTx.wait();
      
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        await axios.post('http://localhost:8080/api/transactions', {
          type: 'deposit',
          amount: 1000,
          token: 'EGS',
          txHash: receipt.hash,
          status: 'completed'
        }, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
      }

      setSuccessMsg("Successfully received 1,000 EGSCOIN!");
      loadBlockchainData();
    } catch (error) {
      console.error(error);
      setErrorMsg("Failed to mint free tokens.");
    } finally {
      setLoading(false);
    }
  };

  const handleStake = async () => {
    if (!amount || isNaN(amount) || amount <= 0) {
      setErrorMsg("Please enter a valid amount");
      return;
    }
    
    if (!window.ethereum || !contractConfig.stakingAddress) {
      setErrorMsg("Smart contract not deployed yet or MetaMask not connected!");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      const tokenContract = new ethers.Contract(contractConfig.tokenAddress, MockTokenABI, signer);
      const stakingContract = new ethers.Contract(contractConfig.stakingAddress, DeFiStakingABI, signer);

      const parsedAmount = ethers.parseEther(amount.toString());

      // Step 1: Approve Token
      const approveTx = await tokenContract.approve(contractConfig.stakingAddress, parsedAmount);
      await approveTx.wait();

      // Step 2: Stake Token
      const stakeTx = await stakingContract.stake(parsedAmount);
      const receipt = await stakeTx.wait();

      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        await axios.post('http://localhost:8080/api/transactions', {
          type: 'stake',
          amount: parseFloat(amount),
          token: 'EGS',
          txHash: receipt.hash,
          status: 'completed'
        }, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
      }

      setSuccessMsg(`Successfully staked ${amount} EGSCOIN!`);
      setAmount('');
      loadBlockchainData();

    } catch (error) {
      console.error(error);
      setErrorMsg("Staking failed. Check MetaMask.");
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!amount || isNaN(amount) || amount <= 0) {
      setErrorMsg("Please enter a valid amount to withdraw");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const stakingContract = new ethers.Contract(contractConfig.stakingAddress, DeFiStakingABI, signer);

      const parsedAmount = ethers.parseEther(amount.toString());
      const tx = await stakingContract.withdraw(parsedAmount);
      const receipt = await tx.wait();

      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        await axios.post('http://localhost:8080/api/transactions', {
          type: 'unstake',
          amount: parseFloat(amount),
          token: 'EGS',
          txHash: receipt.hash,
          status: 'completed'
        }, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
      }

      setSuccessMsg(`Successfully withdrew ${amount} EGSCOIN to your wallet!`);
      setAmount('');
      loadBlockchainData();
    } catch (error) {
      console.error(error);
      setErrorMsg("Withdrawal failed. Check if you have enough staked balance.");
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
        }, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
      }

      setSuccessMsg(`Successfully claimed ${earnedRewards} EGS in rewards!`);
      loadBlockchainData();
    } catch (error) {
      console.error(error);
      setErrorMsg("Reward claim failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid style={{ marginTop: '2rem', paddingBottom: '3rem' }}>
      <Column lg={16} md={8} sm={4}>
        <h1 style={{ marginBottom: '0.5rem', fontWeight: 600, color: '#ffffff' }}>Manage Staking</h1>
        <p style={{ color: '#c6c6c6', marginBottom: '2rem' }}>Lock your EGSCOIN to earn passive rewards over time.</p>
      </Column>
      
      <Column lg={8} md={8} sm={4}>
        <Tile style={{ backgroundColor: '#262626', borderTop: '4px solid #0f62fe' }}>
          <h3 style={{ marginBottom: '1.5rem', color: '#ffffff' }}>Stake / Withdraw</h3>
          
          {errorMsg && <InlineNotification kind="error" title="Error" subtitle={errorMsg} style={{ marginBottom: '1rem' }} />}
          {successMsg && <InlineNotification kind="success" title="Success" subtitle={successMsg} style={{ marginBottom: '1rem' }} />}

          <div style={{ marginBottom: '1.5rem' }}>
            <Select id="staking-plan" labelText="Select Staking Plan" defaultValue="30" theme="g100">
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
            theme="g100"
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

        <Tile style={{ marginTop: '1.5rem', backgroundColor: '#002d9c', color: '#ffffff' }}>
          <h4 style={{ marginBottom: '0.5rem' }}>💡 Staking Tip</h4>
          <p style={{ fontSize: '14px', color: '#e5f6ff' }}>
            Higher staking durations provide significantly better APY rewards. Rewards are calculated per block and updated every 10 seconds.
          </p>
        </Tile>
      </Column>
      
      <Column lg={8} md={8} sm={4}>
        <Tile style={{ backgroundColor: '#262626', borderTop: '4px solid #198038' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ color: '#ffffff' }}>Your Wallet</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {parseFloat(tokenBalance) <= 0 && (
                <Button kind="tertiary" size="sm" onClick={handleMint} disabled={loading}>
                  Get Free EGS
                </Button>
              )}
            </div>
          </div>
          <p style={{ color: '#c6c6c6' }}>EGSCOIN Balance:</p>
          <h2 style={{ color: '#ffffff', marginTop: '0.5rem' }}>{tokenBalance} EGS</h2>
          
          <hr style={{ margin: '2rem 0', borderColor: '#393939' }} />
          
          <h3 style={{ marginBottom: '1rem', color: '#ffffff' }}>Staked Assets</h3>
          <div style={{ backgroundColor: '#393939', padding: '1rem', borderRadius: '4px', marginBottom: '1rem' }}>
            <p style={{ color: '#c6c6c6', fontSize: '12px' }}>Currently Locked:</p>
            <h4 style={{ color: '#ffffff' }}>{stakedBalance} EGS</h4>
          </div>
          
          <div style={{ backgroundColor: '#393939', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
            <p style={{ color: '#c6c6c6', fontSize: '12px' }}>Claimable Rewards:</p>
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
