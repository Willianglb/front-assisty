import { FormEvent, useEffect, useMemo, useState } from 'react';
import type { Cliente, TipoPessoa } from '@/types';
import type { ClientePayload } from '@/api/clientes';
import {
  isValidDocument,
  maskCEP,
  maskDocument,
  maskPhone,
  onlyDigits,
} from '@/lib/masks';

interface ClienteFormProps {
  initialValue?: Cliente | null;
  onSubmit: (payload: ClientePayload) => Promise<void> | void;
  onCancel: () => void;
  submitting: boolean;
}

type FormState = {
  inst_ref: string;
  tp_pessoa: TipoPessoa;
  doc_cpf: string;
  dt_nasc: string;
  contato_nome: string;
  fone_contato: string;
  bairro_desc: string;
  cidade_desc: string;
  cod_cep: string;
  sig_uf: string;
  dt_venda: string;
  usr_vendedor: string;
  vlr_total: string;
  microrreg: string;
  dt_import: string;
};

const empty: FormState = {
  inst_ref: '',
  tp_pessoa: 'F',
  doc_cpf: '',
  dt_nasc: '',
  contato_nome: '',
  fone_contato: '',
  bairro_desc: '',
  cidade_desc: '',
  cod_cep: '',
  sig_uf: '',
  dt_venda: '',
  usr_vendedor: '',
  vlr_total: '',
  microrreg: '',
  dt_import: '',
};

function fromCliente(cliente: Cliente): FormState {
  return {
    inst_ref: cliente.inst_ref ?? '',
    tp_pessoa: cliente.tp_pessoa,
    doc_cpf: maskDocument(cliente.doc_cpf, cliente.tp_pessoa),
    dt_nasc: cliente.dt_nasc?.slice(0, 10) ?? '',
    contato_nome: cliente.contato_nome,
    fone_contato: cliente.fone_contato ? maskPhone(cliente.fone_contato) : '',
    bairro_desc: cliente.bairro_desc ?? '',
    cidade_desc: cliente.cidade_desc ?? '',
    cod_cep: cliente.cod_cep ? maskCEP(cliente.cod_cep) : '',
    sig_uf: cliente.sig_uf ?? '',
    dt_venda: cliente.dt_venda?.slice(0, 10) ?? '',
    usr_vendedor: cliente.usr_vendedor ?? '',
    vlr_total: cliente.vlr_total != null ? String(cliente.vlr_total).replace('.', ',') : '',
    microrreg: cliente.microrreg ?? '',
    dt_import: cliente.dt_import?.slice(0, 10) ?? '',
  };
}

function toPayload(state: FormState): ClientePayload {
  return {
    inst_ref: state.inst_ref || null,
    tp_pessoa: state.tp_pessoa,
    doc_cpf: onlyDigits(state.doc_cpf),
    dt_nasc: state.dt_nasc || null,
    contato_nome: state.contato_nome.trim(),
    fone_contato: state.fone_contato ? onlyDigits(state.fone_contato) : null,
    bairro_desc: state.bairro_desc || null,
    cidade_desc: state.cidade_desc || null,
    cod_cep: state.cod_cep ? onlyDigits(state.cod_cep) : null,
    sig_uf: state.sig_uf ? state.sig_uf.toUpperCase().slice(0, 2) : null,
    dt_venda: state.dt_venda || null,
    usr_vendedor: state.usr_vendedor || null,
    vlr_total: state.vlr_total ? state.vlr_total.replace(/\./g, '').replace(',', '.') : '0',
    microrreg: state.microrreg || null,
    dt_import: state.dt_import || new Date().toISOString().slice(0, 10),
  };
}

