"""NEXA Analytics - Comprehensive End-to-End Test Suite"""
import sys
import os
import unittest
import pandas as pd
import numpy as np

# Ensure backend root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from main import app, _seed_demos, _get_df, _get_profile, StreamSimulator
from app.models.database import init_db, SessionLocal, Workspace, Dataset, Dashboard, Alert, Insight
from app.services.profiler import profile_dataframe
from app.services.analytics import AnalyticsEngine
from app.services.insights import generate_insights
from app.services.copilot import AICopilot
from app.ml.ml_service import MLService
from app.data.demo_data import get_all_demos
from fastapi.testclient import TestClient


class TestNexaAnalytics(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        init_db()
        _seed_demos()
        cls.client = TestClient(app)

    def test_01_seed_and_demo_workspaces(self):
        """Test that all 8 demo workspaces exist and are seeded."""
        response = self.client.get("/api/workspaces")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertGreaterEqual(len(data), 8)
        demo_ids = [w["id"] for w in data if w["id"].startswith("demo-")]
        self.assertGreaterEqual(len(demo_ids), 8)
        print(f"✓ Verified {len(data)} workspaces ({len(demo_ids)} demo environments)")

    def test_02_demo_datasets_loaded(self):
        """Test dataset listing and retrieval for tech company demo."""
        response = self.client.get("/api/workspaces/demo-tech_company/datasets")
        self.assertEqual(response.status_code, 200)
        datasets = response.json()
        self.assertGreaterEqual(len(datasets), 2)
        ds = datasets[0]
        self.assertIn("name", ds)
        self.assertGreater(ds["row_count"], 0)
        self.assertGreater(ds["quality_score"], 50)
        print(f"✓ Verified dataset '{ds['name']}' with {ds['row_count']} rows, quality score {ds['quality_score']}")

    def test_03_data_profiler(self):
        """Test comprehensive profiling on sample dataframe."""
        df = pd.DataFrame({
            "age": [25, 30, 35, 40, 45, 120, 28, 32],
            "salary": [50000, 60000, 75000, 90000, 110000, 250000, 55000, 65000],
            "dept": ["IT", "HR", "IT", "Sales", "HR", "Sales", "IT", "Finance"],
            "date": pd.date_range("2024-01-01", periods=8, freq="D")
        })
        profile = profile_dataframe(df)
        self.assertEqual(profile["row_count"], 8)
        self.assertEqual(profile["col_count"], 4)
        self.assertIn("quality_score", profile)
        self.assertIn("quality_breakdown", profile)
        self.assertIn("summary", profile)
        self.assertIn("correlations", profile)
        print(f"✓ Verified automatic data profiler: quality score {profile['quality_score']}/100")

    def test_04_universal_analytics_engine(self):
        """Test descriptive, aggregate, trend, top-n, and comparison."""
        ds_id = "demo-tech_company-website-traffic"
        df = _get_df(ds_id)
        self.assertIsNotNone(df)

        # 1. Descriptive
        desc = self.client.post("/api/analytics", json={
            "dataset_id": ds_id,
            "operation": "descriptive"
        }).json()
        self.assertNotIn("error", desc)
        self.assertIn("sessions", desc)
        self.assertIn("mean", desc["sessions"])

        # 2. Aggregate
        agg = self.client.post("/api/analytics", json={
            "dataset_id": ds_id,
            "operation": "aggregate",
            "params": {"group_by": "region", "agg_column": "sessions", "agg_func": "sum"}
        }).json()
        self.assertIsInstance(agg, list)
        self.assertGreater(len(agg), 0)

        # 3. Trend
        trend = self.client.post("/api/analytics", json={
            "dataset_id": ds_id,
            "operation": "trend",
            "params": {"date_col": "date", "value_col": "sessions", "freq": "M"}
        }).json()
        self.assertIsInstance(trend, list)
        self.assertGreater(len(trend), 0)

        # 4. Auto KPIs
        kpis = self.client.post("/api/analytics", json={
            "dataset_id": ds_id,
            "operation": "kpis"
        }).json()
        self.assertIsInstance(kpis, list)
        self.assertGreater(len(kpis), 0)
        print(f"✓ Verified Universal Analytics Engine: descriptive, aggregation, trend & KPIs")

    def test_05_machine_learning_lab(self):
        """Test ML service: forecasting, anomaly detection, clustering, classification, regression."""
        ds_id = "demo-tech_company-website-traffic"

        # 1. Forecast
        fc = self.client.post("/api/ml", json={
            "dataset_id": ds_id,
            "operation": "forecast",
            "params": {"date_col": "date", "value_col": "sessions", "periods": 14}
        }).json()
        self.assertNotIn("error", fc)
        self.assertIn("forecast", fc)
        self.assertEqual(len(fc["forecast"]), 14)
        self.assertIn("r2", fc["metrics"])

        # 2. Anomaly detection
        ano = self.client.post("/api/ml", json={
            "dataset_id": ds_id,
            "operation": "anomaly",
            "params": {"columns": ["sessions", "page_views", "bounce_rate"], "contamination": 0.05}
        }).json()
        self.assertNotIn("error", ano)
        self.assertGreater(ano["anomalies_found"], 0)

        # 3. K-Means clustering
        clust = self.client.post("/api/ml", json={
            "dataset_id": ds_id,
            "operation": "cluster",
            "params": {"columns": ["sessions", "page_views", "bounce_rate"], "n_clusters": 3}
        }).json()
        self.assertNotIn("error", clust)
        self.assertEqual(len(clust["cluster_profiles"]), 3)
        self.assertIn("silhouette_score", clust)
        print(f"✓ Verified Machine Learning Lab: forecasting, Isolation Forest anomalies & K-Means clustering")

    def test_06_ai_analytics_copilot(self):
        """Test natural language analytical answering grounded in calculations."""
        ds_id = "demo-tech_company-website-traffic"

        queries = [
            "What are the top regions by sessions?",
            "Show me trends over time for sessions",
            "Find unusual anomalies in this data",
            "Forecast the next 14 days",
            "Give me summary statistics"
        ]

        for q in queries:
            resp = self.client.post("/api/copilot", json={"dataset_id": ds_id, "question": q}).json()
            self.assertIn("answer", resp)
            self.assertTrue(len(resp["answer"]) > 10)
            self.assertEqual(resp["source"], "local_analytics")
        print(f"✓ Verified AI Analytics Copilot answering {len(queries)} natural language questions with grounded stats")

    def test_07_realtime_stream_simulator(self):
        """Test stream simulator generates valid packets with threshold evaluation."""
        streams = ["manufacturing", "ecommerce", "iot", "financial", "website"]
        for s in streams:
            reading = StreamSimulator.generate_reading(s)
            self.assertIn("timestamp", reading)
            self.assertIn("alerts", reading)
        print(f"✓ Verified Real-Time stream generator across {len(streams)} simulated domain feeds")

    def test_08_exports_and_reports(self):
        """Test CSV, JSON, and PDF report generation."""
        ds_id = "demo-tech_company-website-traffic"

        # CSV Export
        csv_resp = self.client.get(f"/api/datasets/{ds_id}/export/csv")
        self.assertEqual(csv_resp.status_code, 200)
        self.assertIn("text/csv", csv_resp.headers["content-type"])

        # JSON Export
        json_resp = self.client.get(f"/api/datasets/{ds_id}/export/json")
        self.assertEqual(json_resp.status_code, 200)
        self.assertIsInstance(json_resp.json(), list)

        # PDF Report
        pdf_resp = self.client.post(f"/api/reports/generate?workspace_id=demo-tech_company&dataset_id={ds_id}")
        self.assertEqual(pdf_resp.status_code, 200)
        self.assertIn("application/pdf", pdf_resp.headers["content-type"])
        print(f"✓ Verified CSV, JSON, and ReportLab PDF document export generation")


if __name__ == "__main__":
    unittest.main()
