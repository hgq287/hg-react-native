export type UserProfile = {
  uid: string;
  email: string;
  displayName: string;
  bio: string;
  avatarUrl?: string | null;
};

export type UpdateProfileRequest = {
  displayName?: string;
  bio?: string;
};
