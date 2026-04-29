import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { Theme, Header, HeaderName, HeaderNavigation, HeaderMenuItem, HeaderGlobalBar, HeaderGlobalAction, Content } from '@carbon/react';
import { UserAvatar, Wallet, Sun, Moon } from '@carbon/icons-react';

import Dashboard from './pages/Dashboard';
import Staking from './pages/Staking';
import Swap from './pages/Swap';
import SendReceive from './pages/SendReceive';
import Transactions from './pages/Transactions';
import Login from './pages/Login';
import Register from './pages/Register';

import { ethers } from 'ethers';

// Protected Route Component
const ProtectedRoute = ({ children, userInfo, isLoading }) => {
  if (isLoading) return null; // Or a spinner
  if (!userInfo) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [walletBalance, setWalletBalance] = useState('0');
  const [userInfo, setUserInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTheme, setCurrentTheme] = useState('g100'); // 'g100' for dark, 'white' for light

  const toggleTheme = () => {
    setCurrentTheme(currentTheme === 'g100' ? 'white' : 'g100');
  };

  const loadUser = () => {
    const user = localStorage.getItem('userInfo');
    if (user) {
      const parsedUser = JSON.parse(user);
      setUserInfo(parsedUser);
      // We don't set walletConnected here anymore, 
      // the useEffect below will trigger connectWallet()
    } else {
      setUserInfo(null);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadUser();
    window.addEventListener('authChange', loadUser);
    return () => window.removeEventListener('authChange', loadUser);
  }, []);

  // Automatically connect MetaMask if user is logged in
  useEffect(() => {
    if (userInfo && window.ethereum) {
      connectWallet();
    }
  }, [userInfo]);

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    setUserInfo(null);
    setWalletConnected(false);
    setWalletAddress('');
    window.location.href = '/login';
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        // Automatically request MetaMask to switch to or add the Local Hardhat Network
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x7A69' }], // 31337 in hexadecimal
          });
        } catch (switchError) {
          // This error code indicates that the chain has not been added to MetaMask.
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: '0x7A69',
                  chainName: 'Hardhat Local Sandbox',
                  rpcUrls: ['http://127.0.0.1:8545'],
                  nativeCurrency: {
                    name: 'Ethereum',
                    symbol: 'ETH',
                    decimals: 18,
                  },
                },
              ],
            });
          } else {
            console.error(switchError);
          }
        }

        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const account = accounts[0];
        setWalletAddress(account);
        setWalletConnected(true);
        
        // Fetch balance using ethers
        const provider = new ethers.BrowserProvider(window.ethereum);
        const balance = await provider.getBalance(account);
        setWalletBalance(ethers.formatEther(balance));

        // Automatically prompt to add EGS to MetaMask
        try {
          await window.ethereum.request({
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
        } catch (addError) {
          console.log("Token add cancelled or failed");
        }
      } catch (error) {
        console.error("Wallet connection failed", error);
      }
    } else {
      alert("Please install MetaMask!");
    }
  };

  return (
    <Router>
      <Theme theme={currentTheme}>
        <div className={`app-container ${currentTheme}`}>
          <Header aria-label="DeFi App">
            <HeaderName as={Link} to="/" prefix="DeFi">
              Platform
            </HeaderName>
            {userInfo && (
              <HeaderNavigation aria-label="DeFi App Navigation">
                <HeaderMenuItem as={Link} to="/">Dashboard</HeaderMenuItem>
                <HeaderMenuItem as={Link} to="/staking">Staking</HeaderMenuItem>
                <HeaderMenuItem as={Link} to="/swap">Swap</HeaderMenuItem>
                <HeaderMenuItem as={Link} to="/send">Send</HeaderMenuItem>
                <HeaderMenuItem as={Link} to="/transactions">Transactions</HeaderMenuItem>
              </HeaderNavigation>
            )}
            <HeaderGlobalBar>
              <HeaderGlobalAction
                aria-label={currentTheme === 'g100' ? "Switch to Light Mode" : "Switch to Dark Mode"}
                tooltipAlignment="end"
                onClick={toggleTheme}
              >
                {currentTheme === 'g100' ? <Sun size={20} /> : <Moon size={20} />}
              </HeaderGlobalAction>

              <HeaderGlobalAction
                aria-label={walletConnected ? `Wallet: ${walletAddress.substring(0,6)}...` : "Connect Wallet"}
                tooltipAlignment="end"
                onClick={connectWallet}
              >
                <Wallet size={20} />
              </HeaderGlobalAction>
              
              {userInfo ? (
                <HeaderGlobalAction aria-label={`Logout (${userInfo.name})`} tooltipAlignment="end" onClick={handleLogout}>
                  <UserAvatar size={20} style={{ color: '#fa4d56' }} />
                </HeaderGlobalAction>
              ) : (
                <HeaderGlobalAction aria-label="Login" tooltipAlignment="end">
                  <Link to="/login" style={{ color: 'inherit' }}><UserAvatar size={20} /></Link>
                </HeaderGlobalAction>
              )}
            </HeaderGlobalBar>
          </Header>

          <Content>
            <Routes>
              <Route path="/" element={
                <ProtectedRoute userInfo={userInfo} isLoading={isLoading}>
                  <Dashboard walletAddress={walletAddress} walletBalance={walletBalance} theme={currentTheme} />
                </ProtectedRoute>
              } />
              <Route path="/staking" element={
                <ProtectedRoute userInfo={userInfo} isLoading={isLoading}>
                  <Staking theme={currentTheme} />
                </ProtectedRoute>
              } />
              <Route path="/swap" element={
                <ProtectedRoute userInfo={userInfo} isLoading={isLoading}>
                  <Swap theme={currentTheme} />
                </ProtectedRoute>
              } />
              <Route path="/send" element={
                <ProtectedRoute userInfo={userInfo} isLoading={isLoading}>
                  <SendReceive theme={currentTheme} />
                </ProtectedRoute>
              } />
              <Route path="/transactions" element={
                <ProtectedRoute userInfo={userInfo} isLoading={isLoading}>
                  <Transactions theme={currentTheme} />
                </ProtectedRoute>
              } />
              <Route path="/login" element={<Login theme={currentTheme} />} />
              <Route path="/register" element={<Register theme={currentTheme} />} />
            </Routes>
          </Content>
        </div>
      </Theme>
    </Router>
  );
}

export default App;
