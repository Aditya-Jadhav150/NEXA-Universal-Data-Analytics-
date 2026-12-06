"""
NEXA Analytics - Comprehensive End-to-End Test Suite
Validates Workflows 1 through 8 against the live backend and dataset engine.
"""
import urllib.request
import urllib.error
import json
import io
import asyncio
import websockets
import time

BASE_URL = "http://127.0.0.1:8000"
WS_URL = "ws://127.0.0.1:8000"

def get(path):
    res = urllib.request.urlopen(f"{BASE_URL}{path}")
    return json.loads(res.read().decode())

def post(path, data):
    body = json.dumps(data).encode("utf-8")
    req = urllib.request.Request(f"{BASE_URL}{path}", data=body, headers={"Content-Type": "application/json"})
    res = urllib.request.urlopen(req)
    return json.loads(res.read().decode())

def put(path, data={}):
    body = json.dumps(data).encode("utf-8")
    req = urllib.request.Request(f"{BASE_URL}{path}", data=body, headers={"Content-Type": "application/json"}, method="PUT")
    res = urllib.request.urlopen(req)
    return json.loads(res.read().decode())

def delete(path):
    req = urllib.request.Request(f"{BASE_URL}{path}", method="DELETE")
    res = urllib.request.urlopen(req)
    return json.loads(res.read().decode())

def post_raw(path, body, content_type):
    req = urllib.request.Request(f"{BASE_URL}{path}", data=body, headers={"Content-Type": content_type})
    res = urllib.request.urlopen(req)
    return res

results = {}

# ==========================================
# Workflow 1: Demo Exploration & Calculations
# ==========================================
print("\n--- Running Workflow 1: Demo Exploration & Calculations ---")
try:
    # 1. Fetch workspaces
    workspaces = get("/api/workspaces")
    assert len(workspaces) >= 8, f"Expected at least 8 workspaces, got {len(workspaces)}"
    ws = next(w for w in workspaces if w["id"] == "demo-tech_company")
    
    # 2. Fetch datasets for this workspace
    datasets = get(f"/api/workspaces/{ws['id']}/datasets")
    assert len(datasets) >= 6, f"Expected >=6 datasets for tech_company, got {len(datasets)}"
    ds = next(d for d in datasets if "website-traffic" in d["id"])
    assert ds["row_count"] == 15000, f"Expected 15,000 rows, got {ds['row_count']}"
    
    # 3. Check Preview with search and pagination
    preview = get(f"/api/datasets/{ds['id']}/preview?page=1&page_size=25&search=mobile&sort_by=visitors&sort_desc=true")
    assert preview["total_rows"] > 0, "Expected search results for 'mobile'"
    assert len(preview["data"]) <= 25, "Expected <=25 records"
    assert preview["page"] == 1, "Expected page 1"
    
    # 4. Check Analytics KPIs with date filtering
    kpis_all = post("/api/analytics", {"dataset_id": ds["id"], "operation": "kpis", "params": {}})
    assert len(kpis_all) >= 4, "Expected >=4 KPIs"
    
    kpis_30d = post("/api/analytics", {"dataset_id": ds["id"], "operation": "kpis", "params": {"date_range": "30d"}})
    assert len(kpis_30d) >= 4, "Expected >=4 KPIs for 30d"
    
    results["Workflow 1: Demo Exploration"] = "PASS"
    print("✓ Workflow 1 PASSED")
except Exception as e:
    results["Workflow 1: Demo Exploration"] = f"FAIL: {e}"
    print(f"✗ Workflow 1 FAILED: {e}")

