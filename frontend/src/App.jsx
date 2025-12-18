import { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import BookmarkList from './components/BookmarkList';
import './App.css';

function App() {
  const [token, setToken] = useState(null);

  useEffect(() => {
    // Check if token exists in localStorage on load
    const savedToken = localStorage.getItem('jwtToken');
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  const handleLogin = (newToken) => {
    setToken(newToken);
    localStorage.setItem('jwtToken', newToken);
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('jwtToken');
  };

  return (
    <div className="App">
      <header style={{ backgroundColor: '#282c34', padding: '20px', color: 'white', textAlign: 'center' }}>
        <h1>Bookmark Manager</h1>
      </header>
      <main>
        {!token ? (
          <LoginPage onLogin={handleLogin} />
        ) : (
          <BookmarkList onLogout={handleLogout} />
        )}
      </main>
    </div>
  );
}

export default App;
