import {useGetMeQuery, useUpdateProfileMutation} from '../api/profileApi';

export function useProfile() {
  const query = useGetMeQuery();
  const [updateProfile, updateState] = useUpdateProfileMutation();

  return {
    profile: query.data ?? null,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
    updateProfile,
    isUpdating: updateState.isLoading,
  };
}
