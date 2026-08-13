"""
AI Placement Coach - ML Service
Python + Flask + scikit-learn

Models:
- Logistic Regression: placement readiness prediction
- Decision Tree: adaptive learning routing
- Random Forest: skill classification (beginner/intermediate/advanced)
- K-Means: learning profile clustering

Uses synthetic training data (clearly labeled) for initial model development.
Designed to be retrained with real anonymized student data later.
"""

import numpy as np
from flask import Flask, request, jsonify
import joblib
import os
import json

app = Flask(__name__)

MODEL_DIR = os.path.join(os.path.dirname(__file__), 'models')
os.makedirs(MODEL_DIR, exist_ok=True)

# Model file paths
LR_MODEL_PATH = os.path.join(MODEL_DIR, 'placement_lr_model.joblib')
DT_MODEL_PATH = os.path.join(MODEL_DIR, 'placement_dt_model.joblib')
RF_MODEL_PATH = os.path.join(MODEL_DIR, 'placement_rf_model.joblib')
KMEANS_MODEL_PATH = os.path.join(MODEL_DIR, 'placement_kmeans_model.joblib')
SCALER_PATH = os.path.join(MODEL_DIR, 'scaler.joblib')


def generate_synthetic_data(n_samples=1000, seed=42):
    """Generate synthetic training data for model training.
    NOTE: This is synthetic data for initial model development only.
    Real anonymized student data should be used for production training.
    """
    rng = np.random.RandomState(seed)

    # Features: aptitude, programming, problem_solving, dsa, core_cs, system_design, interview, consistency
    aptitude = rng.uniform(0, 1, n_samples)
    programming = rng.uniform(0, 1, n_samples)
    problem_solving = rng.uniform(0, 1, n_samples)
    dsa = rng.uniform(0, 1, n_samples)
    core_cs = rng.uniform(0, 1, n_samples)
    system_design = rng.uniform(0, 1, n_samples)
    interview = rng.uniform(0, 1, n_samples)
    consistency = rng.uniform(0, 1, n_samples)

    X = np.column_stack([aptitude, programming, problem_solving, dsa, core_cs, system_design, interview, consistency])

    # Logistic Regression target: placement ready (1) or not (0)
    # Weighted sum with threshold
    weighted = (0.15 * aptitude + 0.10 * programming + 0.10 * problem_solving +
                0.20 * dsa + 0.15 * core_cs + 0.10 * system_design + 0.10 * interview + 0.10 * consistency)
    y_lr = (weighted > 0.6).astype(int)

    # Decision Tree target: routing recommendation (0=review, 1=continue, 2=advance)
    y_dt = np.where(weighted < 0.3, 0, np.where(weighted < 0.7, 1, 2))

    # Random Forest target: skill level (0=beginner, 1=intermediate, 2=advanced)
    y_rf = np.where(weighted < 0.35, 0, np.where(weighted < 0.65, 1, 2))

    # K-Means: clustering (no labels, just features)
    return X, y_lr, y_dt, y_rf


def train_models():
    """Train all ML models with synthetic data."""
    from sklearn.linear_model import LogisticRegression
    from sklearn.tree import DecisionTreeClassifier
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.cluster import KMeans
    from sklearn.preprocessing import StandardScaler

    print("Generating synthetic training data...")
    X, y_lr, y_dt, y_rf = generate_synthetic_data(n_samples=2000)

    print("Training models...")

    # Scaler
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    joblib.dump(scaler, SCALER_PATH)

    # Logistic Regression
    lr = LogisticRegression(max_iter=1000, random_state=42)
    lr.fit(X_scaled, y_lr)
    joblib.dump(lr, LR_MODEL_PATH)

    # Decision Tree
    dt = DecisionTreeClassifier(max_depth=5, random_state=42)
    dt.fit(X_scaled, y_dt)
    joblib.dump(dt, DT_MODEL_PATH)

    # Random Forest
    rf = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42)
    rf.fit(X_scaled, y_rf)
    joblib.dump(rf, RF_MODEL_PATH)

    # K-Means
    kmeans = KMeans(n_clusters=5, random_state=42, n_init=10)
    kmeans.fit(X_scaled)
    joblib.dump(kmeans, KMEANS_MODEL_PATH)

    print("All models trained and saved successfully!")
    return True


