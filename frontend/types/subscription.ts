export interface SubscribePayload {
  user_id: string;
  plan_id: string;
  coupon: string;
}

export interface SubscribeResponse {
  url: string;
}
