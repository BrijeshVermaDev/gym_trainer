import { apiRequest } from "@/lib/api";
import { CurrentUserResponse } from "@/types/user";

export const UserService = {
  getCurrentUser: (accessToken: string) =>
    apiRequest<CurrentUserResponse>(`/user/current`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }),
};