# ==========================================
# Workflow 2: Data Import & Auto-Profiling
# ==========================================
print("\n--- Running Workflow 2: Data Import & Auto-Profiling ---")
try:
    csv_content = """transaction_id,customer_name,amount,category,rating,created_at
TXN-1001,John Doe,149.50,Electronics,4.5,2024-03-01
TXN-1002,Jane Smith,89.99,Apparel,4.8,2024-03-02
TXN-1003,Bob Johnson,420.00,Home,3.9,2024-03-03
TXN-1004,Alice Brown,12.50,Books,5.0,2024-03-04
TXN-1005,Charlie White,210.75,Electronics,4.2,2024-03-05
"""
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="synthetic_transactions.csv"\r\n'
        f"Content-Type: text/csv\r\n\r\n"
        f"{csv_content}\r\n"
        f"--{boundary}--\r\n"
    ).encode("utf-8")
    
    content_type = f"multipart/form-data; boundary={boundary}"
    res = post_raw(f"/api/workspaces/demo-tech_company/upload", body, content_type)
    upload_res = json.loads(res.read().decode())
    
    uploaded_id = upload_res["id"]
    assert upload_res["row_count"] == 5, f"Expected 5 rows, got {upload_res['row_count']}"
    assert upload_res["col_count"] == 6, f"Expected 6 cols, got {upload_res['col_count']}"
    assert "quality_score" in upload_res, "Expected quality_score in response"
    
    # Verify preview works on uploaded file
    up_preview = get(f"/api/datasets/{uploaded_id}/preview?page=1&page_size=10")
    assert up_preview["total_rows"] == 5, f"Expected 5 rows in preview, got {up_preview['total_rows']}"
    assert len(up_preview["data"]) == 5, "Expected 5 records"
    
    # Clean up uploaded dataset
    del_res = delete(f"/api/datasets/{uploaded_id}")
    assert del_res["status"] == "deleted"
    
    results["Workflow 2: Data Import & Profiling"] = "PASS"
    print("✓ Workflow 2 PASSED")
except Exception as e:
    results["Workflow 2: Data Import & Profiling"] = f"FAIL: {e}"
    print(f"✗ Workflow 2 FAILED: {e}")

# ==========================================
# Workflow 3: Dashboard Customization & Persistence
# ==========================================
print("\n--- Running Workflow 3: Dashboard Customization & Persistence ---")
try:
    # 1. Create a dashboard
    dash_payload = {
        "name": "E2E Automated Dashboard",
        "layout": [
            {"id": "w-kpi-1", "title": "Total Revenue", "type": "kpi", "xCol": "device", "yCol": "visitors", "aggFunc": "sum", "width": "half"},
            {"id": "w-bar-1", "title": "Visitors by Device", "type": "bar", "xCol": "device", "yCol": "visitors", "aggFunc": "sum", "width": "half"}
        ],
        "filters": {"device": "Desktop"}
    }
    created_dash = post("/api/workspaces/demo-tech_company/dashboards", dash_payload)
    dash_id = created_dash["id"]
    assert dash_id, "Dashboard ID not returned"
    
    # 2. Update the dashboard
    dash_payload["name"] = "Updated E2E Dashboard"
    dash_payload["layout"].append(
        {"id": "w-trend-1", "title": "Traffic Trend", "type": "area", "xCol": "date", "yCol": "visitors", "aggFunc": "sum", "width": "full"}
    )
    update_res = put(f"/api/dashboards/{dash_id}", dash_payload)
    assert update_res["status"] == "updated"
    
    # 3. List dashboards and verify persistence
    all_dashes = get("/api/workspaces/demo-tech_company/dashboards")
    saved = next(d for d in all_dashes if d["id"] == dash_id)
    assert saved["name"] == "Updated E2E Dashboard"
    assert len(saved["layout"]) == 3, f"Expected 3 widgets, got {len(saved['layout'])}"
    
    # 4. Clean up dashboard
    del_res = delete(f"/api/dashboards/{dash_id}")
    assert del_res["status"] == "deleted"
    
    results["Workflow 3: Dashboard Persistence"] = "PASS"
    print("✓ Workflow 3 PASSED")
except Exception as e:
    results["Workflow 3: Dashboard Persistence"] = f"FAIL: {e}"
    print(f"✗ Workflow 3 FAILED: {e}")

