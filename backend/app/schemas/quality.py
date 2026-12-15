"""
MediFlow Total Quality Management (TQM) Schemas
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Fundamentals of Total Quality Management - Q10 Documentation

This module defines Pydantic validation schemas for all TQM engineering components:
- FMEA (Failure Mode and Effects Analysis) with automated RPN validation
- SIPOC Process Mapping
- CTQ (Critical to Quality) performance metrics
- Pareto 80/20 Defect Analysis summaries
- Ishikawa (Fishbone) Cause-and-Effect diagrams
- PDCA Continuous Improvement (Kaizen) cycles
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


# ==============================================================================
# FMEA Schemas
# ==============================================================================

class FMEABase(BaseModel):
    process_name: str = Field(..., min_length=2, max_length=150)
    failure_mode: str = Field(..., min_length=2, max_length=255)
    potential_effect: str = Field(..., min_length=2)
    potential_cause: str = Field(..., min_length=2)
    severity: int = Field(..., ge=1, le=10)
    occurrence: int = Field(..., ge=1, le=10)
    detection: int = Field(..., ge=1, le=10)
    recommended_action: str = Field(..., min_length=2)
    responsible_person: str = Field(..., min_length=2, max_length=150)
    target_date: Optional[str] = None
    action_status: str = "OPEN"
    residual_severity: Optional[int] = Field(None, ge=1, le=10)
    residual_occurrence: Optional[int] = Field(None, ge=1, le=10)
    residual_detection: Optional[int] = Field(None, ge=1, le=10)


class FMEACreate(FMEABase):
    pass


class FMEAUpdate(BaseModel):
    failure_mode: Optional[str] = None
    potential_effect: Optional[str] = None
    potential_cause: Optional[str] = None
    severity: Optional[int] = Field(None, ge=1, le=10)
    occurrence: Optional[int] = Field(None, ge=1, le=10)
    detection: Optional[int] = Field(None, ge=1, le=10)
    recommended_action: Optional[str] = None
    responsible_person: Optional[str] = None
    target_date: Optional[str] = None
    action_status: Optional[str] = None
    residual_severity: Optional[int] = Field(None, ge=1, le=10)
    residual_occurrence: Optional[int] = Field(None, ge=1, le=10)
    residual_detection: Optional[int] = Field(None, ge=1, le=10)


class FMEAResponse(FMEABase):
    id: str
    hospital_id: str
    rpn: int
    residual_rpn: Optional[int] = None
    is_active: bool

    class Config:
        from_attributes = True


# ==============================================================================
# SIPOC Schemas
# ==============================================================================

class SIPOCBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    process_scope: str = Field(..., min_length=2, max_length=255)
    suppliers: List[str]
    inputs: List[str]
    process_steps: List[str]
    outputs: List[str]
    customers: List[str]


class SIPOCCreate(SIPOCBase):
    pass


class SIPOCResponse(SIPOCBase):
    id: str
    hospital_id: str
    is_active: bool

    class Config:
        from_attributes = True


# ==============================================================================
# CTQ Schemas
# ==============================================================================

class CTQBase(BaseModel):
    customer_requirement: str = Field(..., min_length=2, max_length=255)
    quality_driver: str = Field(..., min_length=2, max_length=255)
    measurable_characteristic: str = Field(..., min_length=2, max_length=255)
    target_value: float = Field(..., ge=0.0)
    actual_value: float = Field(..., ge=0.0)
    unit: str = "minutes"
    status: str = "COMPLIANT"
    measurement_period: str = "Weekly"


class CTQCreate(CTQBase):
    pass


class CTQUpdate(BaseModel):
    target_value: Optional[float] = None
    actual_value: Optional[float] = None
    status: Optional[str] = None
    measurement_period: Optional[str] = None


class CTQResponse(CTQBase):
    id: str
    hospital_id: str
    is_active: bool

    class Config:
        from_attributes = True


# ==============================================================================
# Defect & Checksheet Schemas (Pareto / Ishikawa)
# ==============================================================================

class DefectBase(BaseModel):
    category: str = Field(..., min_length=2, max_length=100)
    description: str = Field(..., min_length=2)
    department_id: Optional[str] = None
    severity: str = "MEDIUM"  # LOW, MEDIUM, HIGH, CRITICAL
    status: str = "REPORTED"  # REPORTED, INVESTIGATING, CORRECTED, VERIFIED, CLOSED
    root_cause_category: str  # PEOPLE, PROCESS, SOFTWARE_CODE, INFRASTRUCTURE
    root_cause_detail: Optional[str] = None
    corrective_action: Optional[str] = None
    assigned_to_id: Optional[str] = None


class DefectCreate(DefectBase):
    pass


class DefectUpdate(BaseModel):
    description: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None
    root_cause_category: Optional[str] = None
    root_cause_detail: Optional[str] = None
    corrective_action: Optional[str] = None
    assigned_to_id: Optional[str] = None


class DefectResponse(DefectBase):
    id: str
    defect_id: str
    hospital_id: str
    reported_at: datetime
    resolved_at: Optional[datetime] = None
    is_active: bool

    class Config:
        from_attributes = True


class ParetoItem(BaseModel):
    category: str
    count: int
    percentage: float
    cumulative_percentage: float


class ParetoAnalysisResponse(BaseModel):
    total_defects: int
    items: List[ParetoItem]


# ==============================================================================
# Fishbone (Ishikawa) Schemas
# ==============================================================================

class FishboneBase(BaseModel):
    problem_statement: str = Field(..., min_length=2, max_length=255)
    department_id: Optional[str] = None
    people_causes: List[str] = []
    process_causes: List[str] = []
    software_code_causes: List[str] = []
    infrastructure_causes: List[str] = []
    mitigation_summary: Optional[str] = None


class FishboneCreate(FishboneBase):
    pass


class FishboneResponse(FishboneBase):
    id: str
    hospital_id: str
    is_active: bool

    class Config:
        from_attributes = True


# ==============================================================================
# PDCA Continuous Improvement Schemas
# ==============================================================================

class PDCABase(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    problem_statement: str = Field(..., min_length=2)
    baseline_metrics: str = Field(..., min_length=2)
    improvement_target: str = Field(..., min_length=2)
    plan_actions: str = Field(..., min_length=2)
    do_implementation_notes: Optional[str] = None
    check_measured_results: Optional[str] = None
    act_standardization_plan: Optional[str] = None
    responsible_person: str = Field(..., min_length=2, max_length=150)
    start_date: str = Field(..., max_length=20)
    due_date: Optional[str] = None
    status: str = "PLAN"  # PLAN, DO, CHECK, ACT, COMPLETED
    final_outcome: Optional[str] = None


class PDCACreate(PDCABase):
    pass


class PDCAUpdate(BaseModel):
    title: Optional[str] = None
    plan_actions: Optional[str] = None
    do_implementation_notes: Optional[str] = None
    check_measured_results: Optional[str] = None
    act_standardization_plan: Optional[str] = None
    responsible_person: Optional[str] = None
    due_date: Optional[str] = None
    status: Optional[str] = None
    final_outcome: Optional[str] = None


class PDCAResponse(PDCABase):
    id: str
    cycle_id: str
    hospital_id: str
    is_active: bool

    class Config:
        from_attributes = True


# ==============================================================================
# TQM Comprehensive Dashboard Schemas
# ==============================================================================

class QualityDashboardMetrics(BaseModel):
    average_waiting_time_minutes: float
    duplicate_registration_rate_pct: float
    appointment_cancellation_rate_pct: float
    billing_correction_rate_pct: float
    medicine_stock_discrepancy_rate_pct: float
    operational_defect_frequency: int
    open_corrective_actions: int
    high_priority_risks_count: int
    fmea_high_rpn_count: int
    pdca_active_cycles_count: int
