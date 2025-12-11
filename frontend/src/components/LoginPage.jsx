import { useState } from 'react';
import apiClient from '../api/axios';

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Basic Auth requires base64 encoding of username:password
      const token = btoa(`${username}:${password}`);

      // Test the credentials by calling an API endpoint
      await apiClient.get('/bookmarks', {
        headers: {
          Authorization: `Basic ${token}`,
        },
      });

      // If successful, store the token (in memory or context for this session)
      // Note: For a real app, we might use a more secure way or rely on session cookies if the backend sets them.
      // Since we are using Basic Auth for this demo, we'll pass the token up.
      onLogin(token);
    } catch (err) {
      setError('Login failed. Please check your credentials.');
      console.error(err);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: 'auto', padding: '20px' }}>
      <h2>Login</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '10px' }}>
          <label>Username: </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ width: '100%', padding: '8px' }}
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Password: </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '8px' }}
          />
        </div>
        <button type="submit" style={{ padding: '10px 20px' }}>Login</button>
      </form>
    </div>
  );
}

export default LoginPage;
