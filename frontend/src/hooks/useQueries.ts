import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type {
    CaptainProfile,
    RiderProfile,
    Trip,
    UserProfile,
    BookingRequest,
    FareEstimateInput,
    FareEstimateResult,
    WithdrawalInput,
    RegisterCaptainInput,
    RegisterRiderInput,
    GPSUpdateRequest,
    Location,
    SOSAlert,
} from '../backend';
import { T } from '../backend';
import type { Principal } from '@dfinity/principal';

// ── User Profile ──────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
    const { actor, isFetching: actorFetching } = useActor();
    const { identity } = useInternetIdentity();

    const query = useQuery<UserProfile | null>({
        queryKey: ['currentUserProfile', identity?.getPrincipal().toString()],
        queryFn: async () => {
            if (!actor) throw new Error('Actor not available');
            return actor.getCallerUserProfile();
        },
        enabled: !!actor && !actorFetching && !!identity,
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
        },
    });
}

// ── Captain ───────────────────────────────────────────────────────────────────

export function useGetCaptainInfo() {
    const { actor, isFetching: actorFetching } = useActor();
    const { identity } = useInternetIdentity();

    return useQuery<CaptainProfile | null>({
        queryKey: ['captainInfo', identity?.getPrincipal().toString()],
        queryFn: async () => {
            if (!actor) throw new Error('Actor not available');
            return actor.getCaptainInfo();
        },
        enabled: !!actor && !actorFetching && !!identity,
        retry: false,
    });
}

// Alias for backward compat
export const useCaptainInfo = useGetCaptainInfo;

export function useRegisterCaptain() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: RegisterCaptainInput) => {
            if (!actor) throw new Error('Actor not available');
            return actor.registerCaptain(input);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['captainInfo'] });
            queryClient.invalidateQueries({ queryKey: ['adminCaptainList'] });
        },
    });
}

export function useRechargeCaptain() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (amount: bigint) => {
            if (!actor) throw new Error('Actor not available');
            return actor.rechargeCaptain({ amount });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['captainInfo'] });
        },
    });
}

// ── Rider ─────────────────────────────────────────────────────────────────────

export function useGetRiderProfile() {
    const { actor, isFetching: actorFetching } = useActor();
    const { identity } = useInternetIdentity();

    return useQuery<RiderProfile | null>({
        queryKey: ['riderProfile', identity?.getPrincipal().toString()],
        queryFn: async () => {
            if (!actor) throw new Error('Actor not available');
            return actor.getRiderProfile();
        },
        enabled: !!actor && !actorFetching && !!identity,
        retry: false,
    });
}

// Alias
export const useRiderProfile = useGetRiderProfile;

export function useRegisterRider() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: RegisterRiderInput) => {
            if (!actor) throw new Error('Actor not available');
            return actor.registerRider(input);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['riderProfile'] });
        },
    });
}

// ── Fare ──────────────────────────────────────────────────────────────────────

export function useCalculateFare(input: FareEstimateInput | null) {
    const { actor, isFetching: actorFetching } = useActor();

    return useQuery<FareEstimateResult>({
        queryKey: ['fare', input?.vehicleType, input?.distance],
        queryFn: async () => {
            if (!actor || !input) throw new Error('Actor or input not available');
            return actor.calculateFare(input);
        },
        enabled: !!actor && !actorFetching && !!input && input.distance > 0,
        staleTime: 30_000,
    });
}

// ── Booking ───────────────────────────────────────────────────────────────────

export function useBookRide() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (request: BookingRequest) => {
            if (!actor) throw new Error('Actor not available');
            return actor.bookRide(request);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['activeTrips'] });
            queryClient.invalidateQueries({ queryKey: ['currentTrip'] });
        },
    });
}

export function useGetActiveTrips() {
    const { actor, isFetching: actorFetching } = useActor();
    const { identity } = useInternetIdentity();

    return useQuery<Trip[]>({
        queryKey: ['activeTrips', identity?.getPrincipal().toString()],
        queryFn: async () => {
            if (!actor) return [];
            return actor.getActiveTrips();
        },
        enabled: !!actor && !actorFetching && !!identity,
        refetchInterval: 5000,
    });
}

