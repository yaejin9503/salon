export type Customer = {
  id: string;
  name: string;
  phone: string | null;
  birth_date: string | null;
  gender: "F" | "M" | null;
  hair_memo: string | null;
  personal_notes: string | null;
  photo_url: string | null;
  is_favorite: boolean;
  first_visit_date: string | null;
  last_visit_date: string | null;
  visit_count: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
};

export type Visit = {
  id: string;
  customer_id: string;
  visit_date: string;
  services: string[];
  price: number;
  notes: string | null;
  photo_urls: string[];
  next_visit_estimated: string | null;
  created_at: string;
};

export type Appointment = {
  id: string;
  customer_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  appointment_at: string;
  services: string[];
  memo: string | null;
  status: "scheduled" | "completed" | "cancelled" | "no_show";
  created_at: string;
};

export const SERVICE_PRESETS = [
  "커트",
  "염색",
  "뿌리염색",
  "펌",
  "매직",
  "드라이",
  "클리닉",
  "두피케어",
] as const;
