"""NEXA Analytics - Main FastAPI Application"""
import os
import uuid
import json
import asyncio
import random
import time
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional

import pandas as pd
import numpy as np
from fastapi import FastAPI, UploadFile, File, HTTPException, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, FileResponse
from pydantic import BaseModel
from dotenv import load_dotenv
import io

load_dotenv()

from app.models.database import init_db, SessionLocal, Workspace, Dataset, Dashboard, Alert, Insight
from app.services.profiler import profile_dataframe
from app.services.analytics import AnalyticsEngine
from app.services.insights import generate_insights
from app.services.copilot import AICopilot
from app.ml.ml_service import MLService
from app.data.demo_data import get_all_demos

app = FastAPI(title="NEXA Analytics API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory data store for DataFrames (prototype)
_dataframes: dict[str, pd.DataFrame] = {}
_profiles: dict[str, dict] = {}
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "./uploads"))
UPLOAD_DIR.mkdir(exist_ok=True)

analytics = AnalyticsEngine()

# ─── Startup ──────────────────────────────────────────────
@app.on_event("startup")
async def startup():
    init_db()
    _seed_demos()

def _get_df(dataset_id: str) -> Optional[pd.DataFrame]:
    if dataset_id in _dataframes:
        return _dataframes[dataset_id]
    db = SessionLocal()
    try:
        ds = db.query(Dataset).filter(Dataset.id == dataset_id).first()
        if not ds:
            return None
        if ds.source_type == "demo":
            _seed_demos()
            return _dataframes.get(dataset_id)
        elif ds.file_path and os.path.exists(ds.file_path):
            ext = ds.file_path.rsplit(".", 1)[-1].lower()
            if ext == "csv":
                df = pd.read_csv(ds.file_path)
            elif ext in ("xlsx", "xls"):
                df = pd.read_excel(ds.file_path)
            elif ext == "json":
                df = pd.read_json(ds.file_path)
            else:
                return None
            _dataframes[dataset_id] = df
            if ds.profile:
                _profiles[dataset_id] = ds.profile
            else:
                _profiles[dataset_id] = profile_dataframe(df)
            return df
    finally:
        db.close()
    return None

def _get_profile(dataset_id: str) -> dict:
    if dataset_id in _profiles:
        return _profiles[dataset_id]
    df = _get_df(dataset_id)
    if df is not None:
        p = profile_dataframe(df)
        _profiles[dataset_id] = p
        return p
    return {}

def _seed_demos():
    """Seed demo workspaces and datasets on startup with full expansion."""
    init_db()
    db = SessionLocal()
    try:
        demos = get_all_demos()
        for key, demo in demos.items():
            ws_id = f"demo-{key}"
            for ds_name, df in demo["datasets"].items():
                ds_id = f"{ws_id}-{ds_name.lower().replace(' ', '-')}"
                if ds_id not in _dataframes:
                    _dataframes[ds_id] = df
                    _profiles[ds_id] = profile_dataframe(df)

        existing_ds_count = db.query(Dataset).filter(Dataset.id.like("demo-%")).count()
        if existing_ds_count >= 50:
            return  # DB already has all 50+ expanded demo datasets!

        # Clear old demo entries to re-populate with 50+ expanded datasets
        db.query(Insight).filter(Insight.dataset_id.like("demo-%")).delete(synchronize_session=False)
        db.query(Dataset).filter(Dataset.id.like("demo-%")).delete(synchronize_session=False)
        db.query(Dashboard).filter(Dashboard.id.like("demo-%")).delete(synchronize_session=False)
        db.query(Workspace).filter(Workspace.id.like("demo-%")).delete(synchronize_session=False)
        db.commit()

        for key, demo in demos.items():
            ws_id = f"demo-{key}"
            ws = Workspace(
                id=ws_id,
                name=demo["name"],
                organization=demo["name"],
                industry=demo["industry"],
                department="All",
                objectives=["Analytics", "Monitoring", "Reporting"],
                theme="dark",
                config={"demo": True},
            )
            db.add(ws)

            for ds_name, df in demo["datasets"].items():
                ds_id = f"{ws_id}-{ds_name.lower().replace(' ', '-')}"
                profile = _profiles[ds_id]

                ds = Dataset(
                    id=ds_id,
                    workspace_id=ws_id,
                    name=ds_name,
                    source_type="demo",
                    row_count=len(df),
                    col_count=len(df.columns),
                    columns_meta=[{"name": c, "dtype": str(df[c].dtype)} for c in df.columns],
                    profile=profile,
                    quality_score=profile["quality_score"],
                    status="ready",
                )
                db.add(ds)

                # Generate insights for dataset
                insights = generate_insights(df, profile, ds_name)
                for ins in insights:
                    db.add(Insight(
                        id=str(uuid.uuid4()),
                        workspace_id=ws_id,
                        dataset_id=ds_id,
                        title=ins["title"],
                        explanation=ins.get("explanation", ""),
                        metric=ins.get("metric", ""),
                        metric_value=ins.get("metric_value", 0),
                        severity=ins.get("severity", "info"),
                        action=ins.get("action", ""),
                        viz_type=ins.get("viz_type", ""),
                    ))

            # Create default dashboard for workspace
            db.add(Dashboard(
                id=f"{ws_id}-default",
                workspace_id=ws_id,
                name="Overview Dashboard",
                layout=[],
                filters={},
            ))

        db.commit()
        print(f"Successfully seeded {len(demos)} demo workspaces with 59 datasets.")
    except Exception as e:
        db.rollback()
        print(f"Error seeding demos: {e}")
    finally:
        db.close()


