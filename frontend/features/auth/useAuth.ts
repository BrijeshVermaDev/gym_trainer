import { useAuthStore } from "@/stores/authStore";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AuthResponse, LoginPayload, RegisterPayload } from "@/types/auth";
import { AuthService } from "@/service/auth.service";
import { UserService } from "@/service/user.service";
import { FaceRecognitionRequest } from "@/types/face-recognition";

export function useAuth() {
  const { accessToken, isAuthenticated, isLoading, login, logout, setLoading } =
    useAuthStore();

  const currentUserQuery = useQuery({
    queryKey: ["currentUser", accessToken],
    queryFn: () => {
      if (!accessToken) return null;
      return UserService.getCurrentUser(accessToken!);
    },
    enabled: !!accessToken,
  });

  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) => AuthService.login(payload),
    onMutate: () => setLoading(true),
    onSuccess: async (authResponse: AuthResponse) => {
      const user = await UserService.getCurrentUser(authResponse.access_token);
      login(user, authResponse.access_token);
      localStorage.setItem("refresh_token", authResponse.refresh_token);
    },
    onError: () => setLoading(false),
  });

  const loginWithFaceMutation = useMutation({
    mutationFn: (payload: FaceRecognitionRequest) =>
      AuthService.loginByFaceRecognition(payload),
    onMutate: () => setLoading(true),
    onSuccess: async (authResponse: AuthResponse) => {
      const user = await UserService.getCurrentUser(authResponse.access_token);
      login(user, authResponse.access_token);
      localStorage.setItem("refresh_token", authResponse.refresh_token);
    },
    onError: () => setLoading(false),
  });

  const logoutMutation = useMutation({
    // mutationFn: AuthService.logout,
    onSuccess: () => logout(),
  });

  const registerMutation = useMutation({
    mutationFn: (payload: RegisterPayload) => AuthService.register(payload),
    onMutate: () => setLoading(true),
    onSuccess: async (authResponse: AuthResponse) => {
      const user = await UserService.getCurrentUser(authResponse.access_token);
      login(user, authResponse.access_token);
      localStorage.setItem("refresh_token", authResponse.refresh_token);
    },
    onError: () => setLoading(false),
  });

  // const loginWithIIMutation = useMutation({
  //   mutationFn: signInWithII,
  //   onMutate: () => setLoading(true),
  //   onSuccess: (user: User) => login(user),
  //   onError: () => setLoading(false),
  // });

  return {
    isAuthenticated,
    isLoading,
    login: loginMutation.mutate,
    loginAsync: loginMutation.mutateAsync,
    loginError: loginMutation.error,
    isLoggingIn: loginMutation.isPending,
    loginWithFace: loginWithFaceMutation.mutate,
    loginWithFaceAsync: loginWithFaceMutation.mutateAsync,
    loginWithFaceError: loginWithFaceMutation.error,
    isLoggingInWithFace: loginWithFaceMutation.isPending,
    logout: logoutMutation.mutate,
    register: registerMutation.mutate,
    registerAsync: registerMutation.mutateAsync,
    registerError: registerMutation.error,
    isRegistering: registerMutation.isPending,
    currentUserQuery,
    // loginWithII: loginWithIIMutation.mutate,
    // loginWithIIAsync: loginWithIIMutation.mutateAsync,
    // loginWithIIError: loginWithIIMutation.error,
    // isLoggingInWithII: loginWithIIMutation.isPending,
  };
}
