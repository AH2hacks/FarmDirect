"""
AI Model Training Script

Trains the price recommendation model using generated sample data.
Run: python train_models.py

Clause Opus 4.6 AI Iteration Loop:
  1. Train model on data
  2. Validate accuracy (R² score)
  3. Log model score
  4. Compare with previous best
  5. Save best model only
"""
import os
import sys
import json
import numpy as np
import joblib
from datetime import datetime, timezone
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

MODELS_DIR = os.getenv('AI_MODELS_DIR', 'ai_models')

NUM_CROPS = 16
NUM_REGIONS = 12


def generate_training_data(n_samples=1000):
    """
    Generate synthetic market price data for training.
    In production, replace with real market data from APIs like Agmarknet.
    """
    np.random.seed(42)

    # Features: crop_idx, region_idx, season, quantity
    crop_indices = np.random.randint(0, NUM_CROPS, n_samples)
    region_indices = np.random.randint(0, NUM_REGIONS, n_samples)
    seasons = np.random.randint(0, 5, n_samples)
    quantities = np.random.uniform(1, 500, n_samples)

    # Base prices per crop (roughly matching real Indian market prices in ₹/kg)
    base_prices = {
        0: 30, 1: 45, 2: 25, 3: 50,    # wheat, rice, corn, millets
        4: 100, 5: 85, 6: 75,           # toor, moong, chana dal
        7: 20, 8: 25, 9: 30,            # tomatoes, potatoes, onions
        10: 40, 11: 120, 12: 60,        # bananas, apples, oranges
        13: 50, 14: 30, 15: 35,         # mixed veg, spinach, carrots
    }

    # Season multipliers
    season_mults = {0: 0.95, 1: 1.0, 2: 1.1, 3: 0.85, 4: 1.0}

    # Region variation (±15%)
    region_variation = np.random.uniform(0.85, 1.15, n_samples)

    # Calculate target prices
    prices = []
    for i in range(n_samples):
        base = base_prices.get(crop_indices[i], 50)
        season_mult = season_mults.get(seasons[i], 1.0)
        quantity_factor = 1.0 - (quantities[i] / 5000)  # bulk discount
        noise = np.random.normal(1.0, 0.05)  # 5% noise

        price = base * season_mult * region_variation[i] * quantity_factor * noise
        prices.append(max(price, 1))

    X = np.column_stack([crop_indices, region_indices, seasons, quantities])
    y = np.array(prices)

    return X, y


def train_price_model():
    """Train the price recommendation model."""
    print("=" * 60)
    print("🤖 FarmDirect AI Price Model Training")
    print("=" * 60)

    os.makedirs(MODELS_DIR, exist_ok=True)

    # Generate data
    print("\n📊 Generating training data...")
    X, y = generate_training_data(n_samples=3000)
    print(f"   Samples: {len(X)}")
    print(f"   Features: crop_idx, region_idx, season, quantity")

    # Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    print(f"   Train: {len(X_train)}, Test: {len(X_test)}")

    # Build pipeline: one-hot encode crop & region (cols 0,1), pass season & qty through
    preprocessor = ColumnTransformer(
        transformers=[
            ('cat', OneHotEncoder(
                categories=[np.arange(NUM_CROPS), np.arange(NUM_REGIONS)],
                sparse_output=False, handle_unknown='ignore'
            ), [0, 1]),
        ],
        remainder='passthrough',  # season + quantity pass through
    )

    model = Pipeline([
        ('preprocessor', preprocessor),
        ('regressor', RandomForestRegressor(
            n_estimators=100, max_depth=12, random_state=42, n_jobs=-1
        )),
    ])

    # Train
    print("\n🔧 Training RandomForest model with one-hot encoding...")
    model.fit(X_train, y_train)

    # Validate
    y_pred = model.predict(X_test)
    r2 = r2_score(y_test, y_pred)
    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))

    print(f"\n📈 Model Performance:")
    print(f"   R² Score:  {r2:.4f}")
    print(f"   MAE:       ₹{mae:.2f}")
    print(f"   RMSE:      ₹{rmse:.2f}")

    # Check against threshold (Clause Opus gate: R² > 0.70)
    threshold = 0.70
    if r2 >= threshold:
        print(f"\n✅ Model passes accuracy gate (R² {r2:.4f} >= {threshold})")
    else:
        print(f"\n⚠️ Model below accuracy gate (R² {r2:.4f} < {threshold})")
        print("   Saving anyway for fallback use.")

    # Load previous best score
    metrics_path = os.path.join(MODELS_DIR, 'metrics_log.json')
    previous_best = 0
    metrics_history = []

    if os.path.exists(metrics_path):
        with open(metrics_path, 'r') as f:
            metrics_history = json.load(f)
            if metrics_history:
                previous_best = max(m.get('r2_score', 0) for m in metrics_history)

    # Save model if it's the best or first
    model_path = os.path.join(MODELS_DIR, 'price_model.pkl')
    if r2 >= previous_best or not os.path.exists(model_path):
        joblib.dump(model, model_path)
        print(f"\n💾 Model saved: {model_path}")
        if previous_best > 0:
            print(f"   Improvement: R² {previous_best:.4f} → {r2:.4f}")
    else:
        print(f"\n⏭️ Previous model is better (R² {previous_best:.4f} > {r2:.4f})")
        print("   Keeping previous model.")

    # Log metrics
    metrics_entry = {
        'timestamp': datetime.now(timezone.utc).isoformat(),
        'r2_score': round(r2, 4),
        'mae': round(mae, 2),
        'rmse': round(rmse, 2),
        'train_samples': len(X_train),
        'test_samples': len(X_test),
        'is_best': r2 >= previous_best,
    }
    metrics_history.append(metrics_entry)

    with open(metrics_path, 'w') as f:
        json.dump(metrics_history, f, indent=2)

    print(f"   Metrics logged: {metrics_path}")
    print("\n🎉 Training complete!")

    return r2


if __name__ == '__main__':
    train_price_model()
