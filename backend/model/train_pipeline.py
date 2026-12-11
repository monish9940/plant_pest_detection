# -*- coding: utf-8 -*-
"""
LeafLens AI - TensorFlow Training Pipeline
Loads the PlantVillage dataset, applies data augmentation, builds an EfficientNetB0 
transfer learning model, trains for 20 epochs, and logs evaluation metrics.
"""

import os
import sys
import shutil
import numpy as np
import matplotlib.pyplot as plt
from sklearn.metrics import classification_report, confusion_matrix, precision_recall_fscore_support

# Force CPU execution to prevent GPU out-of-memory errors on local dev setups
os.environ["CUDA_VISIBLE_DEVICES"] = "-1"

import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint

# Paths setup
WORKSPACE_DIR = r"C:\Users\Selvaraj V\.gemini\antigravity\scratch\quantum-vision"
DATASET_DIR = os.path.join(WORKSPACE_DIR, "dataset", "PlantVillage", "archive")
SUBSET_DIR = os.path.join(WORKSPACE_DIR, "dataset_subset")
MODEL_DIR = os.path.join(WORKSPACE_DIR, "backend", "model")
RESULTS_DIR = os.path.join(MODEL_DIR, "training_results")

# Create folders if not existing
os.makedirs(MODEL_DIR, exist_ok=True)
os.makedirs(RESULTS_DIR, exist_ok=True)

BATCH_SIZE = 16  # Smaller batch size for quick CPU optimization
IMG_SIZE = (224, 224)