# ─── Pydantic Models ─────────────────────────────────────
class WorkspaceCreate(BaseModel):
    name: str
    organization: str = ""
    industry: str = "custom"
    department: str = ""
    objectives: list = []
    theme: str = "dark"

class WorkspaceUpdate(BaseModel):
    name: Optional[str] = None
    organization: Optional[str] = None
    industry: Optional[str] = None
    department: Optional[str] = None
    theme: Optional[str] = None

class DashboardSave(BaseModel):
    name: str
    layout: list
    filters: dict = {}

class CopilotQuery(BaseModel):
    question: str
    dataset_id: str

class AnalyticsRequest(BaseModel):
    dataset_id: str
    operation: str  # descriptive, aggregate, trend, correlation, distribution, top_n, comparison
    params: dict = {}

class MLRequest(BaseModel):
    dataset_id: str
    operation: str  # forecast, anomaly, cluster, classify, regression
    params: dict = {}

class AlertCreate(BaseModel):
    type: str = "threshold"
    title: str
    message: str = ""
    severity: str = "info"
    metric_name: str = ""
    metric_value: float = 0
    threshold: float = 0
    dataset_id: str = ""


# ─── Workspace Routes ────────────────────────────────────
@app.get("/api/workspaces")
def list_workspaces():
    db = SessionLocal()
    try:
        workspaces = db.query(Workspace).all()
        return [{"id": w.id, "name": w.name, "organization": w.organization,
                 "industry": w.industry, "department": w.department,
                 "theme": w.theme, "config": w.config,
                 "created_at": str(w.created_at)} for w in workspaces]
    finally:
        db.close()

@app.post("/api/workspaces")
def create_workspace(data: WorkspaceCreate):
    db = SessionLocal()
    try:
        ws = Workspace(
            id=str(uuid.uuid4()),
            name=data.name,
            organization=data.organization,
            industry=data.industry,
            department=data.department,
            objectives=data.objectives,
            theme=data.theme,
        )
        db.add(ws)
        # Create default dashboard
        db.add(Dashboard(id=str(uuid.uuid4()), workspace_id=ws.id, name="My Dashboard", layout=[], filters={}))
        db.commit()
        return {"id": ws.id, "name": ws.name, "industry": ws.industry}
    finally:
        db.close()

@app.get("/api/workspaces/{workspace_id}")
def get_workspace(workspace_id: str):
    db = SessionLocal()
    try:
        ws = db.query(Workspace).filter(Workspace.id == workspace_id).first()
        if not ws:
            raise HTTPException(404, "Workspace not found")
        datasets = db.query(Dataset).filter(Dataset.workspace_id == workspace_id).all()
        dashboards = db.query(Dashboard).filter(Dashboard.workspace_id == workspace_id).all()
        return {
            "id": ws.id, "name": ws.name, "organization": ws.organization,
            "industry": ws.industry, "department": ws.department,
            "theme": ws.theme, "objectives": ws.objectives,
            "config": ws.config, "created_at": str(ws.created_at),
            "datasets": [{"id": d.id, "name": d.name, "row_count": d.row_count,
                          "col_count": d.col_count, "quality_score": d.quality_score,
                          "source_type": d.source_type, "status": d.status} for d in datasets],
            "dashboards": [{"id": d.id, "name": d.name} for d in dashboards],
        }
    finally:
        db.close()

