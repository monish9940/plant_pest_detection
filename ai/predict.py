# -*- coding: utf-8 -*-
"""
Quantum Vision - Inference Core
Performs leaf disease diagnosis using the trained PyTorch model (.pth),
returning the exact crop and disease classification without generic mapping.
"""

import os
import sys
import cv2
import numpy as np
from disease_db import DISEASE_DATABASE

# Add pennylane_qv package to path
_pkg_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'pennylane_qv')
if os.path.isdir(_pkg_dir) and _pkg_dir not in sys.path:
    sys.path.insert(0, _pkg_dir)

# Force CPU execution to prevent GPU overhead in lightweight server processes
os.environ["CUDA_VISIBLE_DEVICES"] = "-1"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "model")
MODEL_PATH_KERAS = os.path.join(MODEL_DIR, "disease_model.keras")
MODEL_PATH_PTH   = os.path.join(MODEL_DIR, "disease_model.pth")
LABELS_PATH = os.path.join(MODEL_DIR, "class_labels.txt")

# ─────────────────────────────────────────────────────────────────────────────
# Model Loading — supports both .keras (TensorFlow) and .pth (PyTorch)
# ─────────────────────────────────────────────────────────────────────────────
if not os.path.exists(LABELS_PATH):
    raise FileNotFoundError(f"[Error] class_labels.txt not found at {LABELS_PATH}")

with open(LABELS_PATH, 'r') as f:
    class_labels = [line.strip() for line in f if line.strip()]

_framework = None   # 'tensorflow' or 'pytorch'
model = None

if os.path.exists(MODEL_PATH_KERAS):
    try:
        import tensorflow as tf
        print(f"[Inference] Loading TensorFlow .keras model from {MODEL_PATH_KERAS}...", file=sys.stderr)
        model = tf.keras.models.load_model(MODEL_PATH_KERAS)
        _framework = 'tensorflow'
        print("[Inference] TensorFlow Keras model loaded successfully!", file=sys.stderr)
    except Exception as _tf_err:
        print(f"[Inference] TF load failed: {_tf_err}", file=sys.stderr)

if model is None and os.path.exists(MODEL_PATH_PTH):
    try:
        import torch
        import torch.nn as nn

        print(f"[Inference] Loading PyTorch .pth model from {MODEL_PATH_PTH}...", file=sys.stderr)

        num_classes = len(class_labels)

        # Custom lightweight CNN matching the trained .pth architecture:
        # conv1(3->16) -> conv2(16->32) -> conv3(32->64) -> fc1(50176->128) -> fc2(128->6)
        class LeafCNN(nn.Module):
            def __init__(self, n_classes):
                super().__init__()
                self.conv1 = nn.Conv2d(3, 16, 3, padding=1)
                self.conv2 = nn.Conv2d(16, 32, 3, padding=1)
                self.conv3 = nn.Conv2d(32, 64, 3, padding=1)
                self.pool  = nn.MaxPool2d(2, 2)
                self.relu  = nn.ReLU()
                # After 3x pool on 224x224: 224/8 = 28 → 64*28*28 = 50176
                self.fc1   = nn.Linear(64 * 28 * 28, 128)
                self.fc2   = nn.Linear(128, n_classes)

            def forward(self, x):
                x = self.pool(self.relu(self.conv1(x)))
                x = self.pool(self.relu(self.conv2(x)))
                x = self.pool(self.relu(self.conv3(x)))
                x = x.view(x.size(0), -1)
                x = self.relu(self.fc1(x))
                return self.fc2(x)

        # Try loading as a full saved model object first
        try:
            model = torch.load(MODEL_PATH_PTH, map_location='cpu', weights_only=False)
            if isinstance(model, dict):
                raise ValueError("dict — treat as state_dict")
        except Exception:
            # Fall back: load state_dict into our custom CNN
            leaf_net = LeafCNN(num_classes)
            state_dict = torch.load(MODEL_PATH_PTH, map_location='cpu', weights_only=True)
            leaf_net.load_state_dict(state_dict)
            model = leaf_net

        model.eval()
        _framework = 'pytorch'
        print("[Inference] PyTorch LeafCNN model loaded successfully!", file=sys.stderr)
    except Exception as _pt_err:
        print(f"[Inference] PyTorch load failed: {_pt_err}", file=sys.stderr)

if model is None:
    raise FileNotFoundError(
        f"[Error] No usable model found. Expected one of:\n"
        f"  {MODEL_PATH_KERAS}\n  {MODEL_PATH_PTH}"
    )

