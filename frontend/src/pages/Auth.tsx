import { useState } from 'react';
import { toast } from 'sonner';
import { Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import type { Usuario } from '@/types';

interface Props {
  readonly onLogin: (token: string, usuario: Usuario) => void;
}

function Auth({ onLogin }: Props) {
  const [modo, setModo] = useState<'login' | 'cadastro'>('login');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const cadastro = modo === 'cadastro';

  function trocarModo() {
    setModo(cadastro ? 'login' : 'cadastro');
    setSenha('');
  }

  async function enviar(e: React.SubmitEvent) {
    e.preventDefault();
    setCarregando(true);

    try {
      if (cadastro) {
        await api.post('/cadastro', { nome, email, senha });
        setModo('login');
        setSenha('');
        toast.success('Cadastro realizado! Agora faça o login.');
      } else {
        const { data } = await api.post<{ token: string; usuario: Usuario }>('/login', { email, senha });
        onLogin(data.token, data.usuario);
      }
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Wallet className="size-5" />
          </div>
          <CardTitle className="text-xl">{cadastro ? 'Criar conta' : 'Controle Financeiro'}</CardTitle>
          <CardDescription>
            {cadastro ? 'Preencha os dados para se cadastrar' : 'Entre com seu e-mail e senha'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={enviar} className="flex flex-col gap-4">
            {cadastro && (
              <div className="grid gap-2">
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="senha">Senha</Label>
              <Input
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                minLength={cadastro ? 6 : undefined}
                required
              />
            </div>

            <Button type="submit" disabled={carregando}>
              {cadastro ? 'Cadastrar' : 'Entrar'}
            </Button>

            <Button type="button" variant="link" onClick={trocarModo}>
              {cadastro ? 'Já tem conta? Entrar' : 'Não tem conta? Cadastre-se'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default Auth;