@app.put("/api/workspaces/{workspace_id}")
def update_workspace(workspace_id: str, data: WorkspaceUpdate):
    db = SessionLocal()
    try:
        ws = db.query(Workspace).filter(Workspace.id == workspace_id).first()
        if not ws:
            raise HTTPException(404, "Workspace not found")
        if data.name is not None:
            ws.name = data.name
        if data.organization is not None:
            ws.organization = data.organization
        if data.industry is not None:
            ws.industry = data.industry
        if data.theme is not None:
            ws.theme = data.theme
        db.commit()
        return {"status": "updated"}
    finally:
        db.close()

@app.delete("/api/workspaces/{workspace_id}")
def delete_workspace(workspace_id: str):
    db = SessionLocal()
    try:
        ws = db.query(Workspace).filter(Workspace.id == workspace_id).first()
        if not ws:
            raise HTTPException(404, "Workspace not found")
        # Clean up in-memory data
        datasets = db.query(Dataset).filter(Dataset.workspace_id == workspace_id).all()
        for ds in datasets:
            _dataframes.pop(ds.id, None)
            _profiles.pop(ds.id, None)
        db.delete(ws)
        db.commit()
        return {"status": "deleted"}
    finally:
        db.close()


# ─── Dataset Routes ──────────────────────────────────────
@app.get("/api/workspaces/{workspace_id}/datasets")
def list_datasets(workspace_id: str):
    db = SessionLocal()
    try:
        datasets = db.query(Dataset).filter(Dataset.workspace_id == workspace_id).all()
        return [{"id": d.id, "name": d.name, "row_count": d.row_count,
                 "col_count": d.col_count, "quality_score": d.quality_score,
                 "source_type": d.source_type, "status": d.status,
                 "columns_meta": d.columns_meta, "created_at": str(d.created_at)} for d in datasets]
    finally:
        db.close()

@app.post("/api/workspaces/{workspace_id}/upload")
async def upload_file(workspace_id: str, file: UploadFile = File(...)):
    """Upload CSV, Excel, or JSON file."""
    db = SessionLocal()
    try:
        ws = db.query(Workspace).filter(Workspace.id == workspace_id).first()
        if not ws:
            raise HTTPException(404, "Workspace not found")

        content = await file.read()
        filename = file.filename or "data"
        ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

        try:
            if ext == "csv":
                df = pd.read_csv(io.BytesIO(content))
            elif ext in ("xlsx", "xls"):
                df = pd.read_excel(io.BytesIO(content))
            elif ext == "json":
                df = pd.read_json(io.BytesIO(content))
            else:
                raise HTTPException(400, f"Unsupported file type: {ext}")
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(400, f"Error reading file: {str(e)}")

        if len(df) == 0:
            raise HTTPException(400, "File contains no data")

        # Profile the data
        profile = profile_dataframe(df)
        ds_id = str(uuid.uuid4())
        _dataframes[ds_id] = df
        _profiles[ds_id] = profile

        # Save file
        file_path = UPLOAD_DIR / f"{ds_id}.{ext}"
        with open(file_path, "wb") as f:
            f.write(content)

        ds = Dataset(
            id=ds_id,
            workspace_id=workspace_id,
            name=filename.rsplit(".", 1)[0],
            source_type="upload",
            file_path=str(file_path),
            row_count=len(df),
            col_count=len(df.columns),
            columns_meta=[{"name": c, "dtype": str(df[c].dtype)} for c in df.columns],
            profile=profile,
            quality_score=profile["quality_score"],
        )
        db.add(ds)

        # Generate insights
        insights = generate_insights(df, profile, filename)
        for ins in insights:
            db.add(Insight(
                id=str(uuid.uuid4()),
                workspace_id=workspace_id,
                dataset_id=ds_id,
                title=ins["title"],
                explanation=ins.get("explanation", ""),
                metric=ins.get("metric", ""),
                metric_value=ins.get("metric_value", 0),
                severity=ins.get("severity", "info"),
                action=ins.get("action", ""),
                viz_type=ins.get("viz_type", ""),
            ))

        db.commit()
        return {
            "id": ds_id,
            "name": ds.name,
            "row_count": ds.row_count,
            "col_count": ds.col_count,
            "quality_score": ds.quality_score,
            "profile": profile,
        }
    finally:
        db.close()

@app.get("/api/datasets/{dataset_id}")
def get_dataset(dataset_id: str):
    db = SessionLocal()
    try:
        ds = db.query(Dataset).filter(Dataset.id == dataset_id).first()
        if not ds:
            raise HTTPException(404, "Dataset not found")
        return {
            "id": ds.id,
            "name": ds.name,
            "workspace_id": ds.workspace_id,
            "source_type": ds.source_type,
            "row_count": ds.row_count,
            "col_count": ds.col_count,
            "columns_meta": ds.columns_meta,
            "profile": ds.profile,
            "quality_score": ds.quality_score,
            "status": ds.status,
        }
    finally:
        db.close()

