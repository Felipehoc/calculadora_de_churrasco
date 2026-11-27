// src/components/SliderPorcentagens.tsx
import { useState } from 'react';
import { distribui } from '../utils/distribuicao';

// Campo numérico com texto local: permite apagar/digitar livremente (sem o "0" grudado)
// e só aplica o valor no estado quando há um número válido.
function CampoPorcentagem({
  valor,
  disabled,
  onCommit,
}: {
  valor: number;
  disabled: boolean;
  onCommit: (v: number) => void;
}) {
  const [texto, setTexto] = useState<string | null>(null); // null = não está editando

  return (
    <input
      type="number"
      className="campo campo-pequeno"
      inputMode="numeric"
      min={0}
      max={100}
      step={1}
      value={texto ?? String(Math.round(valor))}
      disabled={disabled}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const t = e.target.value;
        setTexto(t);
        if (t !== '' && !isNaN(Number(t))) onCommit(Number(t));
      }}
      onBlur={() => setTexto(null)}
    />
  );
}

type TipoCarne = 'bovina' | 'frango' | 'suina' | 'linguica';

interface CarneEstado {
  porcentagem: number;
  locked: boolean;
}

interface Props {
  carnesSelecionadas: TipoCarne[];
  estadoPorcentagens: Record<TipoCarne, CarneEstado>;
  setEstadoPorcentagens: (p: Record<TipoCarne, CarneEstado>) => void;
  pessoas: number;
  precos: Record<TipoCarne, number | undefined>;
  nivelApetite: 'leve' | 'medio' | 'pesado';
  avancar: () => void;
  voltar: () => void;
}

const nomesCarnes: Record<TipoCarne, string> = {
  bovina: 'Carne Bovina',
  frango: 'Frango',
  suina: 'Carne Suína',
  linguica: 'Linguiça',
};

const gramasPorPessoaMap = {
  leve: 300,
  medio: 400,
  pesado: 500,
};

export default function SliderComLock({
  carnesSelecionadas,
  estadoPorcentagens,
  setEstadoPorcentagens,
  pessoas,
  precos,
  nivelApetite,
  avancar,
  voltar,
}: Props) {
  const totalPorPessoa = gramasPorPessoaMap[nivelApetite];

  const somaLocked = carnesSelecionadas.reduce(
    (acc, tipo) => acc + (estadoPorcentagens[tipo]?.locked ? estadoPorcentagens[tipo].porcentagem : 0),
    0
  );

  const onChangeValor = (tipoAlterado: TipoCarne, valorDigitado: number) => {
    if (estadoPorcentagens[tipoAlterado].locked) return;

    const desbloqueados = carnesSelecionadas.filter(
      (t) => !estadoPorcentagens[t].locked && t !== tipoAlterado
    );
    // máximo possível: o que sobra depois das carnes travadas (e inteiro)
    const maximo = 100 - somaLocked;
    const novoValor =
      desbloqueados.length === 0
        ? maximo
        : Math.min(maximo, Math.max(0, Math.round(valorDigitado) || 0));

    const restante = maximo - novoValor;
    const pesos = desbloqueados.map((t) => estadoPorcentagens[t].porcentagem);
    const novos = distribui(restante, pesos);

    const novosEstado = { ...estadoPorcentagens, [tipoAlterado]: { porcentagem: novoValor, locked: false } };
    desbloqueados.forEach((t, i) => {
      novosEstado[t] = { porcentagem: novos[i], locked: false };
    });

    setEstadoPorcentagens(novosEstado);
  };

  const onToggleLock = (tipo: TipoCarne) => {
    const atual = estadoPorcentagens[tipo];
    setEstadoPorcentagens({ ...estadoPorcentagens, [tipo]: { ...atual, locked: !atual.locked } });
  };

  return (
    <div className="tema-card">
      <h2>Distribua as carnes</h2>

      {carnesSelecionadas.map((tipo) => {
        const { porcentagem, locked } = estadoPorcentagens[tipo] || {
          porcentagem: 0,
          locked: false,
        };
        const kg = (porcentagem / 100) * (totalPorPessoa / 1000) * pessoas;
        const preco = precos[tipo] ?? 0;
        const custo = preco * kg;

        return (
          <div key={tipo} className="bloco">
            <div className="cartao-carne-topo">
              <span>{nomesCarnes[tipo]}</span>
              <label className="fixar">
                {locked ? 'FIXADO' : 'FIXAR'}
                <input
                  type="checkbox"
                  checked={locked}
                  onChange={() => onToggleLock(tipo)}
                  title={locked ? 'Destravar' : 'Travar'}
                />
              </label>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={porcentagem}
              disabled={locked}
              onChange={(e) => onChangeValor(tipo, Number(e.target.value))}
            />

            <div className="linha-pct-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <CampoPorcentagem
                  valor={porcentagem}
                  disabled={locked}
                  onCommit={(v) => onChangeValor(tipo, v)}
                />
                <span className="unidade">%</span>
              </div>
              <p className="texto-mudo" style={{ margin: 0 }}>
                {kg.toFixed(2).replace('.', ',')} kg — R$ {custo.toFixed(2).replace('.', ',')}
              </p>
            </div>
          </div>
        );
      })}

      <p className="total-linha">
        Total:{' '}
        {carnesSelecionadas
          .reduce((acc, tipo) => acc + (estadoPorcentagens[tipo]?.porcentagem ?? 0), 0)
          .toFixed(0)}
        %
      </p>

      <div className="botoes">
        <button className="btn btn-sec" onClick={voltar}>Voltar</button>
        <button
          className="btn btn-brasa"
          onClick={avancar}
        >
          Próximo
        </button>
      </div>
    </div>
  );
}
