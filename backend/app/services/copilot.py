"""NEXA Analytics - AI Copilot (rule-based fallback)"""
import pandas as pd
import numpy as np
import re
from typing import Optional
from app.services.analytics import AnalyticsEngine
from app.ml.ml_service import MLService


class AICopilot:
    """Rule-based analytics assistant that answers questions using actual data."""

    def __init__(self, df: pd.DataFrame, profile: dict, dataset_name: str = ""):
        self.df = df
        self.profile = profile
        self.dataset_name = dataset_name
        self.engine = AnalyticsEngine()
        self.summary = profile.get("summary", {})
        self.numeric_cols = self.summary.get("numeric_columns", [])
        self.date_cols = self.summary.get("date_columns", [])
        self.cat_cols = self.summary.get("categorical_columns", [])
        self.currency_cols = self.summary.get("currency_columns", [])

    def ask(self, question: str) -> dict:
        """Process a natural language question and return an answer with data."""
        q = question.lower().strip()
        result = {"question": question, "answer": "", "data": None, "viz_type": None, "source": "local_analytics"}

        # Detect intent and dispatch
        if any(w in q for w in ["trend", "over time", "timeline", "growth", "monthly", "weekly", "daily"]):
            return self._handle_trend(q, result)
        elif any(w in q for w in ["top", "best", "highest", "most", "leading", "maximum"]):
            return self._handle_top(q, result)
        elif any(w in q for w in ["bottom", "worst", "lowest", "least", "minimum", "poor", "underperform"]):
            return self._handle_bottom(q, result)
        elif any(w in q for w in ["compare", "comparison", "versus", "vs", "difference"]):
            return self._handle_compare(q, result)
        elif any(w in q for w in ["forecast", "predict", "future", "next"]):
            return self._handle_forecast(q, result)
        elif any(w in q for w in ["anomal", "unusual", "outlier", "suspicious", "abnormal", "strange"]):
            return self._handle_anomaly(q, result)
        elif any(w in q for w in ["correlat", "relationship", "related"]):
            return self._handle_correlation(q, result)
        elif any(w in q for w in ["distribution", "spread", "histogram"]):
            return self._handle_distribution(q, result)
        elif any(w in q for w in ["summary", "overview", "describe", "statistics", "stat"]):
            return self._handle_summary(q, result)
        elif any(w in q for w in ["average", "mean", "avg"]):
            return self._handle_average(q, result)
        elif any(w in q for w in ["total", "sum"]):
            return self._handle_total(q, result)
        elif any(w in q for w in ["count", "how many"]):
            return self._handle_count(q, result)
        elif any(w in q for w in ["segment", "cluster", "group"]):
            return self._handle_cluster(q, result)
        elif any(w in q for w in ["important", "key", "insight", "finding", "pattern"]):
            return self._handle_key_insights(q, result)
        elif any(w in q for w in ["decline", "decrease", "drop", "fall", "why"]):
            return self._handle_decline(q, result)
        else:
            return self._handle_general(q, result)

    def _find_column(self, q: str, col_list: list) -> Optional[str]:
        """Find the most relevant column mentioned in the question."""
        q_lower = q.lower()
        for col in col_list:
            if col.lower().replace("_", " ") in q_lower or col.lower() in q_lower:
                return col
        return col_list[0] if col_list else None

    def _handle_trend(self, q: str, result: dict) -> dict:
        if not self.date_cols:
            result["answer"] = "No date columns found in this dataset for trend analysis."
            return result
        date_col = self.date_cols[0]
        value_col = self._find_column(q, self.currency_cols or self.numeric_cols)
        if not value_col:
            result["answer"] = "No numeric columns available for trend analysis."
            return result
        trend_data = self.engine.trend(self.df, date_col, value_col)
        if trend_data:
            first_val = trend_data[0]["value"]
            last_val = trend_data[-1]["value"]
            change = last_val - first_val
            change_pct = (change / first_val * 100) if first_val != 0 else 0
            direction = "increased" if change > 0 else "decreased"
            result["answer"] = (
                f"**{value_col} Trend Analysis**\n\n"
                f"Over the observed period, {value_col} {direction} from {first_val:,.2f} to {last_val:,.2f} "
                f"({change_pct:+.1f}%). The data shows {len(trend_data)} time periods."
            )
            result["data"] = trend_data
            result["viz_type"] = "line"
        else:
            result["answer"] = f"Could not generate trend data for {value_col}."
        return result

    def _handle_top(self, q: str, result: dict) -> dict:
        # Try to find N
        n = 10
        n_match = re.search(r"top\s*(\d+)", q)
        if n_match:
            n = int(n_match.group(1))

        cat_col = self._find_column(q, self.cat_cols)
        value_col = self._find_column(q, self.currency_cols or self.numeric_cols)
        if not cat_col or not value_col:
            result["answer"] = "Need both a category and a numeric column for top-N analysis."
            return result

        top_data = self.engine.top_n(self.df, cat_col, value_col, n=n)
        if top_data:
            top_item = top_data[0]
            result["answer"] = (
                f"**Top {n} {cat_col} by {value_col}**\n\n"
                f"The leading {cat_col} is **{top_item['label']}** with {value_col} of {top_item['value']:,.2f}.\n\n"
                + "\n".join([f"{i+1}. **{d['label']}**: {d['value']:,.2f}" for i, d in enumerate(top_data[:n])])
            )
            result["data"] = top_data
            result["viz_type"] = "bar"
        return result

    def _handle_bottom(self, q: str, result: dict) -> dict:
        cat_col = self._find_column(q, self.cat_cols)
        value_col = self._find_column(q, self.currency_cols or self.numeric_cols)
        if not cat_col or not value_col:
            result["answer"] = "Need both a category and a numeric column for analysis."
            return result
        bottom_data = self.engine.top_n(self.df, cat_col, value_col, n=10, ascending=True)
        if bottom_data:
            result["answer"] = (
                f"**Bottom performers in {value_col} by {cat_col}**\n\n"
                + "\n".join([f"{i+1}. **{d['label']}**: {d['value']:,.2f}" for i, d in enumerate(bottom_data)])
            )
            result["data"] = bottom_data
            result["viz_type"] = "bar"
        return result

    def _handle_compare(self, q: str, result: dict) -> dict:
        if not self.date_cols:
            result["answer"] = "No date columns for period comparison."
            return result
        value_col = self._find_column(q, self.currency_cols or self.numeric_cols)
        if not value_col:
            result["answer"] = "No numeric columns available."
            return result
        comparison = self.engine.period_comparison(self.df, self.date_cols[0], value_col)
        if "error" not in comparison:
            result["answer"] = (
                f"**Period Comparison for {value_col}**\n\n"
                f"Previous period: **{comparison['previous_period']:,.2f}**\n"
                f"Current period: **{comparison['current_period']:,.2f}**\n"
                f"Change: **{comparison['change']:+,.2f}** ({comparison['change_pct']:+.1f}%)\n"
                f"Direction: **{comparison['direction'].capitalize()}**"
            )
            result["data"] = comparison
            result["viz_type"] = "comparison"
        return result

    def _handle_forecast(self, q: str, result: dict) -> dict:
        if not self.date_cols:
            result["answer"] = "No date columns for forecasting."
            return result
        periods = 30
        p_match = re.search(r"(\d+)\s*(day|month|week|period)", q)
        if p_match:
            periods = int(p_match.group(1))
        value_col = self._find_column(q, self.currency_cols or self.numeric_cols)
        if not value_col:
            result["answer"] = "No numeric columns available."
            return result
        forecast = MLService.forecast_timeseries(self.df, self.date_cols[0], value_col, periods)
        if "error" not in forecast:
            result["answer"] = (
                f"**{periods}-Period Forecast for {value_col}**\n\n"
                f"Model: {forecast['model']}\n"
                f"Trend: {forecast['trend'].capitalize()}\n"
                f"R² Score: {forecast['metrics']['r2']:.4f}\n"
                f"RMSE: {forecast['metrics']['rmse']:,.2f}\n"
                f"MAE: {forecast['metrics']['mae']:,.2f}\n\n"
                f"Forecast generated for {periods} periods ahead."
            )
            result["data"] = forecast
            result["viz_type"] = "forecast"
        else:
            result["answer"] = f"Could not generate forecast: {forecast['error']}"
        return result

    def _handle_anomaly(self, q: str, result: dict) -> dict:
        if not self.numeric_cols:
            result["answer"] = "No numeric columns for anomaly detection."
            return result
        anomalies = MLService.detect_anomalies(self.df, self.numeric_cols[:5])
        if "error" not in anomalies:
            result["answer"] = (
                f"**Anomaly Detection Results**\n\n"
                f"Model: {anomalies['model']}\n"
                f"Records analyzed: {anomalies['total_records']}\n"
                f"Anomalies found: **{anomalies['anomalies_found']}** ({anomalies['anomaly_rate']}%)\n"
                f"Features used: {', '.join(anomalies['features_used'])}"
            )
            result["data"] = anomalies
            result["viz_type"] = "anomaly"
        else:
            result["answer"] = f"Could not detect anomalies: {anomalies['error']}"
        return result

    def _handle_correlation(self, q: str, result: dict) -> dict:
        if len(self.numeric_cols) < 2:
            result["answer"] = "Need at least 2 numeric columns for correlation analysis."
            return result
        corr = self.engine.correlation(self.df, self.numeric_cols[:8])
        if "error" not in corr:
            pairs = self.profile.get("correlations", {}).get("strong_pairs", [])
            if pairs:
                result["answer"] = (
                    f"**Correlation Analysis**\n\n"
                    f"Strong correlations found:\n" +
                    "\n".join([f"- **{p['col1']}** ↔ **{p['col2']}**: r={p['correlation']:.4f} ({p['strength']})" for p in pairs[:5]])
                )
            else:
                result["answer"] = "No strong correlations (|r| > 0.5) found between numeric columns."
            result["data"] = corr
            result["viz_type"] = "heatmap"
        return result

    def _handle_distribution(self, q: str, result: dict) -> dict:
        col = self._find_column(q, self.numeric_cols)
        if not col:
            result["answer"] = "No numeric columns for distribution analysis."
            return result
        dist = self.engine.distribution(self.df, col)
        result["answer"] = (
            f"**Distribution of {col}**\n\n"
            f"Mean: {dist.get('stats', {}).get('mean', 'N/A')}\n"
            f"Median: {dist.get('stats', {}).get('median', 'N/A')}\n"
            f"Std Dev: {dist.get('stats', {}).get('std', 'N/A')}"
        )
        result["data"] = dist
        result["viz_type"] = "histogram"
        return result

    def _handle_summary(self, q: str, result: dict) -> dict:
        stats = self.engine.descriptive(self.df)
        if "error" in stats:
            result["answer"] = stats["error"]
            return result
        lines = [f"**Dataset Summary: {self.dataset_name}**\n",
                 f"Records: {len(self.df):,}",
                 f"Columns: {len(self.df.columns)}",
                 f"Quality Score: {self.profile.get('quality_score', 'N/A')}/100\n"]
        for col, s in list(stats.items())[:5]:
            lines.append(f"**{col}**: mean={s['mean']:,.2f}, median={s['median']:,.2f}, min={s['min']:,.2f}, max={s['max']:,.2f}")
        result["answer"] = "\n".join(lines)
        result["data"] = stats
        result["viz_type"] = "table"
        return result

    def _handle_average(self, q: str, result: dict) -> dict:
        col = self._find_column(q, self.numeric_cols)
        if not col:
            result["answer"] = "No numeric columns found."
            return result
        avg = round(float(self.df[col].mean()), 2)
        result["answer"] = f"The average **{col}** is **{avg:,.2f}** (across {self.df[col].count():,} records)."
        return result

    def _handle_total(self, q: str, result: dict) -> dict:
        col = self._find_column(q, self.currency_cols or self.numeric_cols)
        if not col:
            result["answer"] = "No numeric columns found."
            return result
        total = round(float(self.df[col].sum()), 2)
        result["answer"] = f"The total **{col}** is **{total:,.2f}**."
        return result

    def _handle_count(self, q: str, result: dict) -> dict:
        cat_col = self._find_column(q, self.cat_cols)
        if cat_col:
            vc = self.df[cat_col].value_counts()
            lines = [f"**Count by {cat_col}**\n"]
            for label, count in vc.head(15).items():
                lines.append(f"- {label}: {count:,}")
            result["answer"] = "\n".join(lines)
            result["data"] = [{"label": str(k), "value": int(v)} for k, v in vc.head(15).items()]
            result["viz_type"] = "bar"
        else:
            result["answer"] = f"Total records: **{len(self.df):,}**"
        return result

    def _handle_cluster(self, q: str, result: dict) -> dict:
        if len(self.numeric_cols) < 2:
            result["answer"] = "Need at least 2 numeric columns for clustering."
            return result
        clusters = MLService.cluster(self.df, self.numeric_cols[:5], n_clusters=4)
        if "error" not in clusters:
            lines = [f"**Segmentation Analysis**\n",
                     f"Model: {clusters['model']}",
                     f"Clusters: {clusters['n_clusters']}",
                     f"Silhouette Score: {clusters['silhouette_score']:.4f}\n"]
            for p in clusters["cluster_profiles"]:
                lines.append(f"Segment {p['cluster']}: {p['size']} records ({p['pct']}%)")
            result["answer"] = "\n".join(lines)
            result["data"] = clusters
            result["viz_type"] = "scatter"
        else:
            result["answer"] = f"Could not perform clustering: {clusters['error']}"
        return result

    def _handle_key_insights(self, q: str, result: dict) -> dict:
        lines = [f"**Key Insights for {self.dataset_name}**\n"]

        # Size
        lines.append(f"📊 Dataset contains **{len(self.df):,}** records with **{len(self.df.columns)}** columns.")

        # Quality
        lines.append(f"🎯 Data quality score: **{self.profile.get('quality_score', 'N/A')}/100**")

        # Key metrics
        for col in (self.currency_cols or self.numeric_cols)[:3]:
            s = self.df[col].dropna()
            if len(s) > 0:
                lines.append(f"💰 **{col}**: Total={s.sum():,.2f}, Avg={s.mean():,.2f}, Range=[{s.min():,.2f} - {s.max():,.2f}]")

        # Correlations
        pairs = self.profile.get("correlations", {}).get("strong_pairs", [])
        if pairs:
            p = pairs[0]
            lines.append(f"🔗 Strong correlation between {p['col1']} and {p['col2']} (r={p['correlation']:.3f})")

        result["answer"] = "\n".join(lines)
        return result

    def _handle_decline(self, q: str, result: dict) -> dict:
        return self._handle_compare(q, {**result})

    def _handle_general(self, q: str, result: dict) -> dict:
        result["answer"] = (
            f"I can help you analyze the **{self.dataset_name}** dataset ({len(self.df):,} records). Try asking:\n\n"
            f"- \"Show me trends over time\"\n"
            f"- \"What are the top categories?\"\n"
            f"- \"Find anomalies in the data\"\n"
            f"- \"Forecast the next 30 days\"\n"
            f"- \"Give me a summary\"\n"
            f"- \"Show correlations\"\n"
            f"- \"Compare periods\"\n"
            f"- \"Segment the data\"\n"
        )
        return result
