// src/components/Precos.tsx

import React, { useState } from 'react';

type TipoCarne = 'bovina' | 'frango' | 'suina' | 'linguica';

interface Props {
  carnesSelecionadas: TipoCarne[];
  precos: Record<TipoCarne, number | undefined>;
  setPrecos: React.Dispatch<React.SetStateAction<Record<TipoCarne, number | undefined>>>;
  avancar: () => void;
  voltar: () => void;
}

const nomesCarnes: Record<TipoCarne, string> = {
  bovina: 'Carne Bovina',
  frango: 'Frango',
  suina: 'Carne Suína',
  linguica: 'Linguiça',
};

export default function Precos({ carnesSelecionadas, precos, setPrecos, avancar, voltar }: Props) {
  const [inputs, setInputs] = useState<Partial<Record<TipoCarne, string>>>(() => {
    const iniciais: Partial<Record<TipoCarne, string>> = {};
    carnesSelecionadas.forEach((tipo) => {
      iniciais[tipo] = precos[tipo]?.toString().replace('.', ',') || '';
    });
    return iniciais;
  });

  const paraNumero = (texto: string) => Number(texto.replace(',', '.'));

  // Atualiza o preço no estado a cada digitação válida, assim o botão acende assim que tudo está preenchido
  const handleChange = (tipo: TipoCarne, valor: string) => {
    // permite números com vírgula ou ponto
    if (!/^\d*[,.]?\d*$/.test(valor)) return;
    setInputs((prev) => ({ ...prev, [tipo]: valor }));

    const numero = paraNumero(valor);
    setPrecos((prev) => {
      const copy = { ...prev };
      if (valor === '' || isNaN(numero) || numero <= 0) delete copy[tipo];
      else copy[tipo] = numero;
      return copy;
    });
  };

  // Ao sair do campo, normaliza o texto (ou limpa se for inválido)
  const handleBlur = (tipo: TipoCarne) => {
    const numero = paraNumero(inputs[tipo] ?? '');
    setInputs((prev) => ({
      ...prev,
      [tipo]: isNaN(numero) || numero <= 0 ? '' : numero.toString().replace('.', ','),
    }));
  };

  const podeAvancar = carnesSelecionadas.every(
    (tipo) => precos[tipo] !== undefined && precos[tipo]! > 0
  );

  return (
    <div className="tema-card">
      <h2>Preço médio do kg</h2>

      {carnesSelecionadas.map((tipo) => (
        <div key={tipo} className="bloco linha-preco">
          <label htmlFor={`preco-${tipo}`}>{nomesCarnes[tipo]}</label>
          <input
            id={`preco-${tipo}`}
            className="campo"
            type="text"
            inputMode="decimal"
            value={inputs[tipo] ?? ''}
            onChange={(e) => handleChange(tipo, e.target.value)}
            onBlur={() => handleBlur(tipo)}
            placeholder="Ex: 25,50"
          />
          <span className="unidade">R$</span>
        </div>
      ))}

      <div className="botoes">
        <button className="btn btn-sec" onClick={voltar}>Voltar</button>
        <button className="btn btn-brasa" onClick={avancar} disabled={!podeAvancar}>
          Próximo
        </button>
      </div>
    </div>
  );
}
