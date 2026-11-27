// Persistência local (localStorage). Tudo em try/catch: modo privado ou storage cheio não podem quebrar o app.

const CHAVE = 'churrascometro:v1';
const CHAVE_MARCADOS = 'churrascometro:marcados:v1';

export function carregarJSON<T>(chave: string = CHAVE): Partial<T> {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return {};
    const dados = JSON.parse(bruto);
    return dados && typeof dados === 'object' ? (dados as Partial<T>) : {};
  } catch {
    return {};
  }
}

export function salvarJSON(valor: unknown, chave: string = CHAVE) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* ignora */
  }
}

export function carregarMarcados(): string[] {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_MARCADOS) ?? '[]');
    return Array.isArray(dados) ? dados.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function salvarMarcados(ids: string[]) {
  salvarJSON(ids, CHAVE_MARCADOS);
}

export function limparMarcados() {
  try {
    localStorage.removeItem(CHAVE_MARCADOS);
  } catch {
    /* ignora */
  }
}

export { CHAVE };
