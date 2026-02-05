import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { PublicPost, UserProfile, Comment, Reaction, FounderCertificate, AppStats, AnalyticsData } from '../backend';
import { Principal } from '@icp-sdk/core/principal';
import { ExternalBlob } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['appStats'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsData'] });
    },
  });
}

export function useGetUserProfile(userPrincipal: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfile | null>({
    queryKey: ['userProfile', userPrincipal?.toString()],
    queryFn: async () => {
      if (!actor || !userPrincipal) return null;
      return actor.getUserProfile(userPrincipal);
    },
    enabled: !!actor && !actorFetching && !!userPrincipal,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAllPosts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PublicPost[]>({
    queryKey: ['allPosts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPosts();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetPostsByUser(userPrincipal: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PublicPost[]>({
    queryKey: ['userPosts', userPrincipal?.toString()],
    queryFn: async () => {
      if (!actor || !userPrincipal) return [];
      return actor.getPostsByUser(userPrincipal);
    },
    enabled: !!actor && !actorFetching && !!userPrincipal,
  });
}

export function useCreatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, story, image }: { title: string; story: string; image: ExternalBlob | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createPost(title, story, image);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allPosts'] });
      queryClient.invalidateQueries({ queryKey: ['userPosts'] });
      queryClient.invalidateQueries({ queryKey: ['appStats'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsData'] });
    },
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, text }: { postId: bigint; text: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addComment(postId, text);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allPosts'] });
      queryClient.invalidateQueries({ queryKey: ['userPosts'] });
    },
  });
}

export function useReactToPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, emoji }: { postId: bigint; emoji: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.reactToPost(postId, emoji);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allPosts'] });
      queryClient.invalidateQueries({ queryKey: ['userPosts'] });
    },
  });
}

export function useGetFounderCertificate() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FounderCertificate | null>({
    queryKey: ['founderCertificate'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getFounderCertificate();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useInitializeFounderCertificate() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.initializeFounderCertificate();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['founderCertificate'] });
    },
  });
}

export function useGetAppStats() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<AppStats>({
    queryKey: ['appStats'],
    queryFn: async () => {
      if (!actor) return { totalUsers: 0n, totalPosts: 0n };
      return actor.getAppStats();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAnalyticsData() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<AnalyticsData>({
    queryKey: ['analyticsData'],
    queryFn: async () => {
      if (!actor) return { totalUsers: 0n, totalPosts: 0n, dailyActivity: [] };
      return actor.getAnalyticsData();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 30000,
  });
}
