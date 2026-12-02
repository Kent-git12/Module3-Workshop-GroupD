import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosClient from '@api/axiosClient';
import type { Demand, DemandCreateRequest, DemandDetailsRequest, DemandPage, PositionRequest, PositionStatus, PositionStatusHistory } from '../../types/demand.types';

export const useDemands = (page = 0, archived = false, size = 20) =>
  useQuery({
    queryKey: ['demands', archived, page, size],
    queryFn: async ({ signal }): Promise<DemandPage> => {
      const response = await axiosClient.get<DemandPage>('/api/demands', { params: { archived, page, size }, signal });
      return response.data;
    }
  });

export const useDemand = (id?: string) =>
  useQuery({
    queryKey: ['demand', id],
    enabled: Boolean(id),
    queryFn: async ({ signal }): Promise<Demand> => {
      const response = await axiosClient.get<Demand>(`/api/demands/${id}`, { signal });
      return response.data;
    }
  });

const useDemandMutation = <T>(mutationFn: (payload: T) => Promise<Demand>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async (demand) => {
      queryClient.setQueryData(['demand', demand.id], demand);
      await queryClient.invalidateQueries({ queryKey: ['demands'] });
    }
  });
};

export const useCreateDemand = () =>
  useDemandMutation(async (payload: DemandCreateRequest) => {
    const response = await axiosClient.post<Demand>('/api/demands', payload);
    return response.data;
  });

export const useUpdateDemand = () =>
  useDemandMutation(async ({ id, payload }: { id: string; payload: DemandDetailsRequest }) => {
    const response = await axiosClient.put<Demand>(`/api/demands/${id}`, payload);
    return response.data;
  });

export const useAddDemandPosition = () =>
  useDemandMutation(async ({ demandId, payload }: { demandId: string; payload: PositionRequest }) => {
    const response = await axiosClient.post<Demand>(`/api/demands/${demandId}/positions`, payload);
    return response.data;
  });

export const useUpdateDemandPosition = () =>
  useDemandMutation(async ({ demandId, positionId, payload }: { demandId: string; positionId: string; payload: PositionRequest }) => {
    const response = await axiosClient.put<Demand>(`/api/demands/${demandId}/positions/${positionId}`, payload);
    return response.data;
  });

export const useArchiveDemand = () =>
  useDemandMutation(async (id: string) => {
    const response = await axiosClient.delete<Demand>(`/api/demands/${id}`);
    return response.data;
  });

export const useRestoreDemand = () =>
  useDemandMutation(async (id: string) => {
    const response = await axiosClient.post<Demand>(`/api/demands/${id}/restore`);
    return response.data;
  });

export const usePositionStatusHistory = (demandId: string, positionId: string, enabled: boolean) =>
  useQuery({
    queryKey: ['position-status-history', demandId, positionId],
    enabled,
    queryFn: async ({ signal }): Promise<PositionStatusHistory[]> => {
      const response = await axiosClient.get<PositionStatusHistory[]>(
        `/api/demands/${demandId}/positions/${positionId}/history`, { signal });
      return response.data;
    }
  });

export const useChangePositionStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ demandId, positionId, status, note }: {
      demandId: string; positionId: string; status: PositionStatus; note?: string;
    }): Promise<Demand> => {
      const response = await axiosClient.post<Demand>(
        `/api/demands/${demandId}/positions/${positionId}/status`, { status, note });
      return response.data;
    },
    onSuccess: async (demand, variables) => {
      queryClient.setQueryData(['demand', demand.id], demand);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['demands'] }),
        queryClient.invalidateQueries({ queryKey: ['position-status-history', variables.demandId, variables.positionId] })
      ]);
    }
  });
};
