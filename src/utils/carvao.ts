export const gramasPorPessoaMapCarvao = {
  leve: 300,
  medio: 400,
  pesado: 500,
};

// Regra prática:
// 1) Demanda por carne e tempo: carneKg * (0,4 + 0,15 * horas) -> 4h = 1 kg de carvão por kg de carne
// 2) Piso físico do braseiro: 1,5 kg (cama inicial de brasa) + 0,4 kg por hora de fogo aceso
// Usa o maior entre os dois, arredondando para 0,1 kg.
export function calculaCarvao(carneKg: number, horas: number) {
  if (carneKg <= 0) return { bruto: 0, kg: 0, sacos5kg: 0 };
  const porCarne = carneKg * (0.4 + 0.15 * horas);
  const pisoBraseiro = 1.5 + 0.4 * horas;
  const bruto = Math.max(porCarne, pisoBraseiro);
  const kg = Math.round(bruto * 10) / 10;
  return { bruto, kg, sacos5kg: Math.max(1, Math.ceil(kg / 5)) };
}
