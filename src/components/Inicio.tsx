type TipoCarne = 'bovina' | 'frango' | 'suina' | 'linguica';

interface Props {
  pessoas: string;  // agora string pra poder ficar vazio
  setPessoas: (num: string) => void;
  carnesSelecionadas: TipoCarne[];
  setCarnesSelecionadas: (carnes: TipoCarne[]) => void;
  nivelApetite: 'leve' | 'medio' | 'pesado';
  setNivelApetite: (nivel: 'leve' | 'medio' | 'pesado') => void;
  avancar: () => void;
}

const carnes = [
  { tipo: 'bovina' as TipoCarne, nome: 'Carne Bovina' },
  { tipo: 'frango' as TipoCarne, nome: 'Frango' },
  { tipo: 'suina' as TipoCarne, nome: 'Carne Suína' },
  { tipo: 'linguica' as TipoCarne, nome: 'Linguiça' },
];

export default function Inicio({
  pessoas,
  setPessoas,
  carnesSelecionadas,
  setCarnesSelecionadas,
  nivelApetite,
  setNivelApetite,
  avancar,
}: Props) {
  const toggleCarne = (tipo: TipoCarne) => {
    if (carnesSelecionadas.includes(tipo)) {
      setCarnesSelecionadas(carnesSelecionadas.filter((c) => c !== tipo));
    } else {
      setCarnesSelecionadas([...carnesSelecionadas, tipo]);
    }
  };

  const atualPessoas = /^[1-9][0-9]*$/.test(pessoas) ? Number(pessoas) : 0;

  const ajustarPessoas = (delta: number) => {
    const novo = Math.max(1, atualPessoas + delta);
    setPessoas(String(novo));
  };

  // Pode avançar se pessoas tem número válido e carnes selecionadas > 0
  const podeAvancar =
    pessoas !== '' &&
    /^[1-9][0-9]*$/.test(pessoas) &&
    carnesSelecionadas.length > 0;

  return (
    <div className="tema-card">
      <h2>Monte seu churrasco</h2>

      <label htmlFor="inputPessoas" className="campo-label">
        Quantas pessoas vão no churrasco?
      </label>
      <div className="ajuste-pessoas">
        <button
          type="button"
          className="btn btn-sec btn-mini"
          onClick={() => ajustarPessoas(-5)}
          disabled={atualPessoas <= 1}
          aria-label="Diminuir 5 pessoas"
        >
          −5
        </button>
        <button
          type="button"
          className="btn btn-sec btn-mini"
          onClick={() => ajustarPessoas(-1)}
          disabled={atualPessoas <= 1}
          aria-label="Diminuir 1 pessoa"
        >
          −1
        </button>
        <input
          id="inputPessoas"
          className="campo campo-pessoas"
          type="text"
          inputMode="numeric"
          value={pessoas}
          onChange={(e) => {
            const val = e.target.value;
            if (val === '') {
              setPessoas('');
              return;
            }
            if (/^[1-9][0-9]*$/.test(val)) {
              setPessoas(val);
            }
          }}
          placeholder="Ex: 5"
        />
        <button
          type="button"
          className="btn btn-sec btn-mini"
          onClick={() => ajustarPessoas(1)}
          aria-label="Adicionar 1 pessoa"
        >
          +1
        </button>
        <button
          type="button"
          className="btn btn-sec btn-mini"
          onClick={() => ajustarPessoas(5)}
          aria-label="Adicionar 5 pessoas"
        >
          +5
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Nível de apetite</h3>
      <div className="grade">
        {(['leve', 'medio', 'pesado'] as const).map((nivel) => (
          <button
            key={nivel}
            type="button"
            onClick={() => setNivelApetite(nivel)}
            className={`opcao tres${nivelApetite === nivel ? ' ativa' : ''}`}
            aria-pressed={nivelApetite === nivel}
          >
            {nivel.charAt(0).toUpperCase() + nivel.slice(1)}
          </button>
        ))}
      </div>

      <h3>Escolha as carnes</h3>
      <div className="grade">
        {carnes.map(({ tipo, nome }) => (
          <label
            key={tipo}
            className={`opcao${carnesSelecionadas.includes(tipo) ? ' ativa' : ''}`}
          >
            <input
              type="checkbox"
              checked={carnesSelecionadas.includes(tipo)}
              onChange={() => toggleCarne(tipo)}
            />
            {nome}
          </label>
        ))}
      </div>

      <div className="botoes">
        <button className="btn btn-brasa" onClick={avancar} disabled={!podeAvancar}>
          Próxima etapa
        </button>
      </div>
    </div>
  );
}
