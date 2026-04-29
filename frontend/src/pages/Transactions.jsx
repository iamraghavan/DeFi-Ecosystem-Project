import React, { useState, useEffect } from 'react';
import { Grid, Column, Tile, TextInput, Select, SelectItem, Button } from '@carbon/react';
import axios from 'axios';

const Transactions = ({ theme }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    const fetchTransactions = async () => {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo && userInfo.token) {
        try {
          const { data } = await axios.get('http://localhost:8080/api/transactions', {
            headers: { Authorization: `Bearer ${userInfo.token}` }
          });
          setTransactions(data);
        } catch (error) {
          console.error("Error fetching transactions", error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.txHash.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          tx.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || tx.type === filterType;
    return matchesSearch && matchesType;
  });

  const isDark = theme === 'g100' || !theme; // Default to dark if theme is missing

  return (
    <Grid style={{ marginTop: '2rem', paddingBottom: '3rem' }}>
      <Column lg={16} md={8} sm={4}>
        <h1 style={{ marginBottom: '0.5rem', color: isDark ? '#ffffff' : '#161616' }}>Transaction Ledger</h1>
        <p style={{ color: isDark ? '#c6c6c6' : '#525252', marginBottom: '2rem' }}>Full history of all blockchain activities linked to your account.</p>
      </Column>
      
      {/* Filtering Options */}
      <Column lg={16} md={8} sm={4} style={{ marginBottom: '1.5rem' }}>
        <Tile style={{ 
          backgroundColor: isDark ? '#161616' : '#f4f4f4', 
          display: 'flex', 
          gap: '1rem', 
          alignItems: 'flex-end', 
          flexWrap: 'wrap', 
          border: isDark ? '1px solid #393939' : '1px solid #e0e0e0',
          borderRadius: '4px'
        }}>
          <div style={{ flex: 2, minWidth: '250px' }}>
            <TextInput 
              id="search-tx"
              labelText="Search by Hash or Type"
              placeholder="Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              theme={isDark ? 'g100' : 'white'}
            />
          </div>
          <div style={{ flex: 1, minWidth: '150px' }}>
            <Select 
              id="filter-type" 
              labelText="Filter by Type" 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              theme={isDark ? 'g100' : 'white'}
            >
              <SelectItem value="all" text="All Types" />
              <SelectItem value="stake" text="Staking" />
              <SelectItem value="unstake" text="Unstaking" />
              <SelectItem value="swap" text="Swaps" />
              <SelectItem value="reward" text="Rewards" />
              <SelectItem value="send" text="Sent" />
              <SelectItem value="receive" text="Received" />
            </Select>
          </div>
          <Button kind="ghost" onClick={() => { setSearchTerm(''); setFilterType('all'); }} style={{ color: isDark ? '#4589ff' : '#0f62fe' }}>
            Clear Filters
          </Button>
        </Tile>
      </Column>

      <Column lg={16} md={8} sm={4}>
        <Tile style={{ 
          backgroundColor: isDark ? '#161616' : '#ffffff', 
          padding: '0', 
          overflow: 'hidden',
          border: isDark ? '1px solid #393939' : '1px solid #e0e0e0',
          borderRadius: '8px',
          boxShadow: isDark ? '0 4px 12px rgba(0,0,0,0.5)' : '0 4px 12px rgba(0,0,0,0.05)'
        }}>
          <div style={{ 
            padding: '1.5rem', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            backgroundColor: isDark ? '#262626' : '#f4f4f4',
            borderBottom: isDark ? '1px solid #393939' : '1px solid #e0e0e0'
          }}>
            <h3 style={{ color: isDark ? '#ffffff' : '#161616', fontWeight: 600 }}>Activity History</h3>
            <p style={{ color: isDark ? '#8d8d8d' : '#525252', fontSize: '13px' }}>Showing {filteredTransactions.length} records</p>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: isDark ? '#161616' : '#fafafa', textAlign: 'left' }}>
                  <th style={{ padding: '1.2rem 1rem', color: isDark ? '#8d8d8d' : '#525252', fontWeight: 600, fontSize: '12px', letterSpacing: '0.5px' }}>TYPE</th>
                  <th style={{ padding: '1.2rem 1rem', color: isDark ? '#8d8d8d' : '#525252', fontWeight: 600, fontSize: '12px', letterSpacing: '0.5px' }}>AMOUNT</th>
                  <th style={{ padding: '1.2rem 1rem', color: isDark ? '#8d8d8d' : '#525252', fontWeight: 600, fontSize: '12px', letterSpacing: '0.5px' }}>TOKEN</th>
                  <th style={{ padding: '1.2rem 1rem', color: isDark ? '#8d8d8d' : '#525252', fontWeight: 600, fontSize: '12px', letterSpacing: '0.5px' }}>BLOCKCHAIN HASH</th>
                  <th style={{ padding: '1.2rem 1rem', color: isDark ? '#8d8d8d' : '#525252', fontWeight: 600, fontSize: '12px', letterSpacing: '0.5px' }}>STATUS</th>
                  <th style={{ padding: '1.2rem 1rem', color: isDark ? '#8d8d8d' : '#525252', fontWeight: 600, fontSize: '12px', letterSpacing: '0.5px' }}>DATE</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length > 0 ? (
                  [...filteredTransactions].reverse().map((tx) => (
                    <tr key={tx._id} style={{ 
                      borderBottom: `1px solid ${isDark ? '#262626' : '#f4f4f4'}`, 
                      fontSize: '14px',
                      backgroundColor: isDark ? '#161616' : '#ffffff'
                    }}>
                      <td style={{ padding: '1.2rem 1rem' }}>
                        <span style={{ 
                          fontWeight: 600, 
                          color: tx.type === 'reward' ? '#f1c21b' : (tx.type === 'stake' ? '#4589ff' : (tx.type === 'swap' ? '#a64dff' : (isDark ? '#ffffff' : '#161616')))
                        }}>
                          {tx.type === 'reward' ? 'REWARD' : tx.type.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '1.2rem 1rem', color: isDark ? '#ffffff' : '#161616', fontWeight: 600 }}>{tx.amount}</td>
                      <td style={{ padding: '1.2rem 1rem', color: isDark ? '#ffffff' : '#161616' }}>{tx.token}</td>
                      <td style={{ padding: '1.2rem 1rem' }}>
                        <code style={{ 
                          fontSize: '11px', 
                          color: '#24a148', 
                          backgroundColor: isDark ? '#262626' : '#f4f4f4', 
                          padding: '4px 8px', 
                          borderRadius: '4px'
                        }}>
                          {tx.txHash ? `${tx.txHash.substring(0, 10)}...${tx.txHash.substring(tx.txHash.length - 4)}` : 'N/A'}
                        </code>
                      </td>
                      <td style={{ padding: '1.2rem 1rem' }}>
                        <span style={{ 
                          color: '#24a148',
                          backgroundColor: 'rgba(36, 161, 72, 0.1)',
                          padding: '4px 10px',
                          borderRadius: '16px',
                          fontSize: '11px',
                          fontWeight: 600
                        }}>
                          {tx.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '1.2rem 1rem', color: isDark ? '#8d8d8d' : '#525252' }}>
                        {new Date(tx.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr style={{ backgroundColor: isDark ? '#161616' : '#ffffff' }}>
                    <td colSpan="6" style={{ padding: '5rem 1rem', textAlign: 'center', color: isDark ? '#8d8d8d' : '#525252' }}>
                      {loading ? 'Fetching ledger...' : 'No transactions found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Tile>
      </Column>
    </Grid>
  );
};

export default Transactions;