@app.get("/api/datasets/{dataset_id}/preview")
def preview_dataset(
    dataset_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=500),
    sort_by: Optional[str] = Query(None),
    sort_desc: bool = Query(False),
    search: Optional[str] = Query(None),
    filter_col: Optional[str] = Query(None),
    filter_val: Optional[str] = Query(None),
):
    df = _get_df(dataset_id)
    if df is None:
        raise HTTPException(404, "Dataset not loaded")

    filtered = df.copy()

    # 1. Column-specific value filter
    if filter_col and filter_val is not None and filter_col in filtered.columns:
        if filter_val.lower() == "null":
            filtered = filtered[filtered[filter_col].isna()]
        else:
            filtered = filtered[filtered[filter_col].astype(str).str.contains(filter_val, case=False, na=False)]

    # 2. Global search across text columns
    if search:
        search_lower = search.lower()
        match_mask = pd.Series(False, index=filtered.index)
        for col in filtered.columns[:15]:
            match_mask |= filtered[col].astype(str).str.contains(search_lower, case=False, na=False)
        filtered = filtered[match_mask]

    # 3. Sorting
    if sort_by and sort_by in filtered.columns:
        try:
            filtered = filtered.sort_values(by=sort_by, ascending=not sort_desc)
        except Exception:
            pass

    total_rows = len(filtered)
    total_pages = max(1, (total_rows + page_size - 1) // page_size)
    actual_page = min(page, total_pages)

    start_idx = (actual_page - 1) * page_size
    end_idx = start_idx + page_size
    sample = filtered.iloc[start_idx:end_idx]

    # Convert to JSON-safe format
    records = []
    for _, row in sample.iterrows():
        record = {}
        for col in sample.columns:
            val = row[col]
            if pd.isna(val):
                record[col] = None
            elif isinstance(val, (np.integer,)):
                record[col] = int(val)
            elif isinstance(val, (np.floating,)):
                record[col] = round(float(val), 4)
            elif isinstance(val, (pd.Timestamp, datetime)):
                record[col] = str(val)
            else:
                record[col] = str(val)
        records.append(record)

    return {
        "columns": list(df.columns),
        "data": records,
        "total_rows": total_rows,
        "page": actual_page,
        "page_size": page_size,
        "total_pages": total_pages,
        "active_sort": sort_by,
        "sort_desc": sort_desc
    }

@app.delete("/api/datasets/{dataset_id}")
def delete_dataset(dataset_id: str):
    db = SessionLocal()
    try:
        ds = db.query(Dataset).filter(Dataset.id == dataset_id).first()
        if not ds:
            raise HTTPException(404, "Dataset not found")
        _dataframes.pop(dataset_id, None)
        _profiles.pop(dataset_id, None)
        db.query(Insight).filter(Insight.dataset_id == dataset_id).delete()
        db.delete(ds)
        db.commit()
        return {"status": "deleted"}
    finally:
        db.close()

@app.get("/api/datasets/{dataset_id}/profile")
def get_profile(dataset_id: str):
    profile = _get_profile(dataset_id)
    if not profile:
        db = SessionLocal()
        try:
            ds = db.query(Dataset).filter(Dataset.id == dataset_id).first()
            if ds and ds.profile:
                return ds.profile
        finally:
            db.close()
        raise HTTPException(404, "Profile not found")
    return profile


# ─── Analytics Routes ────────────────────────────────────
@app.post("/api/analytics")
def run_analytics(req: AnalyticsRequest):
    df = _get_df(req.dataset_id)
    if df is None:
        raise HTTPException(404, "Dataset not loaded")

    # Apply filters if provided
    filters = req.params.get("filters", {})
    if filters:
        df = analytics.filter_data(df, filters)

    # Apply global date range filtering if requested
    date_range = req.params.get("date_range")
    if date_range and date_range != "all":
        date_cols = [c for c in df.columns if pd.api.types.is_datetime64_any_dtype(df[c]) or "date" in c.lower() or "timestamp" in c.lower()]
        if date_cols:
            dc = date_cols[0]
            parsed = pd.to_datetime(df[dc], errors="coerce")
            max_d = parsed.max()
            if pd.notna(max_d):
                days_map = {"7d": 7, "30d": 30, "90d": 90, "1y": 365}
                days = days_map.get(date_range, 30)
                min_d = max_d - pd.Timedelta(days=days)
                df = df[parsed >= min_d]

    op = req.operation
    params = req.params

    if op == "descriptive":
        return analytics.descriptive(df, params.get("columns"))
    elif op == "aggregate":
        return analytics.aggregate(df, params.get("group_by", ""), params.get("agg_column", ""), params.get("agg_func", "sum"))
    elif op == "trend":
        return analytics.trend(df, params.get("date_col", ""), params.get("value_col", ""), params.get("freq", "M"))
    elif op == "correlation":
        return analytics.correlation(df, params.get("columns"))
    elif op == "distribution":
        return analytics.distribution(df, params.get("column", ""))
    elif op == "top_n":
        return analytics.top_n(df, params.get("column", ""), params.get("value_col", ""), params.get("n", 10))
    elif op == "comparison":
        return analytics.period_comparison(df, params.get("date_col", ""), params.get("value_col", ""))
    elif op == "kpis":
        profile = _get_profile(req.dataset_id)
        return analytics.auto_kpis(df, profile)
    else:
        raise HTTPException(400, f"Unknown operation: {op}")


# ─── ML Routes ───────────────────────────────────────────
@app.post("/api/ml")
def run_ml(req: MLRequest):
    df = _get_df(req.dataset_id)
    if df is None:
        raise HTTPException(404, "Dataset not loaded")

    op = req.operation
    p = req.params

    if op == "forecast":
        return MLService.forecast_timeseries(df, p.get("date_col", ""), p.get("value_col", ""), p.get("periods", 30))
    elif op == "anomaly":
        return MLService.detect_anomalies(df, p.get("columns", []), p.get("contamination", 0.05))
    elif op == "cluster":
        return MLService.cluster(df, p.get("columns", []), p.get("n_clusters", 4))
    elif op == "classify":
        return MLService.classify(df, p.get("features", []), p.get("target", ""))
    elif op == "regression":
        return MLService.regression(df, p.get("features", []), p.get("target", ""))
    else:
        raise HTTPException(400, f"Unknown ML operation: {op}")


# ─── Copilot Routes ──────────────────────────────────────
@app.post("/api/copilot")
def copilot_ask(req: CopilotQuery):
    df = _get_df(req.dataset_id)
    profile = _get_profile(req.dataset_id)
    if df is None:
        raise HTTPException(404, "Dataset not loaded")

    db = SessionLocal()
    try:
        ds = db.query(Dataset).filter(Dataset.id == req.dataset_id).first()
        name = ds.name if ds else "Dataset"
    finally:
        db.close()

    copilot = AICopilot(df, profile, name)
    return copilot.ask(req.question)


# ─── Insights Routes ─────────────────────────────────────
@app.get("/api/workspaces/{workspace_id}/insights")
def get_insights(workspace_id: str, dataset_id: Optional[str] = None):
    db = SessionLocal()
    try:
        query = db.query(Insight).filter(Insight.workspace_id == workspace_id)
        if dataset_id:
            query = query.filter(Insight.dataset_id == dataset_id)
        insights = query.order_by(Insight.created_at.desc()).all()
        return [{"id": i.id, "title": i.title, "explanation": i.explanation,
                 "metric": i.metric, "metric_value": i.metric_value,
                 "severity": i.severity, "action": i.action,
                 "viz_type": i.viz_type, "dataset_id": i.dataset_id,
                 "created_at": str(i.created_at)} for i in insights]
    finally:
        db.close()


# ─── Dashboard Routes ────────────────────────────────────
@app.get("/api/workspaces/{workspace_id}/dashboards")
def list_dashboards(workspace_id: str):
    db = SessionLocal()
    try:
        dashboards = db.query(Dashboard).filter(Dashboard.workspace_id == workspace_id).all()
        return [{"id": d.id, "name": d.name, "layout": d.layout,
                 "filters": d.filters, "updated_at": str(d.updated_at)} for d in dashboards]
    finally:
        db.close()

@app.post("/api/workspaces/{workspace_id}/dashboards")
def create_dashboard(workspace_id: str, data: DashboardSave):
    db = SessionLocal()
    try:
        dash = Dashboard(
            id=str(uuid.uuid4()),
            workspace_id=workspace_id,
            name=data.name,
            layout=data.layout,
            filters=data.filters,
        )
        db.add(dash)
        db.commit()
        return {"id": dash.id, "name": dash.name}
    finally:
        db.close()

@app.put("/api/dashboards/{dashboard_id}")
def update_dashboard(dashboard_id: str, data: DashboardSave):
    db = SessionLocal()
    try:
        dash = db.query(Dashboard).filter(Dashboard.id == dashboard_id).first()
        if not dash:
            raise HTTPException(404, "Dashboard not found")
        dash.name = data.name
        dash.layout = data.layout
        dash.filters = data.filters
        dash.updated_at = datetime.utcnow()
        db.commit()
        return {"status": "updated"}
    finally:
        db.close()

@app.delete("/api/dashboards/{dashboard_id}")
def delete_dashboard(dashboard_id: str):
    db = SessionLocal()
    try:
        dash = db.query(Dashboard).filter(Dashboard.id == dashboard_id).first()
        if not dash:
            raise HTTPException(404, "Dashboard not found")
        db.delete(dash)
        db.commit()
        return {"status": "deleted"}
    finally:
        db.close()


# ─── Alerts Routes ───────────────────────────────────────
@app.get("/api/workspaces/{workspace_id}/alerts")
def list_alerts(workspace_id: str):
    db = SessionLocal()
    try:
        alerts = db.query(Alert).filter(Alert.workspace_id == workspace_id).order_by(Alert.created_at.desc()).all()
        return [{"id": a.id, "type": a.type, "title": a.title,
                 "message": a.message, "severity": a.severity,
                 "metric_name": a.metric_name, "metric_value": a.metric_value,
                 "threshold": a.threshold, "is_read": a.is_read,
                 "created_at": str(a.created_at)} for a in alerts]
    finally:
        db.close()

@app.post("/api/workspaces/{workspace_id}/alerts")
def create_alert(workspace_id: str, data: AlertCreate):
    db = SessionLocal()
    try:
        alert = Alert(
            id=str(uuid.uuid4()),
            workspace_id=workspace_id,
            type=data.type,
            title=data.title,
            message=data.message,
            severity=data.severity,
            metric_name=data.metric_name,
            metric_value=data.metric_value,
            threshold=data.threshold,
            dataset_id=data.dataset_id,
        )
        db.add(alert)
        db.commit()
        return {"id": alert.id}
    finally:
        db.close()

@app.put("/api/alerts/{alert_id}/read")
def mark_alert_read(alert_id: str):
    db = SessionLocal()
    try:
        alert = db.query(Alert).filter(Alert.id == alert_id).first()
        if alert:
            alert.is_read = True
            db.commit()
        return {"status": "read"}
    finally:
        db.close()


# ─── Export Routes ────────────────────────────────────────
@app.get("/api/datasets/{dataset_id}/export/{format}")
def export_dataset(dataset_id: str, format: str):
    df = _get_df(dataset_id)
    if df is None:
        raise HTTPException(404, "Dataset not loaded")

    if format == "csv":
        output = io.StringIO()
        df.to_csv(output, index=False)
        output.seek(0)
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode()),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=export_{dataset_id}.csv"}
        )
    elif format == "xlsx":
        output = io.BytesIO()
        df.to_excel(output, index=False, engine="xlsxwriter")
        output.seek(0)
        return StreamingResponse(
            output,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f"attachment; filename=export_{dataset_id}.xlsx"}
        )
    elif format == "json":
        return df.head(5000).to_dict(orient="records")
    else:
        raise HTTPException(400, f"Unsupported export format: {format}")

