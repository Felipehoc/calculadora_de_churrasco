export const gramasPorPessoaMapCarvao = {
  leve: 300,
  medio: 400,
  pesado: 500,
};

// Regra prática: 0,4 kg de carvão por kg de carne + 0,15 kg por hora de churrasco
// (4h => 1 kg de carvão por kg de carne). Arredonda para o 0,1 kg mais próximo
// para que cada ajuste no slider reflita na quantidade; os sacos são arredondados para cima.
export function calculaCarvao(carneKg: number, horas: number) {
  const bruto = carneKg * (0.4 + 0.15 * horas);
  const kg = Math.round(bruto * 10) / 10;
  return { bruto, kg, sacos5kg: Math.max(1, Math.ceil(kg / 5)) };
}
