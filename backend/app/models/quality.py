"""
MediFlow Total Quality Management (TQM) Core Models
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Fundamentals of Total Quality Management - Q10 Documentation

This module encapsulates TQM operational architectures:
- Failure Mode and Effects Analysis (FMEA) with automated RPN calculation
- SIPOC Process Mapping (Supplier -> Input -> Process -> Output -> Customer)
- Critical to Quality (CTQ) metric trees tied to operational waiting times
- Structured Defect Checksheets categorized by 4 Ishikawa Root Causes
- Fishbone (Cause-and-Effect) Analysis models
- Plan-Do-Check-Act (PDCA) Continuous Improvement (Kaizen) cycles
"""

from sqlalchemy import Column, String, ForeignKey, Text, Float, DateTime, Integer, JSON
from sqlalchemy.orm import relationship
from app.models.base import TenantModelBase, utc_now


class FMEAAssessment(TenantModelBase):
    """
    Failure Mode and Effects Analysis (FMEA) register.
    Quantifies healthcare delivery risks via Risk Priority Number:
    RPN = Severity (S) x Occurrence (O) x Detection (D)
    """
    __tablename__ = "fmea_assessments"

    process_name = Column(String(150), nullable=False, index=True)
    failure_mode = Column(String(255), nullable=False)
    potential_effect = Column(Text, nullable=False)
    potential_cause = Column(Text, nullable=False)

    # 1-10 Industrial Quality Scales
    severity = Column(Integer, nullable=False)    # 1 (Negligible) to 10 (Catastrophic)
    occurrence = Column(Integer, nullable=False)  # 1 (Extremely Unlikely) to 10 (Inevitable)
    detection = Column(Integer, nullable=False)   # 1 (Certain to Detect) to 10 (Impossible to Detect)
    rpn = Column(Integer, nullable=False, index=True) # S * O * D (Range: 1 to 1000)

    recommended_action = Column(Text, nullable=False)
    responsible_person = Column(String(150), nullable=False)
    target_date = Column(String(20), nullable=True)
    action_status = Column(String(30), default="OPEN", nullable=False) # OPEN, IN_PROGRESS, MITIGATED, CLOSED

    # Post-Mitigation Residual Scores
    residual_severity = Column(Integer, nullable=True)
    residual_occurrence = Column(Integer, nullable=True)
    residual_detection = Column(Integer, nullable=True)
    residual_rpn = Column(Integer, nullable=True)


class SIPOCMap(TenantModelBase):
    """
    SIPOC Process Map: Supplier -> Input -> Process -> Output -> Customer.
    Formalizes clinical and administrative process boundaries.
    """
    __tablename__ = "sipoc_maps"

    title = Column(String(150), nullable=False)
    process_scope = Column(String(255), nullable=False)
    
    # Comma-separated or JSON list of entities
    suppliers = Column(JSON, nullable=False)  # e.g., ["Patient", "Referring Physician", "Receptionist"]
    inputs = Column(JSON, nullable=False)     # e.g., ["Demographic Data", "Govt ID", "Chief Complaint"]
    process_steps = Column(JSON, nullable=False) # e.g., ["Identity Verification", "Triage Assessment", "Slot Booking"]
    outputs = Column(JSON, nullable=False)    # e.g., ["Verified Patient Profile", "Scheduled Encounter"]
    customers = Column(JSON, nullable=False)  # e.g., ["Attending Doctor", "Billing Department", "Patient"]


class CTQRecord(TenantModelBase):
    """
    Critical to Quality (CTQ) characteristic tracker.
    Translates Voice of Customer (VOC) into measurable operational targets.
    """
    __tablename__ = "ctq_records"

    customer_requirement = Column(String(255), nullable=False)  # VOC: "Minimal waiting in reception"
    quality_driver = Column(String(255), nullable=False)        # Driver: "Rapid check-in and doctor punctuality"
    measurable_characteristic = Column(String(255), nullable=False) # CTQ Metric: "Average Patient Waiting Time"
    
    target_value = Column(Float, nullable=False)  # e.g., 15.0
    actual_value = Column(Float, nullable=False)  # e.g., 18.2 (dynamically calculated)
    unit = Column(String(30), default="minutes", nullable=False)
    status = Column(String(30), default="COMPLIANT", nullable=False) # COMPLIANT, AT_RISK, NON_COMPLIANT
    measurement_period = Column(String(50), default="Weekly", nullable=False)