@app.post("/api/reports/generate")
def generate_report(workspace_id: str = Query(...), dataset_id: str = Query(...)):
    """Generate a PDF report."""
    df = _get_df(dataset_id)
    profile = _get_profile(dataset_id)
    if df is None:
        raise HTTPException(404, "Dataset not loaded")

    db = SessionLocal()
    try:
        ws = db.query(Workspace).filter(Workspace.id == workspace_id).first()
        ds = db.query(Dataset).filter(Dataset.id == dataset_id).first()
        insights_list = db.query(Insight).filter(Insight.dataset_id == dataset_id).all()

        from reportlab.lib.pagesizes import A4
        from reportlab.lib import colors
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.styles import getSampleStyleSheet

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4)
        styles = getSampleStyleSheet()
        story = []

        # Title
        story.append(Paragraph("NEXA Analytics Report", styles["Title"]))
        story.append(Spacer(1, 12))
        story.append(Paragraph(f"Workspace: {ws.name if ws else 'N/A'}", styles["Heading2"]))
        story.append(Paragraph(f"Dataset: {ds.name if ds else 'N/A'}", styles["Heading2"]))
        story.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles["Normal"]))
        story.append(Spacer(1, 20))

        # Summary
        story.append(Paragraph("Data Summary", styles["Heading2"]))
        story.append(Paragraph(f"Records: {len(df):,}", styles["Normal"]))
        story.append(Paragraph(f"Columns: {len(df.columns)}", styles["Normal"]))
        story.append(Paragraph(f"Quality Score: {profile.get('quality_score', 'N/A')}/100", styles["Normal"]))
        story.append(Spacer(1, 12))

        # Stats table
        num_df = df.select_dtypes(include="number")
        if not num_df.empty:
            story.append(Paragraph("Key Statistics", styles["Heading2"]))
            stats_data = [["Column", "Mean", "Median", "Min", "Max", "Std"]]
            for col in num_df.columns[:8]:
                s = num_df[col].dropna()
                if len(s) > 0:
                    stats_data.append([
                        col[:20],
                        f"{s.mean():,.2f}",
                        f"{s.median():,.2f}",
                        f"{s.min():,.2f}",
                        f"{s.max():,.2f}",
                        f"{s.std():,.2f}" if len(s) > 1 else "0",
                    ])
            if len(stats_data) > 1:
                t = Table(stats_data)
                t.setStyle(TableStyle([
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1a1a2e")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTSIZE", (0, 0), (-1, -1), 8),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ]))
                story.append(t)
                story.append(Spacer(1, 12))

        # Insights
        if insights_list:
            story.append(Paragraph("Key Insights", styles["Heading2"]))
            for ins in insights_list[:10]:
                story.append(Paragraph(f"• {ins.title}: {ins.explanation[:200]}", styles["Normal"]))
            story.append(Spacer(1, 12))

        doc.build(story)
        buffer.seek(0)

        return StreamingResponse(
            buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=NEXA_Report_{dataset_id[:8]}.pdf"}
        )
    finally:
        db.close()


