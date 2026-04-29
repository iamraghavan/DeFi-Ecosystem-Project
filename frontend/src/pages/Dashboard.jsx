import React, { useState, useEffect } from 'react';
import { Grid, Column, Tile, Section } from '@carbon/react';
import axios from 'axios';
import { ethers } from 'ethers';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import contractConfig from '../contractConfig.json';
import DeFiStakingABI from '../DeFiStaking.json';

const Dashboard = ({ walletAddress, walletBalance, theme }) => {
  const [transactions, setTransactions] = useState([]);
  const [activeStaking, setActiveStaking] = useState('0.00');
  const [totalRewards, setTotalRewards] = useState('0.00');

  const isDark = theme === 'g100' || !theme;
  const bgColor = isDark ? '#262626' : '#ffffff';
  const textColor = isDark ? '#ffffff' : '#161616';
  const subTextColor = isDark ? '#c6c6c6' : '#525252';

  useEffect(() => {
    // ... (fetch logic remains same)
  }, [walletAddress]);

  // Process data for the chart
  const chartData = transactions.slice(0, 7).reverse().map(tx => ({
    name: new Date(tx.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    amount: tx.amount
  }));

  const totalVolume = transactions.reduce((acc, tx) => acc + (tx.amount || 0), 0).toFixed(2);

  return (
    <Grid style={{ marginTop: '2rem', paddingBottom: '3rem' }}>
      <Column lg={16} md={8} sm={4}>
        <h1 style={{ marginBottom: '0.5rem', fontWeight: 600, color: textColor }}>Wealth Dashboard</h1>
        <p style={{ color: subTextColor, marginBottom: '2rem' }}>Real-time analytics for your EGSCOIN portfolio</p>
      </Column>
      
      {/* Analytics Tiles */}
      <Column lg={4} md={4} sm={4}>
        <Tile style={{ marginBottom: '1rem', borderTop: '4px solid #0f62fe', backgroundColor: bgColor }}>
          <h4 style={{ color: subTextColor }}>Total Balance</h4>
          <h2 style={{ marginTop: '1rem', color: isDark ? '#4589ff' : '#0f62fe', fontWeight: 'bold' }}>
            {walletAddress ? `${parseFloat(walletBalance).toFixed(4)} ETH` : '$0.00'}
          </h2>
        </Tile>
      </Column>
      <Column lg={4} md={4} sm={4}>
        <Tile style={{ marginBottom: '1rem', borderTop: '4px solid #198038', backgroundColor: bgColor }}>
          <h4 style={{ color: subTextColor }}>Active Staking</h4>
          <h2 style={{ marginTop: '1rem', color: '#24a148', fontWeight: 'bold' }}>{activeStaking} EGS</h2>
        </Tile>
      </Column>
      <Column lg={4} md={4} sm={4}>
        <Tile style={{ marginBottom: '1rem', borderTop: '4px solid #f1c21b', backgroundColor: bgColor }}>
          <h4 style={{ color: subTextColor }}>Total Rewards</h4>
          <h2 style={{ marginTop: '1rem', color: '#f1c21b', fontWeight: 'bold' }}>{totalRewards} EGS</h2>
        </Tile>
      </Column>
      <Column lg={4} md={4} sm={4}>
        <Tile style={{ marginBottom: '1rem', borderTop: '4px solid #8a3ffc', backgroundColor: bgColor }}>
          <h4 style={{ color: subTextColor }}>Trade Volume</h4>
          <h2 style={{ marginTop: '1rem', color: isDark ? '#a64dff' : '#8a3ffc', fontWeight: 'bold' }}>{totalVolume} EGS</h2>
        </Tile>
      </Column>

      {/* Main Chart Section */}
      <Column lg={10} md={8} sm={4} style={{ marginTop: '1rem' }}>
        <Tile style={{ backgroundColor: bgColor, height: '100%', border: isDark ? 'none' : '1px solid #e0e0e0' }}>
          <h3 style={{ marginBottom: '1.5rem', color: textColor }}>Activity Volume</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f62fe" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0f62fe" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#393939" : "#e0e0e0"} vertical={false} />
                <XAxis dataKey="name" stroke={subTextColor} />
                <YAxis stroke={subTextColor} />
                <Tooltip 
                  contentStyle={{ backgroundColor: isDark ? '#393939' : '#ffffff', border: 'none', borderRadius: '4px', color: textColor }}
                  itemStyle={{ color: textColor }}
                />
                <Area type="monotone" dataKey="amount" stroke="#0f62fe" fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Tile>
      </Column>

      {/* Security Tip Column */}
      <Column lg={6} md={8} sm={4} style={{ marginTop: '1rem' }}>
        <Tile style={{ backgroundColor: isDark ? '#002d9c' : '#edf5ff', color: isDark ? '#ffffff' : '#002d9c', height: '100%' }}>
          <h4 style={{ marginBottom: '1rem', fontWeight: 600 }}>🛡️ Blockchain Security</h4>
          <p style={{ lineHeight: '1.6', color: isDark ? '#e5f6ff' : '#0043ce' }}>
            Your assets are protected by end-to-end encryption. Each transaction is hashed with SHA-256 and stored on the immutable ledger.
          </p>
          <hr style={{ margin: '1.5rem 0', opacity: 0.2 }} />
          <p style={{ color: isDark ? '#e5f6ff' : '#0043ce', fontSize: '13px' }}>
            Wallet Address:<br/>
            <code style={{ fontSize: '11px', color: isDark ? '#a6daff' : '#002d9c' }}>{walletAddress}</code>
          </p>
        </Tile>
      </Column>
      
      {/* Transaction History Section */}
      <Column lg={16} md={8} sm={4} style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ color: textColor }}>Recent Activities</h3>
          <p style={{ color: subTextColor }}>Total Log: <strong>{transactions.length}</strong></p>
        </div>
        
        <Tile style={{ marginTop: '1rem', backgroundColor: bgColor, border: isDark ? 'none' : '1px solid #e0e0e0' }}>
          {transactions.length > 0 ? (
            <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
              {[...transactions].reverse().map((tx) => (
                <div key={tx._id} style={{ 
                  marginBottom: '1rem', 
                  padding: '1.2rem', 
                  backgroundColor: isDark ? '#393939' : '#f4f4f4', 
                  borderRadius: '4px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <p style={{ color: textColor, fontWeight: 600 }}>
                      {tx.type === 'reward' ? 'REWARD CLAIM' : tx.type.toUpperCase()}
                    </p>
                    <p style={{ fontSize: '11px', color: subTextColor, marginTop: '4px', wordBreak: 'break-all' }}>
                      Hash: <span style={{ color: '#24a148' }}>{tx.txHash}</span>
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ color: textColor, fontWeight: 600, fontSize: '1.1rem' }}>{tx.amount} EGS</p>
                    <p style={{ fontSize: '11px', color: subTextColor }}>{new Date(tx.createdAt).toLocaleTimeString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: subTextColor, textAlign: 'center', padding: '2rem' }}>No history available yet.</p>
          )}
        </Tile>
      </Column>
    </Grid>
  );
};

export default Dashboard;
