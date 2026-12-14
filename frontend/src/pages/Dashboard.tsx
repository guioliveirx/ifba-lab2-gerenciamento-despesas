import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { LogOut, Pencil, Plus, Trash2, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import ExcluirDialog from '@/components/ExcluirDialog';
import LancamentoDialog from '@/components/LancamentoDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { api } from '@/lib/api';
import { formatarData, formatarMoeda, hoje } from '@/lib/formatacao';
import type { DadosLancamento, Lancamento, Resumo, Usuario } from '@/types';

interface Props {
  readonly usuario: Usuario;
  readonly onSair: () => void;
}

function Dashboard({ usuario, onSair }: Props) {
  const [mes, setMes] = useState(hoje().slice(0, 7));
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Lancamento | null>(null);
  const [excluindo, setExcluindo] = useState<Lancamento | null>(null);

  const carregar = useCallback(async () => {
    try {
      const tipo = filtroTipo === 'todos' ? undefined : filtroTipo;

      const [lista, resumoMes] = await Promise.all([
        api.get<Lancamento[]>('/lancamentos', { params: { mes, tipo } }),
        api.get<Resumo>('/resumo', { params: { mes } }),
      ]);

      setLancamentos(lista.data);
      setResumo(resumoMes.data);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }, [mes, filtroTipo]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function abrirNovo() {
    setEditando(null);
    setModalAberto(true);
  }

  function abrirEdicao(lancamento: Lancamento) {
    setEditando(lancamento);
    setModalAberto(true);
  }

  async function salvar(dados: DadosLancamento) {
    try {
      if (editando) {
        await api.put(`/lancamentos/${editando.id}`, dados);
        toast.success('Lançamento atualizado.');
      } else {
        await api.post('/lancamentos', dados);
        toast.success('Lançamento adicionado.');
      }
      setModalAberto(false);
      await carregar();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  async function excluir() {
    if (!excluindo) return;

    try {
      await api.delete(`/lancamentos/${excluindo.id}`);
      toast.success('Lançamento excluído.');
      await carregar();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2 font-semibold">
            <Wallet className="size-5" />
            Controle Financeiro
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Olá, {usuario.nome}</span>
            <Button variant="outline" size="sm" onClick={onSair}>
              <LogOut />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6">
        <div className="flex flex-wrap items-center gap-3">
          <Input type="month" value={mes} onChange={(e) => setMes(e.target.value)} className="w-44" />

          <Select value={filtroTipo} onValueChange={setFiltroTipo}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="provento">Proventos</SelectItem>
              <SelectItem value="despesa">Despesas</SelectItem>
            </SelectContent>
          </Select>

          <Button className="ml-auto" onClick={abrirNovo}>
            <Plus />
            Novo lançamento
          </Button>
        </div>

        {resumo && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Proventos</CardTitle>
                <TrendingUp className="size-4 text-emerald-600" />
              </CardHeader>
              <CardContent className="text-2xl font-semibold text-emerald-600">
                {formatarMoeda(resumo.proventos)}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Despesas</CardTitle>
                <TrendingDown className="size-4 text-red-600" />
              </CardHeader>
              <CardContent className="text-2xl font-semibold text-red-600">
                {formatarMoeda(resumo.despesas)}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Saldo</CardTitle>
                <Wallet className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent
                className={`text-2xl font-semibold ${resumo.saldo < 0 ? 'text-red-600' : 'text-emerald-600'}`}
              >
                {formatarMoeda(resumo.saldo)}
              </CardContent>
            </Card>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Lançamentos</CardTitle>
          </CardHeader>
          <CardContent>
            {lancamentos.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Nenhum lançamento neste mês.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="w-24" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lancamentos.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell>{formatarData(l.data)}</TableCell>
                      <TableCell className="font-medium">{l.descricao}</TableCell>
                      <TableCell>{l.categoria}</TableCell>
                      <TableCell>
                        <Badge variant={l.tipo === 'provento' ? 'secondary' : 'outline'}>
                          {l.tipo === 'provento' ? 'Provento' : 'Despesa'}
                        </Badge>
                      </TableCell>
                      <TableCell
                        className={`text-right font-medium ${l.tipo === 'provento' ? 'text-emerald-600' : 'text-red-600'}`}
                      >
                        {l.tipo === 'despesa' && '- '}
                        {formatarMoeda(l.valor)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon-sm" onClick={() => abrirEdicao(l)}>
                            <Pencil />
                          </Button>
                          <Button variant="ghost" size="icon-sm" onClick={() => setExcluindo(l)}>
                            <Trash2 className="text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      <LancamentoDialog
        aberto={modalAberto}
        lancamento={editando}
        onFechar={() => setModalAberto(false)}
        onSalvar={salvar}
      />

      <ExcluirDialog lancamento={excluindo} onFechar={() => setExcluindo(null)} onConfirmar={excluir} />
    </div>
  );
}

export default Dashboard;
