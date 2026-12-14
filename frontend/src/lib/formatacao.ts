export function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatarData(data: string) {
  return data.split('-').reverse().join('/');
}

export function hoje() {
  return new Date().toLocaleDateString('sv-SE');
}