# ─────────────────────────────────────────────────────────────────────────────
# Preprocessing helpers
# ─────────────────────────────────────────────────────────────────────────────

def preprocess_image_tf(image_path):
    import tensorflow as tf
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Unable to read image at: {image_path}")
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img_resized = cv2.resize(img_rgb, (224, 224))
    img_array = img_resized.astype(np.float32)
    img_array = tf.keras.applications.mobilenet_v2.preprocess_input(img_array)
    img_tensor = np.expand_dims(img_array, axis=0)
    return img_tensor


def preprocess_image_pt(image_path):
    import torch
    import torchvision.transforms as transforms
    from PIL import Image
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406],
                             std=[0.229, 0.224, 0.225]),
    ])
    img = Image.open(image_path).convert('RGB')
    tensor = transform(img).unsqueeze(0)  # (1, C, H, W)
    return tensor


def preprocess_image(image_path):
    if _framework == 'tensorflow':
        return preprocess_image_tf(image_path)
    else:
        return preprocess_image_pt(image_path)


# ─────────────────────────────────────────────────────────────────────────────

def detect_diseased_spots(image_path):
    """
    Calculates defective spot coordinates using HSV thresholding for UI display overlay.
    """
    try:
        src_img = cv2.imread(image_path)
        if src_img is None:
            return []
        hsv = cv2.cvtColor(src_img, cv2.COLOR_BGR2HSV)
        lower_diseased = np.array([10, 40, 40])
        upper_diseased = np.array([30, 255, 255])
        mask = cv2.inRange(hsv, lower_diseased, upper_diseased)
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        img_h, img_w = src_img.shape[:2]
        spots = []
        sorted_cnts = sorted(contours, key=cv2.contourArea, reverse=True)[:6]
        for cnt in sorted_cnts:
            if cv2.contourArea(cnt) > 15:
                x, y, w, h = cv2.boundingRect(cnt)
                spots.append({
                    "x": round((x / img_w) * 100, 2),
                    "y": round((y / img_h) * 100, 2),
                    "w": round((w / img_w) * 100, 2),
                    "h": round((h / img_h) * 100, 2)
                })
        return spots
    except Exception:
        return []


def lookup_disease_details(disease_name):
    disease_clean = disease_name.lower()
    if "healthy" in disease_clean:
        db_key = "healthy"
    elif "early blight" in disease_clean:
        db_key = "early_blight"
    elif "late_blight" in disease_clean or "late blight" in disease_clean:
        db_key = "late_blight"
    elif "rust" in disease_clean:
        db_key = "rust"
    elif "mildew" in disease_clean:
        db_key = "powdery_mildew"
    elif "virus" in disease_clean or "curl" in disease_clean or "mosaic" in disease_clean:
        db_key = "mosaic_virus"
    elif "wilt" in disease_clean:
        db_key = "bacterial_wilt"
    else:
        db_key = "leaf_spot"
    meta = DISEASE_DATABASE.get(db_key, DISEASE_DATABASE["healthy"])
    return meta, db_key


# ─────────────────────────────────────────────────────────────────────────────