# ==========================================
# Workflow 4: AI Copilot Grounded Answering
# ==========================================
print("\n--- Running Workflow 4: AI Copilot Grounded Answering ---")
try:
    cop_res = post("/api/copilot", {
        "dataset_id": "demo-tech_company-website-traffic",
        "question": "What is the top performing page?"
    })
    assert "Products" in cop_res["answer"] or "sessions" in cop_res["answer"], f"Unexpected answer: {cop_res['answer']}"
    assert cop_res["source"] in ("local_analytics", "gemini", "openai")
    
    # Ask for anomaly detection
    cop_anom = post("/api/copilot", {
        "dataset_id": "demo-tech_company-website-traffic",
        "question": "Find anomalous or unusual outlier records"
    })
    assert cop_anom["viz_type"] == "anomaly", f"Expected anomaly viz_type, got {cop_anom.get('viz_type')}"
    
    results["Workflow 4: AI Copilot"] = "PASS"
    print("✓ Workflow 4 PASSED")
except Exception as e:
    results["Workflow 4: AI Copilot"] = f"FAIL: {e}"
    print(f"✗ Workflow 4 FAILED: {e}")

# ==========================================
# Workflow 5: Real-Time WebSocket Telemetry
# ==========================================
print("\n--- Running Workflow 5: Real-Time WebSocket Telemetry ---")
async def test_ws_stream():
    uri = f"{WS_URL}/ws/stream/manufacturing"
    async with websockets.connect(uri) as ws:
        # Loop until first reading event
        d1 = None
        while not d1 or "stream_type" not in d1:
            msg = await asyncio.wait_for(ws.recv(), timeout=4.0)
            d1 = json.loads(msg)
        assert d1["stream_type"] == "manufacturing"
        assert "temperature_c" in d1
        
        # Pause stream
        await ws.send(json.dumps({"action": "pause"}))
        await asyncio.sleep(0.5)
        
        # Resume stream
        await ws.send(json.dumps({"action": "resume"}))
        
        # Loop until resume reading event
        d2 = None
        while not d2 or "stream_type" not in d2:
            msg = await asyncio.wait_for(ws.recv(), timeout=4.0)
            d2 = json.loads(msg)
        assert d2["stream_type"] == "manufacturing"
        
        # Stop stream
        await ws.send(json.dumps({"action": "stop"}))
        await asyncio.sleep(0.3)

try:
    asyncio.run(test_ws_stream())
    results["Workflow 5: Real-Time Monitoring"] = "PASS"
    print("✓ Workflow 5 PASSED")
except Exception as e:
    results["Workflow 5: Real-Time Monitoring"] = f"FAIL: {e}"
    print(f"✗ Workflow 5 FAILED: {e}")

# ==========================================
# Workflow 6: Forecasting & Machine Learning
# ==========================================
print("\n--- Running Workflow 6: Forecasting & Machine Learning ---")
try:
    # 1. Forecast
    fc = post("/api/ml", {
        "dataset_id": "demo-tech_company-website-traffic",
        "operation": "forecast",
        "params": {"date_col": "date", "value_col": "visitors", "periods": 14}
    })
    assert len(fc["forecast"]) == 14, f"Expected 14 forecast points, got {len(fc['forecast'])}"
    assert "rmse" in fc["metrics"], "Expected RMSE in metrics"
    
    # 2. Anomaly
    anom = post("/api/ml", {
        "dataset_id": "demo-tech_company-website-traffic",
        "operation": "anomaly",
        "params": {"columns": ["visitors", "sessions"], "contamination": 0.05}
    })
    assert anom["anomalies_found"] > 0, "Expected anomalies found"
    
    # 3. Clustering
    clust = post("/api/ml", {
        "dataset_id": "demo-tech_company-website-traffic",
        "operation": "cluster",
        "params": {"columns": ["visitors", "sessions"], "n_clusters": 3}
    })
    assert len(clust["cluster_profiles"]) == 3, "Expected 3 cluster profiles"
    
    results["Workflow 6: Forecasting & ML"] = "PASS"
    print("✓ Workflow 6 PASSED")
except Exception as e:
    results["Workflow 6: Forecasting & ML"] = f"FAIL: {e}"
    print(f"✗ Workflow 6 FAILED: {e}")

