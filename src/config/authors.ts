export interface AuthorProfile {
  description: string;
  avatarUrl?: string;
}

export const authorProfiles: Record<string, AuthorProfile> = {
  "kritin-curtis": {
    description:
      "Kritin Curtis is Editor at MySecure.Homes, covering smart home security systems, cameras, smart locks, and the technology shaping residential safety.",
  },
};