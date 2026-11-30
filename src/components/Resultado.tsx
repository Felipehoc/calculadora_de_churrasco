import { useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { calculaCarvao, formataDuracao } from '../utils/carvao';
import { carregarMarcados, salvarMarcados } from '../utils/armazenamento';
import './Resultado.css';

type TipoCarne = 'bovina' | 'frango' | 'suina' | 'linguica';

interface Props {
  pessoas: number;
  carnesSelecionadas: TipoCarne[];
  porcentagens: Record<TipoCarne, number>;
  precos: Record<TipoCarne, number>;
  nivelApetite: 'leve' | 'medio' | 'pesado';
  horas: number;
  precoCarvao?: number;
  voltar: () => void;
  novoCalculo: () => void;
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

const fmt = (n: number, casas = 2) => n.toFixed(casas).replace('.', ',');
const moeda = (n: number) => `R$ ${fmt(n)}`;

interface ItemNota {
  id: string;
  nome: string;
  detalhe: string;
  quantidade: string;
  valor?: string;
}

export default function Resultado({
  pessoas,
  carnesSelecionadas,
  porcentagens,
  precos,
  nivelApetite,
  horas,
  precoCarvao,
  voltar,
  novoCalculo,
}: Props) {
  const gramasPorPessoa = gramasPorPessoaMap[nivelApetite];
  const papelRef = useRef<HTMLDivElement>(null);
  const [marcados, setMarcados] = useState<Set<string>>(() => new Set(carregarMarcados()));
  const [aviso, setAviso] = useState('');

  // fundo escuro da tela de resultado (e limpeza ao sair)
  useEffect(() => {
    document.body.classList.add('tela-nota');
    return () => document.body.classList.remove('tela-nota');
  }, []);

  // guarda os itens já comprados
  useEffect(() => {
    salvarMarcados([...marcados]);
  }, [marcados]);

  // ---- Dados (mesmas fórmulas de antes) ----
  const totalCarneKg = (gramasPorPessoa * pessoas) / 1000;
  const carvao = calculaCarvao(totalCarneKg, horas);

  const itensCarne: ItemNota[] = carnesSelecionadas.map((tipo) => {
    const porcentagem = porcentagens[tipo];
    const kg = ((porcentagem / 100) * pessoas * gramasPorPessoa) / 1000;
    const preco = (precos[tipo] ?? 0) * kg;
    return {
      id: tipo,
      nome: nomesCarnes[tipo],
      detalhe: `${fmt(porcentagem, 0)}% do total`,
      quantidade: `${fmt(kg)} kg`,
      valor: moeda(preco),
    };
  });

  const custoCarnes = carnesSelecionadas.reduce((acc, tipo) => {
    const kg = ((porcentagens[tipo] / 100) * pessoas * gramasPorPessoa) / 1000;
    return acc + (precos[tipo] ?? 0) * kg;
  }, 0);

  const temPrecoCarvao = typeof precoCarvao === 'number' && precoCarvao > 0;
  const custoCarvao = temPrecoCarvao ? precoCarvao : 0;
  const custoTotal = custoCarnes + custoCarvao;
  const porPessoa = pessoas > 0 ? custoTotal / pessoas : 0;

  const itemCarvao: ItemNota = {
    id: 'carvao',
    nome: 'Carvão',
    detalhe: `${formataDuracao(horas)} de churrasco · ${carvao.sacos5kg} ${carvao.sacos5kg === 1 ? 'saco' : 'sacos'} de 5 kg`,
    quantidade: `${fmt(carvao.kg, 1)} kg`,
    valor: temPrecoCarvao ? moeda(custoCarvao) : undefined,
  };

  const todosItens = [...itensCarne, itemCarvao];
  const apetiteTxt = nivelApetite.charAt(0).toUpperCase() + nivelApetite.slice(1);
  const dataTxt = new Date().toLocaleDateString('pt-BR');

  const alternar = (id: string) =>
    setMarcados((prev) => {
      const novo = new Set(prev);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });

  const mostraAviso = (msg: string) => {
    setAviso(msg);
    setTimeout(() => setAviso(''), 2500);
  };

  // ---- Ações ----
  const textoLista = () =>
    [
      'CHURRASCÔMETRO — LISTA DE COMPRAS',
      `Data: ${dataTxt}`,
      `Convidados: ${pessoas} | Apetite: ${apetiteTxt} (${gramasPorPessoa} g/pessoa)`,
      '',
      'CARNES',
      ...itensCarne.map((i) => `[${marcados.has(i.id) ? 'x' : ' '}] ${i.nome}: ${i.quantidade} — ${i.valor}`),
      '',
      'OUTROS',
      `[${marcados.has('carvao') ? 'x' : ' '}] Carvão: ${itemCarvao.quantidade} (${itemCarvao.detalhe})${
        temPrecoCarvao ? ` — ${moeda(custoCarvao)}` : ''
      }`,
      '',
      `Total de carnes: ${fmt(totalCarneKg)} kg`,
      `Custo das carnes: ${moeda(custoCarnes)}`,
      ...(temPrecoCarvao ? [`Custo do carvão: ${moeda(custoCarvao)}`, `Custo total: ${moeda(custoTotal)}`] : []),
      `Por pessoa: ${moeda(porPessoa)}`,
      '',
      'Bom churrasco!',
    ].join('\n');

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoLista());
      mostraAviso('Lista copiada!');
    } catch {
      mostraAviso('Não foi possível copiar.');
    }
  };

  const compartilharImagem = async () => {
    if (!papelRef.current) return;
    try {
      const canvas = await html2canvas(papelRef.current, {
        backgroundColor: '#f4ecd8',
        scale: 2,
        onclone: (_doc, el) => {
          el.classList.add('nota-captura');
        },
      });
      canvas.toBlob(async (blob) => {
        if (!blob) {
          mostraAviso('Erro ao gerar imagem');
          return;
        }
        const file = new File([blob], 'nota-churrasco.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Lista de compras do churrasco' });
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'nota-churrasco.png';
          a.click();
          URL.revokeObjectURL(url);
          mostraAviso('Imagem baixada.');
        }
      });
    } catch {
      mostraAviso('Não foi possível compartilhar.');
    }
  };

  const renderItem = (item: ItemNota) => (
    <label key={item.id} className={`nota-item${marcados.has(item.id) ? ' marcado' : ''}`}>
      <input type="checkbox" checked={marcados.has(item.id)} onChange={() => alternar(item.id)} />
      <span className="nota-item-corpo">
        <span>
          {item.nome}
          <small className="nota-item-detalhe">{item.detalhe}</small>
        </span>
        <span className="nota-item-valores">
          {item.quantidade}
          {item.valor && <small className="nota-item-detalhe">{item.valor}</small>}
        </span>
      </span>
    </label>
  );

  return (
    <div className="nota-tela">
      <div className="nota-papel" ref={papelRef}>
        <header className="nota-cabecalho">
          <h1 className="nota-marca">
            Churrasco<span>metro</span>
          </h1>
          <p className="nota-sub">★ LISTA DE COMPRAS ★</p>
        </header>

        <hr className="nota-tracejado" />

        <p className="nota-titulo-secao">Seu churrasco</p>
        <div className="nota-linha"><span>Data</span><span>{dataTxt}</span></div>
        <div className="nota-linha"><span>Convidados</span><span>{pessoas}</span></div>
        <div className="nota-linha"><span>Apetite</span><span>{apetiteTxt}</span></div>
        <div className="nota-linha"><span>Por pessoa</span><span>{gramasPorPessoa} g</span></div>
        <div className="nota-linha"><span>Duração</span><span>{formataDuracao(horas)}</span></div>

        <hr className="nota-tracejado" />

        <p className="nota-titulo-secao">Carnes</p>
        {itensCarne.map(renderItem)}

        <hr className="nota-pontilhado" />

        <p className="nota-titulo-secao">Outros itens</p>
        {renderItem(itemCarvao)}

        <hr className="nota-tracejado" />

        <p className="nota-titulo-secao">Resumo</p>
        <div className="nota-destaque">
          <small>Total de carnes</small>
          <strong>{fmt(totalCarneKg)} kg</strong>
        </div>
        <div className="nota-linha"><span>Custo das carnes</span><span>{moeda(custoCarnes)}</span></div>
        {temPrecoCarvao && (
          <>
            <div className="nota-linha"><span>Custo do carvão</span><span>{moeda(custoCarvao)}</span></div>
            <div className="nota-linha" style={{ fontWeight: 700 }}><span>Custo total</span><span>{moeda(custoTotal)}</span></div>
          </>
        )}
        <div className="nota-linha"><span>Custo por pessoa</span><span>{moeda(porPessoa)}</span></div>
        <div className="nota-linha"><span>Carvão</span><span>{fmt(carvao.kg, 1)} kg</span></div>

        <p className="nota-progresso">
          {todosItens.filter((i) => marcados.has(i.id)).length} de {todosItens.length} itens comprados
        </p>

        <hr className="nota-tracejado" />

        <footer className="nota-rodape">
          <strong>BOM CHURRASCO! 🔥</strong>
          Obrigado por usar o Churrascômetro
          <div className="nota-barras" aria-hidden="true" />
          <span className="nota-assinatura">POR FELIPE CRUZ</span>
        </footer>
      </div>

      <div className="nota-acoes">
        <button className="nota-btn principal" onClick={copiar}>Copiar lista</button>
        <button className="nota-btn" onClick={compartilharImagem}>Compartilhar</button>
        <button className="nota-btn" onClick={() => window.print()}>Imprimir / PDF</button>
        <button className="nota-btn" onClick={voltar}>Voltar</button>
        <button className="nota-btn largo" onClick={novoCalculo}>Novo cálculo</button>
        {aviso && (
          <p role="status" style={{ gridColumn: '1 / -1', margin: 0, textAlign: 'center', color: '#ffb98a', fontFamily: 'monospace' }}>
            {aviso}
          </p>
        )}
      </div>
    </div>
  );
}
