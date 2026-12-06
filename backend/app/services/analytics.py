"""NEXA Analytics - Universal Analytics Engine"""
import pandas as pd
import numpy as np
from scipy import stats as scipy_stats
from typing import Optional


class AnalyticsEngine:
    """Runs descriptive, diagnostic, and basic predictive analytics on any DataFrame."""

    @staticmethod
    def descriptive(df: pd.DataFrame, columns: Optional[list] = None) -> dict:
        """Descriptive statistics for numeric columns."""
        if columns:
            num_df = df[columns].select_dtypes(include="number")
        else:
            num_df = df.select_dtypes(include="number")

        if num_df.empty:
            return {"error": "No numeric columns found"}

        result = {}
        for col in num_df.columns:
            s = num_df[col].dropna()
            if len(s) == 0:
                continue
            mode_val = s.mode()
            result[col] = {
                "count": int(s.count()),
                "mean": round(float(s.mean()), 4),
                "median": round(float(s.median()), 4),
                "mode": round(float(mode_val.iloc[0]), 4) if len(mode_val) > 0 else None,
                "min": round(float(s.min()), 4),
                "max": round(float(s.max()), 4),
                "std": round(float(s.std()), 4) if len(s) > 1 else 0,
                "variance": round(float(s.var()), 4) if len(s) > 1 else 0,
                "sum": round(float(s.sum()), 4),
                "q25": round(float(s.quantile(0.25)), 4),
                "q75": round(float(s.quantile(0.75)), 4),
                "skewness": round(float(s.skew()), 4) if len(s) > 2 else 0,
                "kurtosis": round(float(s.kurtosis()), 4) if len(s) > 3 else 0,
            }
        return result

    @staticmethod
    def aggregate(df: pd.DataFrame, group_by: str, agg_column: str, agg_func: str = "sum") -> list:
        """Group and aggregate data."""
        if group_by not in df.columns or agg_column not in df.columns:
            return []
        funcs = {"sum": "sum", "mean": "mean", "count": "count", "min": "min", "max": "max", "median": "median"}
        func = funcs.get(agg_func, "sum")
        try:
            grouped = df.groupby(group_by, dropna=False)[agg_column].agg(func).reset_index()
            grouped.columns = [group_by, "value"]
            grouped["value"] = grouped["value"].round(2)
            grouped = grouped.sort_values("value", ascending=False).head(50)
            return grouped.to_dict(orient="records")
        except Exception:
            return []

    @staticmethod
    def trend(df: pd.DataFrame, date_col: str, value_col: str, freq: str = "ME") -> list:
        """Time-series trend analysis."""
        try:
            temp = df[[date_col, value_col]].copy()
            temp[date_col] = pd.to_datetime(temp[date_col], errors="coerce")
            temp = temp.dropna()
            temp = temp.set_index(date_col)
            # Map 'M' to 'ME' to silence pandas deprecation warning
            actual_freq = "ME" if freq == "M" else freq
            resampled = temp.resample(actual_freq)[value_col].sum().reset_index()
            resampled.columns = ["date", "value"]
            resampled["date"] = resampled["date"].dt.strftime("%Y-%m-%d")
            resampled["value"] = resampled["value"].round(2)
            # Growth rate
            resampled["growth_rate"] = resampled["value"].pct_change().round(4) * 100
            return resampled.fillna(0).to_dict(orient="records")
        except Exception:
            return []

    @staticmethod
    def correlation(df: pd.DataFrame, columns: Optional[list] = None) -> dict:
        """Correlation analysis for numeric columns."""
        num_df = df[columns].select_dtypes(include="number") if columns else df.select_dtypes(include="number")
        if len(num_df.columns) < 2:
            return {"error": "Need at least 2 numeric columns"}
        corr = num_df.corr().round(4)
        return {
            "matrix": corr.to_dict(),
            "columns": list(corr.columns),
        }

    @staticmethod
    def distribution(df: pd.DataFrame, column: str, bins: int = 20) -> dict:
        """Distribution analysis for a column."""
        if column not in df.columns:
            return {"error": f"Column '{column}' not found"}
        series = df[column].dropna()
        if pd.api.types.is_numeric_dtype(series):
            hist, edges = np.histogram(series, bins=min(bins, len(series.unique())))
            return {
                "type": "histogram",
                "bins": [round(float(e), 4) for e in edges],
                "counts": [int(c) for c in hist],
                "stats": {
                    "mean": round(float(series.mean()), 4),
                    "median": round(float(series.median()), 4),
                    "std": round(float(series.std()), 4),
                },
            }
        else:
            vc = series.astype(str).value_counts().head(30)
            return {
                "type": "categorical",
                "labels": list(vc.index),
                "counts": [int(v) for v in vc.values],
            }

    @staticmethod
    def top_n(df: pd.DataFrame, column: str, value_col: str, n: int = 10, ascending: bool = False) -> list:
        """Get top N items by value."""
        try:
            grouped = df.groupby(column)[value_col].sum().reset_index()
            grouped.columns = ["label", "value"]
            grouped["value"] = grouped["value"].round(2)
            grouped = grouped.sort_values("value", ascending=ascending).head(n)
            return grouped.to_dict(orient="records")
        except Exception:
            return []

    @staticmethod
    def period_comparison(df: pd.DataFrame, date_col: str, value_col: str) -> dict:
        """Compare most recent period with previous period."""
        try:
            temp = df[[date_col, value_col]].copy()
            temp[date_col] = pd.to_datetime(temp[date_col], errors="coerce")
            temp = temp.dropna().sort_values(date_col)
            if len(temp) < 2:
                return {"error": "Insufficient data"}
            mid = len(temp) // 2
            first_half = temp.iloc[:mid][value_col]
            second_half = temp.iloc[mid:][value_col]
            first_sum = float(first_half.sum())
            second_sum = float(second_half.sum())
            change = second_sum - first_sum
            change_pct = (change / first_sum * 100) if first_sum != 0 else 0
            return {
                "previous_period": round(first_sum, 2),
                "current_period": round(second_sum, 2),
                "change": round(change, 2),
                "change_pct": round(change_pct, 2),
                "direction": "increase" if change > 0 else "decrease" if change < 0 else "stable",
            }
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def filter_data(df: pd.DataFrame, filters: dict) -> pd.DataFrame:
        """Apply filters to DataFrame."""
        filtered = df.copy()
        for col, value in filters.items():
            if col not in filtered.columns:
                continue
            if isinstance(value, list):
                filtered = filtered[filtered[col].isin(value)]
            elif isinstance(value, dict):
                if "min" in value:
                    filtered = filtered[filtered[col] >= value["min"]]
                if "max" in value:
                    filtered = filtered[filtered[col] <= value["max"]]
                if "start" in value:
                    filtered = filtered[pd.to_datetime(filtered[col], errors="coerce") >= value["start"]]
                if "end" in value:
                    filtered = filtered[pd.to_datetime(filtered[col], errors="coerce") <= value["end"]]
            else:
                filtered = filtered[filtered[col] == value]
        return filtered

    @staticmethod
    def auto_kpis(df: pd.DataFrame, profile: dict) -> list:
        """Automatically generate intelligent, domain-aware KPIs from data with calculated period deltas."""
        kpis = []
        summary = profile.get("summary", {})
        date_cols = summary.get("date_columns", [])
        primary_date = date_cols[0] if date_cols else None

        # Helper to compute period comparison delta if date column exists
        def get_delta(col_name: str):
            if not primary_date:
                return None
            try:
                temp = df[[primary_date, col_name]].copy()
                temp[primary_date] = pd.to_datetime(temp[primary_date], errors="coerce")
                temp = temp.dropna().sort_values(primary_date)
                if len(temp) < 4:
                    return None
                mid = len(temp) // 2
                h1 = temp.iloc[:mid][col_name].sum()
                h2 = temp.iloc[mid:][col_name].sum()
                if h1 == 0:
                    return None
                pct = round(((h2 - h1) / abs(h1)) * 100, 1)
                return {"change_pct": pct, "direction": "up" if pct > 0 else "down" if pct < 0 else "neutral"}
            except Exception:
                return None

        # Inspect columns metadata
        columns_meta = profile.get("columns", [])
        scored_cols = []

        for col_meta in columns_meta:
            name = col_meta["name"]
            dtype_cat = col_meta.get("dtype_category")
            sem_type = col_meta.get("semantic_type")
            stats = col_meta.get("stats", {})
            name_lower = name.lower()

            if dtype_cat != "numeric":
                continue

            tokens = set(name_lower.replace("-", "_").split("_"))
            is_rate = bool(tokens & {"rate", "pct", "percent", "ratio", "score"}) or (stats.get("max", 0) <= 1.0 and stats.get("min", 0) >= 0)
            is_currency = sem_type == "currency" or bool(tokens & {"revenue", "price", "cost", "amount", "salary", "mrr", "arr", "spend", "fee", "budget"})
            is_time = bool(tokens & {"duration", "latency", "time", "hours", "delay", "stay", "min", "sec", "wait"}) or "duration" in name_lower or "latency" in name_lower
            is_volume = bool(tokens & {"sessions", "users", "orders", "views", "calls", "units", "licenses", "count", "items", "students", "patients", "shipments", "rpm", "page_views"}) or "views" in name_lower or "sessions" in name_lower

            priority = 0
            if is_currency: priority += 10
            if is_volume: priority += 9
            if is_rate: priority += 8
            if is_time: priority += 7

            scored_cols.append({
                "name": name,
                "is_rate": is_rate,
                "is_currency": is_currency,
                "is_time": is_time,
                "is_volume": is_volume,
                "stats": stats,
                "priority": priority
            })

        # Sort by priority
        scored_cols.sort(key=lambda x: x["priority"], reverse=True)

        # Primary total volume or row count
        if not any(c["is_volume"] for c in scored_cols[:2]):
            kpis.append({
                "label": "Total Ingested Records",
                "value": len(df),
                "formatted": f"{len(df):,}",
                "format": "number",
                "category": "Volume",
                "delta": None,
                "subtitle": f"{len(df.columns)} verified features"
            })

        for sc in scored_cols:
            col = sc["name"]
            series = df[col].dropna()
            if len(series) == 0:
                continue

            delta = get_delta(col)
            # Clean column label avoiding duplicate 'Average avg'
            raw_clean = col.replace("_", " ").strip()
            if raw_clean.lower().startswith("avg "):
                label_clean = raw_clean[4:].strip()
            elif raw_clean.lower().startswith("average "):
                label_clean = raw_clean[8:].strip()
            else:
                label_clean = raw_clean

            label_title = label_clean.capitalize()

            if sc["is_rate"]:
                mean_val = float(series.mean())
                pct_val = mean_val * 100 if mean_val <= 1.0 else mean_val
                kpis.append({
                    "label": f"Avg. {label_title}",
                    "value": round(pct_val, 2),
                    "formatted": f"{pct_val:.1f}%",
                    "format": "percent",
                    "category": "Efficiency",
                    "delta": delta,
                    "subtitle": f"Median: {series.median():.1f}%"
                })
            elif sc["is_time"]:
                mean_val = float(series.mean())
                if "ms" in col.lower():
                    formatted_time = f"{mean_val:,.0f} ms"
                elif "min" in col.lower():
                    formatted_time = f"{mean_val:,.1f} min"
                elif "hour" in col.lower():
                    formatted_time = f"{mean_val:,.1f} hrs"
                else:
                    # Seconds - format as minutes & seconds if > 60s
                    total_sec = int(round(mean_val))
                    if total_sec >= 60:
                        mins = total_sec // 60
                        secs = total_sec % 60
                        formatted_time = f"{mins}m {secs}s"
                    else:
                        formatted_time = f"{mean_val:.1f}s"

                kpis.append({
                    "label": f"Avg. {label_title}",
                    "value": round(mean_val, 1),
                    "formatted": formatted_time,
                    "format": "duration",
                    "category": "Latency & Duration",
                    "delta": delta,
                    "subtitle": f"Sampled across {len(series):,} records"
                })
            elif sc["is_currency"]:
                total_val = float(series.sum())
                fmt_str = f"${total_val:,.0f}" if total_val > 1000 else f"${total_val:,.2f}"
                if total_val >= 1_000_000_000:
                    fmt_str = f"${total_val / 1_000_000_000:.2f}B"
                elif total_val >= 1_000_000:
                    fmt_str = f"${total_val / 1_000_000:.2f}M"
                elif total_val >= 100_000:
                    fmt_str = f"${total_val / 1_000:.1f}k"

                kpis.append({
                    "label": f"Total {label_clean}",
                    "value": round(total_val, 2),
                    "formatted": fmt_str,
                    "format": "currency",
                    "category": "Financial",
                    "delta": delta,
                    "subtitle": f"Avg per item: ${series.mean():,.2f}"
                })
            else:
                total_val = float(series.sum())
                fmt_str = f"{total_val:,.0f}"
                if total_val >= 1_000_000_000:
                    fmt_str = f"{total_val / 1_000_000_000:.2f}B"
                elif total_val >= 1_000_000:
                    fmt_str = f"{total_val / 1_000_000:.2f}M"
                elif total_val >= 10_000:
                    fmt_str = f"{total_val / 1_000:.1f}k"

                kpis.append({
                    "label": f"Total {label_clean}",
                    "value": round(total_val, 2),
                    "formatted": fmt_str,
                    "format": "number",
                    "category": "Operations",
                    "delta": delta,
                    "subtitle": f"Mean: {series.mean():,.1f}"
                })

            if len(kpis) >= 6:
                break

        return kpis[:6]
