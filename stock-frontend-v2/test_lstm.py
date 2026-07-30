import os
import tensorflow as tf
from tensorflow.keras.models import load_model

MODEL_PATH = r"c:\Users\bonam\Downloads\stock-frontend-v2\lstm_model.h5"
print(f"Checking if {MODEL_PATH} exists: {os.path.exists(MODEL_PATH)}")

try:
    print("Attempting to load LSTM model...")
    model = load_model(MODEL_PATH)
    print("✅ LSTM Model loaded successfully!")
    print(model.summary())
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