export function useGetCurrentTrip() {
    const { actor, isFetching: actorFetching } = useActor();
    const { identity } = useInternetIdentity();

    return useQuery<Trip | null>({
        queryKey: ['currentTrip', identity?.getPrincipal().toString()],
        queryFn: async () => {
            if (!actor || !identity) return null;
            try {
                return await actor.getCurrentTrip(identity.getPrincipal());
            } catch {
                return null;
            }
        },
        enabled: !!actor && !actorFetching && !!identity,
        refetchInterval: 5000,
    });
}

export function useUpdateTripStatus() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ tripId, status }: { tripId: string; status: T }) => {
            if (!actor) throw new Error('Actor not available');
            return actor.updateTripStatus(tripId, status);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['currentTrip'] });
            queryClient.invalidateQueries({ queryKey: ['activeTrips'] });
            queryClient.invalidateQueries({ queryKey: ['tripHistory'] });
            queryClient.invalidateQueries({ queryKey: ['captainInfo'] });
        },
    });
}

// ── GPS ───────────────────────────────────────────────────────────────────────

export function useUpdateGPS() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (update: GPSUpdateRequest) => {
            if (!actor) throw new Error('Actor not available');
            return actor.updateGPS(update);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['currentTrip'] });
        },
    });
}

// ── Trip History ──────────────────────────────────────────────────────────────

export function useGetTripHistory() {
    const { actor, isFetching: actorFetching } = useActor();
    const { identity } = useInternetIdentity();

    return useQuery<Trip[]>({
        queryKey: ['tripHistory', identity?.getPrincipal().toString()],
        queryFn: async () => {
            if (!actor || !identity) return [];
            return actor.getTripHistory(identity.getPrincipal());
        },
        enabled: !!actor && !actorFetching && !!identity,
    });
}

// Alias
export function useTripHistory(principal: Principal | null) {
    const { actor, isFetching: actorFetching } = useActor();

    return useQuery<Trip[]>({
        queryKey: ['tripHistory', principal?.toString()],
        queryFn: async () => {
            if (!actor || !principal) return [];
            return actor.getTripHistory(principal);
        },
        enabled: !!actor && !actorFetching && !!principal,
    });
}

// ── Withdrawal ────────────────────────────────────────────────────────────────

export function useRequestWithdrawal() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: WithdrawalInput) => {
            if (!actor) throw new Error('Actor not available');
            return actor.requestWithdrawal(input);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['withdrawalRequests'] });
        },
    });
}

// ── SOS ───────────────────────────────────────────────────────────────────────

export function useSendSOS() {
    const { actor } = useActor();

    return useMutation({
        mutationFn: async ({ tripId, location }: { tripId: string; location: Location }) => {
            if (!actor) throw new Error('Actor not available');
            return actor.sendSOS(tripId, location);
        },
    });
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export function useAdminCaptainList(enabled: boolean = true) {
    const { actor, isFetching: actorFetching } = useActor();

    return useQuery<CaptainProfile[]>({
        queryKey: ['adminCaptainList'],
        queryFn: async () => {
            if (!actor) throw new Error('Actor not available');
            return actor.getAdminCaptainList();
        },
        enabled: !!actor && !actorFetching && enabled,
        retry: 1,
        staleTime: 0,
    });
}

export function useAdminApproveCaptain() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (captainId: Principal) => {
            if (!actor) throw new Error('Actor not available');
            return actor.adminApproveCaptain(captainId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminCaptainList'] });
        },
    });
}

export function useAdminRejectCaptain() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ captainId, reason }: { captainId: Principal; reason: string }) => {
            if (!actor) throw new Error('Actor not available');
            return actor.adminRejectCaptain(captainId, reason);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['adminCaptainList'] });
        },
    });
}
