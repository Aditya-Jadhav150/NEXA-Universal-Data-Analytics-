"""NEXA Analytics - ML Service"""
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.ensemble import IsolationForest, RandomForestClassifier, RandomForestRegressor
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    mean_squared_error, mean_absolute_error, r2_score,
    accuracy_score, precision_score, recall_score, f1_score,
    silhouette_score
)
from typing import Optional
import warnings
warnings.filterwarnings("ignore")


class MLService:
    @staticmethod
    def forecast_timeseries(df: pd.DataFrame, date_col: str, value_col: str, periods: int = 30) -> dict:
        """Simple time-series forecasting using linear regression with trend features."""
        try:
            temp = df[[date_col, value_col]].copy()
            temp[date_col] = pd.to_datetime(temp[date_col], errors="coerce")
            temp = temp.dropna().sort_values(date_col)
            if len(temp) < 10:
                return {"error": "Need at least 10 data points for forecasting"}

            # Aggregate by day
            temp = temp.set_index(date_col).resample("D")[value_col].sum().reset_index()
            temp.columns = ["date", "value"]
            temp = temp[temp["value"] > 0]

            if len(temp) < 10:
                # Try monthly
                temp2 = df[[date_col, value_col]].copy()
                temp2[date_col] = pd.to_datetime(temp2[date_col], errors="coerce")
                temp2 = temp2.dropna().set_index(date_col).resample("ME")[value_col].sum().reset_index()
                temp2.columns = ["date", "value"]
                temp = temp2

            # Create features
            temp["day_num"] = (temp["date"] - temp["date"].min()).dt.days
            X = temp[["day_num"]].values
            y = temp["value"].values

            model = LinearRegression()
            model.fit(X, y)
            train_pred = model.predict(X)

            # Forecast future
            last_day = int(temp["day_num"].max())
            future_days = np.array([[last_day + i + 1] for i in range(periods)])
            forecast = model.predict(future_days)
            forecast = np.maximum(forecast, 0)  # No negative values

            last_date = temp["date"].max()
            future_dates = pd.date_range(start=last_date + pd.Timedelta(days=1), periods=periods)

            rmse = float(np.sqrt(mean_squared_error(y, train_pred)))
            mae = float(mean_absolute_error(y, train_pred))
            r2 = float(r2_score(y, train_pred))

            return {
                "model": "Linear Regression",
                "historical": [
                    {"date": d.strftime("%Y-%m-%d"), "value": round(float(v), 2), "predicted": round(float(p), 2)}
                    for d, v, p in zip(temp["date"], y, train_pred)
                ],
                "forecast": [
                    {"date": d.strftime("%Y-%m-%d"), "value": round(float(v), 2)}
                    for d, v in zip(future_dates, forecast)
                ],
                "metrics": {
                    "rmse": round(rmse, 4),
                    "mae": round(mae, 4),
                    "r2": round(r2, 4),
                },
                "periods": periods,
                "trend": "increasing" if model.coef_[0] > 0 else "decreasing",
            }
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def detect_anomalies(df: pd.DataFrame, columns: list, contamination: float = 0.05) -> dict:
        """Detect anomalies using Isolation Forest."""
        try:
            num_cols = [c for c in columns if c in df.columns and pd.api.types.is_numeric_dtype(df[c])]
            if not num_cols:
                return {"error": "No numeric columns provided"}

            data = df[num_cols].dropna()
            if len(data) < 20:
                return {"error": "Need at least 20 rows for anomaly detection"}

            scaler = StandardScaler()
            scaled = scaler.fit_transform(data)

            model = IsolationForest(contamination=contamination, random_state=42, n_estimators=100)
            predictions = model.fit_predict(scaled)
            scores = model.decision_function(scaled)

            anomaly_mask = predictions == -1
            anomaly_indices = data.index[anomaly_mask].tolist()

            anomalies = df.loc[anomaly_indices].head(100).to_dict(orient="records")
            for i, rec in enumerate(anomalies):
                for k, v in rec.items():
                    if isinstance(v, (np.integer,)):
                        rec[k] = int(v)
                    elif isinstance(v, (np.floating,)):
                        rec[k] = round(float(v), 4)
                    elif isinstance(v, (pd.Timestamp,)):
                        rec[k] = str(v)
                    elif pd.isna(v):
                        rec[k] = None

            return {
                "model": "Isolation Forest",
                "total_records": len(data),
                "anomalies_found": int(anomaly_mask.sum()),
                "anomaly_rate": round(float(anomaly_mask.mean() * 100), 2),
                "contamination": contamination,
                "features_used": num_cols,
                "anomaly_records": anomalies,
                "anomaly_indices": anomaly_indices[:100],
                "scores": {
                    "mean_normal": round(float(scores[~anomaly_mask].mean()), 4) if (~anomaly_mask).any() else 0,
                    "mean_anomaly": round(float(scores[anomaly_mask].mean()), 4) if anomaly_mask.any() else 0,
                },
            }
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def cluster(df: pd.DataFrame, columns: list, n_clusters: int = 4) -> dict:
        """K-means clustering (customer segmentation, etc.)."""
        try:
            num_cols = [c for c in columns if c in df.columns and pd.api.types.is_numeric_dtype(df[c])]
            if len(num_cols) < 2:
                return {"error": "Need at least 2 numeric columns"}

            data = df[num_cols].dropna()
            if len(data) < n_clusters * 2:
                return {"error": f"Need at least {n_clusters * 2} rows"}

            scaler = StandardScaler()
            scaled = scaler.fit_transform(data)

            model = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
            labels = model.fit_predict(scaled)

            sil = float(silhouette_score(scaled, labels)) if n_clusters > 1 and len(set(labels)) > 1 else 0

            # Cluster profiles
            data_with_labels = data.copy()
            data_with_labels["cluster"] = labels
            profiles = []
            for c in range(n_clusters):
                cluster_data = data_with_labels[data_with_labels["cluster"] == c]
                profile = {"cluster": c, "size": len(cluster_data), "pct": round(len(cluster_data) / len(data) * 100, 1)}
                for col in num_cols:
                    profile[f"{col}_mean"] = round(float(cluster_data[col].mean()), 2)
                profiles.append(profile)

            # Scatter data (use first 2 features for visualization)
            scatter = data_with_labels[[num_cols[0], num_cols[1], "cluster"]].head(500)
            scatter.columns = ["x", "y", "cluster"]

            return {
                "model": "K-Means",
                "n_clusters": n_clusters,
                "features": num_cols,
                "silhouette_score": round(sil, 4),
                "cluster_profiles": profiles,
                "scatter_data": scatter.to_dict(orient="records"),
                "total_records": len(data),
            }
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def classify(df: pd.DataFrame, features: list, target: str, test_size: float = 0.2) -> dict:
        """Classification using Random Forest."""
        try:
            if target not in df.columns:
                return {"error": f"Target column '{target}' not found"}

            cols = [c for c in features if c in df.columns and c != target]
            if not cols:
                return {"error": "No valid feature columns"}

            data = df[cols + [target]].dropna()
            if len(data) < 20:
                return {"error": "Need at least 20 rows"}

            X = data[cols]
            y = data[target]

            # Encode categorical features
            encoders = {}
            for c in X.columns:
                if not pd.api.types.is_numeric_dtype(X[c]):
                    le = LabelEncoder()
                    X[c] = le.fit_transform(X[c].astype(str))
                    encoders[c] = le

            # Encode target if categorical
            if not pd.api.types.is_numeric_dtype(y):
                le = LabelEncoder()
                y = le.fit_transform(y.astype(str))
                target_names = list(le.classes_)
            else:
                target_names = [str(v) for v in sorted(y.unique())]

            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=test_size, random_state=42)

            model = RandomForestClassifier(n_estimators=50, random_state=42, max_depth=10)
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)

            acc = float(accuracy_score(y_test, y_pred))
            avg = "weighted" if len(set(y)) > 2 else "binary"

            importance = dict(zip(cols, [round(float(v), 4) for v in model.feature_importances_]))

            return {
                "model": "Random Forest Classifier",
                "features": cols,
                "target": target,
                "target_classes": target_names,
                "train_size": len(X_train),
                "test_size": len(X_test),
                "metrics": {
                    "accuracy": round(acc, 4),
                    "precision": round(float(precision_score(y_test, y_pred, average=avg, zero_division=0)), 4),
                    "recall": round(float(recall_score(y_test, y_pred, average=avg, zero_division=0)), 4),
                    "f1": round(float(f1_score(y_test, y_pred, average=avg, zero_division=0)), 4),
                },
                "feature_importance": importance,
            }
        except Exception as e:
            return {"error": str(e)}

    @staticmethod
    def regression(df: pd.DataFrame, features: list, target: str, test_size: float = 0.2) -> dict:
        """Regression using Random Forest."""
        try:
            if target not in df.columns:
                return {"error": f"Target column '{target}' not found"}

            cols = [c for c in features if c in df.columns and c != target and pd.api.types.is_numeric_dtype(df[c])]
            if not cols:
                return {"error": "No numeric feature columns"}

            data = df[cols + [target]].dropna()
            if len(data) < 20:
                return {"error": "Need at least 20 rows"}

            X = data[cols].values
            y = data[target].values.astype(float)

            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=test_size, random_state=42)

            model = RandomForestRegressor(n_estimators=50, random_state=42, max_depth=10)
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)

            importance = dict(zip(cols, [round(float(v), 4) for v in model.feature_importances_]))

            return {
                "model": "Random Forest Regressor",
                "features": cols,
                "target": target,
                "train_size": len(X_train),
                "test_size": len(X_test),
                "metrics": {
                    "rmse": round(float(np.sqrt(mean_squared_error(y_test, y_pred))), 4),
                    "mae": round(float(mean_absolute_error(y_test, y_pred)), 4),
                    "r2": round(float(r2_score(y_test, y_pred)), 4),
                },
                "feature_importance": importance,
                "predictions_sample": [
                    {"actual": round(float(a), 2), "predicted": round(float(p), 2)}
                    for a, p in zip(y_test[:20], y_pred[:20])
                ],
            }
        except Exception as e:
            return {"error": str(e)}