# ==========================================
# Workflow 7: Reports & Multi-Format Exports
# ==========================================
print("\n--- Running Workflow 7: Reports & Multi-Format Exports ---")
try:
    # PDF
    pdf_res = post_raw("/api/reports/generate?workspace_id=demo-tech_company&dataset_id=demo-tech_company-website-traffic", b"", "application/json")
    pdf_bytes = pdf_res.read()
    assert pdf_bytes.startswith(b"%PDF"), f"Expected PDF magic header, got {pdf_bytes[:4]}"
    assert len(pdf_bytes) > 1000, f"Expected PDF >1000 bytes, got {len(pdf_bytes)}"
    
    # CSV
    csv_res = urllib.request.urlopen(f"{BASE_URL}/api/datasets/demo-tech_company-website-traffic/export/csv")
    csv_bytes = csv_res.read()
    assert len(csv_bytes) > 500000, f"Expected large CSV export, got {len(csv_bytes)} bytes"
    
    # XLSX
    xlsx_res = urllib.request.urlopen(f"{BASE_URL}/api/datasets/demo-tech_company-website-traffic/export/xlsx")
    xlsx_bytes = xlsx_res.read()
    assert len(xlsx_bytes) > 200000, f"Expected large XLSX export, got {len(xlsx_bytes)} bytes"
    
    results["Workflow 7: Reports & Exports"] = "PASS"
    print("✓ Workflow 7 PASSED")
except Exception as e:
    results["Workflow 7: Reports & Exports"] = f"FAIL: {e}"
    print(f"✗ Workflow 7 FAILED: {e}")

# ==========================================
# Workflow 8: 8 Industry Workspaces Switching
# ==========================================
print("\n--- Running Workflow 8: Workspace Switching Across All 8 Industries ---")
try:
    expected_industries = [
        ("demo-tech_company", 6, 45000),
        ("demo-banking", 5, 36000),
        ("demo-ecommerce", 9, 40150),
        ("demo-hospital", 8, 34008),
        ("demo-manufacturing", 8, 37500),
        ("demo-logistics", 8, 30850),
        ("demo-university", 8, 32758),
        ("demo-enterprise_software", 7, 37000),
    ]
    
    total_datasets = 0
    total_rows = 0
    
    for ws_id, min_tables, min_rows in expected_industries:
        ds_list = get(f"/api/workspaces/{ws_id}/datasets")
        assert len(ds_list) >= min_tables, f"Workspace {ws_id} expected >= {min_tables} tables, got {len(ds_list)}"
        rows = sum(d["row_count"] for d in ds_list)
        assert rows >= min_rows, f"Workspace {ws_id} expected >= {min_rows} rows, got {rows}"
        total_datasets += len(ds_list)
        total_rows += rows
        
        # Verify first dataset preview loads and computes
        first_ds = ds_list[0]
        preview = get(f"/api/datasets/{first_ds['id']}/preview?page=1&page_size=5")
        assert len(preview["data"]) == 5, f"Preview failed for {first_ds['id']}"
        print(f"  ✓ {ws_id}: {len(ds_list)} tables, {rows:,} rows verified")
    
    assert total_datasets == 59, f"Expected exactly 59 datasets, got {total_datasets}"
    assert total_rows == 293266, f"Expected exactly 293,266 rows, got {total_rows}"
    
    results["Workflow 8: All 8 Industries Switching"] = "PASS"
    print(f"✓ Workflow 8 PASSED (Total: {total_datasets} datasets, {total_rows:,} records)")
except Exception as e:
    results["Workflow 8: All 8 Industries Switching"] = f"FAIL: {e}"
    print(f"✗ Workflow 8 FAILED: {e}")

print("\n==========================================")
print("             TEST SUMMARY                 ")
print("==========================================")
all_passed = True
for k, v in results.items():
    print(f"{k:45} : {v}")
    if v != "PASS":
        all_passed = False

if all_passed:
    print("\nALL 8 WORKFLOWS PASSED PERFECTLY!")
else:
    print("\nSOME WORKFLOWS FAILED!")
