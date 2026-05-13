import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  ClientePayload,
  createCliente,
  deleteCliente,
  getCliente,
  listClientes,
  updateCliente,
} from '@/api/clientes';
import { extractErrorMessage } from '@/lib/http';
import type { ClientesFilters } from '@/types';

export const clientesKeys = {
  all: ['clientes'] as const,
  list: (filters: ClientesFilters) => ['clientes', 'list', filters] as const,
  detail: (id: number) => ['clientes', 'detail', id] as const,
};

export function useClientesQuery(filters: ClientesFilters) {
  return useQuery({
    queryKey: clientesKeys.list(filters),
    queryFn: () => listClientes(filters),
    placeholderData: (previous) => previous,
  });
}

export function useClienteDetailQuery(id: number | null) {
  return useQuery({
    queryKey: id ? clientesKeys.detail(id) : ['clientes', 'detail', 'none'],
    queryFn: () => getCliente(id as number),
    enabled: id !== null,
  });
}

export function useCreateClienteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ClientePayload) => createCliente(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: clientesKeys.all });
      toast.success('Cliente cadastrado');
    },
    onError: (error) => toast.error(extractErrorMessage(error, 'Falha ao cadastrar cliente')),
  });
}

export function useUpdateClienteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<ClientePayload> }) =>
      updateCliente(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: clientesKeys.all });
      toast.success('Cliente atualizado');
    },
    onError: (error) => toast.error(extractErrorMessage(error, 'Falha ao atualizar cliente')),
  });
}

export function useDeleteClienteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteCliente(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: clientesKeys.all });
      toast.success('Cliente removido');
    },
    onError: (error) => toast.error(extractErrorMessage(error, 'Falha ao remover cliente')),
  });
}