def load_models():
    """Load all models if they exist, otherwise train them."""
    paths = [LR_MODEL_PATH, DT_MODEL_PATH, RF_MODEL_PATH, KMEANS_MODEL_PATH, SCALER_PATH]
    if not all(os.path.exists(p) for p in paths):
        print("Models not found. Training new models...")
        train_models()

    return {
        'lr': joblib.load(LR_MODEL_PATH),
        'dt': joblib.load(DT_MODEL_PATH),
        'rf': joblib.load(RF_MODEL_PATH),
        'kmeans': joblib.load(KMEANS_MODEL_PATH),
        'scaler': joblib.load(SCALER_PATH),
    }


# Load models on startup
print("Loading ML models...")
try:
    models = load_models()
    print("Models loaded successfully!")
except Exception as e:
    print(f"Error loading models: {e}")
    print("Models will be trained on first /train request")
    models = None


@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'service': 'AI Placement Coach ML Service',
        'models_loaded': models is not None,
        'models': {
            'logistic_regression': os.path.exists(LR_MODEL_PATH),
            'decision_tree': os.path.exists(DT_MODEL_PATH),
            'random_forest': os.path.exists(RF_MODEL_PATH),
            'kmeans': os.path.exists(KMEANS_MODEL_PATH),
        },
        'training_data': 'synthetic (labeled)',
    })


@app.route('/predict', methods=['POST'])
def predict():
    if models is None:
        return jsonify({'error': 'Models not loaded. Call /train first.'}), 503

    data = request.json
    if not data or 'features' not in data:
        return jsonify({'error': 'Missing features in request body'}), 400

    features = np.array(data['features']).reshape(1, -1)
    if features.shape[1] != 8:
        return jsonify({'error': f'Expected 8 features, got {features.shape[1]}'}), 400

    features_scaled = models['scaler'].transform(features)

    # Logistic Regression: placement readiness
    lr_pred = models['lr'].predict(features_scaled)[0]
    lr_proba = models['lr'].predict_proba(features_scaled)[0]
    lr_label = 'Placement Ready' if lr_pred == 1 else 'Not Ready'
    lr_confidence = float(lr_proba[lr_pred] * 100)

    # Decision Tree: routing
    dt_pred = models['dt'].predict(features_scaled)[0]
    dt_labels = {0: 'Review Fundamentals', 1: 'Continue Current Level', 2: 'Advance to Next Level'}
    dt_label = dt_labels.get(dt_pred, 'Unknown')

    # Random Forest: skill classification
    rf_pred = models['rf'].predict(features_scaled)[0]
    rf_proba = models['rf'].predict_proba(features_scaled)[0]
    rf_labels = {0: 'Beginner', 1: 'Intermediate', 2: 'Advanced'}
    rf_label = rf_labels.get(rf_pred, 'Unknown')
    rf_confidence = float(rf_proba[rf_pred] * 100)

    # K-Means: clustering
    kmeans_pred = models['kmeans'].predict(features_scaled)[0]
    cluster_labels = {
        0: 'Strong Fundamentals',
        1: 'DSA Focus Needed',
        2: 'Aptitude Focus Needed',
        3: 'Balanced Learner',
        4: 'Interview Preparation Needed',
    }
    kmeans_label = cluster_labels.get(kmeans_pred, 'Unknown')

    return jsonify({
        'logistic_regression': {
            'prediction': lr_label,
            'confidence': round(lr_confidence, 2),
        },
        'decision_tree': {
            'prediction': dt_label,
            'confidence': round(rf_confidence, 2),
        },
        'random_forest': {
            'prediction': rf_label,
            'confidence': round(rf_confidence, 2),
        },
        'kmeans': {
            'prediction': kmeans_label,
            'cluster': int(kmeans_pred),
        },
        'models_used': ['Logistic Regression', 'Decision Tree', 'Random Forest', 'K-Means'],
        'training_data_note': 'Models trained on synthetic data for initial development',
    })


@app.route('/train', methods=['POST'])
def train():
    try:
        result = train_models()
        global models
        models = load_models()
        return jsonify({
            'status': 'success',
            'message': 'All models trained successfully',
            'models': {
                'logistic_regression': True,
                'decision_tree': True,
                'random_forest': True,
                'kmeans': True,
            },
            'training_data': 'synthetic (2000 samples)',
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
