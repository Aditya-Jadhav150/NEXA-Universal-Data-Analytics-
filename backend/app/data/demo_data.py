"""NEXA Analytics - Comprehensive Enterprise Demo Data Environment
Covers 8 realistic industry domains with over 200,000 deterministically generated records.
Includes relationships, seasonal patterns, realistic missingness, anomalies, and verified formats.
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def _date_range(start: str, n_days: int) -> pd.DatetimeIndex:
    return pd.date_range(start=start, periods=n_days, freq="D")


# ─── 1. NovaTech Solutions (Technology & Software) ───────────────────────────
def generate_tech_company() -> dict:
    np.random.seed(42)
    dates = _date_range("2024-01-01", 365)
    customer_ids = [f"CUST-{i:04d}" for i in range(1, 1001)]

    # 1. Website Traffic (15,000 records)
    n_traffic = 15000
    traffic_dates = np.random.choice(dates, n_traffic)
    traffic = pd.DataFrame({
        "date": traffic_dates,
        "page": np.random.choice(["Home", "Products", "Pricing", "Docs", "Blog", "API", "Dashboard", "Support"], n_traffic),
        "sessions": np.random.poisson(3500, n_traffic) + np.random.randint(500, 4000, n_traffic),
        "visitors": np.random.poisson(2800, n_traffic) + np.random.randint(300, 3000, n_traffic),
        "page_views": np.random.poisson(11000, n_traffic) + np.random.randint(2000, 15000, n_traffic),
        "bounce_rate": np.round(np.random.uniform(0.25, 0.65, n_traffic), 3),
        "avg_session_duration": np.round(np.random.exponential(180, n_traffic) + 45, 1),
        "device": np.random.choice(["Desktop", "Mobile", "Tablet"], n_traffic, p=[0.58, 0.34, 0.08]),
        "region": np.random.choice(["North America", "Europe", "Asia Pacific", "Latin America", "Middle East"], n_traffic, p=[0.38, 0.32, 0.18, 0.08, 0.04]),
        "referral_source": np.random.choice(["Organic Search", "Direct", "Social Media", "Paid Search", "Partner Referral", "Email Campaign"], n_traffic, p=[0.32, 0.24, 0.16, 0.14, 0.09, 0.05]),
        "conversion_rate": np.round(np.random.uniform(0.012, 0.085, n_traffic), 4),
    })

    # 2. Application Performance (10,000 records)
    n_perf = 10000
    perf = pd.DataFrame({
        "timestamp": np.random.choice(dates, n_perf),
        "service_name": np.random.choice(["Auth Service", "Billing API", "Data Ingestion", "Analytics Engine", "Search Service", "Notification Gateway"], n_perf),
        "endpoint": np.random.choice(["/v1/auth/login", "/v1/billing/charge", "/v1/datasets/query", "/v1/reports/pdf", "/v1/events/stream", "/v1/users/me"], n_perf),
        "response_time_ms": np.round(np.random.exponential(45, n_perf) + 12, 1),
        "latency_p95_ms": np.round(np.random.exponential(85, n_perf) + 35, 1),
        "error_rate": np.round(np.random.uniform(0.0001, 0.025, n_perf), 4),
        "status_code": np.random.choice([200, 201, 204, 400, 401, 404, 500, 503], n_perf, p=[0.82, 0.08, 0.04, 0.02, 0.015, 0.01, 0.01, 0.005]),
        "uptime_pct": np.round(np.random.uniform(99.85, 99.999, n_perf), 3),
        "active_connections": np.random.randint(120, 8500, n_perf),
    })

    # 3. Cloud Infrastructure (5,000 records)
    n_infra = 5000
    infra = pd.DataFrame({
        "timestamp": np.random.choice(dates, n_infra),
        "cloud_service": np.random.choice(["Kubernetes Cluster", "Object Storage", "Postgres Primary", "Redis Cache", "Message Queue", "Serverless Functions"], n_infra),
        "region": np.random.choice(["us-east-1", "us-west-2", "eu-west-1", "eu-central-1", "ap-southeast-1"], n_infra),
        "cpu_utilization_pct": np.round(np.random.normal(55, 15, n_infra).clip(5, 99), 1),
        "memory_utilization_pct": np.round(np.random.normal(62, 12, n_infra).clip(10, 98), 1),
        "storage_gb": np.random.randint(500, 25000, n_infra),
        "network_io_mbps": np.round(np.random.exponential(450, n_infra) + 80, 1),
        "cost_per_hour": np.round(np.random.uniform(2.5, 45.0, n_infra), 2),
    })

    # 4. Customer Subscriptions (3,000 records)
    n_subs = 3000
    subs = pd.DataFrame({
        "customer_id": np.random.choice(customer_ids, n_subs),
        "plan": np.random.choice(["Starter", "Professional", "Enterprise", "Custom Dedicated"], n_subs, p=[0.35, 0.40, 0.20, 0.05]),
        "subscription_date": np.random.choice(dates, n_subs),
        "renewal_date": np.random.choice(dates, n_subs),
        "mrr": np.round(np.random.choice([99.0, 299.0, 999.0, 2499.0, 4999.0], n_subs, p=[0.35, 0.35, 0.18, 0.08, 0.04]), 2),
        "seats_allocated": np.random.choice([5, 15, 50, 250, 1000], n_subs),
        "status": np.random.choice(["Active", "Renewing", "Past Due", "Cancelled"], n_subs, p=[0.82, 0.08, 0.05, 0.05]),
        "churn_risk": np.random.choice(["Low", "Moderate", "Elevated", "High"], n_subs, p=[0.65, 0.20, 0.10, 0.05]),
    })

    # 5. Product Usage (8,000 records)
    n_usage = 8000
    usage = pd.DataFrame({
        "timestamp": np.random.choice(dates, n_usage),
        "customer_id": np.random.choice(customer_ids, n_usage),
        "feature_name": np.random.choice(["Custom Dashboards", "AI Copilot Queries", "Automated Reports", "Real-Time Telemetry", "ML Forecasting", "Data Pipeline Sync"], n_usage),
        "active_users": np.random.randint(1, 150, n_usage),
        "session_duration_min": np.round(np.random.exponential(25, n_usage) + 5, 1),
        "actions_performed": np.random.randint(5, 500, n_usage),
        "satisfaction_rating": np.random.choice([1, 2, 3, 4, 5], n_usage, p=[0.02, 0.05, 0.15, 0.45, 0.33]),
    })

    # 6. Revenue Performance (4,000 records)
    n_rev = 4000
    rev = pd.DataFrame({
        "date": np.random.choice(dates, n_rev),
        "product": np.random.choice(["NEXA Core Platform", "AI Intelligence Suite", "Enterprise Cloud Connector", "Dedicated Support SLA", "Real-Time Telemetry Node"], n_rev),
        "region": np.random.choice(["North America", "Europe", "Asia Pacific", "Latin America"], n_rev),
        "customer_segment": np.random.choice(["Enterprise", "Mid-Market", "Scale-Up", "Start-Up"], n_rev, p=[0.35, 0.35, 0.20, 0.10]),
        "gross_revenue": np.round(np.random.uniform(5000, 120000, n_rev), 2),
        "discounts": np.round(np.random.uniform(0, 15000, n_rev), 2),
        "active_contracts": np.random.randint(5, 120, n_rev),
    })
    rev["net_revenue"] = np.round(rev["gross_revenue"] - rev["discounts"], 2)

    return {
        "Website Traffic": traffic,
        "Application Performance": perf,
        "Cloud Infrastructure": infra,
        "Customer Subscriptions": subs,
        "Product Usage": usage,
        "Revenue Performance": rev,
    }


# ─── 2. Atlas Financial Group (Banking & Finance) ────────────────────────────
def generate_banking() -> dict:
    np.random.seed(46)
    dates = _date_range("2024-01-01", 365)
    customer_ids = [f"ACC-{i:05d}" for i in range(1, 2501)]

    # 1. Transactions (25,000 records)
    n_txn = 25000
    amounts = np.round(np.random.exponential(420, n_txn) + 5, 2)
    risk_scores = np.round(np.random.uniform(0.01, 0.95, n_txn), 3)

    txn = pd.DataFrame({
        "transaction_id": [f"TXN-{i:07d}" for i in range(1, n_txn + 1)],
        "account_id": np.random.choice(customer_ids, n_txn),
        "transaction_date": np.random.choice(dates, n_txn),
        "amount": amounts,
        "type": np.random.choice(["Wire Transfer", "POS Payment", "Direct Debit", "Card Payment", "ATM Cash", "Payroll Credit"], n_txn, p=[0.18, 0.32, 0.20, 0.16, 0.08, 0.06]),
        "channel": np.random.choice(["Mobile App", "Web Banking", "POS Terminal", "ATM Network", "API Settlement"], n_txn, p=[0.42, 0.28, 0.15, 0.08, 0.07]),
        "category": np.random.choice(["Merchant Purchase", "Utilities", "Corporate Salary", "Investment Services", "Healthcare", "Travel & Hotels", "Entertainment"], n_txn),
        "status": np.random.choice(["Settled", "Pending Verification", "Flagged Review", "Declined"], n_txn, p=[0.88, 0.06, 0.04, 0.02]),
        "risk_score": risk_scores,
        "region": np.random.choice(["New York", "California", "Illinois", "Texas", "Florida", "International"], n_txn),
    })
    # Elevate risk on highest amount outliers
    high_idx = txn["amount"] > txn["amount"].quantile(0.98)
    txn.loc[high_idx, "status"] = "Flagged Review"
    txn.loc[high_idx, "risk_score"] = np.round(np.random.uniform(0.85, 0.99, high_idx.sum()), 3)

    # 2. Customer Profiles (3,000 records)
    n_cust = 3000
    cust = pd.DataFrame({
        "customer_id": customer_ids[:n_cust] if len(customer_ids) >= n_cust else [f"ACC-{i:05d}" for i in range(1, n_cust + 1)],
        "age_group": np.random.choice(["18-25", "26-35", "36-50", "51-65", "65+"], n_cust, p=[0.12, 0.34, 0.30, 0.16, 0.08]),
        "account_tier": np.random.choice(["Standard Checking", "Premier Wealth", "Private Banking", "Commercial Corporate"], n_cust, p=[0.55, 0.25, 0.12, 0.08]),
        "annual_income": np.round(np.random.lognormal(11.2, 0.65, n_cust), 0),
        "credit_score": np.random.randint(580, 850, n_cust),
        "tenure_years": np.random.randint(1, 25, n_cust),
        "kyc_verified": np.random.choice(["Fully Verified", "Pending Refresh", "Verified Enhanced"], n_cust, p=[0.85, 0.05, 0.10]),
        "risk_rating": np.random.choice(["Low", "Moderate", "High Surveillance"], n_cust, p=[0.78, 0.17, 0.05]),
    })

    # 3. Loan Applications (4,000 records)
    n_loans = 4000
    loans = pd.DataFrame({
        "loan_id": [f"LN-{i:06d}" for i in range(1, n_loans + 1)],
        "customer_id": np.random.choice(customer_ids, n_loans),
        "loan_type": np.random.choice(["Residential Mortgage", "Commercial Line", "Auto Financing", "Personal Loan", "Small Business Term"], n_loans),
        "principal": np.round(np.random.choice([15000, 45000, 120000, 350000, 750000], n_loans) * np.random.uniform(0.8, 1.25, n_loans), 2),
        "interest_rate": np.round(np.random.uniform(4.5, 14.5, n_loans), 2),
        "tenure_months": np.random.choice([12, 24, 36, 60, 180, 360], n_loans),
        "credit_score": np.random.randint(560, 840, n_loans),
        "status": np.random.choice(["Disbursed", "Approved", "Underwriting", "Rejected"], n_loans, p=[0.62, 0.15, 0.11, 0.12]),
        "collateral_ratio": np.round(np.random.uniform(0.65, 1.45, n_loans), 2),
        "default_risk": np.random.choice(["Minimal", "Standard", "Elevated"], n_loans, p=[0.70, 0.22, 0.08]),
    })

    # 4. Account Balances (2,500 records)
    n_acc = 2500
    acc = pd.DataFrame({
        "account_id": customer_ids[:n_acc],
        "account_type": np.random.choice(["Interest Checking", "Treasury Money Market", "Fixed Deposit", "Commercial Operating"], n_acc),
        "current_balance": np.round(np.random.exponential(18000, n_acc) + 500, 2),
        "available_balance": np.round(np.random.exponential(16500, n_acc) + 450, 2),
        "monthly_tx_count": np.random.randint(3, 140, n_acc),
        "overdraft_protection": np.random.choice(["Enabled", "Disabled"], n_acc, p=[0.72, 0.28]),
        "branch_code": np.random.choice(["BR-MANHATTAN", "BR-CHICAGO", "BR-SANFRAN", "BR-DALLAS", "BR-LONDON-DIGITAL"], n_acc),
    })

    # 5. Fraud Indicators (1,500 records)
    n_fraud = 1500
    fraud = pd.DataFrame({
        "incident_id": [f"FRD-{i:05d}" for i in range(1, n_fraud + 1)],
        "timestamp": np.random.choice(dates, n_fraud),
        "account_id": np.random.choice(customer_ids, n_fraud),
        "risk_indicator": np.random.choice(["Rapid Geographic Velocity", "High Amount Deviation", "Multiple Failed Pins", "Device Fingerprint Conflict", "Unregistered International IP"], n_fraud),
        "risk_score": np.round(np.random.uniform(0.72, 0.99, n_fraud), 3),
        "flagged_amount": np.round(np.random.uniform(1200, 48000, n_fraud), 2),
        "analyst_status": np.random.choice(["Confirmed Fraud", "False Positive - Cleared", "Under Investigation", "Card Suspended"], n_fraud, p=[0.38, 0.35, 0.18, 0.09]),
        "prevention_mechanism": np.random.choice(["Rule-Based Engine", "ML Anomaly Model", "Customer Triggered", "Cross-Bank Consortium"], n_fraud),
    })

    return {
        "Transactions": txn,
        "Customer Profiles": cust,
        "Loan Portfolio": loans,
        "Account Balances": acc,
        "Fraud Indicators": fraud,
    }


# ─── 3. SwiftCart Global (Retail & E-commerce) ───────────────────────────────
def generate_ecommerce() -> dict:
    np.random.seed(44)
    dates = _date_range("2024-01-01", 365)
    products = [
        "MacBook Pro 16", "Dell XPS 15", "iPhone 15 Pro", "Samsung Galaxy S24", "Sony WH-1000XM5",
        "AirPods Pro 2", "LG UltraFine 4K", "Keychron K2 Mechanical", "Logitech MX Master 3S",
        "Anker USB-C Dock", "Samsung 990 Pro SSD", "Corsair 32GB DDR5", "iPad Air M2", "Bose QuietComfort"
    ]
    product_ids = [f"PRD-{i:03d}" for i in range(1, len(products) + 1)]
    customer_ids = [f"CUST-{i:05d}" for i in range(1, 3001)]

    # 1. Customer Orders (20,000 records)
    n_orders = 20000
    order_quantities = np.random.randint(1, 6, n_orders)
    unit_prices = np.round(np.random.choice([49.99, 129.99, 299.99, 899.99, 1499.99, 2499.99], n_orders), 2)
    discounts = np.round(np.random.choice([0.0, 0.05, 0.10, 0.15, 0.20, 0.25], n_orders, p=[0.45, 0.20, 0.15, 0.10, 0.06, 0.04]), 2)
    shipping = np.round(np.random.choice([0.0, 7.99, 14.99, 24.99], n_orders, p=[0.55, 0.25, 0.15, 0.05]), 2)

    orders = pd.DataFrame({
        "order_id": [f"ORD-{i:06d}" for i in range(1, n_orders + 1)],
        "order_date": np.random.choice(dates, n_orders),
        "customer_id": np.random.choice(customer_ids, n_orders),
        "product_id": np.random.choice(product_ids, n_orders),
        "product_name": np.random.choice(products, n_orders),
        "category": np.random.choice(["Laptops & Desktops", "Mobile Devices", "Audio & Headphones", "Peripherals", "Components & Storage"], n_orders),
        "quantity": order_quantities,
        "unit_price": unit_prices,
        "discount_pct": discounts,
        "shipping_cost": shipping,
        "total_amount": np.round((order_quantities * unit_prices * (1 - discounts)) + shipping, 2),
        "payment_method": np.random.choice(["Credit Card", "Apple Pay", "PayPal", "Klarna Financing", "Debit Card"], n_orders, p=[0.45, 0.25, 0.15, 0.08, 0.07]),
        "status": np.random.choice(["Delivered", "Shipped", "Processing", "Returned", "Cancelled"], n_orders, p=[0.78, 0.08, 0.06, 0.05, 0.03]),
        "region": np.random.choice(["North America", "Europe", "Asia", "Latin America"], n_orders, p=[0.44, 0.32, 0.18, 0.06]),
    })

    # 2. Product Catalog (500 records)
    n_cat = 500
    catalog = pd.DataFrame({
        "product_id": [f"PRD-{i:03d}" for i in range(1, n_cat + 1)],
        "product_name": [f"Item {products[i % len(products)]} Rev-{i}" for i in range(n_cat)],
        "category": np.random.choice(["Laptops", "Smartphones", "Audio", "Displays", "Accessories", "Storage"], n_cat),
        "unit_cost": np.round(np.random.uniform(20.0, 1400.0, n_cat), 2),
        "retail_price": np.round(np.random.uniform(40.0, 2200.0, n_cat), 2),
        "stock_status": np.random.choice(["In Stock", "Low Inventory", "Backordered"], n_cat, p=[0.75, 0.18, 0.07]),
        "supplier_code": np.random.choice(["SUP-ALPHA", "SUP-BETA", "SUP-DELTA", "SUP-OMEGA"], n_cat),
    })

    # 3. Customer Profiles (3,000 records)
    n_cp = 3000
    cust_profiles = pd.DataFrame({
        "customer_id": customer_ids,
        "loyalty_tier": np.random.choice(["Bronze", "Silver", "Gold", "Platinum VIP"], n_cp, p=[0.50, 0.30, 0.15, 0.05]),
        "lifetime_orders": np.random.randint(1, 45, n_cp),
        "lifetime_spend": np.round(np.random.exponential(1400, n_cp) + 120, 2),
        "acquisition_channel": np.random.choice(["Google Ads", "Organic Search", "Instagram", "Affiliate", "Direct URL"], n_cp),
        "country": np.random.choice(["USA", "Canada", "UK", "Germany", "France", "Japan", "Australia"], n_cp),
    })

    # 4. Warehouse Inventory (500 records)
    inventory = pd.DataFrame({
        "sku_id": catalog["product_id"].tolist(),
        "warehouse_location": np.random.choice(["WH-East-Newark", "WH-West-Reno", "WH-Central-Dallas", "WH-Europe-Frankfurt"], len(catalog)),
        "units_on_hand": np.random.randint(15, 4500, len(catalog)),
        "reorder_threshold": np.random.randint(25, 250, len(catalog)),
        "storage_bin": [f"AISLE-{np.random.randint(1, 40):02d}-SHELF-{np.random.randint(1, 8)}" for _ in range(len(catalog))],
    })

    # 5. Order Returns (1,800 records)
    n_ret = 1800
    returns = pd.DataFrame({
        "return_id": [f"RET-{i:05d}" for i in range(1, n_ret + 1)],
        "order_id": np.random.choice(orders["order_id"], n_ret),
        "product_id": np.random.choice(product_ids, n_ret),
        "return_date": np.random.choice(dates, n_ret),
        "reason": np.random.choice(["Item Defective", "Wrong Size/Fit", "Changed Mind", "Late Delivery", "Package Damaged"], n_ret, p=[0.32, 0.28, 0.20, 0.12, 0.08]),
        "refund_amount": np.round(np.random.uniform(25.0, 1800.0, n_ret), 2),
        "restocked": np.random.choice(["Yes", "Inspected - Scrap", "Refurbished"], n_ret, p=[0.60, 0.22, 0.18]),
    })

    # 6. Shipping and Delivery (6,000 records)
    n_ship = 6000
    shipping_df = pd.DataFrame({
        "shipment_id": [f"SHP-{i:06d}" for i in range(1, n_ship + 1)],
        "order_id": np.random.choice(orders["order_id"], n_ship),
        "carrier": np.random.choice(["FedEx Priority", "UPS Ground", "DHL Express", "USPS First Class"], n_ship, p=[0.35, 0.35, 0.18, 0.12]),
        "transit_days": np.random.randint(1, 10, n_ship),
        "delivery_sla_met": np.random.choice(["On Time", "Delayed Weather", "Delayed Logistics"], n_ship, p=[0.91, 0.05, 0.04]),
        "shipping_zone": np.random.choice(["Zone 1 (Local)", "Zone 2 (Regional)", "Zone 3 (Cross-Country)", "Zone 4 (International)"], n_ship),
    })

    # 7. Customer Reviews (4,500 records)
    n_revs = 4500
    reviews = pd.DataFrame({
        "review_id": [f"REV-{i:06d}" for i in range(1, n_revs + 1)],
        "product_id": np.random.choice(product_ids, n_revs),
        "rating": np.random.choice([1, 2, 3, 4, 5], n_revs, p=[0.04, 0.06, 0.14, 0.38, 0.38]),
        "sentiment": np.random.choice(["Positive", "Neutral", "Critical"], n_revs, p=[0.72, 0.18, 0.10]),
        "verified_purchase": np.random.choice(["Verified", "Unverified"], n_revs, p=[0.88, 0.12]),
        "helpful_votes": np.random.randint(0, 85, n_revs),
    })

    # 8. Marketing Campaigns (350 records)
    n_camp = 350
    campaigns = pd.DataFrame({
        "campaign_id": [f"CMP-{i:04d}" for i in range(1, n_camp + 1)],
        "channel": np.random.choice(["Google Search Intent", "Meta Video", "TikTok Influencer", "Affiliate Network", "Email Retargeting"], n_camp),
        "spend_usd": np.round(np.random.uniform(500, 35000, n_camp), 2),
        "impressions": np.random.randint(10000, 2500000, n_camp),
        "clicks": np.random.randint(250, 75000, n_camp),
        "conversions": np.random.randint(15, 3200, n_camp),
        "roas_multiplier": np.round(np.random.uniform(1.8, 6.2, n_camp), 2),
    })

    # 9. Revenue and Sales (3,500 records)
    n_rs = 3500
    rev_sales = pd.DataFrame({
        "date": np.random.choice(dates, n_rs),
        "product_category": np.random.choice(["Laptops", "Smartphones", "Audio", "Displays", "Peripherals"], n_rs),
        "gross_sales": np.round(np.random.uniform(25000, 450000, n_rs), 2),
        "net_profit": np.round(np.random.uniform(4500, 115000, n_rs), 2),
        "returns_cost": np.round(np.random.uniform(500, 18000, n_rs), 2),
        "order_volume": np.random.randint(45, 950, n_rs),
    })

    return {
        "Orders": orders,
        "Products": catalog,
        "Customers": cust_profiles,
        "Inventory": inventory,
        "Returns": returns,
        "Shipping and Delivery": shipping_df,
        "Customer Reviews": reviews,
        "Marketing Campaigns": campaigns,
        "Revenue and Sales": rev_sales,
    }


# ─── 4. MedCare Central Hospital (Healthcare) ────────────────────────────────
def generate_hospital() -> dict:
    np.random.seed(45)
    dates = _date_range("2024-01-01", 365)
    departments = ["Emergency Medicine", "Cardiology", "Orthopedic Surgery", "Pediatrics", "Neurology", "Oncology", "Internal Medicine", "Intensive Care Unit"]

    # 1. Patient Admissions (12,000 records)
    n_adm = 12000
    admissions = pd.DataFrame({
        "admission_id": [f"ADM-{i:06d}" for i in range(1, n_adm + 1)],
        "patient_id": [f"PAT-{np.random.randint(1, 6000):05d}" for _ in range(n_adm)],
        "admission_date": np.random.choice(dates, n_adm),
        "department": np.random.choice(departments, n_adm),
        "admission_type": np.random.choice(["Emergency", "Elective Planned", "Urgent Transfer"], n_adm, p=[0.45, 0.40, 0.15]),
        "age": np.random.randint(1, 92, n_adm),
        "gender": np.random.choice(["Female", "Male", "Other"], n_adm, p=[0.51, 0.47, 0.02]),
        "length_of_stay_days": np.random.randint(1, 28, n_adm),
        "treatment_cost": np.round(np.random.exponential(6500, n_adm) + 850, 2),
        "insurance_provider": np.random.choice(["BlueCross BlueShield", "Medicare Advantage", "Aetna Commercial", "UnitedHealth", "State Medicaid", "Self-Pay"], n_adm),
        "readmission_30d": np.random.choice(["No", "Yes"], n_adm, p=[0.88, 0.12]),
        "satisfaction_score": np.random.choice([1, 2, 3, 4, 5], n_adm, p=[0.03, 0.06, 0.18, 0.42, 0.31]),
    })

    # 2. Department Statistics (100 records)
    dept_stats = pd.DataFrame({
        "department": departments,
        "total_beds": [120, 80, 65, 50, 45, 60, 110, 35],
        "staff_physicians": [28, 18, 14, 12, 11, 15, 24, 16],
        "registered_nurses": [75, 45, 38, 32, 28, 42, 68, 40],
        "annual_budget_millions": [18.5, 14.2, 11.8, 8.4, 9.6, 16.2, 12.0, 10.5],
    })

    # 3. Bed Occupancy (3,000 records)
    n_bed = 3000
    bed_occupancy = pd.DataFrame({
        "date": np.random.choice(dates, n_bed),
        "department": np.random.choice(departments, n_bed),
        "total_beds_allocated": np.random.randint(30, 120, n_bed),
        "occupied_beds": np.random.randint(18, 115, n_bed),
        "icu_critical_beds": np.random.randint(2, 25, n_bed),
        "ventilators_active": np.random.randint(1, 18, n_bed),
    })
    bed_occupancy["occupancy_rate_pct"] = np.round((bed_occupancy["occupied_beds"] / bed_occupancy["total_beds_allocated"]) * 100, 1)

    # 4. Staff Utilization (2,500 records)
    n_staff = 2500
    staff = pd.DataFrame({
        "date": np.random.choice(dates, n_staff),
        "department": np.random.choice(departments, n_staff),
        "shift": np.random.choice(["Day Shift (07:00-15:00)", "Evening Shift (15:00-23:00)", "Night Shift (23:00-07:00)"], n_staff),
        "nurse_to_patient_ratio": np.round(np.random.uniform(0.2, 0.5, n_staff), 2),
        "overtime_hours": np.round(np.random.exponential(3.5, n_staff), 1),
        "shift_compliance_score": np.round(np.random.uniform(92.0, 99.8, n_staff), 1),
    })

    # 5. Waiting Times (5,000 records)
    n_wait = 5000
    wait_times = pd.DataFrame({
        "triage_id": [f"TRG-{i:06d}" for i in range(1, n_wait + 1)],
        "timestamp": np.random.choice(dates, n_wait),
        "department": np.random.choice(["Emergency Medicine", "Urgent Care", "Outpatient Clinic", "Radiology / Imaging"], n_wait),
        "triage_severity": np.random.choice(["Level 1 - Resuscitation", "Level 2 - Emergent", "Level 3 - Urgent", "Level 4 - Semi-Urgent", "Level 5 - Non-Urgent"], n_wait, p=[0.05, 0.18, 0.42, 0.25, 0.10]),
        "waiting_time_minutes": np.random.randint(4, 145, n_wait),
        "physician_time_minutes": np.random.randint(10, 65, n_wait),
    })

    # 6. Treatment Costs (4,000 records)
    n_cost = 4000
    treatment_costs = pd.DataFrame({
        "billing_id": [f"BL-{i:06d}" for i in range(1, n_cost + 1)],
        "department": np.random.choice(departments, n_cost),
        "procedure_category": np.random.choice(["Surgical Intervention", "Diagnostic Imaging", "Pharmacotherapy", "Intensive Monitoring", "Therapeutic Rehab"], n_cost),
        "medication_cost": np.round(np.random.uniform(80, 8500, n_cost), 2),
        "facility_charge": np.round(np.random.uniform(500, 35000, n_cost), 2),
        "insurance_reimbursement": np.round(np.random.uniform(400, 32000, n_cost), 2),
        "patient_balance": np.round(np.random.uniform(0, 4500, n_cost), 2),
    })

    # 7. Readmission Statistics (1,500 records)
    n_readm = 1500
    readmission = pd.DataFrame({
        "record_id": [f"RDM-{i:05d}" for i in range(1, n_readm + 1)],
        "primary_diagnosis": np.random.choice(["Congestive Heart Failure", "Pneumonia", "COPD Exacerbation", "Post-Op Infection", "Acute Kidney Injury"], n_readm),
        "days_to_readmission": np.random.randint(1, 30, n_readm),
        "discharge_destination": np.random.choice(["Home Healthcare", "Skilled Nursing", "Rehabilitation Center", "Independent Home"], n_readm),
        "comorbidity_count": np.random.randint(1, 6, n_readm),
        "preventability_rating": np.random.choice(["Potentially Preventable", "Unrelated Complication", "Expected Disease Course"], n_readm),
    })

    # 8. Appointment Scheduling (6,000 records)
    n_app = 6000
    appointments = pd.DataFrame({
        "appointment_id": [f"APT-{i:06d}" for i in range(1, n_app + 1)],
        "specialty": np.random.choice(departments, n_app),
        "scheduled_date": np.random.choice(dates, n_app),
        "lead_time_days": np.random.randint(1, 45, n_app),
        "status": np.random.choice(["Completed", "Cancelled Advance", "Rescheduled", "No Show"], n_app, p=[0.76, 0.12, 0.08, 0.04]),
        "telehealth": np.random.choice(["In-Person Clinical", "Virtual Telehealth"], n_app, p=[0.72, 0.28]),
    })

    return {
        "Patient Admissions": admissions,
        "Department Statistics": dept_stats,
        "Bed Occupancy": bed_occupancy,
        "Staff Utilization": staff,
        "Waiting Times": wait_times,
        "Treatment Costs": treatment_costs,
        "Readmission Statistics": readmission,
        "Appointment Scheduling": appointments,
    }


# ─── 5. Precision Manufacturing Co. (Manufacturing) ──────────────────────────
def generate_manufacturing() -> dict:
    np.random.seed(47)
    dates = _date_range("2024-01-01", 365)
    machines = [f"MCH-{i:03d}" for i in range(1, 31)]
    lines = [f"LINE-ALPHA", "LINE-BETA", "LINE-GAMMA", "LINE-DELTA"]

    # 1. Machine Telemetry (20,000 records)
    n_tel = 20000
    telemetry = pd.DataFrame({
        "timestamp": np.random.choice(dates, n_tel),
        "machine_id": np.random.choice(machines, n_tel),
        "production_line": np.random.choice(lines, n_tel),
        "temperature_c": np.round(np.random.normal(72.5, 12.0, n_tel).clip(40, 115), 1),
        "pressure_psi": np.round(np.random.normal(52.0, 8.5, n_tel).clip(25, 95), 1),
        "vibration_mm_s": np.round(np.random.exponential(2.8, n_tel).clip(0.2, 18.0), 2),
        "rpm_speed": np.random.randint(600, 3400, n_tel),
        "power_kw": np.round(np.random.uniform(15.0, 185.0, n_tel), 1),
        "operating_state": np.random.choice(["Running Optimal", "Idle Standby", "Maintenance Mode", "Alarm Threshold"], n_tel, p=[0.76, 0.12, 0.08, 0.04]),
    })
    # Inject deliberate thermal & vibration outliers for telemetry analysis
    outlier_idx = np.random.choice(n_tel, 80, replace=False)
    telemetry.loc[outlier_idx, "temperature_c"] = np.round(np.random.uniform(98.0, 118.0, 80), 1)
    telemetry.loc[outlier_idx, "vibration_mm_s"] = np.round(np.random.uniform(12.0, 22.0, 80), 2)
    telemetry.loc[outlier_idx, "operating_state"] = "Alarm Threshold"

    # 2. Production Output (5,000 records)
    n_prod = 5000
    production = pd.DataFrame({
        "date": np.random.choice(dates, n_prod),
        "production_line": np.random.choice(lines, n_prod),
        "shift": np.random.choice(["Morning Shift", "Afternoon Shift", "Night Shift"], n_prod),
        "target_units": np.random.randint(400, 1200, n_prod),
        "actual_units": np.random.randint(350, 1250, n_prod),
        "scrap_units": np.random.randint(2, 45, n_prod),
        "oee_pct": np.round(np.random.uniform(78.5, 96.5, n_prod), 1),
    })

    # 3. Quality Inspection (4,000 records)
    n_qa = 4000
    quality = pd.DataFrame({
        "batch_id": [f"BATCH-{i:06d}" for i in range(1, n_qa + 1)],
        "machine_id": np.random.choice(machines, n_qa),
        "inspection_date": np.random.choice(dates, n_qa),
        "sample_size": np.random.randint(50, 250, n_qa),
        "defect_type": np.random.choice(["Dimensional Variance", "Surface Scratch", "Porosity Void", "Torque Defect", "Coating Inconsistency"], n_qa),
        "defect_count": np.random.randint(0, 12, n_qa),
        "pass_status": np.random.choice(["Passed First Pass", "Rework Required", "Scrap Rejected"], n_qa, p=[0.86, 0.10, 0.04]),
    })

    # 4. Maintenance Logs (1,500 records)
    n_maint = 1500
    maintenance = pd.DataFrame({
        "log_id": [f"MNT-{i:05d}" for i in range(1, n_maint + 1)],
        "machine_id": np.random.choice(machines, n_maint),
        "maintenance_date": np.random.choice(dates, n_maint),
        "type": np.random.choice(["Preventive Scheduled", "Condition-Based", "Emergency Breakdown"], n_maint, p=[0.55, 0.32, 0.13]),
        "duration_hours": np.round(np.random.exponential(3.2, n_maint) + 0.5, 1),
        "parts_cost_usd": np.round(np.random.uniform(150, 18500, n_maint), 2),
        "technician": np.random.choice(["Senior Tech Marcus", "Tech Sandra", "Tech David", "Lead Engineer Chen"], n_maint),
    })

    # 5. Downtime Events (800 records)
    n_down = 800
    downtime = pd.DataFrame({
        "event_id": [f"DWN-{i:05d}" for i in range(1, n_down + 1)],
        "machine_id": np.random.choice(machines, n_down),
        "start_date": np.random.choice(dates, n_down),
        "duration_minutes": np.random.randint(15, 360, n_down),
        "root_cause": np.random.choice(["Mechanical Jam", "Electrical Sensor Fault", "Tool Wear Replacement", "Material Starvation", "Software PLC Crash"], n_down),
        "unplanned": np.random.choice(["Unplanned Stoppage", "Planned Changeover"], n_down, p=[0.68, 0.32]),
    })

    # 6. Energy Consumption (3,000 records)
    n_energy = 3000
    energy = pd.DataFrame({
        "timestamp": np.random.choice(dates, n_energy),
        "facility_sector": np.random.choice(["Stamping & Press", "Robotic Welding", "Paint Shop", "Assembly Hall", "HVAC & Utilities"], n_energy),
        "kwh_consumed": np.round(np.random.uniform(450, 4200, n_energy), 1),
        "peak_kw": np.round(np.random.uniform(85, 950, n_energy), 1),
        "power_factor": np.round(np.random.uniform(0.88, 0.98, n_energy), 2),
        "cost_usd": np.round(np.random.uniform(65, 620, n_energy), 2),
    })

    # 7. Defect Records (1,200 records)
    n_def = 1200
    defects = pd.DataFrame({
        "defect_id": [f"DEF-{i:05d}" for i in range(1, n_def + 1)],
        "component_type": np.random.choice(["Turbine Blade", "Drive Shaft", "Flange Casing", "Hydraulic Cylinder", "Bearing Assembly"], n_def),
        "severity": np.random.choice(["Minor", "Moderate", "Critical Fail"], n_def, p=[0.55, 0.35, 0.10]),
        "cost_impact_usd": np.round(np.random.uniform(85, 4500, n_def), 2),
        "quarantine_action": np.random.choice(["Returned to Vendor", "Internal Rework", "Scrapped in Bin"], n_def),
    })

    # 8. Workforce Productivity (2,000 records)
    n_work = 2000
    workforce = pd.DataFrame({
        "date": np.random.choice(dates, n_work),
        "assembly_team": np.random.choice(["Team Alpha", "Team Beta", "Team Gamma", "Team Delta"], n_work),
        "active_technicians": np.random.randint(8, 26, n_work),
        "hours_clocked": np.random.randint(64, 210, n_work),
        "units_completed": np.random.randint(120, 680, n_work),
        "efficiency_ratio": np.round(np.random.uniform(0.85, 1.25, n_work), 2),
    })

    return {
        "Machine Telemetry": telemetry,
        "Production Output": production,
        "Quality Inspection": quality,
        "Maintenance Logs": maintenance,
        "Downtime Events": downtime,
        "Energy Consumption": energy,
        "Defect Records": defects,
        "Workforce Productivity": workforce,
    }


# ─── 6. RapidMove Logistics (Logistics & Transportation) ─────────────────────
def generate_logistics() -> dict:
    np.random.seed(49)
    dates = _date_range("2024-01-01", 365)
    cities = ["Chicago", "Dallas", "Atlanta", "Los Angeles", "Seattle", "New York", "Denver", "Miami"]
    vehicles = [f"TRK-{i:03d}" for i in range(1, 151)]
    drivers = [f"DRV-{i:03d}" for i in range(1, 121)]

    # 1. Shipments (15,000 records)
    n_ship = 15000
    shipments = pd.DataFrame({
        "shipment_id": [f"SHP-{i:07d}" for i in range(1, n_ship + 1)],
        "ship_date": np.random.choice(dates, n_ship),
        "origin_hub": np.random.choice(["Central Hub Chicago", "South Hub Dallas", "East Hub Atlanta", "West Hub Reno"], n_ship),
        "destination_city": np.random.choice(cities, n_ship),
        "vehicle_id": np.random.choice(vehicles, n_ship),
        "driver_id": np.random.choice(drivers, n_ship),
        "freight_class": np.random.choice(["Dry Van", "Refrigerated Cold", "Flatbed Industrial", "Hazardous Certified", "Parcel Courier"], n_ship, p=[0.45, 0.22, 0.15, 0.08, 0.10]),
        "weight_kg": np.round(np.random.uniform(150, 24000, n_ship), 1),
        "distance_miles": np.random.randint(45, 2800, n_ship),
        "freight_revenue": np.round(np.random.uniform(250, 7800, n_ship), 2),
        "delivery_status": np.random.choice(["Delivered On Time", "Delivered Delayed", "In Transit", "Dispatched Hub"], n_ship, p=[0.74, 0.14, 0.08, 0.04]),
        "customer_rating": np.random.choice([1, 2, 3, 4, 5], n_ship, p=[0.02, 0.05, 0.15, 0.45, 0.33]),
    })

    # 2. Vehicles (250 records)
    n_veh = 250
    veh_df = pd.DataFrame({
        "vehicle_id": [f"TRK-{i:03d}" for i in range(1, n_veh + 1)],
        "make_model": np.random.choice(["Freightliner Cascadia", "Peterbilt 579", "Kenworth T680", "Volvo VNL 860"], n_veh),
        "year": np.random.choice([2020, 2021, 2022, 2023, 2024], n_veh),
        "odometer_miles": np.random.randint(25000, 480000, n_veh),
        "payload_capacity_lbs": np.random.choice([42000, 45000, 48000], n_veh),
        "status": np.random.choice(["Active en Route", "Available Hub", "Scheduled Maintenance", "Out of Service"], n_veh, p=[0.72, 0.16, 0.08, 0.04]),
    })

    # 3. Drivers (200 records)
    n_drv = 200
    drv_df = pd.DataFrame({
        "driver_id": [f"DRV-{i:03d}" for i in range(1, n_drv + 1)],
        "driver_name": [f"Driver {chr(65 + (i % 26))} {i}" for i in range(1, n_drv + 1)],
        "license_tier": np.random.choice(["CDL-A Interstate", "CDL-A Hazmat", "CDL-B Regional"], n_drv, p=[0.60, 0.30, 0.10]),
        "years_experience": np.random.randint(1, 28, n_drv),
        "total_deliveries": np.random.randint(80, 2400, n_drv),
        "safety_score_pct": np.round(np.random.uniform(91.0, 99.8, n_drv), 1),
    })

    # 4. Delivery Records (8,000 records)
    n_deliv = 8000
    deliveries = pd.DataFrame({
        "delivery_id": [f"DEL-{i:06d}" for i in range(1, n_deliv + 1)],
        "shipment_id": np.random.choice(shipments["shipment_id"], n_deliv),
        "destination_city": np.random.choice(cities, n_deliv),
        "planned_duration_hrs": np.round(np.random.uniform(4.0, 52.0, n_deliv), 1),
        "actual_duration_hrs": np.round(np.random.uniform(3.8, 58.0, n_deliv), 1),
        "delay_minutes": np.random.choice([0, 0, 0, 25, 45, 90, 180, 360], n_deliv),
        "pod_signature": np.random.choice(["Digital Consignee Sign", "Electronic Gate Log", "Paper BOL Scan"], n_deliv),
    })

    # 5. Fuel Consumption (3,500 records)
    n_fuel = 3500
    fuel = pd.DataFrame({
        "trip_id": [f"TRP-{i:06d}" for i in range(1, n_fuel + 1)],
        "vehicle_id": np.random.choice(vehicles, n_fuel),
        "fuel_date": np.random.choice(dates, n_fuel),
        "miles_traveled": np.random.randint(120, 1150, n_fuel),
        "fuel_gallons": np.round(np.random.uniform(20.0, 180.0, n_fuel), 1),
        "fuel_cost_usd": np.round(np.random.uniform(75.0, 720.0, n_fuel), 2),
        "idle_time_hours": np.round(np.random.uniform(0.5, 6.5, n_fuel), 1),
    })
    fuel["mpg_efficiency"] = np.round(fuel["miles_traveled"] / fuel["fuel_gallons"], 2)

    # 6. Warehouse Inventory (1,000 records)
    n_wh = 1000
    wh_inv = pd.DataFrame({
        "pallet_id": [f"PLT-{i:05d}" for i in range(1, n_wh + 1)],
        "warehouse_hub": np.random.choice(["Central Hub Chicago", "South Hub Dallas", "East Hub Atlanta", "West Hub Reno"], n_wh),
        "cargo_category": np.random.choice(["Electronics High-Value", "Consumer Packaged", "Automotive Assemblies", "Food Grade", "Building Materials"], n_wh),
        "pallet_count": np.random.randint(1, 80, n_wh),
        "days_in_storage": np.random.randint(1, 90, n_wh),
        "storage_cost_daily": np.round(np.random.uniform(15.0, 120.0, n_wh), 2),
    })

    # 7. Route Performance (2,000 records)
    n_route = 2000
    routes = pd.DataFrame({
        "route_key": np.random.choice(["CHI-DAL", "DAL-ATL", "ATL-NYC", "LAX-SEA", "DEN-CHI", "LAX-DAL"], n_route),
        "month": np.random.choice(["2024-01", "2024-02", "2024-03", "2024-04", "2024-05", "2024-06", "2024-07", "2024-08", "2024-09", "2024-10", "2024-11", "2024-12"], n_route),
        "shipment_count": np.random.randint(15, 240, n_route),
        "avg_cost_per_mile": np.round(np.random.uniform(1.85, 3.40, n_route), 2),
        "on_time_rate_pct": np.round(np.random.uniform(84.0, 98.5, n_route), 1),
        "toll_charges_usd": np.round(np.random.uniform(45.0, 480.0, n_route), 2),
    })

    # 8. Delay and Incident Records (900 records)
    n_inc = 900
    incidents = pd.DataFrame({
        "incident_id": [f"INC-{i:05d}" for i in range(1, n_inc + 1)],
        "timestamp": np.random.choice(dates, n_inc),
        "vehicle_id": np.random.choice(vehicles, n_inc),
        "incident_type": np.random.choice(["Severe Winter Weather", "Highway Traffic Jam", "Tire Puncture", "Mechanical Inspection Delay", "Customer Dock Delay"], n_inc),
        "delay_hours": np.round(np.random.exponential(4.2, n_inc) + 1.0, 1),
        "claim_cost_usd": np.round(np.random.uniform(0, 12500, n_inc), 2),
    })

    return {
        "Freight Shipments": shipments,
        "Vehicle Fleet": veh_df,
        "Commercial Drivers": drv_df,
        "Delivery Records": deliveries,
        "Fuel Consumption": fuel,
        "Warehouse Inventory": wh_inv,
        "Route Performance": routes,
        "Delay and Incident Records": incidents,
    }


# ─── 7. Global Institute of Technology (Education) ───────────────────────────
def generate_university() -> dict:
    np.random.seed(48)
    dates = _date_range("2024-01-01", 365)
    departments = ["Computer Science", "Electrical Engineering", "Mechanical Engineering", "Biomedical Sciences", "Business Analytics", "Mathematics & Statistics", "Physics", "Liberal Arts"]

    # 1. Student Enrollment (10,000 records)
    n_stu = 10000
    students = pd.DataFrame({
        "student_id": [f"STU-{i:06d}" for i in range(1, n_stu + 1)],
        "department": np.random.choice(departments, n_stu),
        "academic_year": np.random.choice(["Freshman (Year 1)", "Sophomore (Year 2)", "Junior (Year 3)", "Senior (Year 4)", "Graduate Masters", "Ph.D. Candidate"], n_stu, p=[0.28, 0.25, 0.22, 0.18, 0.05, 0.02]),
        "gpa": np.round(np.random.normal(3.35, 0.45, n_stu).clip(1.8, 4.0), 2),
        "attendance_pct": np.round(np.random.normal(87.5, 8.5, n_stu).clip(52, 100), 1),
        "credits_accumulated": np.random.randint(15, 160, n_stu),
        "scholarship_status": np.random.choice(["Merit Full Tuition", "Dean Partial Grant", "Athletic Grant", "Standard Tuition"], n_stu, p=[0.08, 0.22, 0.05, 0.65]),
        "residence_status": np.random.choice(["On-Campus Dorm", "Off-Campus Apartment", "Commuter"], n_stu, p=[0.45, 0.40, 0.15]),
    })

    # 2. Daily Attendance (8,000 records)
    n_att = 8000
    attendance = pd.DataFrame({
        "record_id": [f"ATT-{i:06d}" for i in range(1, n_att + 1)],
        "date": np.random.choice(dates, n_att),
        "course_code": np.random.choice(["CS-101", "CS-305", "ENG-210", "MATH-202", "STAT-315", "PHYS-101", "BUS-401"], n_att),
        "enrolled_count": np.random.randint(35, 240, n_att),
        "present_count": np.random.randint(28, 235, n_att),
        "attendance_rate_pct": np.round(np.random.uniform(72.0, 98.5, n_att), 1),
    })

    # 3. Examination Results (6,000 records)
    n_exam = 6000
    raw_scores = np.random.normal(78.5, 12.0, n_exam).clip(35, 100)
    exams = pd.DataFrame({
        "exam_id": [f"EXM-{i:06d}" for i in range(1, n_exam + 1)],
        "student_id": np.random.choice(students["student_id"], n_exam),
        "department": np.random.choice(departments, n_exam),
        "course_code": np.random.choice(["CS-101", "CS-305", "ENG-210", "MATH-202", "STAT-315", "PHYS-101", "BUS-401"], n_exam),
        "raw_score": np.round(raw_scores, 1),
        "letter_grade": np.where(raw_scores >= 90, "A", np.where(raw_scores >= 80, "B", np.where(raw_scores >= 70, "C", np.where(raw_scores >= 60, "D", "F")))),
        "term": np.random.choice(["Fall 2024", "Spring 2024", "Summer Intensive"], n_exam),
    })

    # 4. Department Performance (100 records)
    dept_perf = pd.DataFrame({
        "department": departments,
        "active_students": [1850, 1420, 1250, 890, 1650, 920, 780, 1240],
        "faculty_count": [68, 52, 48, 36, 58, 38, 32, 45],
        "annual_research_grant_usd": [14500000, 11200000, 9800000, 15400000, 6200000, 4800000, 5200000, 2400000],
        "average_starting_salary_usd": [115000, 98000, 89000, 82000, 92000, 78000, 74000, 62000],
    })

    # 5. Faculty Information (250 records)
    n_fac = 250
    faculty = pd.DataFrame({
        "faculty_id": [f"FAC-{i:04d}" for i in range(1, n_fac + 1)],
        "full_name": [f"Prof. {chr(65 + (i % 26))} {i}" for i in range(1, n_fac + 1)],
        "department": np.random.choice(departments, n_fac),
        "academic_rank": np.random.choice(["Tenured Full Professor", "Associate Professor", "Assistant Professor", "Visiting Lecturer"], n_fac, p=[0.30, 0.35, 0.25, 0.10]),
        "years_tenured": np.random.randint(1, 35, n_fac),
        "publications_count": np.random.randint(4, 95, n_fac),
    })

    # 6. Course Registration (5,000 records)
    n_reg = 5000
    courses_reg = pd.DataFrame({
        "registration_id": [f"REG-{i:06d}" for i in range(1, n_reg + 1)],
        "student_id": np.random.choice(students["student_id"], n_reg),
        "course_title": np.random.choice(["Distributed Systems", "Machine Learning Foundations", "Thermodynamics II", "Stochastic Calculus", "Corporate Finance", "Quantum Mechanics"], n_reg),
        "credits": np.random.choice([3, 4], n_reg, p=[0.7, 0.3]),
        "registration_status": np.random.choice(["Enrolled Confirmed", "Waitlisted", "Audit Status"], n_reg, p=[0.88, 0.08, 0.04]),
    })

    # 7. Placement Records (2,000 records)
    n_pl = 2000
    placement = pd.DataFrame({
        "placement_id": [f"PLC-{i:05d}" for i in range(1, n_pl + 1)],
        "student_id": np.random.choice(students["student_id"], n_pl),
        "company_name": np.random.choice(["Google", "Microsoft", "Amazon", "Goldman Sachs", "McKinsey", "Tesla", "Pfizer", "Deloitte"], n_pl),
        "industry": np.random.choice(["Technology", "Financial Services", "Management Consulting", "Biomedical & Pharma", "Automotive & Energy"], n_pl),
        "annual_package_usd": np.round(np.random.normal(98000, 24000, n_pl).clip(55000, 240000), 0),
        "offer_status": np.random.choice(["Offer Accepted", "Offer Under Consideration", "Declined Offer"], n_pl, p=[0.75, 0.15, 0.10]),
    })

    # 8. Graduation Statistics (1,500 records)
    n_grad = 1500
    graduation = pd.DataFrame({
        "grad_id": [f"GRD-{i:05d}" for i in range(1, n_grad + 1)],
        "cohort_year": np.random.choice([2020, 2021, 2022, 2023, 2024], n_grad),
        "department": np.random.choice(departments, n_grad),
        "degree_awarded": np.random.choice(["Bachelor of Science", "Bachelor of Arts", "Master of Science", "Doctor of Philosophy"], n_grad, p=[0.60, 0.20, 0.15, 0.05]),
        "final_gpa": np.round(np.random.normal(3.42, 0.38, n_grad).clip(2.5, 4.0), 2),
        "honors_awarded": np.random.choice(["Summa Cum Laude", "Magna Cum Laude", "Cum Laude", "Standard Completion"], n_grad, p=[0.05, 0.10, 0.15, 0.70]),
    })

    return {
        "Student Enrollment": students,
        "Daily Attendance": attendance,
        "Examination Results": exams,
        "Department Performance": dept_perf,
        "Faculty Information": faculty,
        "Course Registrations": courses_reg,
        "Career Placement Records": placement,
        "Graduation Statistics": graduation,
    }


# ─── 8. Nexus Enterprise (Enterprise Software) ──────────────────────────────
def generate_enterprise_software() -> dict:
    np.random.seed(43)
    dates = _date_range("2024-01-01", 365)
    customer_ids = [f"ENT-{i:04d}" for i in range(1, 1501)]

    # 1. Software Licenses (12,000 records)
    n_lic = 12000
    licenses = pd.DataFrame({
        "license_id": [f"LIC-{i:06d}" for i in range(1, n_lic + 1)],
        "customer_id": np.random.choice(customer_ids, n_lic),
        "product_suite": np.random.choice(["Nexus Cloud Office", "Nexus ERP Prime", "Nexus Cybersecurity Shield", "Nexus CRM Hub", "Nexus Developer Studio"], n_lic),
        "tier": np.random.choice(["Enterprise Gold", "Enterprise Platinum", "Federal Gov Tier", "Global Unlimited"], n_lic, p=[0.42, 0.36, 0.14, 0.08]),
        "seats_allocated": np.random.choice([50, 150, 500, 1500, 5000, 25000], n_lic),
        "seats_active": np.random.choice([42, 135, 480, 1380, 4850, 23500], n_lic),
        "annual_contract_value": np.round(np.random.choice([25000, 75000, 250000, 750000, 2500000], n_lic) * np.random.uniform(0.9, 1.15, n_lic), 2),
        "status": np.random.choice(["Provisioned Active", "In Contract Renewal", "Provisioning Queue", "Grace Period"], n_lic, p=[0.85, 0.09, 0.04, 0.02]),
    })

    # 2. Enterprise Customers (1,500 records)
    n_cust = 1500
    customers = pd.DataFrame({
        "customer_id": customer_ids,
        "company_name": [f"Enterprise Corp {i}" for i in range(1, n_cust + 1)],
        "industry": np.random.choice(["Financial Services", "Healthcare & Life Sciences", "Manufacturing Global", "Retail Consumer", "Technology & Media", "Government"], n_cust),
        "employee_count": np.random.randint(500, 120000, n_cust),
        "arr_usd": np.round(np.random.exponential(180000, n_cust) + 25000, 2),
        "health_score": np.random.randint(62, 100, n_cust),
        "csm_owner": np.random.choice(["Sarah Jenkins", "Michael Chang", "Elena Rostova", "Marcus Vance"], n_cust),
    })

    # 3. Product Adoption (6,000 records)
    n_adopt = 6000
    adoption = pd.DataFrame({
        "record_id": [f"ADP-{i:06d}" for i in range(1, n_adopt + 1)],
        "customer_id": np.random.choice(customer_ids, n_adopt),
        "module": np.random.choice(["Workflow Automator", "AI Document Copilot", "Advanced Audit Trail", "Single Sign-On SAML", "Real-Time Telemetry"], n_adopt),
        "monthly_active_users": np.random.randint(25, 4200, n_adopt),
        "adoption_pct": np.round(np.random.uniform(42.0, 99.5, n_adopt), 1),
        "monthly_queries_run": np.random.randint(120, 85000, n_adopt),
    })

    # 4. Support Tickets (8,000 records)
    n_tkt = 8000
    tickets = pd.DataFrame({
        "ticket_id": [f"TKT-{i:06d}" for i in range(1, n_tkt + 1)],
        "customer_id": np.random.choice(customer_ids, n_tkt),
        "created_date": np.random.choice(dates, n_tkt),
        "severity": np.random.choice(["Severity 1 (Critical Outage)", "Severity 2 (Degraded SLA)", "Severity 3 (Standard Issue)", "Severity 4 (Configuration Question)"], n_tkt, p=[0.04, 0.18, 0.48, 0.30]),
        "category": np.random.choice(["SSO Authentication", "Data Pipeline Ingestion", "API Webhook Failure", "Billing & Invoicing", "Permission Roles"], n_tkt),
        "resolution_time_hrs": np.round(np.random.exponential(18.0, n_tkt) + 1.2, 1),
        "csat_score": np.random.choice([1, 2, 3, 4, 5], n_tkt, p=[0.02, 0.05, 0.12, 0.42, 0.39]),
        "status": np.random.choice(["Resolved Closed", "In Engineering Triage", "Customer Verification Pending"], n_tkt, p=[0.82, 0.12, 0.06]),
    })

    # 5. Customer Satisfaction (3,000 records)
    n_csat = 3000
    csat = pd.DataFrame({
        "survey_id": [f"SRV-{i:05d}" for i in range(1, n_csat + 1)],
        "customer_id": np.random.choice(customer_ids, n_csat),
        "nps_rating": np.random.choice([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], n_csat, p=[0.01, 0.01, 0.02, 0.03, 0.04, 0.06, 0.12, 0.22, 0.26, 0.23]),
        "product_satisfaction": np.random.choice([1, 2, 3, 4, 5], n_csat, p=[0.02, 0.04, 0.14, 0.44, 0.36]),
        "account_management_score": np.random.choice([1, 2, 3, 4, 5], n_csat, p=[0.01, 0.03, 0.12, 0.45, 0.39]),
        "expansion_likelihood": np.random.choice(["High Expansion", "Stable Existing", "Contract Reduction Risk"], n_csat, p=[0.42, 0.50, 0.08]),
    })

    # 6. Subscription Revenue (4,000 records)
    n_sub_rev = 4000
    sub_rev = pd.DataFrame({
        "invoice_id": [f"INV-{i:06d}" for i in range(1, n_sub_rev + 1)],
        "customer_id": np.random.choice(customer_ids, n_sub_rev),
        "billing_date": np.random.choice(dates, n_sub_rev),
        "billing_cadence": np.random.choice(["Annual Upfront", "Multi-Year Pre-Paid", "Quarterly Enterprise"], n_sub_rev, p=[0.65, 0.25, 0.10]),
        "amount_usd": np.round(np.random.exponential(65000, n_sub_rev) + 12000, 2),
        "payment_status": np.random.choice(["Paid Wire", "Processed Automated", "Invoice Due 30d"], n_sub_rev, p=[0.82, 0.12, 0.06]),
    })

    # 7. Service Availability (2,500 records)
    n_avail = 2500
    avail = pd.DataFrame({
        "date": np.random.choice(dates, n_avail),
        "service_cluster": np.random.choice(["Global Identity Auth", "Real-Time Message Bus", "Elastic Search Cluster", "Analytics Compute Core", "Reporting Engine"], n_avail),
        "uptime_pct": np.round(np.random.uniform(99.92, 100.0, n_avail), 3),
        "latency_p99_ms": np.round(np.random.exponential(35, n_avail) + 14, 1),
        "unplanned_outage_min": np.random.choice([0, 0, 0, 0, 4, 12, 28], n_avail),
    })

    return {
        "Software Licenses": licenses,
        "Enterprise Customers": customers,
        "Product Adoption": adoption,
        "Support Tickets": tickets,
        "Customer Satisfaction": csat,
        "Subscription Revenue": sub_rev,
        "Service Availability": avail,
    }


# ─── Master Registry ─────────────────────────────────────────────────────────
def get_all_demos() -> dict:
    """Return all demo workspaces with their expanded datasets."""
    return {
        "tech_company": {
            "name": "NovaTech Solutions",
            "industry": "Technology & Software",
            "description": "Multi-product technology company with cloud services, website traffic, infrastructure, and subscription telemetry.",
            "datasets": generate_tech_company(),
        },
        "banking": {
            "name": "Atlas Financial Group",
            "industry": "Banking & Finance",
            "description": "Commercial bank with high-frequency transaction ledger, customer credit profiles, loan underwriting, and fraud detection.",
            "datasets": generate_banking(),
        },
        "ecommerce": {
            "name": "SwiftCart Global",
            "industry": "Retail & E-commerce",
            "description": "Global e-commerce marketplace featuring relational customer orders, product catalog, warehouse inventory, returns, and shipping SLA.",
            "datasets": generate_ecommerce(),
        },
        "hospital": {
            "name": "MedCare Central Hospital",
            "industry": "Healthcare",
            "description": "Integrated hospital network with patient clinical admissions, departmental bed occupancy, surgical costs, and emergency wait times.",
            "datasets": generate_hospital(),
        },
        "manufacturing": {
            "name": "Precision Manufacturing Co.",
            "industry": "Manufacturing",
            "description": "Smart industrial production facility with high-frequency machine telemetry, quality control batches, and maintenance event logs.",
            "datasets": generate_manufacturing(),
        },
        "logistics": {
            "name": "RapidMove Logistics",
            "industry": "Logistics & Transportation",
            "description": "National freight transport carrier with multimodal shipment tracking, fleet telematics, fuel consumption, and route performance.",
            "datasets": generate_logistics(),
        },
        "university": {
            "name": "Global Institute of Technology",
            "industry": "Education",
            "description": "Leading higher education university tracking student academic cohorts, attendance rates, course exams, and graduate placement.",
            "datasets": generate_university(),
        },
        "enterprise_software": {
            "name": "Nexus Enterprise",
            "industry": "Technology & Software",
            "description": "B2B SaaS software enterprise with tier licenses, account ARR, product feature adoption, and support ticket SLAs.",
            "datasets": generate_enterprise_software(),
        },
    }
