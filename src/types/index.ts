export type TipoPessoa = 'F' | 'J';

export interface Cliente {
  id_registro: number;
  inst_ref?: string | null;
  tp_pessoa: TipoPessoa;
  doc_cpf: string;
  dt_nasc?: string | null;
  contato_nome: string;
  fone_contato?: string | null;
  bairro_desc?: string | null;
  cidade_desc?: string | null;
  cod_cep?: string | null;
  sig_uf?: string | null;
  dt_venda?: string | null;
  usr_vendedor?: string | null;
  vlr_total?: string | number | null;
  linha_idx?: number | null;
  microrreg?: string | null;
  dt_import?: string | null;
}

export interface ClienteListItem {
  id_registro: number;
  inst_ref?: string | null;
  tp_pessoa: TipoPessoa;
  doc_cpf: string;
  dt_nasc?: string | null;
  contato_nome: string;
  fone_contato?: string | null;
  cidade_desc?: string | null;
  sig_uf?: string | null;
  microrreg?: string | null;
  usr_vendedor?: string | null;
  vlr_total?: string | number | null;
  dt_venda?: string | null;
  dt_import?: string | null;
}

export interface PaginatedClientes {
  items: ClienteListItem[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface ClientesFilters {
  page: number;
  page_size: number;
  search?: string;
  uf?: string;
  microrreg?: string;
  vendedor?: string;
  tp_pessoa?: TipoPessoa | '';
}

export interface ImportPorMicrorregiao {
  dt_import: string | null;
  microrreg: string | null;
  total_clientes: number;
}

export interface VendaPorVendedor {
  usr_vendedor: string | null;
  microrreg: string | null;
  valor_total: string;
}

export interface DashboardResumo {
  total_clientes: number;
  total_microrregioes: number;
  total_vendedores: number;
  valor_total_vendido: string;
}

export interface DashboardData {
  resumo: DashboardResumo;
  importacoes: ImportPorMicrorregiao[];
  vendas: VendaPorVendedor[];
}
