// src/components/Carvao.tsx
import { useState } from 'react';
import { calculaCarvao, formataDuracao, gramasPorPessoaMapCarvao } from '../utils/carvao';

interface Props {
  pessoas: number;
  nivelApetite: 'leve' | 'medio' | 'pesado';
  horas: number;
  setHoras: (h: number) => void;
  precoCarvao: number | undefined;
  setPrecoCarvao: (preco: number | undefined) => void;
  avancar: () => void;
  voltar: () => void;
}

export default function Carvao({
  pessoas,
  nivelApetite,
  horas,
  setHoras,
  precoCarvao,
  setPrecoCarvao,
  avancar,
  voltar,
}: Props) {
  const carneKg = (pessoas * gramasPorPessoaMapCarvao[nivelApetite]) / 1000;
  const { kg, sacos5kg } = calculaCarvao(carneKg, horas);

  const [inputPreco, setInputPreco] = useState<string>(() =>
    precoCarvao && precoCarvao > 0 ? precoCarvao.toString().replace('.', ',') : ''
  );

  const ajusta = (delta: number) => setHoras(Math.min(12, Math.max(0.5, horas + delta)));

  const handlePrecoChange = (valor: string) => {
    if (!/^\d*[,.]?\d*$/.test(valor)) return;
    setInputPreco(valor);
    const numero = Number(valor.replace(',', '.'));
    if (valor === '' || isNaN(numero) || numero <= 0) {
      setPrecoCarvao(undefined);
    } else {
      setPrecoCarvao(numero);
    }
  };

  const handlePrecoBlur = () => {
    const numero = Number(inputPreco.replace(',', '.'));
    setInputPreco(isNaN(numero) || numero <= 0 ? '' : numero.toString().replace('.', ','));
  };

  return (
    <div className="tema-card">
      <h2>Quanto carvão comprar?</h2>

      <div className="bloco">
        <span className="texto-mudo">TOTAL DE CARNE</span>
        <div style={{ fontSize: 22, fontWeight: 700 }}>{carneKg.toFixed(2).replace('.', ',')} kg</div>
      </div>

      <div className="bloco" style={{ textAlign: 'center' }}>
        <div className="campo-label">Duração do churrasco</div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
          <button className="btn btn-sec btn-passo" onClick={() => ajusta(-0.5)} aria-label="Diminuir meia hora">−</button>
          <span style={{ fontSize: 28, fontWeight: 700, color: 'var(--brasa)', minWidth: 90 }}>
            {formataDuracao(horas)}
          </span>
          <button className="btn btn-sec btn-passo" onClick={() => ajusta(0.5)} aria-label="Aumentar meia hora">+</button>
        </div>
        <input
          type="range"
          min={0.5}
          max={12}
          step={0.5}
          value={horas}
          onChange={(e) => setHoras(Number(e.target.value))}
          style={{ marginTop: 14 }}
        />
      </div>

      <div className="bloco-destaque" style={{ marginBottom: 14 }}>
        <small>Carvão recomendado</small>
        <strong>{kg.toFixed(1).replace('.', ',')} kg</strong>
        <span>
          ≈ {sacos5kg} {sacos5kg === 1 ? 'saco' : 'sacos'} de 5 kg
        </span>
      </div>

      <div className="bloco linha-preco" style={{ marginBottom: 0 }}>
        <label htmlFor="preco-carvao">
          Valor do carvão
          <span className="texto-mudo" style={{ display: 'block', fontWeight: 400, fontSize: 12 }}>
            Opcional (valor total)
          </span>
        </label>
        <input
          id="preco-carvao"
          className="campo"
          type="text"
          inputMode="decimal"
          value={inputPreco}
          onChange={(e) => handlePrecoChange(e.target.value)}
          onBlur={handlePrecoBlur}
          placeholder="Ex: 25,00"
        />
        <span className="unidade">R$</span>
      </div>

      <div className="botoes">
        <button className="btn btn-sec" onClick={voltar}>Voltar</button>
        <button className="btn btn-brasa" onClick={avancar}>Gerar nota</button>
      </div>
    </div>
  );
}
