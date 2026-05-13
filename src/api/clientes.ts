import { http } from '@/lib/http';
import type {
  Cliente,
  ClientesFilters,
  PaginatedClientes,
} from '@/types';

function buildParams(filters: ClientesFilters) {
  const params: Record<string, string | number> = {
    page: filters.page,
    page_size: filters.page_size,
  };
  if (filters.search) params.search = filters.search;
  if (filters.uf) params.uf = filters.uf;
  if (filters.microrreg) params.microrreg = filters.microrreg;
  if (filters.vendedor) params.vendedor = filters.vendedor;
  if (filters.tp_pessoa) params.tp_pessoa = filters.tp_pessoa;
  return params;
}

export async function listClientes(filters: ClientesFilters): Promise<PaginatedClientes> {
  const { data } = await http.get<PaginatedClientes>('/clientes', {
    params: buildParams(filters),
  });
  return data;
}

export async function getCliente(id: number): Promise<Cliente> {
  const { data } = await http.get<Cliente>(`/clientes/${id}`);
  return data;
}

export type ClientePayload = Omit<Cliente, 'id_registro'>;

export async function createCliente(payload: ClientePayload): Promise<Cliente> {
  const { data } = await http.post<Cliente>('/clientes', payload);
  return data;
}

export async function updateCliente(
  id: number,
  payload: Partial<ClientePayload>
): Promise<Cliente> {
  const { data } = await http.put<Cliente>(`/clientes/${id}`, payload);
  return data;
}

export async function deleteCliente(id: number): Promise<void> {
  await http.delete(`/clientes/${id}`);
}
