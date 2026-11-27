// Distribui `total` (inteiro) proporcionalmente aos `pesos`, retornando apenas inteiros
// cuja soma é exatamente `total` (método do maior resto).
export function distribui(total: number, pesos: number[]): number[] {
  if (pesos.length === 0) return [];
  const somaPesos = pesos.reduce((a, b) => a + b, 0);
  const brutos = pesos.map((p) => (somaPesos === 0 ? total / pesos.length : (p / somaPesos) * total));
  const base = brutos.map(Math.floor);
  let faltam = total - base.reduce((a, b) => a + b, 0);
  const ordem = brutos
    .map((v, i) => ({ i, resto: v - Math.floor(v) }))
    .sort((a, b) => b.resto - a.resto);
  for (let k = 0; faltam > 0; k = (k + 1) % ordem.length, faltam--) {
    base[ordem[k].i] += 1;
  }
  return base;
}