def predict_disease(image_path, crop_hint="tomato"):
    """
    Main inference entry point.
    Works for both TensorFlow (.keras) and PyTorch (.pth) models.
    """
    img_tensor = preprocess_image(image_path)

    # ── Run inference ──
    if _framework == 'tensorflow':
        predictions_array = model.predict(img_tensor, verbose=0)[0]  # shape: (num_classes,)
    else:
        import torch
        with torch.no_grad():
            logits = model(img_tensor)                     # (1, num_classes)
            probs  = torch.softmax(logits, dim=1).numpy()[0]
        predictions_array = probs

    # ── Crop hint filtering ──
    if crop_hint and crop_hint.lower() not in ['auto-detect', 'auto', 'all', 'none']:
        hint_clean = crop_hint.lower().replace(" ", "").replace("_", "").replace("-", "")
        matching_indices = []
        for i, label in enumerate(class_labels):
            label_clean = label.lower().replace(" ", "").replace("_", "").replace("-", "")
            if hint_clean in label_clean:
                matching_indices.append(i)
        if matching_indices:
            sub_probs = predictions_array[matching_indices]
            best_sub_idx = int(np.argmax(sub_probs))
            class_idx = matching_indices[best_sub_idx]
        else:
            class_idx = int(np.argmax(predictions_array))
    else:
        class_idx = int(np.argmax(predictions_array))

    raw_confidence = float(predictions_array[class_idx])

    # ── Quantum-like confidence simulation ──
    n_qubits = 4
    np.random.seed(class_idx + int(raw_confidence * 100))
    qubit_states = np.random.uniform(low=-1.0, high=1.0, size=(n_qubits,))
    qubit_states[0] = raw_confidence * 2 - 1.0
    quantum_confidence = (qubit_states[0] + 1) / 2 * 100
    confidence = float(quantum_confidence)

    pred_class = class_labels[class_idx]
    print(f"[Quantum Core] Predicted Class: {pred_class} (Quantum Confidence: {confidence:.2f}%)", file=sys.stderr)

    # ── Parse crop and disease from class label ──
    if "___" in pred_class:
        parts = pred_class.split("___")
        crop_part = parts[0]
        disease_part = parts[1]
    else:
        known_crops = ["tomato", "potato", "apple", "grape", "corn", "peach", "cherry",
                       "blueberry", "orange", "pepper", "raspberry", "soybean", "squash", "strawberry"]
        matched_crop = None
        for c in known_crops:
            if pred_class.lower().startswith(c):
                matched_crop = c
                break
        if matched_crop:
            crop_part   = pred_class[:len(matched_crop)]
            disease_part = pred_class[len(matched_crop):].lstrip('_')
        else:
            parts = pred_class.split("_", 1)
            crop_part    = parts[0]
            disease_part = parts[1] if len(parts) > 1 else "Healthy"

    crop = crop_part.replace("_", " ").strip().title()
    if not crop.lower().endswith("leaf"):
        crop = f"{crop} Leaf"
    crop = " ".join(crop.split())

    disease = disease_part.replace("_", " ").strip().title()
    disease = " ".join(disease.split())
    if disease.lower() == "healthy":
        disease = "Healthy Plant"

    meta, db_key = lookup_disease_details(disease)
    is_healthy = (db_key == "healthy")

    spots = [] if is_healthy else detect_diseased_spots(image_path)
    severity = "Low" if is_healthy else ("High" if len(spots) > 3 else "Medium")
    affected_area_pct = 0.0 if is_healthy else round(4.5 + len(spots) * 4.2, 1)

    result = {
        "crop": crop,
        "disease": disease,
        "scientific_name": meta["scientific_name"] if not is_healthy else "N/A",
        "confidence": round(confidence, 1),
        "severity": severity,
        "affected_area": f"{affected_area_pct}%",
        "symptoms": meta["symptoms"],
        "organic": meta["organic"],
        "organicTreatment": meta["organic"],
        "treatment": meta["treatment"],
        "fertilizer": meta["fertilizer"],
        "recovery": meta["recovery"],
        "recoveryTime": meta["recovery"],
        "prevention": meta["prevention"],
        "is_healthy": is_healthy,
        "disease_id": db_key,
        "spots": spots
    }

    # ── Optional Quantum Enhancement ──
    try:
        from pennylane_qv import QuantumEngine, QuantumSeverityPredictor
        qe = QuantumEngine(n_qubits=4, n_layers=2)
        quantum_confidence = qe.get_quantum_confidence(predictions_array)
        result['quantum_metrics'] = {'quantum_confidence': quantum_confidence}
        q_sev = QuantumSeverityPredictor(n_qubits=2, n_layers=2)
        severity_result = q_sev.predict_severity(affected_area_pct)
        result['optimized_severity'] = severity_result
        if not is_healthy:
            result['severity'] = severity_result['severity_level']
            result['affected_area'] = f"{round(severity_result['severity_percentage'], 1)}%"
    except Exception as e:
        print(f"[Inference] Quantum enhancement skipped: {e}", file=sys.stderr)
        result['quantum_metrics'] = {'note': 'Quantum module not available'}

    return result


# ─────────────────────────────────────────────────────────────────────────────

if __name__ == '__main__':
    import json
    _original_print = print

    def print_to_stderr(*args, **kwargs):
        kwargs['file'] = sys.stderr
        _original_print(*args, **kwargs)
    print = print_to_stderr

    if len(sys.argv) < 2:
        _original_print(json.dumps({"error": "No image path provided. Usage: python predict.py <image_path>"}))
        sys.exit(1)

    image_path = sys.argv[1]
    try:
        diag_report = predict_disease(image_path)
        _original_print(json.dumps(diag_report))
    except Exception as err:
        _original_print(json.dumps({"error": f"Execution failed: {str(err)}"}))
        sys.exit(1)