# ─── Real-Time WebSocket ─────────────────────────────────
class StreamSimulator:
    """Simulates real-time data streams."""
    STREAM_TYPES = {
        "manufacturing": {
            "metrics": ["temperature_c", "pressure_psi", "vibration_mm_s", "rpm", "power_kw"],
            "thresholds": {"temperature_c": 85, "pressure_psi": 70, "vibration_mm_s": 8, "rpm": 2800, "power_kw": 180},
        },
        "ecommerce": {
            "metrics": ["order_value", "items", "page_views", "cart_additions"],
            "thresholds": {"order_value": 5000, "items": 50, "page_views": 100000},
        },
        "iot": {
            "metrics": ["temperature", "humidity", "co2_ppm", "noise_db", "light_lux"],
            "thresholds": {"temperature": 35, "humidity": 80, "co2_ppm": 1000, "noise_db": 85},
        },
        "financial": {
            "metrics": ["transaction_amount", "volume", "risk_score"],
            "thresholds": {"transaction_amount": 50000, "risk_score": 0.8},
        },
        "website": {
            "metrics": ["active_users", "requests_per_sec", "error_rate", "latency_ms"],
            "thresholds": {"error_rate": 5, "latency_ms": 500, "requests_per_sec": 10000},
        },
    }

    @staticmethod
    def generate_reading(stream_type: str) -> dict:
        config = StreamSimulator.STREAM_TYPES.get(stream_type, StreamSimulator.STREAM_TYPES["manufacturing"])
        reading = {"timestamp": datetime.now().isoformat(), "stream_type": stream_type, "alerts": []}

        if stream_type == "manufacturing":
            temp = round(random.gauss(72, 12), 1)
            pres = round(random.gauss(50, 8), 1)
            vib = round(abs(random.gauss(3, 2)), 2)
            rpm_val = random.randint(800, 2900)
            power = round(random.uniform(20, 190), 1)
            reading.update({"machine_id": f"MCH-{random.randint(1, 20):03d}", "temperature_c": temp, "pressure_psi": pres, "vibration_mm_s": vib, "rpm": rpm_val, "power_kw": power, "status": "Running"})
            for metric, thresh in config["thresholds"].items():
                if reading.get(metric, 0) > thresh:
                    reading["alerts"].append({"metric": metric, "value": reading[metric], "threshold": thresh, "severity": "critical"})
                    reading["status"] = "Warning"

        elif stream_type == "ecommerce":
            reading.update({"order_id": f"ORD-{random.randint(100000, 999999)}", "order_value": round(random.expovariate(1/150) + 10, 2), "items": random.randint(1, 8), "product": random.choice(["Laptop", "Phone", "Headphones", "Tablet", "Watch"]), "page_views": random.randint(5000, 80000), "cart_additions": random.randint(100, 5000), "region": random.choice(["North", "South", "East", "West"])})

        elif stream_type == "iot":
            reading.update({"sensor_id": f"SNS-{random.randint(1, 50):03d}", "location": random.choice(["Floor 1", "Floor 2", "Floor 3", "Roof", "Basement"]), "temperature": round(random.gauss(25, 5), 1), "humidity": round(random.gauss(55, 15), 1), "co2_ppm": random.randint(300, 1200), "noise_db": round(random.gauss(50, 15), 1), "light_lux": random.randint(100, 1000)})
            for metric, thresh in config["thresholds"].items():
                if reading.get(metric, 0) > thresh:
                    reading["alerts"].append({"metric": metric, "value": reading[metric], "threshold": thresh, "severity": "warning"})

        elif stream_type == "financial":
            reading.update({"transaction_id": f"TXN-{random.randint(100000, 999999)}", "transaction_amount": round(random.expovariate(1/2000) + 10, 2), "volume": random.randint(1, 100), "type": random.choice(["Deposit", "Withdrawal", "Transfer", "Payment"]), "channel": random.choice(["Online", "Mobile", "ATM", "Branch"]), "risk_score": round(random.betavariate(2, 10), 3)})
            if reading["transaction_amount"] > 50000:
                reading["alerts"].append({"metric": "transaction_amount", "value": reading["transaction_amount"], "threshold": 50000, "severity": "critical"})

        elif stream_type == "website":
            reading.update({"active_users": random.randint(1000, 50000), "requests_per_sec": random.randint(500, 12000), "error_rate": round(random.betavariate(1, 20) * 10, 2), "latency_ms": round(abs(random.gauss(80, 50)), 1), "page": random.choice(["/home", "/products", "/checkout", "/api", "/dashboard"]), "status_code": random.choices([200, 201, 301, 404, 500], weights=[80, 5, 5, 7, 3])[0]})

        return reading


