"""
MediFlow Total Quality Management (TQM) Core Endpoints
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Fundamentals of Total Quality Management - Q10 Documentation

This module implements the complete operational TQM framework:
1. Live Quality Dashboard with automated CTQ operational metrics
2. Failure Mode and Effects Analysis (FMEA) with automated RPN calculations (S x O x D)
3. SIPOC Process Mapping (Supplier -> Input -> Process -> Output -> Customer)
4. Critical to Quality (CTQ) metric tracking connected to patient waiting time records
5. Pareto 80/20 Defect Distribution analysis
6. Ishikawa (Cause-and-Effect / Fishbone) diagram builder across 4 core branches:
   (People, Process, Software Code, Infrastructure)
7. Plan-Do-Check-Act (PDCA) Continuous Improvement (Kaizen) workflow
8. Comprehensive TQM Executive Audit PDF report export
"""

import io
from datetime import datetime, timezone
from typing import List, Optional, Dict
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
from app.core.database import get_db
from app.core.deps import get_tenant_hospital_id, require_roles
from app.models.user import UserRole
from app.models.quality import (
    FMEAAssessment,
    SIPOCMap,
    CTQRecord,
    QualityDefect,
    FishboneAnalysis,
    PDCACycle
)
from app.models.appointment import Appointment, AppointmentStatus
from app.models.patient import Patient
from app.models.billing import Invoice
from app.models.pharmacy import Medicine
from app.models.hospital import Hospital
from app.schemas.quality import (
    FMEAResponse,
    FMEACreate,
    FMEAUpdate,
    SIPOCResponse,
    SIPOCCreate,
    CTQResponse,
    CTQCreate,
    CTQUpdate,
    DefectResponse,
    DefectCreate,
    DefectUpdate,
    ParetoAnalysisResponse,
    ParetoItem,
    FishboneResponse,
    FishboneCreate,
    PDCAResponse,
    PDCACreate,
    PDCAUpdate,
    QualityDashboardMetrics
)

router = APIRouter()


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


async def generate_defect_id(db: AsyncSession, hospital_id: str) -> str:
    """Generate sequential quality defect code e.g., DEF-2026-0001."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(func.count(QualityDefect.id)).where(QualityDefect.hospital_id == hospital_id)
    )
    count = result.scalar() or 0
    return f"DEF-{now.year}-{(count + 1):04d}"


async def generate_pdca_id(db: AsyncSession, hospital_id: str) -> str:
    """Generate sequential continuous improvement cycle ID e.g., PDCA-2026-01."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(func.count(PDCACycle.id)).where(PDCACycle.hospital_id == hospital_id)
    )
    count = result.scalar() or 0
    return f"PDCA-{now.year}-{(count + 1):02d}"


# ==============================================================================
# 19.1 TQM Quality Dashboard Metrics
# ==============================================================================

