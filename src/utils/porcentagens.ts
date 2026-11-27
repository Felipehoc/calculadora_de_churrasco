import { distribui } from './distribuicao';

export type TipoCarne = 'bovina' | 'frango' | 'suina' | 'linguica';

export interface CarneEstado {
  porcentagem: number;
  locked: boolean;
}

// Pesos padrão para repartir entre as carnes escolhidas
const PESOS_PADRAO: Record<TipoCarne, number> = {
  bovina: 50,
  frango: 20,
  suina: 10,
  linguica: 20,
};

export function estadoZerado(): Record<TipoCarne, CarneEstado> {
  return {
    bovina: { porcentagem: 0, locked: false },
    frango: { porcentagem: 0, locked: false },
    suina: { porcentagem: 0, locked: false },
    linguica: { porcentagem: 0, locked: false },
  };
}

// Porcentagens iniciais sempre inteiras (múltiplos de 5%) e somando 100%.
// Quando carne bovina está entre as escolhidas, ela começa sempre com 50%
// (ou 100% se for a única) e os outros 50% são divididos entre as demais.
export function porcentagensIniciais(carnes: TipoCarne[]): Record<TipoCarne, CarneEstado> {
  const estado = estadoZerado();
  if (carnes.length === 0) return estado;

  let valores: number[];
  if (carnes.includes('bovina')) {
    const outras = carnes.filter((t) => t !== 'bovina');
    if (outras.length === 0) {
      valores = [100];
    } else {
      // Distribui 10 blocos de 5% (= 50%) entre as outras carnes
      const divisao = distribui(10, outras.map((t) => PESOS_PADRAO[t])).map((v) => v * 5);
      let i = 0;
      valores = carnes.map((t) => (t === 'bovina' ? 50 : divisao[i++]));
    }
  } else {
    // Distribui 20 blocos de 5% (= 100%) entre as carnes selecionadas
    valores = distribui(20, carnes.map((t) => PESOS_PADRAO[t])).map((v) => v * 5);
  }

  carnes.forEach((t, i) => {
    estado[t] = { porcentagem: valores[i], locked: false };
  });
  return estado;
}

// Garante que dados salvos no localStorage só sejam usados se forem inteiros e somarem 100
export function porcentagensValidas(
  carnes: TipoCarne[],
  estado: Record<TipoCarne, CarneEstado> | undefined
): boolean {
  if (!estado) return false;
  if (carnes.length === 0) return true;
  const valores = carnes.map((t) => estado[t]?.porcentagem);
  return (
    valores.every((v) => typeof v === 'number' && Number.isInteger(v) && v >= 0) &&
    valores.reduce((a, b) => a + b, 0) === 100
  );
}