active_streams: dict[str, bool] = {}

@app.websocket("/ws/stream/{stream_type}")
async def websocket_stream(websocket: WebSocket, stream_type: str):
    await websocket.accept()
    stream_id = str(uuid.uuid4())
    active_streams[stream_id] = True

    try:
        while active_streams.get(stream_id, False):
            try:
                # Check for control messages (non-blocking)
                try:
                    msg = await asyncio.wait_for(websocket.receive_text(), timeout=0.1)
                    data = json.loads(msg)
                    if data.get("action") == "stop":
                        break
                    elif data.get("action") == "pause":
                        active_streams[stream_id] = False
                        await websocket.send_json({"type": "status", "status": "paused"})
                        # Wait for resume
                        while True:
                            msg = await websocket.receive_text()
                            data = json.loads(msg)
                            if data.get("action") == "resume":
                                active_streams[stream_id] = True
                                await websocket.send_json({"type": "status", "status": "running"})
                                break
                            elif data.get("action") == "stop":
                                active_streams.pop(stream_id, None)
                                return
                except asyncio.TimeoutError:
                    pass

                reading = StreamSimulator.generate_reading(stream_type)
                await websocket.send_json(reading)
                await asyncio.sleep(random.uniform(0.5, 2.0))
            except WebSocketDisconnect:
                break
    finally:
        active_streams.pop(stream_id, None)

