import { useState } from 'react';
import { api } from '../lib/api';

export function useAuth() {
  const [token, setToken] = useState<string>(() => localStorage.getItem('risk-token') || '');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [message, setMessage] = useState('');

  const doLogin = async () => {
    try {
      const result = await api<{ token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      localStorage.setItem('risk-token', result.token);
      setToken(result.token);
      setMessage('');
    } catch {
      setMessage('Usuário ou senha inválidos.');
    }
  };

  const logout = () => {
    localStorage.removeItem('risk-token');
    setToken('');
  };

  return {
    token,
    username,
    setUsername,
    password,
    setPassword,
    message,
    doLogin,
    logout,
  };
}