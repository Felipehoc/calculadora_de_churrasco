// App.tsx
import { useState, useEffect, useRef } from 'react';
import Inicio from './components/Inicio';
import Precos from './components/Precos';
import SliderComLock from './components/SliderPorcentagens';
import Resultado from './components/Resultado';
import Carvao from './components/Carvao';
import { porcentagensIniciais, porcentagensValidas } from './utils/porcentagens';
import type { TipoCarne, CarneEstado } from './utils/porcentagens';
import { carregarJSON, salvarJSON, limparMarcados } from './utils/armazenamento';

type Apetite = 'leve' | 'medio' | 'pesado';

interface DadosSalvos {
  etapa: number;
  pessoas: string;
  nivelApetite: Apetite;
  carnesSelecionadas: TipoCarne[];
  estadoPorcentagens: Record<TipoCarne, CarneEstado>;
  precos: Record<TipoCarne, number | undefined>;
  horasChurrasco: number;
  precoCarvao?: number;
}

const chaveCarnes = (carnes: TipoCarne[]) => carnes.join(',');

function App() {
  // Estado inicial restaurado do aparelho (se houver)
  const [salvo] = useState(() => carregarJSON<DadosSalvos>());

  const [etapa, setEtapa] = useState(
    typeof salvo.etapa === 'number' && salvo.etapa >= 1 && salvo.etapa <= 5 ? salvo.etapa : 1
  );
  const [horasChurrasco, setHorasChurrasco] = useState<number>(
    typeof salvo.horasChurrasco === 'number' ? salvo.horasChurrasco : 4
  );
  const [pessoas, setPessoas] = useState<string>(typeof salvo.pessoas === 'string' ? salvo.pessoas : '');
  const [nivelApetite, setNivelApetite] = useState<Apetite>(salvo.nivelApetite ?? 'medio');
  const [carnesSelecionadas, setCarnesSelecionadas] = useState<TipoCarne[]>(
    Array.isArray(salvo.carnesSelecionadas) ? salvo.carnesSelecionadas : []
  );
  const [estadoPorcentagens, setEstadoPorcentagens] = useState<Record<TipoCarne, CarneEstado>>(() => {
    const carnes = Array.isArray(salvo.carnesSelecionadas) ? salvo.carnesSelecionadas : [];
    return porcentagensValidas(carnes, salvo.estadoPorcentagens)
      ? (salvo.estadoPorcentagens as Record<TipoCarne, CarneEstado>)
      : porcentagensIniciais(carnes);
  });
  const [precos, setPrecos] = useState<Record<TipoCarne, number | undefined>>({
    bovina: undefined,
    frango: undefined,
    suina: undefined,
    linguica: undefined,
    ...(salvo.precos ?? {}),
  });
  const [precoCarvao, setPrecoCarvao] = useState<number | undefined>(
    typeof salvo.precoCarvao === 'number' && salvo.precoCarvao > 0 ? salvo.precoCarvao : undefined
  );

  const pessoasNumber = pessoas === '' ? 0 : Number(pessoas);

  // só redistribui as porcentagens quando o CONJUNTO de carnes muda (não ao restaurar os dados salvos)
  const ultimaChave = useRef(chaveCarnes(carnesSelecionadas));

  useEffect(() => {
    const chave = chaveCarnes(carnesSelecionadas);
    if (chave === ultimaChave.current) return;
    ultimaChave.current = chave;

    setEstadoPorcentagens(porcentagensIniciais(carnesSelecionadas));
  }, [carnesSelecionadas]);

  // salva tudo a cada mudança
  useEffect(() => {
    const dados: DadosSalvos = {
      etapa,
      pessoas,
      nivelApetite,
      carnesSelecionadas,
      estadoPorcentagens,
      precos,
      horasChurrasco,
      precoCarvao,
    };
    salvarJSON(dados);
  }, [etapa, pessoas, nivelApetite, carnesSelecionadas, estadoPorcentagens, precos, horasChurrasco, precoCarvao]);

  const avancar = () => setEtapa((prev) => prev + 1);
  const voltar = () => setEtapa((prev) => prev - 1);

  const novoCalculo = () => {
    limparMarcados();
    setEtapa(1);
  };

  return (
    <div className="app" style={{ maxWidth: 480, margin: 'auto' }}>
      {etapa < 5 && (
        <header className="marca-topo">
          <h1>
            Churrasco<span>metro</span>
          </h1>
          <div className="etapas" aria-hidden="true">
            {[1, 2, 3, 4].map((n) => (
              <i key={n} className={n <= etapa ? 'feita' : ''} />
            ))}
          </div>
          <p className="etapa-legenda">ETAPA {etapa} DE 4</p>
        </header>
      )}

      {etapa === 1 && (
        <Inicio
          pessoas={pessoas}
          setPessoas={setPessoas}
          carnesSelecionadas={carnesSelecionadas}
          setCarnesSelecionadas={setCarnesSelecionadas}
          avancar={avancar}
          nivelApetite={nivelApetite}
          setNivelApetite={setNivelApetite}
        />
      )}

      {etapa === 2 && (
        <Precos
          carnesSelecionadas={carnesSelecionadas}
          precos={precos}
          setPrecos={setPrecos}
          avancar={avancar}
          voltar={voltar}
        />
      )}

      {etapa === 3 && (
        <SliderComLock
          carnesSelecionadas={carnesSelecionadas}
          estadoPorcentagens={estadoPorcentagens}
          setEstadoPorcentagens={setEstadoPorcentagens}
          pessoas={pessoasNumber}
          precos={precos as Record<TipoCarne, number>}
          nivelApetite={nivelApetite}
          avancar={avancar}
          voltar={voltar}
        />
      )}

      {etapa === 4 && (
        <Carvao
          pessoas={pessoasNumber}
          nivelApetite={nivelApetite}
          horas={horasChurrasco}
          setHoras={setHorasChurrasco}
          precoCarvao={precoCarvao}
          setPrecoCarvao={setPrecoCarvao}
          avancar={avancar}
          voltar={voltar}
        />
      )}

      {etapa === 5 && (
        <Resultado
          horas={horasChurrasco}
          precoCarvao={precoCarvao}
          pessoas={pessoasNumber}
          carnesSelecionadas={carnesSelecionadas}
          porcentagens={Object.fromEntries(
            Object.entries(estadoPorcentagens).map(([k, v]) => [k, v.porcentagem])
          ) as Record<TipoCarne, number>}
          precos={precos as Record<TipoCarne, number>}
          nivelApetite={nivelApetite}
          voltar={voltar}
          novoCalculo={novoCalculo}
        />
      )}

      {etapa < 5 && (
        <footer className="assinatura-app">
          Feito por <span>Felipe Cruz</span>
        </footer>
      )}
    </div>
  );
}

export default App;
