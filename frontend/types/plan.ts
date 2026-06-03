export interface PlanResponse {
  id: string;
  price: number;
  name: string;
  plan_name: string;
  description: string;
  is_most_popular: boolean;
  currency: PlanCurrency;
  interval_count: number;
  features: {
    label: string;
    included: boolean;
    highlight: boolean;
  }[];
  interval: PlanInterval;
}

export enum PlanInterval {
  DAY = "day",
  WEEK = "week",
  MONTH = "month",
  YEAR = "year",
}

export enum PlanCurrency {
  USD = "usd",
}

export enum SubscriptionStatus {
  ACTIVE = "active",
  EXPIRED = "expired",
  CANCELLED = "cancelled",
}
