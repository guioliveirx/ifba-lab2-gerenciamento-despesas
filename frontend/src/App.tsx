import { useState } from 'react';
import { Toaster } from '@/components/ui/sonner';
import Auth from '@/pages/Auth';
import Dashboard from '@/pages/Dashboard';
import type { Usuario } from '@/types';

function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const salvo = localStorage.getItem('usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  function entrar(token: string, usuario: Usuario) {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
    setUsuario(usuario);
  }

  function sair() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  return (
    <>
      {usuario ? <Dashboard usuario={usuario} onSair={sair} /> : <Auth onLogin={entrar} />}
      <Toaster richColors position="top-center" />
    </>
  );
}

export default App;
