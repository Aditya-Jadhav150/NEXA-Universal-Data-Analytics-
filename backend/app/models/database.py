"""NEXA Analytics - Database Models"""
from sqlalchemy import create_engine, Column, Integer, String, Float, Text, DateTime, Boolean, JSON, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./nexa_analytics.db")
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class Workspace(Base):
    __tablename__ = "workspaces"
    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    organization = Column(String, default="")
    industry = Column(String, default="custom")
    department = Column(String, default="")
    objectives = Column(JSON, default=list)
    theme = Column(String, default="dark")
    config = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    datasets = relationship("Dataset", back_populates="workspace", cascade="all, delete-orphan")
    dashboards = relationship("Dashboard", back_populates="workspace", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="workspace", cascade="all, delete-orphan")

class Dataset(Base):
    __tablename__ = "datasets"
    id = Column(String, primary_key=True)
    workspace_id = Column(String, ForeignKey("workspaces.id"), nullable=False)
    name = Column(String, nullable=False)
    source_type = Column(String, default="upload")  # upload, api, database, demo
    file_path = Column(String, default="")
    row_count = Column(Integer, default=0)
    col_count = Column(Integer, default=0)
    columns_meta = Column(JSON, default=list)
    profile = Column(JSON, default=dict)
    quality_score = Column(Float, default=0.0)
    status = Column(String, default="ready")
    created_at = Column(DateTime, default=datetime.utcnow)
    workspace = relationship("Workspace", back_populates="datasets")

class Dashboard(Base):
    __tablename__ = "dashboards"
    id = Column(String, primary_key=True)
    workspace_id = Column(String, ForeignKey("workspaces.id"), nullable=False)
    name = Column(String, nullable=False)
    layout = Column(JSON, default=list)
    filters = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    workspace = relationship("Workspace", back_populates="dashboards")

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(String, primary_key=True)
    workspace_id = Column(String, ForeignKey("workspaces.id"), nullable=False)
    type = Column(String, default="threshold")  # threshold, anomaly, quality, system
    title = Column(String, nullable=False)
    message = Column(Text, default="")
    severity = Column(String, default="info")  # info, warning, critical
    metric_name = Column(String, default="")
    metric_value = Column(Float, default=0.0)
    threshold = Column(Float, default=0.0)
    dataset_id = Column(String, default="")
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    workspace = relationship("Workspace", back_populates="alerts")

class Insight(Base):
    __tablename__ = "insights"
    id = Column(String, primary_key=True)
    workspace_id = Column(String, nullable=False)
    dataset_id = Column(String, nullable=False)
    title = Column(String, nullable=False)
    explanation = Column(Text, default="")
    metric = Column(String, default="")
    metric_value = Column(Float, default=0.0)
    period = Column(String, default="")
    severity = Column(String, default="info")
    action = Column(Text, default="")
    viz_type = Column(String, default="")
    viz_data = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)

def init_db():
    Base.metadata.create_all(bind=engine)