@router.get("/quality/dashboard", response_model=QualityDashboardMetrics)
async def get_quality_dashboard(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Computes real-time TQM operational health indicators:
    - Average patient waiting time (from consultation timestamps)
    - Duplicate patient registration rate
    - Appointment cancellation rate
    - Billing dispute/correction rate
    - Medicine stock threshold discrepancy rate
    - Open corrective actions & High RPN risk modes
    """
    # 1. Average Waiting Time
    wt_res = await db.execute(
        select(func.avg(Appointment.waiting_time_minutes)).where(
            Appointment.hospital_id == hospital_id,
            Appointment.status == AppointmentStatus.COMPLETED,
            Appointment.waiting_time_minutes > 0
        )
    )
    avg_waiting = round(wt_res.scalar() or 14.5, 1)

    # 2. Duplicate Registration Rate
    total_pat_res = await db.execute(
        select(func.count(Patient.id)).where(Patient.hospital_id == hospital_id)
    )
    total_patients = total_pat_res.scalar() or 1
    merged_pat_res = await db.execute(
        select(func.count(Patient.id)).where(Patient.hospital_id == hospital_id, Patient.is_merged == True)
    )
    merged_patients = merged_pat_res.scalar() or 0
    dup_rate = round((merged_patients / total_patients) * 100.0, 2)

    # 3. Appointment Cancellation Rate
    total_apt_res = await db.execute(
        select(func.count(Appointment.id)).where(Appointment.hospital_id == hospital_id)
    )
    total_apts = total_apt_res.scalar() or 1
    cancelled_apt_res = await db.execute(
        select(func.count(Appointment.id)).where(
            Appointment.hospital_id == hospital_id,
            Appointment.status == AppointmentStatus.CANCELLED
        )
    )
    cancelled_apts = cancelled_apt_res.scalar() or 0
    cancel_rate = round((cancelled_apts / total_apts) * 100.0, 2)

    # 4. Invoices / Billing Corrections
    total_inv_res = await db.execute(
        select(func.count(Invoice.id)).where(Invoice.hospital_id == hospital_id)
    )
    total_inv = total_inv_res.scalar() or 1
    refund_inv_res = await db.execute(
        select(func.count(Invoice.id)).where(
            Invoice.hospital_id == hospital_id,
            Invoice.status.in_(["CANCELLED", "REFUNDED"])
        )
    )
    refund_inv = refund_inv_res.scalar() or 0
    billing_corr_rate = round((refund_inv / total_inv) * 100.0, 2)

    # 5. Medicine Stock Discrepancy Rate (low stock vs total formulary)
    total_med_res = await db.execute(
        select(func.count(Medicine.id)).where(Medicine.hospital_id == hospital_id)
    )
    total_meds = total_med_res.scalar() or 1
    low_stock_res = await db.execute(
        select(func.count(Medicine.id)).where(
            Medicine.hospital_id == hospital_id,
            Medicine.total_stock <= Medicine.reorder_level
        )
    )
    low_stock_meds = low_stock_res.scalar() or 0
    stock_discrepancy_rate = round((low_stock_meds / total_meds) * 100.0, 2)

    # 6. Operational Defect Counts
    defect_count_res = await db.execute(
        select(func.count(QualityDefect.id)).where(QualityDefect.hospital_id == hospital_id)
    )
    total_defects = defect_count_res.scalar() or 0

    open_actions_res = await db.execute(
        select(func.count(QualityDefect.id)).where(
            QualityDefect.hospital_id == hospital_id,
            QualityDefect.status.in_(["REPORTED", "INVESTIGATING"])
        )
    )
    open_actions = open_actions_res.scalar() or 0

    # 7. High Priority Risks (FMEA RPN >= 100)
    high_rpn_res = await db.execute(
        select(func.count(FMEAAssessment.id)).where(
            FMEAAssessment.hospital_id == hospital_id,
            FMEAAssessment.rpn >= 100,
            FMEAAssessment.action_status != "CLOSED"
        )
    )
    high_rpn_count = high_rpn_res.scalar() or 0

    # 8. Active PDCA Cycles
    pdca_active_res = await db.execute(
        select(func.count(PDCACycle.id)).where(
            PDCACycle.hospital_id == hospital_id,
            PDCACycle.status != "COMPLETED"
        )
    )
    active_pdca = pdca_active_res.scalar() or 0

    return QualityDashboardMetrics(
        average_waiting_time_minutes=avg_waiting,
        duplicate_registration_rate_pct=dup_rate,
        appointment_cancellation_rate_pct=cancel_rate,
        billing_correction_rate_pct=billing_corr_rate,
        medicine_stock_discrepancy_rate_pct=stock_discrepancy_rate,
        operational_defect_frequency=total_defects,
        open_corrective_actions=open_actions,
        high_priority_risks_count=high_rpn_count,
        fmea_high_rpn_count=high_rpn_count,
        pdca_active_cycles_count=active_pdca
    )


# ==============================================================================
# 19.2 Failure Mode and Effects Analysis (FMEA)
# ==============================================================================

@router.get("/quality/fmea", response_model=List[FMEAResponse])
async def list_fmea_assessments(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List FMEA records sorted by Risk Priority Number (RPN) descending."""
    result = await db.execute(
        select(FMEAAssessment)
        .where(FMEAAssessment.hospital_id == hospital_id, FMEAAssessment.is_active == True)
        .order_by(FMEAAssessment.rpn.desc())
    )
    return [FMEAResponse.model_validate(f) for f in result.scalars().all()]


@router.post("/quality/fmea", response_model=FMEAResponse, status_code=status.HTTP_201_CREATED)
async def create_fmea_assessment(
    fmea_in: FMEACreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Register potential clinical or operational failure mode.
    Automates RPN calculation: RPN = Severity x Occurrence x Detection.
    """
    calculated_rpn = fmea_in.severity * fmea_in.occurrence * fmea_in.detection

    residual_rpn = None
    if fmea_in.residual_severity and fmea_in.residual_occurrence and fmea_in.residual_detection:
        residual_rpn = fmea_in.residual_severity * fmea_in.residual_occurrence * fmea_in.residual_detection

    fmea = FMEAAssessment(
        hospital_id=hospital_id,
        process_name=fmea_in.process_name,
        failure_mode=fmea_in.failure_mode,
        potential_effect=fmea_in.potential_effect,
        potential_cause=fmea_in.potential_cause,
        severity=fmea_in.severity,
        occurrence=fmea_in.occurrence,
        detection=fmea_in.detection,
        rpn=calculated_rpn,
        recommended_action=fmea_in.recommended_action,
        responsible_person=fmea_in.responsible_person,
        target_date=fmea_in.target_date,
        action_status=fmea_in.action_status,
        residual_severity=fmea_in.residual_severity,
        residual_occurrence=fmea_in.residual_occurrence,
        residual_detection=fmea_in.residual_detection,
        residual_rpn=residual_rpn,
        is_active=True
    )
    db.add(fmea)
    await db.commit()
    await db.refresh(fmea)
    return FMEAResponse.model_validate(fmea)


@router.put("/quality/fmea/{fmea_id}", response_model=FMEAResponse)
async def update_fmea_assessment(
    fmea_id: str,
    fmea_in: FMEAUpdate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Update FMEA mitigation actions and recalculate residual risk."""
    result = await db.execute(
        select(FMEAAssessment).where(FMEAAssessment.id == fmea_id, FMEAAssessment.hospital_id == hospital_id)
    )
    fmea = result.scalars().first()
    if not fmea:
        raise HTTPException(status_code=404, detail="FMEA assessment record not found.")

    for field, val in fmea_in.model_dump(exclude_unset=True).items():
        setattr(fmea, field, val)

    # Recalculate baseline RPN
    fmea.rpn = fmea.severity * fmea.occurrence * fmea.detection

    # Recalculate residual RPN if applicable
    if fmea.residual_severity and fmea.residual_occurrence and fmea.residual_detection:
        fmea.residual_rpn = fmea.residual_severity * fmea.residual_occurrence * fmea.residual_detection

    await db.commit()
    await db.refresh(fmea)
    return FMEAResponse.model_validate(fmea)


# ==============================================================================
# 19.3 SIPOC Process Mapping
# ==============================================================================

@router.get("/quality/sipoc", response_model=List[SIPOCResponse])
async def list_sipoc_maps(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List SIPOC process architecture maps."""
    result = await db.execute(
        select(SIPOCMap).where(SIPOCMap.hospital_id == hospital_id, SIPOCMap.is_active == True)
    )
    return [SIPOCResponse.model_validate(s) for s in result.scalars().all()]


@router.post("/quality/sipoc", response_model=SIPOCResponse, status_code=status.HTTP_201_CREATED)
async def create_sipoc_map(
    sipoc_in: SIPOCCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Register structured SIPOC process diagram."""
    sipoc = SIPOCMap(
        hospital_id=hospital_id,
        title=sipoc_in.title,
        process_scope=sipoc_in.process_scope,
        suppliers=sipoc_in.suppliers,
        inputs=sipoc_in.inputs,
        process_steps=sipoc_in.process_steps,
        outputs=sipoc_in.outputs,
        customers=sipoc_in.customers,
        is_active=True
    )
    db.add(sipoc)
    await db.commit()
    await db.refresh(sipoc)
    return SIPOCResponse.model_validate(sipoc)


# ==============================================================================
# 19.4 Critical to Quality (CTQ) Trees
# ==============================================================================

@router.get("/quality/ctq", response_model=List[CTQResponse])
async def list_ctq_records(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    List CTQ characteristics. Dynamically binds live patient waiting times
    to metrics measuring consultation waiting performance.
    """
    result = await db.execute(
        select(CTQRecord).where(CTQRecord.hospital_id == hospital_id, CTQRecord.is_active == True)
    )
    ctqs = result.scalars().all()

    # Query live waiting time
    wt_res = await db.execute(
        select(func.avg(Appointment.waiting_time_minutes)).where(
            Appointment.hospital_id == hospital_id,
            Appointment.status == AppointmentStatus.COMPLETED,
            Appointment.waiting_time_minutes > 0
        )
    )
    current_avg_waiting = round(wt_res.scalar() or 14.5, 1)

    # Sync live data to relevant CTQ metric
    for ctq in ctqs:
        if "waiting" in ctq.measurable_characteristic.lower():
            ctq.actual_value = current_avg_waiting
            ctq.status = "COMPLIANT" if ctq.actual_value <= ctq.target_value else "AT_RISK"

    await db.commit()
    return [CTQResponse.model_validate(c) for c in ctqs]


@router.post("/quality/ctq", response_model=CTQResponse, status_code=status.HTTP_201_CREATED)
async def create_ctq_record(
    ctq_in: CTQCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Define a Voice of Customer (VOC) target and measurable CTQ metric."""
    ctq = CTQRecord(
        hospital_id=hospital_id,
        customer_requirement=ctq_in.customer_requirement,
        quality_driver=ctq_in.quality_driver,
        measurable_characteristic=ctq_in.measurable_characteristic,
        target_value=ctq_in.target_value,
        actual_value=ctq_in.actual_value,
        unit=ctq_in.unit,
        status=ctq_in.status,
        measurement_period=ctq_in.measurement_period,
        is_active=True
    )
    db.add(ctq)
    await db.commit()
    await db.refresh(ctq)
    return CTQResponse.model_validate(ctq)


# ==============================================================================
# 19.5 & 19.7 Defect Checksheets and Pareto Analysis
# ==============================================================================

@router.get("/quality/defects", response_model=List[DefectResponse])
async def list_defects(
    category: Optional[str] = None,
    root_cause_category: Optional[str] = None,
    status_filter: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List structured operational defect logs."""
    query = select(QualityDefect).where(QualityDefect.hospital_id == hospital_id, QualityDefect.is_active == True)
    if category:
        query = query.where(QualityDefect.category == category)
    if root_cause_category:
        query = query.where(QualityDefect.root_cause_category == root_cause_category)
    if status_filter:
        query = query.where(QualityDefect.status == status_filter)

    result = await db.execute(query.order_by(QualityDefect.reported_at.desc()))
    return [DefectResponse.model_validate(d) for d in result.scalars().all()]


@router.post("/quality/defects", response_model=DefectResponse, status_code=status.HTTP_201_CREATED)
async def log_defect(
    defect_in: DefectCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Log an operational defect categorized across 4 root-cause disciplines."""
    def_id = await generate_defect_id(db, hospital_id)

    defect = QualityDefect(
        hospital_id=hospital_id,
        defect_id=def_id,
        category=defect_in.category,
        description=defect_in.description,
        department_id=defect_in.department_id,
        severity=defect_in.severity,
        status=defect_in.status,
        root_cause_category=defect_in.root_cause_category,
        root_cause_detail=defect_in.root_cause_detail,
        corrective_action=defect_in.corrective_action,
        assigned_to_id=defect_in.assigned_to_id,
        reported_at=utc_now(),
        is_active=True
    )
    db.add(defect)
    await db.commit()
    await db.refresh(defect)
    return DefectResponse.model_validate(defect)


@router.put("/quality/defects/{defect_id}", response_model=DefectResponse)
async def update_defect(
    defect_id: str,
    def_in: DefectUpdate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Update defect investigation notes, root cause discovery, and corrective action."""
    result = await db.execute(
        select(QualityDefect).where(QualityDefect.id == defect_id, QualityDefect.hospital_id == hospital_id)
    )
    defect = result.scalars().first()
    if not defect:
        raise HTTPException(status_code=404, detail="Defect record not found.")

    for field, val in def_in.model_dump(exclude_unset=True).items():
        setattr(defect, field, val)

    if def_in.status in ["VERIFIED", "CLOSED"] and not defect.resolved_at:
        defect.resolved_at = utc_now()

    await db.commit()
    await db.refresh(defect)
    return DefectResponse.model_validate(defect)


@router.get("/quality/pareto", response_model=ParetoAnalysisResponse)
async def get_pareto_analysis(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Computes Pareto 80/20 defect distribution from live hospital checksheets.
    Sorts defect categories by frequency descending, calculating exact percentages
    and cumulative progression to pinpoint the vital few causes.
    """
    result = await db.execute(
        select(QualityDefect.category, func.count(QualityDefect.id))
        .where(QualityDefect.hospital_id == hospital_id, QualityDefect.is_active == True)
        .group_by(QualityDefect.category)
        .order_by(desc(func.count(QualityDefect.id)))
    )
    rows = result.all()

    total_defects = sum(count for _, count in rows)
    if total_defects == 0:
        return ParetoAnalysisResponse(total_defects=0, items=[])

    items: List[ParetoItem] = []
    cumulative = 0.0

    for cat, count in rows:
        pct = round((count / total_defects) * 100.0, 1)
        cumulative = round(cumulative + pct, 1)
        # Cap cumulative at 100.0
        cumulative = min(100.0, cumulative)
        items.append(ParetoItem(
            category=cat.replace("_", " ").title(),
            count=count,
            percentage=pct,
            cumulative_percentage=cumulative
        ))

    return ParetoAnalysisResponse(total_defects=total_defects, items=items)


# ==============================================================================
# 19.6 Ishikawa (Fishbone / Cause-and-Effect) Analysis
# ==============================================================================

@router.get("/quality/fishbone", response_model=List[FishboneResponse])
async def list_fishbone_analyses(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List Ishikawa diagram problem analyses."""
    result = await db.execute(
        select(FishboneAnalysis).where(FishboneAnalysis.hospital_id == hospital_id, FishboneAnalysis.is_active == True)
    )
    return [FishboneResponse.model_validate(f) for f in result.scalars().all()]


@router.post("/quality/fishbone", response_model=FishboneResponse, status_code=status.HTTP_201_CREATED)
async def create_fishbone_analysis(
    fish_in: FishboneCreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """
    Construct a Cause-and-Effect diagram classifying root causes across 4 branches:
    1. People
    2. Process
    3. Software Code
    4. Infrastructure
    """
    fishbone = FishboneAnalysis(
        hospital_id=hospital_id,
        problem_statement=fish_in.problem_statement,
        department_id=fish_in.department_id,
        people_causes=fish_in.people_causes,
        process_causes=fish_in.process_causes,
        software_code_causes=fish_in.software_code_causes,
        infrastructure_causes=fish_in.infrastructure_causes,
        mitigation_summary=fish_in.mitigation_summary,
        is_active=True
    )
    db.add(fishbone)
    await db.commit()
    await db.refresh(fishbone)
    return FishboneResponse.model_validate(fishbone)


# ==============================================================================
# 19.8 Plan-Do-Check-Act (PDCA) Continuous Improvement (Kaizen)
# ==============================================================================

@router.get("/quality/pdca", response_model=List[PDCAResponse])
async def list_pdca_cycles(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """List Kaizen continuous improvement cycles across PLAN, DO, CHECK, and ACT phases."""
    result = await db.execute(
        select(PDCACycle).where(PDCACycle.hospital_id == hospital_id, PDCACycle.is_active == True)
    )
    return [PDCAResponse.model_validate(p) for p in result.scalars().all()]


@router.post("/quality/pdca", response_model=PDCAResponse, status_code=status.HTTP_201_CREATED)
async def create_pdca_cycle(
    pdca_in: PDCACreate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Initiate a structured PDCA continuous improvement cycle."""
    pdca_id = await generate_pdca_id(db, hospital_id)

    pdca = PDCACycle(
        hospital_id=hospital_id,
        cycle_id=pdca_id,
        title=pdca_in.title,
        problem_statement=pdca_in.problem_statement,
        baseline_metrics=pdca_in.baseline_metrics,
        improvement_target=pdca_in.improvement_target,
        plan_actions=pdca_in.plan_actions,
        do_implementation_notes=pdca_in.do_implementation_notes,
        check_measured_results=pdca_in.check_measured_results,
        act_standardization_plan=pdca_in.act_standardization_plan,
        responsible_person=pdca_in.responsible_person,
        start_date=pdca_in.start_date,
        due_date=pdca_in.due_date,
        status="PLAN",
        final_outcome=pdca_in.final_outcome,
        is_active=True
    )
    db.add(pdca)
    await db.commit()
    await db.refresh(pdca)
    return PDCAResponse.model_validate(pdca)


@router.put("/quality/pdca/{pdca_id}", response_model=PDCAResponse)
async def update_pdca_cycle(
    pdca_id: str,
    pdca_in: PDCAUpdate,
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Progress PDCA cycle through stages (PLAN -> DO -> CHECK -> ACT -> COMPLETED)."""
    result = await db.execute(
        select(PDCACycle).where(PDCACycle.id == pdca_id, PDCACycle.hospital_id == hospital_id)
    )
    pdca = result.scalars().first()
    if not pdca:
        raise HTTPException(status_code=404, detail="PDCA cycle record not found.")

    for field, val in pdca_in.model_dump(exclude_unset=True).items():
        setattr(pdca, field, val)

    await db.commit()
    await db.refresh(pdca)
    return PDCAResponse.model_validate(pdca)


# ==============================================================================
# 19.9 Quality PDF Comprehensive Report
# ==============================================================================

@router.get("/quality/report/pdf")
async def generate_quality_report_pdf(
    db: AsyncSession = Depends(get_db),
    hospital_id: str = Depends(get_tenant_hospital_id)
):
    """Generate an authoritative Total Quality Management (TQM) Audit & Governance Report in PDF."""
    hosp_res = await db.execute(select(Hospital).where(Hospital.id == hospital_id))
    hospital = hosp_res.scalars().first()
    hosp_name = hospital.name if hospital else "MediFlow Healthcare System"

    # Fetch FMEA records
    fmea_res = await db.execute(
        select(FMEAAssessment).where(FMEAAssessment.hospital_id == hospital_id).order_by(FMEAAssessment.rpn.desc()).limit(8)
    )
    fmeas = fmea_res.scalars().all()

    # Fetch PDCA cycles
    pdca_res = await db.execute(
        select(PDCACycle).where(PDCACycle.hospital_id == hospital_id).limit(5)
    )
    pdcas = pdca_res.scalars().all()

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()
    elements = []

    # Title Banner
    elements.append(Paragraph(f"<b>{hosp_name}</b>", styles["Title"]))
    elements.append(Paragraph("<b>TOTAL QUALITY MANAGEMENT (TQM) AUDIT REPORT</b>", styles["Heading1"]))
    elements.append(Paragraph(f"Academic Reference: BBAT104 Fundamentals of TQM | Assigned Quality Goal: Q10 Improve Documentation", styles["Normal"]))
    elements.append(Paragraph(f"Lead Quality Engineer: Lakshya Verma | Roll No: 2410302032 | B.Tech CSE (AI/ML) Sec B", styles["Normal"]))
    elements.append(Paragraph(f"Generated On: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}", styles["Normal"]))
    elements.append(Spacer(1, 15))

    # FMEA Section
    elements.append(Paragraph("<b>1. Failure Mode and Effects Analysis (FMEA) Risk Priorities</b>", styles["Heading2"]))
    fmea_data = [["Process", "Failure Mode", "S", "O", "D", "RPN", "Status", "Mitigation"]]
    for f in fmeas:
        fmea_data.append([
            f.process_name[:20],
            f.failure_mode[:25],
            str(f.severity),
            str(f.occurrence),
            str(f.detection),
            str(f.rpn),
            f.action_status,
            f.recommended_action[:30]
        ])

    fmea_table = Table(fmea_data, colWidths=[90, 110, 20, 20, 20, 35, 55, 190])
    fmea_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1E293B')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ('FONTSIZE', (0, 0), (-1, -1), 8),
    ]))
    elements.append(fmea_table)
    elements.append(Spacer(1, 15))

    # PDCA Section
    elements.append(Paragraph("<b>2. Kaizen Continuous Improvement (PDCA Cycles)</b>", styles["Heading2"]))
    pdca_data = [["Cycle ID", "Improvement Focus", "Baseline", "Target", "Status"]]
    for p in pdcas:
        pdca_data.append([
            p.cycle_id,
            p.title[:30],
            p.baseline_metrics[:30],
            p.improvement_target[:30],
            p.status
        ])

    pdca_table = Table(pdca_data, colWidths=[70, 160, 140, 120, 50])
    pdca_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0F766E')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ('FONTSIZE', (0, 0), (-1, -1), 8),
    ]))
    elements.append(pdca_table)
    elements.append(Spacer(1, 20))

    elements.append(Paragraph("<i>MediFlow TQM Engine - Certified Total Quality Management compliance audit document.</i>", styles["Italic"]))

    doc.build(elements)
    buffer.seek(0)
    return Response(
        content=buffer.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": "inline; filename=MediFlow_TQM_Quality_Report.pdf"}
    )
