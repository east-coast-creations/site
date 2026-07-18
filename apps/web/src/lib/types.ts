// Hand-maintained row types matching supabase/migrations/0001_schema.sql.

export type AppRole = "admin" | "member";

export type PropertyStatus =
  | "scouting"
  | "under_contract"
  | "owned"
  | "renovating"
  | "listed"
  | "sold"
  | "transferred_to_homes";

export type TransactionType = "purchase" | "sale" | "transfer";

export type ContactRole =
  | "real_estate_agent"
  | "contractor"
  | "inspector"
  | "buyer"
  | "wholesaler"
  | "lender"
  | "title_company"
  | "designer"
  | "other";

export type PropertyContactRole =
  | "listing_agent"
  | "buyer_agent"
  | "general_contractor"
  | "subcontractor"
  | "inspector"
  | "lender"
  | "title_company"
  | "buyer"
  | "seller"
  | "designer"
  | "other";

export type DocumentKind =
  | "contract"
  | "inspection"
  | "permit"
  | "insurance"
  | "closing"
  | "other";

export type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "quoted"
  | "won"
  | "lost";

export type ProjectStatus = "design_concept" | "in_progress" | "completed";

export type PhotoStage = "before" | "during" | "after";

export type PaymentStatus =
  | "pending"
  | "active"
  | "succeeded"
  | "failed"
  | "canceled"
  | "refunded";

export interface AppUser {
  id: string;
  email: string;
  user_id: string | null;
  role: AppRole;
  full_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  city: string;
  summary: string | null;
  scope: string | null;
  status: ProjectStatus;
  property_id: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: string;
  project_id: string;
  storage_path: string;
  room: string | null;
  stage: PhotoStage;
  pair_group: string | null;
  alt_text: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Property {
  id: string;
  address: string;
  city: string;
  parcel_id: string | null;
  status: PropertyStatus;
  purchase_price: number | null;
  target_sale_price: number | null;
  arv_estimate: number | null;
  renovation_budget: number | null;
  actual_spend: number;
  contract_date: string | null;
  purchase_date: string | null;
  listed_date: string | null;
  sold_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  property_id: string;
  type: TransactionType;
  price: number;
  closing_date: string | null;
  title_company: string | null;
  lender: string | null;
  commission: number | null;
  notes: string | null;
  document_links: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  name: string;
  role: ContactRole;
  company: string | null;
  phone: string | null;
  email: string | null;
  license_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PropertyContact {
  id: string;
  property_id: string;
  contact_id: string;
  role: PropertyContactRole;
  notes: string | null;
  created_at: string;
  contact?: Contact;
}

export interface DocumentRow {
  id: string;
  property_id: string;
  kind: DocumentKind;
  title: string;
  storage_path: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  source: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  preferred_contact_time: string | null;
  city: string | null;
  project_type: string | null;
  budget_range: string | null;
  message: string | null;
  status: LeadStatus;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  stripe_subscription_id: string | null;
  stripe_customer_id: string | null;
  property_id: string | null;
  lead_id: string | null;
  amount_cents: number;
  currency: string;
  plan_terms: string | null;
  status: PaymentStatus;
  description: string | null;
  created_at: string;
  updated_at: string;
}
