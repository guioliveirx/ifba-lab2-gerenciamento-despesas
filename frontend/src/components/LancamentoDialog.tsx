import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { hoje } from '@/lib/formatacao';
import type { DadosLancamento, Lancamento, Tipo } from '@/types';

interface Props {
  readonly aberto: boolean;
  readonly lancamento: Lancamento | null;
  readonly onFechar: () => void;
  readonly onSalvar: (dados: DadosLancamento) => Promise<void>;
}

const CATEGORIAS = ['Alimentação', 'Transporte', 'Moradia', 'Saúde', 'Lazer', 'Educação', 'Salário', 'Bolsa', 'Serviços', 'Outros'];

function LancamentoDialog({ aberto, lancamento, onFechar, onSalvar }: Props) {
  return (
    <Dialog open={aberto} onOpenChange={(open) => !open && onFechar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{lancamento ? 'Editar lançamento' : 'Novo lançamento'}</DialogTitle>
          <DialogDescription>Informe os dados da despesa ou do provento.</DialogDescription>
        </DialogHeader>

        <Formulario lancamento={lancamento} onSalvar={onSalvar} />
      </DialogContent>
    </Dialog>
  );
}

interface FormularioProps {
  readonly lancamento: Lancamento | null;
  readonly onSalvar: (dados: DadosLancamento) => Promise<void>;
}

function Formulario({ lancamento, onSalvar }: FormularioProps) {
  const [descricao, setDescricao] = useState(lancamento?.descricao ?? '');
  const [tipo, setTipo] = useState<Tipo>(lancamento?.tipo ?? 'despesa');
  const [valor, setValor] = useState(lancamento ? String(lancamento.valor) : '');
  const [categoria, setCategoria] = useState(lancamento?.categoria ?? '');
  const [data, setData] = useState(lancamento?.data ?? hoje());
  const [salvando, setSalvando] = useState(false);

  async function enviar(e: React.SubmitEvent) {
    e.preventDefault();
    setSalvando(true);
    await onSalvar({ descricao, tipo, valor: Number(valor), categoria, data });
    setSalvando(false);
  }

  return (
    <form onSubmit={enviar} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="descricao">Descrição</Label>
        <Input id="descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label>Tipo</Label>
          <Select value={tipo} onValueChange={(valor) => setTipo(valor as Tipo)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="despesa">Despesa</SelectItem>
              <SelectItem value="provento">Provento</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="valor">Valor (R$)</Label>
          <Input
            id="valor"
            type="number"
            step="0.01"
            min="0.01"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="categoria">Categoria</Label>
          <Input
            id="categoria"
            list="categorias"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            required
          />
          <datalist id="categorias">
            {CATEGORIAS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="data">Data</Label>
          <Input id="data" type="date" value={data} onChange={(e) => setData(e.target.value)} required />
        </div>
      </div>

      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Cancelar
          </Button>
        </DialogClose>
        <Button type="submit" disabled={salvando}>
          {lancamento ? 'Salvar alterações' : 'Adicionar'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default LancamentoDialog;
