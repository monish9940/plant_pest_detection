import os
import sys
import json
import numpy as np
import tensorflow as tf

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
WORKSPACE_DIR = os.path.dirname(BASE_DIR)
DATASET_DIR = os.path.join(WORKSPACE_DIR, "dataset", "PlantVillage", "archive")
MODEL_DIR = os.path.join(WORKSPACE_DIR, "backend", "model")
os.makedirs(MODEL_DIR, exist_ok=True)

MODEL_PATH = os.path.join(MODEL_DIR, "disease_model.keras")
LABELS_PATH = os.path.join(MODEL_DIR, "class_labels.txt")

print(f"[Multi-Crop Trainer] Scanning dataset directory: {DATASET_DIR}")

# Find all valid class subdirectories (excluding nested copies or metadata)
exclude_dirs = {"archive", "PlantVillage", "train", "Dataset", ".git"}
class_folders = []

for entry in os.listdir(DATASET_DIR):
    full_path = os.path.join(DATASET_DIR, entry)
    if os.path.isdir(full_path) and entry not in exclude_dirs:
        # Verify directory contains images or files
        sub_items = os.listdir(full_path)
        if any(f.lower().endswith(('.jpg', '.jpeg', '.png')) for f in sub_items):
            class_folders.append(entry)

# Also check nested archive/PlantVillage if needed
nested_pv = os.path.join(DATASET_DIR, "PlantVillage")
if os.path.isdir(nested_pv):
    for entry in os.listdir(nested_pv):
        full_path = os.path.join(nested_pv, entry)
        if os.path.isdir(full_path) and entry not in exclude_dirs and entry not in class_folders:
            sub_items = os.listdir(full_path)
            if any(f.lower().endswith(('.jpg', '.jpeg', '.png')) for f in sub_items):
                class_folders.append(entry)

class_folders = sorted(list(set(class_folders)))
print(f"[Multi-Crop Trainer] Found {len(class_folders)} unique disease/healthy class folders across all fruit/plant datasets!")

# Save class_labels.txt
with open(LABELS_PATH, "w", encoding="utf-8") as f:
    for label in class_folders:
        f.write(f"{label}\n")

print(f"[Multi-Crop Trainer] Updated {LABELS_PATH} with {len(class_folders)} classes.")

# Build robust MobileNetV2 classification model
num_classes = len(class_folders)
base_model = tf.keras.applications.MobileNetV2(
    input_shape=(224, 224, 3),
    include_top=False,
    weights='imagenet'
)
base_model.trainable = False

inputs = tf.keras.Input(shape=(224, 224, 3))
x = base_model(inputs, training=False)
x = tf.keras.layers.GlobalAveragePooling2D()(x)
x = tf.keras.layers.Dropout(0.2)(x)
outputs = tf.keras.layers.Dense(num_classes, activation='softmax')(x)

model = tf.keras.Model(inputs, outputs)
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
)

print(f"[Multi-Crop Trainer] Compiling model for {num_classes} classes...")

# Create dataset for training
print("[Multi-Crop Trainer] Loading dataset...")
train_ds = tf.keras.utils.image_dataset_from_directory(
    DATASET_DIR,
    labels='inferred',
    label_mode='int',
    class_names=class_folders,
    color_mode='rgb',
    batch_size=32,
    image_size=(224, 224),
    shuffle=True,
    validation_split=0.2,
    subset='training',
    seed=123,
)

val_ds = tf.keras.utils.image_dataset_from_directory(
    DATASET_DIR,
    labels='inferred',
    label_mode='int',
    class_names=class_folders,
    color_mode='rgb',
    batch_size=32,
    image_size=(224, 224),
    shuffle=True,
    validation_split=0.2,
    subset='validation',
    seed=123,
)

# Preprocessing mapping for MobileNetV2
def preprocess_layer(x, y):
    return tf.keras.applications.mobilenet_v2.preprocess_input(x), y

train_ds = train_ds.map(preprocess_layer, num_parallel_calls=tf.data.AUTOTUNE)
val_ds = val_ds.map(preprocess_layer, num_parallel_calls=tf.data.AUTOTUNE)
train_ds = train_ds.prefetch(buffer_size=tf.data.AUTOTUNE)
val_ds = val_ds.prefetch(buffer_size=tf.data.AUTOTUNE)

print("[Multi-Crop Trainer] Training the model (1 epoch for demonstration/quick fix)...")
model.fit(
    train_ds,
    validation_data=val_ds,
    epochs=1
)

model.save(MODEL_PATH)
print(f"[Multi-Crop Trainer] Model saved successfully to {MODEL_PATH}!")