export function ClienteForm({ initialValue, onSubmit, onCancel, submitting }: ClienteFormProps) {
  const [state, setState] = useState<FormState>(empty);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setState(initialValue ? fromCliente(initialValue) : empty);
    setTouched({});
  }, [initialValue]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setState((prev) => ({ ...prev, [key]: value }));
  }

  function changeTipoPessoa(tp: TipoPessoa) {
    setState((prev) => ({
      ...prev,
      tp_pessoa: tp,
      doc_cpf: maskDocument(prev.doc_cpf, tp),
    }));
  }

  const docValid = useMemo(() => {
    if (!state.doc_cpf) return null;
    return isValidDocument(state.doc_cpf, state.tp_pessoa);
  }, [state.doc_cpf, state.tp_pessoa]);

  const nomeValid = state.contato_nome.trim().length >= 2;

  const canSubmit = docValid === true && nomeValid;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched({ doc_cpf: true, contato_nome: true });
    if (!canSubmit) return;
    await onSubmit(toPayload(state));
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.85rem' }} noValidate>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
        <Field label="Tipo de pessoa">
          <select
            className="select"
            value={state.tp_pessoa}
            onChange={(e) => changeTipoPessoa(e.target.value as TipoPessoa)}
          >
            <option value="F">Física</option>
            <option value="J">Jurídica</option>
          </select>
        </Field>
        <Field
          label={state.tp_pessoa === 'F' ? 'CPF' : 'CNPJ'}
          required
          error={touched.doc_cpf && docValid === false ? `${state.tp_pessoa === 'F' ? 'CPF' : 'CNPJ'} inválido` : undefined}
        >
          <input
            className="input"
            value={state.doc_cpf}
            onChange={(e) => update('doc_cpf', maskDocument(e.target.value, state.tp_pessoa))}
            onBlur={() => setTouched((t) => ({ ...t, doc_cpf: true }))}
            placeholder={state.tp_pessoa === 'F' ? '000.000.000-00' : '00.000.000/0000-00'}
            inputMode="numeric"
            required
            aria-invalid={touched.doc_cpf && docValid === false ? 'true' : undefined}
          />
        </Field>
      </div>

      <Field
        label="Nome / Razão social"
        required
        error={touched.contato_nome && !nomeValid ? 'Mínimo de 2 caracteres' : undefined}
      >
        <input
          className="input"
          value={state.contato_nome}
          onChange={(e) => update('contato_nome', e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, contato_nome: true }))}
          required
        />
      </Field>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
        <Field label="Data de nascimento">
          <input
            type="date"
            className="input"
            value={state.dt_nasc}
            onChange={(e) => update('dt_nasc', e.target.value)}
          />
        </Field>
        <Field label="Telefone">
          <input
            className="input"
            value={state.fone_contato}
            onChange={(e) => update('fone_contato', maskPhone(e.target.value))}
            placeholder="(48) 99999-0000"
            inputMode="tel"
          />
        </Field>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
        <Field label="Instalação (inst_ref)">
          <input
            className="input"
            value={state.inst_ref}
            onChange={(e) => update('inst_ref', e.target.value)}
          />
        </Field>
        <Field label="Microrregião">
          <input
            className="input"
            value={state.microrreg}
            onChange={(e) => update('microrreg', e.target.value)}
          />
        </Field>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr', gap: '0.85rem' }}>
        <Field label="Bairro">
          <input
            className="input"
            value={state.bairro_desc}
            onChange={(e) => update('bairro_desc', e.target.value)}
          />
        </Field>
        <Field label="Cidade">
          <input
            className="input"
            value={state.cidade_desc}
            onChange={(e) => update('cidade_desc', e.target.value)}
          />
        </Field>
        <Field label="UF">
          <input
            className="input"
            value={state.sig_uf}
            onChange={(e) => update('sig_uf', e.target.value.toUpperCase().slice(0, 2))}
            maxLength={2}
          />
        </Field>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
        <Field label="CEP">
          <input
            className="input"
            value={state.cod_cep}
            onChange={(e) => update('cod_cep', maskCEP(e.target.value))}
            placeholder="00000-000"
            inputMode="numeric"
          />
        </Field>
        <Field label="Vendedor">
          <input
            className="input"
            value={state.usr_vendedor}
            onChange={(e) => update('usr_vendedor', e.target.value)}
            placeholder="ana.comercial"
          />
        </Field>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.85rem' }}>
        <Field label="Data da venda">
          <input
            type="date"
            className="input"
            value={state.dt_venda}
            onChange={(e) => update('dt_venda', e.target.value)}
          />
        </Field>
        <Field label="Valor total (R$)">
          <input
            className="input"
            inputMode="decimal"
            value={state.vlr_total}
            onChange={(e) => update('vlr_total', e.target.value)}
            placeholder="0,00"
          />
        </Field>
        <Field label="Data de importação">
          <input
            type="date"
            className="input"
            value={state.dt_import}
            onChange={(e) => update('dt_import', e.target.value)}
          />
        </Field>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={submitting}>
          Cancelar
        </button>
        <button type="submit" className="btn" disabled={submitting || !canSubmit}>
          {submitting ? <span className="spinner" /> : null}
          Salvar
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="label">
        {label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}
      </label>
      {children}
      {error && (
        <div style={{ marginTop: 4, fontSize: '0.78rem', color: 'var(--danger)' }}>{error}</div>
      )}
    </div>
  );
}
