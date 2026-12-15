export type UserRole =
  | "SUPER_ADMIN"
  | "HOSPITAL_ADMIN"
  | "DOCTOR"
  | "NURSE"
  | "RECEPTIONIST"
  | "PHARMACIST"
  | "LAB_STAFF"
  | "BILLING_STAFF"
  | "PATIENT";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string;
  hospital_id?: string;
  is_active: boolean;
}

export interface Patient {
  id: string;
  patient_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  phone: string;
  phone_normalized: string;
  email?: string;
  address?: string;
  blood_group?: string;
  allergies?: string;
  chronic_conditions?: string;
  medical_history_summary?: string;
  is_merged: boolean;
  merged_into_id?: string;
  is_active: boolean;
}

export interface Doctor {
  id: string;
  user_id: string;
  department_id: string;
  license_number: string;
  specialization: string;
  qualification: string;
  years_of_experience: number;
  consultation_fee: number;
  room_number?: string;
  bio?: string;
  user?: User;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  head_of_department?: string;
  location?: string;
}

export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "CHECKED_IN"
  | "IN_CONSULTATION"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export interface Appointment {
  id: string;
  appointment_number: string;
  patient_id: string;
  doctor_id: string;
  department_id: string;
  scheduled_date: string;
  time_slot: string;
  reason_for_visit?: string;
  status: AppointmentStatus;
  waiting_time_minutes: number;
  consultation_duration_minutes: number;
  patient?: Patient;
  doctor?: Doctor;
  department?: Department;
}

export interface MedicalRecord {
  id: string;
  record_number: string;
  patient_id: string;
  doctor_id: string;
  appointment_id?: string;
  consultation_date: string;
  chief_complaint: string;
  diagnosis_icd10?: string;
  diagnosis_description: string;
  treatment_plan: string;
  is_signed: boolean;
  signed_at?: string;
  prescriptions?: Prescription[];
  amendments?: ClinicalAmendment[];
}

export interface PrescriptionItem {
  id: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  duration_days: number;
  quantity_prescribed: number;
  quantity_dispensed: number;
}

export interface Prescription {
  id: string;
  prescription_number: string;
  status: string;
  notes?: string;
  items: PrescriptionItem[];
}

export interface ClinicalAmendment {
  id: string;
  reason_for_amendment: string;
  previous_content: string;
  amended_content: string;
  amended_at: string;
}

export interface Ward {
  id: string;
  name: string;
  ward_type: string;
  daily_rate: number;
  capacity: number;
}

export interface Bed {
  id: string;
  ward_id: string;
  bed_number: string;
  status: "AVAILABLE" | "OCCUPIED" | "RESERVED" | "MAINTENANCE";
}

export interface Admission {
  id: string;
  admission_number: string;
  patient_id: string;
  doctor_id: string;
  ward_id: string;
  bed_id: string;
  admission_date: string;
  discharge_date?: string;
  status: string;
  admission_diagnosis: string;
  discharge_summary?: string;
}

export interface InvoiceItem {
  id: string;
  item_category: string;
  description: string;
  unit_price: number;
  quantity: number;
  total_price: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  issue_date: string;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  paid_amount: number;
  balance_amount: number;
  status: string;
  items: InvoiceItem[];
}

export interface Medicine {
  id: string;
  name: string;
  generic_name: string;
  category: string;
  dosage_form: string;
  strength: string;
  unit_price: number;
  reorder_level: number;
  total_stock: number;
  manufacturer?: string;
}

export interface LabTest {
  id: string;
  test_code: string;
  test_name: string;
  sample_type: string;
  price: number;
  normal_range_general?: string;
  unit?: string;
}

export interface LabOrder {
  id: string;
  order_number: string;
  patient_id: string;
  doctor_id: string;
  order_date: string;
  status: string;
  priority: string;
  clinical_notes?: string;
  results: LabResult[];
}

export interface LabResult {
  id: string;
  parameter_name: string;
  measured_value: string;
  unit?: string;
  reference_range?: string;
  flag: string;
}

export interface FMEAAssessment {
  id: string;
  process_name: string;
  failure_mode: string;
  potential_effect: string;
  potential_cause: string;
  severity: number;
  occurrence: number;
  detection: number;
  rpn: number;
  recommended_action: string;
  responsible_person: string;
  action_status: string;
  residual_severity?: number;
  residual_occurrence?: number;
  residual_detection?: number;
  residual_rpn?: number;
}

export interface ParetoItem {
  category: string;
  count: number;
  percentage: number;
  cumulative_percentage: number;
}

export interface CTQRecord {
  id: string;
  customer_requirement: string;
  quality_driver: string;
  measurable_characteristic: string;
  target_value: number;
  actual_value: number;
  unit: string;
  status: string;
  measurement_period?: string;
}

export interface PDCACycle {
  id: string;
  cycle_id: string;
  title: string;
  problem_statement: string;
  baseline_metrics: string;
  improvement_target: string;
  plan_actions: string;
  do_implementation_notes?: string;
  check_measured_results?: string;
  act_standardization_plan?: string;
  status: "PLAN" | "DO" | "CHECK" | "ACT" | "COMPLETED";
  responsible_person: string;
}

export interface Staff {
  id: string;
  user_id: string;
  department_id?: string;
  employee_id: string;
  designation: string;
  shift: string;
  joining_date?: string;
  is_active: boolean;
  user?: User;
}

export interface SIPOCMap {
  id: string;
  title: string;
  process_scope: string;
  suppliers: string[];
  inputs: string[];
  process_steps: string[];
  outputs: string[];
  customers: string[];
}

export interface QualityDefect {
  id: string;
  defect_id: string;
  category: string;
  description: string;
  severity: string;
  status: string;
  root_cause_category?: string;
  root_cause_detail?: string;
  corrective_action?: string;
  reported_at: string;
}

export interface FishboneAnalysis {
  id: string;
  problem_statement: string;
  department_id?: string;
  people_causes: string[];
  process_causes: string[];
  software_code_causes: string[];
  infrastructure_causes: string[];
  mitigation_summary?: string;
}

