"""NEXA Analytics - Insight Generator"""
import pandas as pd
import numpy as np
from typing import List


def generate_insights(df: pd.DataFrame, profile: dict, dataset_name: str = "") -> List[dict]:
    """Auto-generate meaningful insights from data."""
    insights = []
    summary = profile.get("summary", {})
    columns_meta = profile.get("columns", [])

    # 1. Data quality insights
    quality = profile.get("quality_score", 100)
    if quality < 80:
        issues = []
        if profile.get("quality_breakdown", {}).get("completeness", 100) < 90:
            issues.append(f"{profile['summary']['total_missing_pct']}% missing values")
        if profile.get("duplicate_pct", 0) > 1:
            issues.append(f"{profile['duplicate_pct']}% duplicate records")
        insights.append({
            "title": "Data Quality Needs Attention",
            "explanation": f"The dataset has a quality score of {quality}/100. Issues: {', '.join(issues)}.",
            "metric": "Quality Score",
            "metric_value": quality,
            "severity": "warning" if quality > 60 else "critical",
            "action": "Review and clean data to improve analysis accuracy. Consider removing duplicates and filling or excluding missing values.",
            "viz_type": "gauge",
        })

    # 2. Trend insights for date + numeric column pairs
    date_cols = summary.get("date_columns", [])
    currency_cols = summary.get("currency_columns", [])
    numeric_cols = summary.get("numeric_columns", [])
    value_cols = currency_cols if currency_cols else numeric_cols[:3]

    for dc in date_cols[:1]:
        for vc in value_cols[:2]:
            try:
                temp = df[[dc, vc]].copy()
                temp[dc] = pd.to_datetime(temp[dc], errors="coerce")
                temp = temp.dropna().sort_values(dc)
                if len(temp) < 10:
                    continue

                # Split in half to compare periods
                mid = len(temp) // 2
                first = temp.iloc[:mid][vc].sum()
                second = temp.iloc[mid:][vc].sum()
                if first == 0:
                    continue
                change_pct = round((second - first) / abs(first) * 100, 1)

                if abs(change_pct) > 5:
                    direction = "increased" if change_pct > 0 else "decreased"
                    severity = "info" if abs(change_pct) < 20 else ("warning" if change_pct < 0 else "info")
                    insights.append({
                        "title": f"{vc} has {direction} by {abs(change_pct)}%",
                        "explanation": f"Comparing the first half vs second half of the data, {vc} {direction} from {round(first, 2):,.2f} to {round(second, 2):,.2f} ({change_pct:+.1f}%).",
                        "metric": vc,
                        "metric_value": change_pct,
                        "severity": severity,
                        "action": f"{'Investigate the decline and identify contributing factors.' if change_pct < 0 else 'Identify and reinforce the growth drivers.'}",
                        "viz_type": "trend",
                    })
            except Exception:
                continue

    # 3. Genuine categorical segment insights (filter out row IDs, hashes, codes)
    cat_cols = summary.get("categorical_columns", [])
    valid_cat_cols = []
    for c in cat_cols:
        c_low = c.lower()
        if any(term in c_low for term in ["_id", "id", "uuid", "hash", "code", "key", "number"]):
            continue
        # Check cardinality: real categorical dimensions have limited distinct values
        if df[c].nunique() < min(30, max(2, len(df) * 0.25)):
            valid_cat_cols.append(c)

    for cat in valid_cat_cols[:2]:
        for vc in value_cols[:1]:
            try:
                grouped = df.groupby(cat)[vc].sum().sort_values(ascending=False)
                if len(grouped) < 2:
                    continue
                top = str(grouped.index[0]).strip("'\"")
                top_val = grouped.iloc[0]
                total = grouped.sum()
                if total == 0:
                    continue
                pct = round(top_val / total * 100, 1)
                
                # Human-readable headline and evidence
                clean_cat = cat.replace("_", " ").capitalize()
                clean_vc = vc.replace("_", " ")
                
                insights.append({
                    "title": f"{top} accounts for {pct}% of total {clean_vc}",
                    "explanation": f"Generating {round(top_val, 1):,.1f} across {clean_cat.lower()} segment ({pct}% share of total {round(total, 1):,.1f}).",
                    "metric": f"{top} share",
                    "metric_value": pct,
                    "severity": "info" if pct < 50 else "warning",
                    "action": f"Review channel concentration risk in {top} segment",
                    "viz_type": "bar",
                })

                # Bottom or minority performer
                if len(grouped) >= 3:
                    bottom = str(grouped.index[-1]).strip("'\"")
                    bottom_val = grouped.iloc[-1]
                    bottom_pct = round(bottom_val / total * 100, 1)
                    if bottom_pct < 8:
                        insights.append({
                            "title": f"{bottom} contributes only {bottom_pct}% to {clean_vc}",
                            "explanation": f"Generating {round(bottom_val, 1):,.1f} total volume, lagging other {clean_cat.lower()} categories.",
                            "metric": f"{bottom} share",
                            "metric_value": bottom_pct,
                            "severity": "warning",
                            "action": f"Investigate root cause of lower performance in {bottom}",
                            "viz_type": "bar",
                        })
            except Exception:
                continue

    # 4. Correlation insights
    strong_pairs = profile.get("correlations", {}).get("strong_pairs", [])
    for pair in strong_pairs[:3]:
        direction = "positively" if pair["correlation"] > 0 else "negatively"
        insights.append({
            "title": f"Strong correlation: {pair['col1']} & {pair['col2']}",
            "explanation": f"{pair['col1']} and {pair['col2']} are {direction} correlated (r={pair['correlation']}). This {pair['strength']} relationship suggests they move together.",
            "metric": "Correlation",
            "metric_value": pair["correlation"],
            "severity": "info",
            "action": "Consider this relationship in your analysis. Changes in one may predict changes in the other.",
            "viz_type": "scatter",
        })

    # 5. Outlier insights
    for col_meta in columns_meta:
        stats = col_meta.get("stats", {})
        if stats.get("outlier_pct", 0) > 3:
            insights.append({
                "title": f"Outliers detected in {col_meta['name']}",
                "explanation": f"{stats['outlier_pct']}% of values in {col_meta['name']} are statistical outliers (beyond 1.5× IQR). {stats.get('outliers', 0)} records affected.",
                "metric": "Outlier %",
                "metric_value": stats["outlier_pct"],
                "severity": "warning",
                "action": "Review outlier records. They may indicate data errors, exceptional cases, or opportunities.",
                "viz_type": "histogram",
            })
            if len(insights) > 12:
                break

    # 6. Missing data insights
    for col_meta in columns_meta:
        if col_meta.get("missing_pct", 0) > 10:
            insights.append({
                "title": f"Significant missing data in {col_meta['name']}",
                "explanation": f"{col_meta['missing_pct']}% of values are missing in {col_meta['name']} ({col_meta['missing']} records). This may bias analysis results.",
                "metric": "Missing %",
                "metric_value": col_meta["missing_pct"],
                "severity": "warning" if col_meta["missing_pct"] < 30 else "critical",
                "action": "Consider data imputation or exclude this column from critical analyses.",
                "viz_type": "bar",
            })
            if len(insights) > 15:
                break

    return insights[:15]