class QualityDefect(TenantModelBase):
    """
    Structured operational defect log and checksheet.
    Directly feeds Pareto 80/20 defect distribution and Ishikawa analysis.
    """
    __tablename__ = "quality_defects"

    defect_id = Column(String(50), nullable=False, unique=True, index=True) # e.g., DEF-2026-001
    category = Column(String(100), nullable=False, index=True)
    # Categories: SCHEDULING_ERROR, DUPLICATE_RECORD, BILLING_CORRECTION, 
    # INVENTORY_DISCREPANCY, MISSING_DOCUMENTATION, DELAYED_CONSULTATION, OTHER
    
    description = Column(Text, nullable=False)
    department_id = Column(String(36), ForeignKey("departments.id", ondelete="SET NULL"), nullable=True)
    severity = Column(String(20), default="MEDIUM", nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    status = Column(String(30), default="REPORTED", nullable=False, index=True) 
    # REPORTED, INVESTIGATING, CORRECTED, VERIFIED, CLOSED

    # 4-Category Root Cause Classification (Ishikawa / Fishbone)
    root_cause_category = Column(String(50), nullable=False) # PEOPLE, PROCESS, SOFTWARE_CODE, INFRASTRUCTURE
    root_cause_detail = Column(Text, nullable=True)
    corrective_action = Column(Text, nullable=True)
    
    assigned_to_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    reported_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    department = relationship("Department")
    assigned_to = relationship("User")


class FishboneAnalysis(TenantModelBase):
    """
    Ishikawa (Cause-and-Effect / Fishbone) Diagram model.
    Maps root causes across 4 core operational branches.
    """
    __tablename__ = "fishbone_analyses"

    problem_statement = Column(String(255), nullable=False) # The "Head" of the fish
    department_id = Column(String(36), ForeignKey("departments.id", ondelete="SET NULL"), nullable=True)

    # 4 Core Categories of Causes (JSON lists of primary causes and sub-causes)
    people_causes = Column(JSON, nullable=False)         # Staff training, fatigue, communication
    process_causes = Column(JSON, nullable=False)        # Standard operating procedures, triage handover
    software_code_causes = Column(JSON, nullable=False)  # Bug in slot validation, race condition, missing index
    infrastructure_causes = Column(JSON, nullable=False) # Network latency, terminal hardware, power backup
    
    mitigation_summary = Column(Text, nullable=True)


class PDCACycle(TenantModelBase):
    """
    Plan-Do-Check-Act (PDCA) Continuous Improvement (Kaizen) Cycle.
    Iteratively tracks clinical and operational quality optimizations.
    """
    __tablename__ = "pdca_cycles"

    cycle_id = Column(String(50), nullable=False, unique=True, index=True) # e.g., PDCA-2026-01
    title = Column(String(150), nullable=False)
    problem_statement = Column(Text, nullable=False)

    # 1. PLAN Phase
    baseline_metrics = Column(Text, nullable=False)  # e.g., "Avg waiting time: 42 mins, Duplicates: 6.4%"
    improvement_target = Column(Text, nullable=False)# e.g., "Reduce waiting time to < 20 mins, Duplicates to 0%"
    plan_actions = Column(Text, nullable=False)

    # 2. DO Phase
    do_implementation_notes = Column(Text, nullable=True)

    # 3. CHECK Phase
    check_measured_results = Column(Text, nullable=True)

    # 4. ACT Phase
    act_standardization_plan = Column(Text, nullable=True)

    responsible_person = Column(String(150), nullable=False)
    start_date = Column(String(20), nullable=False)
    due_date = Column(String(20), nullable=True)
    status = Column(String(30), default="PLAN", nullable=False, index=True) # PLAN, DO, CHECK, ACT, COMPLETED
    final_outcome = Column(Text, nullable=True)