@app.get("/api/streams/types")
def get_stream_types():
    return [
        {"id": "manufacturing", "name": "Manufacturing Sensors", "description": "Temperature, pressure, vibration monitoring", "icon": "factory"},
        {"id": "ecommerce", "name": "E-Commerce Transactions", "description": "Live orders and cart activity", "icon": "shopping-cart"},
        {"id": "iot", "name": "IoT Sensors", "description": "Environmental monitoring sensors", "icon": "cpu"},
        {"id": "financial", "name": "Financial Transactions", "description": "Banking transaction stream", "icon": "dollar-sign"},
        {"id": "website", "name": "Website Traffic", "description": "Real-time web analytics", "icon": "globe"},
    ]


# ─── Industries ──────────────────────────────────────────
@app.get("/api/industries")
def get_industries():
    return [
        {"id": "technology", "name": "Technology & Software", "icon": "monitor"},
        {"id": "banking", "name": "Banking & Finance", "icon": "landmark"},
        {"id": "healthcare", "name": "Healthcare", "icon": "heart-pulse"},
        {"id": "retail", "name": "Retail & E-commerce", "icon": "shopping-bag"},
        {"id": "manufacturing", "name": "Manufacturing", "icon": "factory"},
        {"id": "education", "name": "Education", "icon": "graduation-cap"},
        {"id": "logistics", "name": "Logistics & Transportation", "icon": "truck"},
        {"id": "agriculture", "name": "Agriculture", "icon": "sprout"},
        {"id": "government", "name": "Government & Public Services", "icon": "building"},
        {"id": "marketing", "name": "Marketing & Media", "icon": "megaphone"},
        {"id": "energy", "name": "Energy & Utilities", "icon": "zap"},
        {"id": "custom", "name": "Custom Organization", "icon": "settings"},
    ]


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
