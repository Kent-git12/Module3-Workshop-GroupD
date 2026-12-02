import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosClient from '@api/axiosClient';
import type { CandidateEvent, CandidateEventType, PositionSuggestion, SuggestionHrReview, SuggestionStatus, TeamCandidate } from '../../types/demand.types';

export const useEmployeeCandidates = (positionId: string, search: string, enabled: boolean) =>
  useQuery({
    queryKey: ['employee-candidates', positionId, search],
    enabled,
    queryFn: async ({ signal }): Promise<TeamCandidate[]> => {
      const response = await axiosClient.get<TeamCandidate[]>(`/api/demand-positions/${positionId}/candidates`, {
        params: { search: search || undefined }, signal
      });
      return response.data;
    }
  });

export const useDemandSuggestions = (demandId?: string, enabled = true) =>
  useQuery({
    queryKey: ['suggestions', 'demand', demandId],
    enabled: Boolean(demandId) && enabled,
    queryFn: async ({ signal }): Promise<PositionSuggestion[]> => {
      const response = await axiosClient.get<PositionSuggestion[]>(`/api/demands/${demandId}/suggestions`, { signal });
      return response.data;
    }
  });

export const useDemandHrReviews = (demandId?: string, enabled = true) =>
  useQuery({
    queryKey: ['suggestion-hr-reviews', demandId],
    enabled: Boolean(demandId) && enabled,
    queryFn: async ({ signal }): Promise<SuggestionHrReview[]> => {
      const response = await axiosClient.get<SuggestionHrReview[]>(`/api/demands/${demandId}/hr-reviews`, { signal });
      return response.data;
    }
  });

export const useCandidateEvents = (demandId?: string, enabled = true) =>
  useQuery({
    queryKey: ['candidate-events', demandId],
    enabled: Boolean(demandId) && enabled,
    queryFn: async ({ signal }): Promise<CandidateEvent[]> => {
      const response = await axiosClient.get<CandidateEvent[]>(`/api/demands/${demandId}/candidate-events`, { signal });
      return response.data;
    }
  });

export const useAddCandidateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ positionId, suggestionId, eventType, occurredOn, note }: {
      positionId: string; suggestionId: string; eventType: CandidateEventType;
      occurredOn: string; note?: string;
    }): Promise<CandidateEvent> => {
      const response = await axiosClient.post<CandidateEvent>(
        `/api/demand-positions/${positionId}/suggestions/${suggestionId}/candidate-events`,
        { eventType, occurredOn, note });
      return response.data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['candidate-events'] }),
        queryClient.invalidateQueries({ queryKey: ['suggestions'] })
      ]);
    }
  });
};

export const useAddHrReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ positionId, suggestionId, note }: {
      positionId: string; suggestionId: string; note: string;
    }): Promise<SuggestionHrReview> => {
      const response = await axiosClient.post<SuggestionHrReview>(
        `/api/demand-positions/${positionId}/suggestions/${suggestionId}/hr-reviews`, { note });
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['suggestion-hr-reviews'] });
    }
  });
};

const useSuggestionMutation = <T>(mutationFn: (payload: T) => Promise<PositionSuggestion>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['suggestions'] }),
        queryClient.invalidateQueries({ queryKey: ['employee-candidates'] })
      ]);
    }
  });
};

export const useCreateSuggestion = () =>
  useSuggestionMutation(async ({ positionId, employeeId, note }: {
    positionId: string; employeeId: string; note: string;
  }) => {
    const response = await axiosClient.post<PositionSuggestion>(
      `/api/demand-positions/${positionId}/suggestions`, { employeeId, note });
    return response.data;
  });

export const useCreateSuggestions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ positionId, employeeIds, note }: {
      positionId: string; employeeIds: string[]; note: string;
    }): Promise<PositionSuggestion[]> => {
      const response = await axiosClient.post<PositionSuggestion[]>(
        `/api/demand-positions/${positionId}/suggestions/batch`, { employeeIds, note });
      return response.data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['suggestions'] }),
        queryClient.invalidateQueries({ queryKey: ['employee-candidates'] })
      ]);
    }
  });
};

export const useReviewSuggestion = () =>
  useSuggestionMutation(async ({ positionId, suggestionId, status, note }: {
    positionId: string; suggestionId: string; status: SuggestionStatus; note?: string;
  }) => {
    const response = await axiosClient.post<PositionSuggestion>(
      `/api/demand-positions/${positionId}/suggestions/${suggestionId}/review`, { status, note });
    return response.data;
  });

export const useWithdrawSuggestion = () =>
  useSuggestionMutation(async ({ positionId, suggestionId }: { positionId: string; suggestionId: string }) => {
    const response = await axiosClient.post<PositionSuggestion>(
      `/api/demand-positions/${positionId}/suggestions/${suggestionId}/withdraw`);
    return response.data;
  });