def prepare_subset():
    """
    Copies at most 15 images per class to a temporary subset directory
    to enable fast CPU-bound training.
    """
    print("[Pipeline] Preparing balanced subset for fast CPU-bound training...")
    if os.path.exists(SUBSET_DIR):
        shutil.rmtree(SUBSET_DIR)
    os.makedirs(SUBSET_DIR, exist_ok=True)

    class_names = sorted([d for d in os.listdir(DATASET_DIR) 
                          if os.path.isdir(os.path.join(DATASET_DIR, d)) and d != "PlantVillage"])
    
    total_copied = 0
    for c in class_names:
        src_class_path = os.path.join(DATASET_DIR, c)
        dest_class_path = os.path.join(SUBSET_DIR, c)
        os.makedirs(dest_class_path, exist_ok=True)

        files = [f for f in os.listdir(src_class_path) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
        # Copy up to 15 files per class
        for f in files[:15]:
            shutil.copy2(os.path.join(src_class_path, f), os.path.join(dest_class_path, f))
            total_copied += 1

    print(f"[Pipeline] Created balanced subset directory at {SUBSET_DIR} with {total_copied} images.")
    return SUBSET_DIR

def run_training_pipeline():
    print("[Pipeline] Checking dataset path...")
    if not os.path.exists(DATASET_DIR):
        print(f"[Error] Dataset directory not found at {DATASET_DIR}")
        sys.exit(1)

    # Prepare temporary subset folder
    train_source_dir = prepare_subset()

    # 1. Load subset dataset and automatically detect classes
    print(f"[Pipeline] Loading images from {train_source_dir}...")
    class_names = sorted([d for d in os.listdir(train_source_dir) if os.path.isdir(os.path.join(train_source_dir, d))])
    num_classes = len(class_names)
    print(f"[Pipeline] Automatically detected {num_classes} classes.")
    
    # Save class names list for predict.py mapping
    labels_path = os.path.join(MODEL_DIR, "class_labels.txt")
    with open(labels_path, "w") as f:
        f.write("\n".join(class_names))
    print(f"[Pipeline] Class labels written to {labels_path}")

    # Load dataset with categorical labels
    full_dataset = tf.keras.utils.image_dataset_from_directory(
        train_source_dir,
        label_mode='categorical',
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        shuffle=True,
        seed=42
    )

    # 2. Split dataset: 80% Train, 10% Val, 10% Test
    dataset_batches = len(full_dataset)
    print(f"[Pipeline] Total batches available: {dataset_batches}")
    
    train_size = int(0.8 * dataset_batches)
    val_size = int(0.1 * dataset_batches)
    if val_size == 0:
        val_size = 1  # Ensure at least 1 validation batch
    test_size = dataset_batches - train_size - val_size
    if test_size <= 0:
        test_size = 1 # Ensure at least 1 test batch

    # Split batches mathematically
    train_ds = full_dataset.take(train_size)
    val_and_test_ds = full_dataset.skip(train_size)
    val_ds = val_and_test_ds.take(val_size)
    test_ds = val_and_test_ds.skip(val_size)

    print(f"[Pipeline] Splits -> Train: {len(train_ds)} batches, Val: {len(val_ds)} batches, Test: {len(test_ds)} batches")

    # 3. Optimize datasets for performance
    AUTOTUNE = tf.data.AUTOTUNE
    train_ds = train_ds.cache().prefetch(buffer_size=AUTOTUNE)
    val_ds = val_ds.cache().prefetch(buffer_size=AUTOTUNE)
    test_ds = test_ds.cache().prefetch(buffer_size=AUTOTUNE)

    # 4. Data Augmentation Layers
    print("[Pipeline] Configuring Data Augmentation...")
    data_augmentation = tf.keras.Sequential([
        layers.RandomFlip("horizontal_and_vertical"),
        layers.RandomRotation(0.2),
        layers.RandomZoom(0.2),
        layers.RandomContrast(0.2)
    ])

    # 5. Build Transfer Learning Model with EfficientNetB0
    print("[Pipeline] Fetching pre-trained EfficientNetB0 base...")
    base_model = tf.keras.applications.EfficientNetB0(
        input_shape=(224, 224, 3),
        include_top=False,
        weights='imagenet'
    )
    
    # Freeze the pre-trained base model weights
    base_model.trainable = False

    # Define full model inputs and layers
    inputs = layers.Input(shape=(224, 224, 3))
    x = data_augmentation(inputs)
    # EfficientNet has a built-in Rescaling layer [0, 255] -> normal values
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.BatchNormalization()(x)
    x = layers.Dense(128, activation='relu')(x)  # Reduced layer nodes for quick CPU optimization
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(num_classes, activation='softmax')(x)

    model = models.Model(inputs, outputs)

    # Compile the model
    print("[Pipeline] Compiling model...")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.0001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    model.summary()

    # 6. Setup training Callbacks
    model_save_path = os.path.join(MODEL_DIR, "disease_model.keras")
    callbacks = [
        EarlyStopping(monitor='val_loss', patience=4, restore_best_weights=True),
        ModelCheckpoint(filepath=model_save_path, monitor='val_loss', save_best_only=True)
    ]

    # 7. Model Training Loop
    print("[Pipeline] Starting training loop for 20 epochs...")
    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=20,
        callbacks=callbacks
    )
    print(f"[Pipeline] Model training complete! Saved best model weights to {model_save_path}")

    # 8. Generate and save training graphs
    print("[Pipeline] Plotting accuracy and loss curves...")
    acc = history.history.get('accuracy', [])
    val_acc = history.history.get('val_accuracy', [])
    loss = history.history.get('loss', [])
    val_loss = history.history.get('val_loss', [])
    epochs_range = range(len(acc))

    # Save Accuracy Graph
    plt.figure(figsize=(6, 4))
    plt.plot(epochs_range, acc, label='Training Accuracy', color='#10b981', linewidth=2)
    plt.plot(epochs_range, val_acc, label='Validation Accuracy', color='#06b6d4', linewidth=2)
    plt.title('Accuracy Curves')
    plt.xlabel('Epochs')
    plt.ylabel('Accuracy')
    plt.legend(loc='lower right')
    plt.grid(True, linestyle='--', alpha=0.5)
    plt.tight_layout()
    plt.savefig(os.path.join(RESULTS_DIR, "accuracy.png"))
    plt.close()

    # Save Loss Graph
    plt.figure(figsize=(6, 4))
    plt.plot(epochs_range, loss, label='Training Loss', color='#f43f5e', linewidth=2)
    plt.plot(epochs_range, val_loss, label='Validation Loss', color='#f59e0b', linewidth=2)
    plt.title('Loss Curves')
    plt.xlabel('Epochs')
    plt.ylabel('Loss')
    plt.legend(loc='upper right')
    plt.grid(True, linestyle='--', alpha=0.5)
    plt.tight_layout()
    plt.savefig(os.path.join(RESULTS_DIR, "loss.png"))
    plt.close()

    # Save Combined Metrics Graph
    plt.figure(figsize=(12, 5))
    plt.subplot(1, 2, 1)
    plt.plot(epochs_range, acc, label='Train Acc', color='#10b981')
    plt.plot(epochs_range, val_acc, label='Val Acc', color='#06b6d4')
    plt.title('Accuracy')
    plt.legend()
    plt.grid(True)
    
    plt.subplot(1, 2, 2)
    plt.plot(epochs_range, loss, label='Train Loss', color='#f43f5e')
    plt.plot(epochs_range, val_loss, label='Val Loss', color='#f59e0b')
    plt.title('Loss')
    plt.legend()
    plt.grid(True)
    
    plt.tight_layout()
    plt.savefig(os.path.join(RESULTS_DIR, "metrics_combined.png"))
    plt.close()
    print(f"[Pipeline] Metric plots saved to {RESULTS_DIR}")

    # 9. Evaluate model on Test Dataset
    print("[Pipeline] Loading best saved model for evaluation...")
    best_model = tf.keras.models.load_model(model_save_path)
    
    print("[Pipeline] Running evaluation on test set...")
    test_loss, test_accuracy = best_model.evaluate(test_ds, verbose=1)
    
    # Build ground truths and predictions arrays
    y_true = []
    y_pred = []
    
    for x_batch, y_batch in test_ds:
        preds = best_model.predict(x_batch, verbose=0)
        y_true.extend(np.argmax(y_batch.numpy(), axis=1))
        y_pred.extend(np.argmax(preds, axis=1))
        
    y_true = np.array(y_true)
    y_pred = np.array(y_pred)
    
    # Calculate precision, recall, and F1
    precision, recall, f1, _ = precision_recall_fscore_support(y_true, y_pred, average='weighted', zero_division=0)
    cm = confusion_matrix(y_true, y_pred)
    
    print("\n" + "="*50)
    print("TEST DATASET EVALUATION REPORT")
    print("="*50)
    print(f"Test Accuracy : {test_accuracy * 100:.2f}%")
    print(f"Precision     : {precision:.4f}")
    print(f"Recall        : {recall:.4f}")
    print(f"F1 Score      : {f1:.4f}")
    print("\nConfusion Matrix:")
    print(cm)
    print("="*50)

    # Save evaluation metrics file
    eval_report_path = os.path.join(RESULTS_DIR, "evaluation_report.txt")
    with open(eval_report_path, "w") as f:
        f.write("="*50 + "\n")
        f.write("TEST DATASET EVALUATION REPORT\n")
        f.write("="*50 + "\n")
        f.write(f"Test Loss     : {test_loss:.4f}\n")
        f.write(f"Test Accuracy : {test_accuracy * 100:.2f}%\n")
        f.write(f"Precision     : {precision:.4f}\n")
        f.write(f"Recall        : {recall:.4f}\n")
        f.write(f"F1 Score      : {f1:.4f}\n\n")
        f.write("Confusion Matrix:\n")
        f.write(np.array2string(cm) + "\n\n")
        f.write("Classification Report:\n")
        f.write(classification_report(y_true, y_pred, target_names=class_names, zero_division=0))
        
    print(f"[Pipeline] Saved metrics log to {eval_report_path}")

    # 10. Clean up temporary subset folder
    print("[Pipeline] Cleaning up temporary training folder...")
    try:
        shutil.rmtree(train_source_dir)
        print("[Pipeline] Temporary training subset directory deleted.")
    except Exception as cleanup_err:
        print(f"[Warning] Failed to delete temporary folder: {cleanup_err}")

if __name__ == '__main__':
    run_training_pipeline()
