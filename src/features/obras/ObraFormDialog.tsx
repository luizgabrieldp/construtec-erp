import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button, Field, Input, Select } from '@/components/ui';
import { toast } from '@/components/ui/Toast';
import { useErp, useData } from '@/data/store';
import { useIsAdmin } from '@/hooks';
import type { Obra, ObraStatus } from '@/domain/types';
import { LABEL_OBRA_STATUS } from '@/domain/labels';
import { today, addMonths } from '@/lib/dates';
import { uid } from '@/lib/utils';
import { parseMoedaBR, round2 } from '@/lib/format';
import { FaseObraStepper } from './FaseObraStepper';
import { ConfirmarExclusaoObraDialog } from './ConfirmarExclusaoObraDialog';

interface ObraFormDialogProps {
  open: boolean;
  onClose: () => void;
  obraParaEditar?: Obra | null;
}

const CORES_DISPONIVEIS = ['#EA580C', '#0284C7', '#0D9488', '#059669', '#D97706', '#2563EB', '#475569'];

export function ObraFormDialog({ open, onClose, obraParaEditar }: ObraFormDialogProps) {
  const data = useData();
  const isAdmin = useIsAdmin();
  const mutate = useErp((s) => s.mutate);
  const [modalExcluirAberto, setModalExcluirAberto] = useState(false);

  const obraAtual = obraParaEditar
    ? data.obras.find((o) => o.id === obraParaEditar.id) ?? obraParaEditar
    : null;

  const [nome, setNome] = useState('');
  const [cliente, setCliente] = useState('');
  const [endereco, setEndereco] = useState('');
  const [responsavel, setResponsavel] = useState('');
  const [arquiteto, setArquiteto] = useState('');
  const [dataInicio, setDataInicio] = useState(today());
  const [previsaoEntrega, setPrevisaoEntrega] = useState(addMonths(today(), 12));
  const [orcamento, setOrcamento] = useState('');
  const [valorContrato, setValorContrato] = useState('');
  const [status, setStatus] = useState<ObraStatus>('andamento');
  const [fase, setFase] = useState<string>('fundacao');
  const [cor, setCor] = useState(CORES_DISPONIVEIS[0]);

  useEffect(() => {
    if (obraAtual) {
      setNome(obraAtual.nome);
      setCliente(obraAtual.cliente);
      setEndereco(obraAtual.endereco);
      setResponsavel(obraAtual.responsavel || '');
      setArquiteto(obraAtual.arquiteto || '');
      setDataInicio(obraAtual.dataInicio);
      setPrevisaoEntrega(obraAtual.previsaoEntrega);
      setOrcamento(isAdmin && obraAtual.orcamento ? String(obraAtual.orcamento) : '');
      setValorContrato(isAdmin && obraAtual.valorContrato ? String(obraAtual.valorContrato) : '');
      setStatus(obraAtual.status);
      setFase(obraAtual.fase || 'fundacao');
      setCor(obraAtual.cor);
    } else {
      setNome('');
      setCliente('');
      setEndereco('');
      setResponsavel('');
      setArquiteto('');
      setDataInicio(today());
      setPrevisaoEntrega(addMonths(today(), 12));
      setOrcamento('');
      setValorContrato('');
      setStatus('andamento');
      setFase('fundacao');
      setCor(CORES_DISPONIVEIS[Math.floor(Math.random() * CORES_DISPONIVEIS.length)]);
    }
  }, [obraAtual?.id, open]);

  const salvar = (e: React.FormEvent) => {
    e.preventDefault();
    const orcNum = round2(parseMoedaBR(orcamento));
    const contratoNum = round2(parseMoedaBR(valorContrato));

    if (!nome.trim()) return;

    if (previsaoEntrega < dataInicio) {
      toast('A previsão de entrega não pode ser anterior à data de início.', 'error');
      return;
    }

    if (obraParaEditar) {
      mutate(
        (d) => {
          const idx = d.obras.findIndex((o) => o.id === obraParaEditar.id);
          if (idx !== -1) {
            const atual = d.obras[idx];
            d.obras[idx] = {
              ...atual,
              nome: nome.trim(),
              cliente: cliente.trim(),
              endereco: endereco.trim(),
              responsavel: responsavel.trim() || undefined,
              arquiteto: arquiteto.trim() || undefined,
              dataInicio,
              previsaoEntrega,
              orcamento: isAdmin ? orcNum : atual.orcamento,
              valorContrato: isAdmin ? contratoNum : atual.valorContrato,
              status,
              fase,
              cor,
            };
          }
        },
        { acao: 'Obras', descricao: `Atualizou dados da obra "${nome.trim()}"` },
      );
      toast(`Obra "${nome.trim()}" atualizada com sucesso`);
    } else {
      if (!isAdmin) {
        toast('Apenas administradores podem cadastrar novas obras.', 'error');
        return;
      }
      const nova: Obra = {
        id: uid('o'),
        nome: nome.trim(),
        cliente: cliente.trim(),
        endereco: endereco.trim(),
        responsavel: responsavel.trim() || undefined,
        arquiteto: arquiteto.trim() || undefined,
        dataInicio,
        previsaoEntrega,
        orcamento: orcNum,
        valorContrato: contratoNum,
        status,
        fase,
        cor,
      };
      mutate(
        (d) => {
          d.obras.push(nova);
        },
        { acao: 'Obras', descricao: `Cadastrou nova obra "${nome.trim()}"` },
      );
      toast(`Obra "${nome.trim()}" cadastrada`);
    }

    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      closeOnBackdrop={false}
      title={obraParaEditar ? 'Editar Obra' : 'Nova Obra'}
      subtitle="Defina o cronograma, fase atual e responsáveis da obra"
      wide
    >
      <form onSubmit={salvar} className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome da Obra / Empreendimento" className="sm:col-span-2">
          <Input required placeholder="Ex.: Residencial Vista Mar" value={nome} onChange={(e) => setNome(e.target.value)} autoFocus />
        </Field>

        {/* Fases da Obra Clicável */}
        <div className="sm:col-span-2 rounded-xl border border-line bg-surface-2/40 p-3">
          <FaseObraStepper
            obraId={obraAtual?.id}
            obraNome={obraAtual?.nome}
            faseAtual={fase}
            onChange={(nova) => setFase(nova)}
          />
        </div>

        <Field label="Cliente / Contratante (opcional)">
          <Input placeholder="Ex.: SPE ou Nome do Proprietário" value={cliente} onChange={(e) => setCliente(e.target.value)} />
        </Field>

        <Field label="Status Operacional">
          <Select value={status} onChange={(e) => setStatus(e.target.value as ObraStatus)}>
            {(['planejamento', 'andamento', 'pausada', 'concluida'] as ObraStatus[]).map((st) => (
              <option key={st} value={st}>
                {LABEL_OBRA_STATUS[st]}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Engenheiro / Responsável Técnico (opcional)">
          <Input placeholder="Ex.: Eng. Carlos Silva" value={responsavel} onChange={(e) => setResponsavel(e.target.value)} />
        </Field>

        <Field label="Arquiteto Responsável (opcional)">
          <Input placeholder="Ex.: Arq. Marina Costa" value={arquiteto} onChange={(e) => setArquiteto(e.target.value)} />
        </Field>

        <Field label="Endereço (opcional)" className="sm:col-span-2">
          <Input placeholder="Rua, número, bairro, cidade" value={endereco} onChange={(e) => setEndereco(e.target.value)} />
        </Field>

        <Field label="Data de Início">
          <Input type="date" required value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
        </Field>
        <Field label="Previsão de Entrega (padrão: 1 ano)">
          <Input type="date" required value={previsaoEntrega} onChange={(e) => setPrevisaoEntrega(e.target.value)} />
        </Field>

        {isAdmin && (
          <>
            <Field label="Orçamento Previsto (R$) (opcional)">
              <Input
                inputMode="decimal"
                placeholder="Ex.: 500000"
                value={orcamento}
                onChange={(e) => setOrcamento(e.target.value.replace(/[^\d,.]/g, ''))}
              />
            </Field>

            <Field label="Valor do Contrato (R$) (opcional)">
              <Input
                inputMode="decimal"
                placeholder="Ex.: 680000"
                value={valorContrato}
                onChange={(e) => setValorContrato(e.target.value.replace(/[^\d,.]/g, ''))}
              />
            </Field>
          </>
        )}

        <Field as="div" label="Cor de Identificação">
          <div className="flex items-center gap-2 pt-1">
            {CORES_DISPONIVEIS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCor(c)}
                style={{ backgroundColor: c }}
                className={`size-7 rounded-full border-2 transition-transform ${cor === c ? 'scale-110 border-fg' : 'border-transparent'}`}
                aria-label={`Cor ${c}`}
              />
            ))}
          </div>
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 sm:col-span-2 border-t border-line/60">
          <div>
            {obraParaEditar && isAdmin && (
              <Button
                type="button"
                variant="ghost"
                className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                icon={<Trash2 className="size-4" />}
                onClick={() => setModalExcluirAberto(true)}
              >
                Excluir Obra
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {obraParaEditar ? 'Salvar Alterações' : 'Cadastrar Obra'}
            </Button>
          </div>
        </div>
      </form>

      {obraAtual && (
        <ConfirmarExclusaoObraDialog
          open={modalExcluirAberto}
          onClose={() => setModalExcluirAberto(false)}
          obra={obraAtual}
          onConfirmado={() => {
            setModalExcluirAberto(false);
            onClose();
          }}
        />
      )}
    </Dialog>
  );
}
