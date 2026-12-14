export type Tipo = 'despesa' | 'provento';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
}

export interface Lancamento {
  id: number;
  descricao: string;
  tipo: Tipo;
  valor: number;
  categoria: string;
  data: string;
  usuarioId: number;
}

export type DadosLancamento = Omit<Lancamento, 'id' | 'usuarioId'>;

export interface Resumo {
  mes: string;
  proventos: number;
  despesas: number;
  saldo: number;
}
