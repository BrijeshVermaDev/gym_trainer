import { PlanCurrency, SubscriptionStatus } from "./plan";

export enum UserRole {
  ADMIN = "admin",
  USER = "user",
}

export interface CurrentUserResponse {
  user_id: string;
  name: string;
  username: string;
  stripe_customer_id: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  plan: CurrentUserPlanResponse | null;
}

export interface CurrentUserPlanResponse {
  plan_id: string;
  name: string;
  plan_name: string;
  plan_price: number;
  plan_currency: PlanCurrency;
  subscription_status: SubscriptionStatus;
  subscription_expiry_date?: Date;
}
