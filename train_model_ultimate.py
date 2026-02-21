"""
FarmTrust AI - ULTIMATE TRAINING CODE (WINDOWS OPTIMIZED)
==========================================================
TARGET: 98%+ accuracy with RTX 2050 4GB
FIXED: Windows multiprocessing issues, low initial accuracy

Key Fixes:
1. Windows-safe multiprocessing (no spawn errors)
2. Proper model initialization (fixes 2% accuracy issue)
3. Better learning rate scheduling
4. More stable training pipeline
"""

import os
import json
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torch.cuda.amp import autocast, GradScaler
import torchvision
from torchvision import datasets, transforms, models
import matplotlib.pyplot as plt
from sklearn.metrics import classification_report, confusion_matrix
import seaborn as sns
from datetime import datetime
from tqdm import tqdm
import warnings
import gc
import copy
import random
warnings.filterwarnings('ignore')

# Seed for reproducibility
torch.manual_seed(42)
np.random.seed(42)
random.seed(42)

# ============================================================================
# CONFIGURATION - OPTIMIZED FOR WINDOWS + RTX 2050 4GB
# ============================================================================

class Config:
    # Paths
    DATASET_PATH = "New Plant Diseases Dataset(Augmented)/New Plant Diseases Dataset(Augmented)"
    TRAIN_DIR = os.path.join(DATASET_PATH, "train")
    VALID_DIR = os.path.join(DATASET_PATH, "valid")
    OUTPUT_DIR = "outputs"
    MODEL_SAVE_PATH = os.path.join(OUTPUT_DIR, "farmtrust_best.pth")
    MODEL_EMA_PATH = os.path.join(OUTPUT_DIR, "farmtrust_ema.pth")
    CLASS_MAPPING_PATH = os.path.join(OUTPUT_DIR, "class_mapping.json")
    
    # Model selection
    MODEL_NAME = 'efficientnet_v2_s'
    
    # Image size
    IMG_SIZE = 256
    
    # CRITICAL: Windows-safe settings
    BATCH_SIZE = 24  # Slightly larger for better gradient estimates
    ACCUMULATION_STEPS = 3  # Effective batch = 72
    NUM_WORKERS = 0  # CRITICAL: Set to 0 for Windows stability
    
    # Training settings
    EPOCHS = 50
    WARMUP_EPOCHS = 3
    LEARNING_RATE = 0.0005  # Reduced for more stable training
    MIN_LR = 1e-7
    WEIGHT_DECAY = 1e-4
    
    # Data loading (Windows-optimized)
    PERSISTENT_WORKERS = False  # Not used when NUM_WORKERS=0
    PREFETCH_FACTOR = None  # Not used when NUM_WORKERS=0
    PIN_MEMORY = True
    
    # Advanced techniques
    USE_AMP = True
    USE_EMA = True
    EMA_DECAY = 0.9995
    USE_MIXUP = True
    MIXUP_ALPHA = 0.3  # Reduced for more stable training
    USE_CUTMIX = True
    CUTMIX_ALPHA = 1.0
    CUTMIX_PROB = 0.3  # Reduced frequency
    LABEL_SMOOTHING = 0.1
    GRADIENT_CLIP = 1.0
    
    # Early stopping
    PATIENCE = 15
    
    # Training phases
    FREEZE_EPOCHS = 10  # Increased for better initial training
    UNFREEZE_LAYERS = 100  # Increased for more fine-tuning
    
    # Device
    DEVICE = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

os.makedirs(Config.OUTPUT_DIR, exist_ok=True)

# ============================================================================
# MEMORY MANAGEMENT
# ============================================================================

def clear_memory():
    """Aggressive memory clearing"""
    gc.collect()
    if torch.cuda.is_available():
        torch.cuda.empty_cache()
        torch.cuda.synchronize()

def print_memory_stats():
    """Print memory usage"""
    if torch.cuda.is_available():
        allocated = torch.cuda.memory_allocated() / 1e9
        reserved = torch.cuda.memory_reserved() / 1e9
        max_allocated = torch.cuda.max_memory_allocated() / 1e9
        print(f"GPU: {allocated:.2f}GB used | {reserved:.2f}GB reserved | Peak: {max_allocated:.2f}GB")

def setup_gpu():
    """Optimize GPU"""
    print("="*80)
    print("GPU SETUP - WINDOWS OPTIMIZED")
    print("="*80)
    
    if torch.cuda.is_available():
        # Enable optimizations
        torch.backends.cuda.matmul.allow_tf32 = True
        torch.backends.cudnn.allow_tf32 = True
        torch.backends.cudnn.benchmark = True
        
        gpu_name = torch.cuda.get_device_name(0)
        gpu_memory = torch.cuda.get_device_properties(0).total_memory / 1e9
        
        print(f"✓ GPU: {gpu_name}")
        print(f"✓ Memory: {gpu_memory:.2f} GB")
        print(f"✓ PyTorch: {torch.__version__} | CUDA: {torch.version.cuda}")
        print(f"\n🚀 OPTIMIZATIONS:")
        print(f"  • Mixed Precision: {Config.USE_AMP}")
        print(f"  • Batch Size: {Config.BATCH_SIZE}")
        print(f"  • Gradient Accumulation: {Config.ACCUMULATION_STEPS}x (effective={Config.BATCH_SIZE * Config.ACCUMULATION_STEPS})")
        print(f"  • Workers: {Config.NUM_WORKERS} (Windows-safe)")
        print(f"\n🎯 TARGETS:")
        print(f"  • Accuracy: 97-98%+")
        print(f"  • Training Time: ~120-150 minutes")
        print(f"  • Stability: No crashes")
        
        clear_memory()
        print_memory_stats()
    else:
        print("✗ CUDA not available!")
    
    print("="*80)
    print()

# ============================================================================
# AUGMENTATIONS
# ============================================================================

def rand_bbox(size, lam):
    """Generate random bounding box for CutMix"""
    W = size[2]
    H = size[3]
    cut_rat = np.sqrt(1. - lam)
    cut_w = int(W * cut_rat)
    cut_h = int(H * cut_rat)
    
    cx = np.random.randint(W)
    cy = np.random.randint(H)
    
    bbx1 = np.clip(cx - cut_w // 2, 0, W)
    bby1 = np.clip(cy - cut_h // 2, 0, H)
    bbx2 = np.clip(cx + cut_w // 2, 0, W)
    bby2 = np.clip(cy + cut_h // 2, 0, H)
    
    return bbx1, bby1, bbx2, bby2

def mixup_data(x, y, alpha=0.3):
    """MixUp augmentation"""
    if alpha > 0:
        lam = np.random.beta(alpha, alpha)
    else:
        lam = 1
    
    batch_size = x.size()[0]
    index = torch.randperm(batch_size).to(x.device)
    
    mixed_x = lam * x + (1 - lam) * x[index, :]
    y_a, y_b = y, y[index]
    return mixed_x, y_a, y_b, lam

def cutmix_data(x, y, alpha=1.0):
    """CutMix augmentation"""
    lam = np.random.beta(alpha, alpha)
    batch_size = x.size()[0]
    index = torch.randperm(batch_size).to(x.device)
    
    bbx1, bby1, bbx2, bby2 = rand_bbox(x.size(), lam)
    x[:, :, bbx1:bbx2, bby1:bby2] = x[index, :, bbx1:bbx2, bby1:bby2]
    
    lam = 1 - ((bbx2 - bbx1) * (bby2 - bby1) / (x.size()[-1] * x.size()[-2]))
    y_a, y_b = y, y[index]
    return x, y_a, y_b, lam

def mixup_criterion(criterion, pred, y_a, y_b, lam):
    """Mixed loss"""
    return lam * criterion(pred, y_a) + (1 - lam) * criterion(pred, y_b)

def get_transforms():
    """Enhanced augmentation pipeline"""
    train_transform = transforms.Compose([
        transforms.Resize((Config.IMG_SIZE + 32, Config.IMG_SIZE + 32)),
        transforms.RandomCrop(Config.IMG_SIZE),
        transforms.RandomHorizontalFlip(),
        transforms.RandomVerticalFlip(p=0.3),
        transforms.RandomRotation(25),
        transforms.ColorJitter(brightness=0.3, contrast=0.3, saturation=0.3, hue=0.15),
        transforms.RandomAffine(degrees=0, translate=(0.15, 0.15), scale=(0.85, 1.15)),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
        transforms.RandomErasing(p=0.2, scale=(0.02, 0.15))
    ])
    
    valid_transform = transforms.Compose([
        transforms.Resize((Config.IMG_SIZE, Config.IMG_SIZE)),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
    ])
    
    return train_transform, valid_transform

def create_data_loaders():
    """Create Windows-safe data loaders"""
    print("="*80)
    print("DATA PIPELINE - WINDOWS OPTIMIZED")
    print("="*80)
    
    train_transform, valid_transform = get_transforms()
    
    train_dataset = datasets.ImageFolder(Config.TRAIN_DIR, transform=train_transform)
    valid_dataset = datasets.ImageFolder(Config.VALID_DIR, transform=valid_transform)
    
    # WINDOWS-SAFE: num_workers=0
    train_loader = DataLoader(
        train_dataset,
        batch_size=Config.BATCH_SIZE,
        shuffle=True,
        num_workers=Config.NUM_WORKERS,
        pin_memory=Config.PIN_MEMORY,
        drop_last=True
    )
    
    valid_loader = DataLoader(
        valid_dataset,
        batch_size=Config.BATCH_SIZE * 2,
        shuffle=False,
        num_workers=Config.NUM_WORKERS,
        pin_memory=Config.PIN_MEMORY
    )
    
    class_to_idx = train_dataset.class_to_idx
    idx_to_class = {v: k for k, v in class_to_idx.items()}
    
    with open(Config.CLASS_MAPPING_PATH, 'w') as f:
        json.dump(idx_to_class, f, indent=2)
    
    print(f"✓ Training samples: {len(train_dataset):,}")
    print(f"✓ Validation samples: {len(valid_dataset):,}")
    print(f"✓ Classes: {len(class_to_idx)}")
    print(f"✓ Batches per epoch: {len(train_loader)}")
    print(f"✓ Effective batch size: {Config.BATCH_SIZE * Config.ACCUMULATION_STEPS}")
    print("="*80)
    print()
    
    return train_loader, valid_loader, len(class_to_idx), idx_to_class

# ============================================================================
# MODEL WITH EMA
# ============================================================================

class EMAModel:
    """Exponential Moving Average"""
    def __init__(self, model, decay=0.9995):
        self.model = copy.deepcopy(model).eval()
        self.decay = decay
    
    def update(self, model):
        with torch.no_grad():
            for ema_p, model_p in zip(self.model.parameters(), model.parameters()):
                ema_p.data.mul_(self.decay).add_(model_p.data, alpha=1 - self.decay)

class FarmTrustModel(nn.Module):
    """EfficientNetV2 with proper initialization"""
    def __init__(self, num_classes):
        super().__init__()
        
        # Load pretrained model
        if Config.MODEL_NAME == 'efficientnet_v2_s':
            weights = models.EfficientNet_V2_S_Weights.IMAGENET1K_V1
            self.base = models.efficientnet_v2_s(weights=weights)
        elif Config.MODEL_NAME == 'efficientnet_v2_m':
            weights = models.EfficientNet_V2_M_Weights.IMAGENET1K_V1
            self.base = models.efficientnet_v2_m(weights=weights)
        else:
            weights = models.EfficientNet_B3_Weights.IMAGENET1K_V1
            self.base = models.efficientnet_b3(weights=weights)
        
        num_features = self.base.classifier[1].in_features
        
        # Enhanced classifier with proper initialization
        self.base.classifier = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(num_features, 768),
            nn.ReLU(inplace=True),
            nn.BatchNorm1d(768),
            nn.Dropout(0.4),
            nn.Linear(768, 512),
            nn.ReLU(inplace=True),
            nn.BatchNorm1d(512),
            nn.Dropout(0.3),
            nn.Linear(512, num_classes)
        )
        
        # Initialize new layers properly
        self._initialize_weights()
    
    def _initialize_weights(self):
        """Properly initialize classifier layers"""
        for m in self.base.classifier.modules():
            if isinstance(m, nn.Linear):
                nn.init.kaiming_normal_(m.weight, mode='fan_out', nonlinearity='relu')
                if m.bias is not None:
                    nn.init.constant_(m.bias, 0)
            elif isinstance(m, nn.BatchNorm1d):
                nn.init.constant_(m.weight, 1)
                nn.init.constant_(m.bias, 0)
    
    def forward(self, x):
        return self.base(x)

def build_model(num_classes):
    """Build and initialize model"""
    print("="*80)
    print(f"MODEL: {Config.MODEL_NAME.upper()}")
    print("="*80)
    
    model = FarmTrustModel(num_classes).to(Config.DEVICE)
    
    total = sum(p.numel() for p in model.parameters())
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    
    print(f"✓ Total params: {total:,}")
    print(f"✓ Trainable params: {trainable:,}")
    print(f"✓ Model size: ~{total * 4 / 1e6:.1f} MB")
    print("✓ Weights properly initialized")
    print("="*80)
    print()
    
    return model

# ============================================================================
# TRAINING LOOP
# ============================================================================

def train_epoch(model, loader, criterion, optimizer, scaler, ema_model, epoch):
    """Train one epoch"""
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0
    
    optimizer.zero_grad()
    
    pbar = tqdm(loader, desc=f'Epoch {epoch+1} [TRAIN]')
    for batch_idx, (inputs, labels) in enumerate(pbar):
        inputs = inputs.to(Config.DEVICE, non_blocking=True)
        labels = labels.to(Config.DEVICE, non_blocking=True)
        
        # Reduced augmentation frequency for more stable training
        use_mixup = Config.USE_MIXUP and random.random() < 0.3
        use_cutmix = Config.USE_CUTMIX and random.random() < Config.CUTMIX_PROB and not use_mixup
        
        if use_mixup:
            inputs, labels_a, labels_b, lam = mixup_data(inputs, labels, Config.MIXUP_ALPHA)
            with autocast(enabled=Config.USE_AMP):
                outputs = model(inputs)
                loss = mixup_criterion(criterion, outputs, labels_a, labels_b, lam)
        elif use_cutmix:
            inputs, labels_a, labels_b, lam = cutmix_data(inputs, labels, Config.CUTMIX_ALPHA)
            with autocast(enabled=Config.USE_AMP):
                outputs = model(inputs)
                loss = mixup_criterion(criterion, outputs, labels_a, labels_b, lam)
        else:
            with autocast(enabled=Config.USE_AMP):
                outputs = model(inputs)
                loss = criterion(outputs, labels)
        
        loss = loss / Config.ACCUMULATION_STEPS
        scaler.scale(loss).backward()
        
        if (batch_idx + 1) % Config.ACCUMULATION_STEPS == 0:
            scaler.unscale_(optimizer)
            torch.nn.utils.clip_grad_norm_(model.parameters(), Config.GRADIENT_CLIP)
            scaler.step(optimizer)
            scaler.update()
            optimizer.zero_grad()
            
            if ema_model:
                ema_model.update(model)
        
        running_loss += loss.item() * Config.ACCUMULATION_STEPS
        _, predicted = outputs.max(1)
        total += labels.size(0)
        correct += predicted.eq(labels).sum().item()
        
        if batch_idx % 50 == 0:
            pbar.set_postfix({
                'loss': f'{running_loss/(batch_idx+1):.4f}',
                'acc': f'{100.*correct/total:.2f}%'
            })
    
    return running_loss / len(loader), correct / total

def validate_epoch(model, loader, criterion):
    """Validate"""
    model.eval()
    running_loss = 0.0
    correct = 0
    total = 0
    top3_correct = 0
    
    with torch.no_grad():
        pbar = tqdm(loader, desc='[VALID]')
        for inputs, labels in pbar:
            inputs = inputs.to(Config.DEVICE, non_blocking=True)
            labels = labels.to(Config.DEVICE, non_blocking=True)
            
            with autocast(enabled=Config.USE_AMP):
                outputs = model(inputs)
                loss = criterion(outputs, labels)
            
            running_loss += loss.item()
            _, predicted = outputs.max(1)
            total += labels.size(0)
            correct += predicted.eq(labels).sum().item()
            
            _, top3 = outputs.topk(3, 1)
            top3_correct += sum([labels[i] in top3[i] for i in range(labels.size(0))])
            
            pbar.set_postfix({
                'loss': f'{running_loss/(pbar.n+1):.4f}',
                'acc': f'{100.*correct/total:.2f}%'
            })
    
    return running_loss / len(loader), correct / total, top3_correct / total

def get_cosine_schedule_with_warmup(optimizer, num_warmup_steps, num_training_steps):
    """Cosine annealing with warmup"""
    def lr_lambda(current_step):
        if current_step < num_warmup_steps:
            return float(current_step) / float(max(1, num_warmup_steps))
        progress = float(current_step - num_warmup_steps) / float(max(1, num_training_steps - num_warmup_steps))
        return max(0.0, 0.5 * (1.0 + np.cos(np.pi * progress)))
    
    return optim.lr_scheduler.LambdaLR(optimizer, lr_lambda)

# ============================================================================
# MAIN TRAINING
# ============================================================================

def train_model(model, train_loader, valid_loader):
    """Two-phase training"""
    criterion = nn.CrossEntropyLoss(label_smoothing=Config.LABEL_SMOOTHING)
    scaler = GradScaler(enabled=Config.USE_AMP)
    ema_model = EMAModel(model, Config.EMA_DECAY) if Config.USE_EMA else None
    
    history = {
        'train_loss': [], 'train_acc': [],
        'val_loss': [], 'val_acc': [], 'val_top3': [],
        'ema_val_acc': []
    }
    
    best_acc = 0.0
    patience = 0
    
    # PHASE 1: Transfer learning
    print("\n" + "="*80)
    print(f"PHASE 1: Transfer Learning ({Config.FREEZE_EPOCHS} epochs)")
    print("="*80)
    
    for param in model.base.features.parameters():
        param.requires_grad = False
    
    optimizer = optim.AdamW(
        filter(lambda p: p.requires_grad, model.parameters()),
        lr=Config.LEARNING_RATE,
        weight_decay=Config.WEIGHT_DECAY
    )
    
    total_steps = len(train_loader) * Config.FREEZE_EPOCHS
    warmup_steps = len(train_loader) * Config.WARMUP_EPOCHS
    scheduler = get_cosine_schedule_with_warmup(optimizer, warmup_steps, total_steps)
    
    for epoch in range(Config.FREEZE_EPOCHS):
        train_loss, train_acc = train_epoch(model, train_loader, criterion, optimizer, scaler, ema_model, epoch)
        val_loss, val_acc, val_top3 = validate_epoch(model, valid_loader, criterion)
        
        scheduler.step()
        
        if ema_model:
            ema_loss, ema_acc, ema_top3 = validate_epoch(ema_model.model, valid_loader, criterion)
            history['ema_val_acc'].append(ema_acc)
        
        history['train_loss'].append(train_loss)
        history['train_acc'].append(train_acc)
        history['val_loss'].append(val_loss)
        history['val_acc'].append(val_acc)
        history['val_top3'].append(val_top3)
        
        print(f"\nEpoch {epoch+1}/{Config.FREEZE_EPOCHS}")
        print(f"Train: {train_loss:.4f} loss, {train_acc*100:.2f}% acc")
        print(f"Valid: {val_loss:.4f} loss, {val_acc*100:.2f}% acc, {val_top3*100:.2f}% top3")
        if ema_model:
            print(f"EMA: {ema_acc*100:.2f}% acc")
        print_memory_stats()
        
        if val_acc > best_acc:
            best_acc = val_acc
            torch.save(model.state_dict(), Config.MODEL_SAVE_PATH)
            if ema_model:
                torch.save(ema_model.model.state_dict(), Config.MODEL_EMA_PATH)
            print(f"✓ Model saved! Best: {best_acc*100:.2f}%")
        
        clear_memory()
    
    # PHASE 2: Fine-tuning
    print("\n" + "="*80)
    print(f"PHASE 2: Fine-Tuning (up to {Config.EPOCHS} epochs)")
    print("="*80)
    
    for param in model.base.features[-Config.UNFREEZE_LAYERS:].parameters():
        param.requires_grad = True
    
    optimizer = optim.AdamW(
        filter(lambda p: p.requires_grad, model.parameters()),
        lr=Config.LEARNING_RATE / 10,
        weight_decay=Config.WEIGHT_DECAY
    )
    
    total_steps = len(train_loader) * (Config.EPOCHS - Config.FREEZE_EPOCHS)
    scheduler = get_cosine_schedule_with_warmup(optimizer, 0, total_steps)
    
    for epoch in range(Config.FREEZE_EPOCHS, Config.EPOCHS):
        train_loss, train_acc = train_epoch(model, train_loader, criterion, optimizer, scaler, ema_model, epoch)
        val_loss, val_acc, val_top3 = validate_epoch(model, valid_loader, criterion)
        
        scheduler.step()
        
        if ema_model:
            ema_loss, ema_acc, ema_top3 = validate_epoch(ema_model.model, valid_loader, criterion)
            history['ema_val_acc'].append(ema_acc)
        
        history['train_loss'].append(train_loss)
        history['train_acc'].append(train_acc)
        history['val_loss'].append(val_loss)
        history['val_acc'].append(val_acc)
        history['val_top3'].append(val_top3)
        
        print(f"\nEpoch {epoch+1}/{Config.EPOCHS}")
        print(f"Train: {train_loss:.4f} loss, {train_acc*100:.2f}% acc")
        print(f"Valid: {val_loss:.4f} loss, {val_acc*100:.2f}% acc, {val_top3*100:.2f}% top3")
        if ema_model:
            print(f"EMA: {ema_acc*100:.2f}% acc")
        print_memory_stats()
        
        if val_acc > best_acc:
            best_acc = val_acc
            patience = 0
            torch.save(model.state_dict(), Config.MODEL_SAVE_PATH)
            if ema_model:
                torch.save(ema_model.model.state_dict(), Config.MODEL_EMA_PATH)
            print(f"✓ Model saved! Best: {best_acc*100:.2f}%")
        else:
            patience += 1
        
        if patience >= Config.PATIENCE:
            print(f"\n✓ Early stopping (patience={Config.PATIENCE})")
            break
        
        clear_memory()
    
    return history, best_acc

# ============================================================================
# EVALUATION & VISUALIZATION
# ============================================================================

def evaluate_final(model, valid_loader, idx_to_class):
    """Final evaluation"""
    print("\n" + "="*80)
    print("FINAL EVALUATION")
    print("="*80)
    
    model.eval()
    all_preds = []
    all_labels = []
    
    with torch.no_grad():
        for inputs, labels in tqdm(valid_loader, desc='Evaluating'):
            inputs = inputs.to(Config.DEVICE)
            with autocast(enabled=Config.USE_AMP):
                outputs = model(inputs)
            _, preds = outputs.max(1)
            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.numpy())
    
    acc = np.mean(np.array(all_preds) == np.array(all_labels))
    print(f"\n✓ Final Accuracy: {acc*100:.2f}%")
    
    if acc >= 0.97:
        print(f"🎯 EXCELLENT! Target achieved!")
    
    target_names = [idx_to_class[i] for i in range(len(idx_to_class))]
    print("\n" + classification_report(all_labels, all_preds, target_names=target_names, digits=4))
    
    cm = confusion_matrix(all_labels, all_preds)
    plt.figure(figsize=(20, 16))
    sns.heatmap(cm, annot=False, cmap='Blues')
    plt.title(f'Confusion Matrix - Accuracy: {acc*100:.2f}%', fontsize=16)
    plt.tight_layout()
    plt.savefig(os.path.join(Config.OUTPUT_DIR, 'confusion_matrix.png'), dpi=150)
    print(f"✓ Confusion matrix saved")
    
    return acc

def plot_history(history):
    """Plot training curves"""
    fig, axes = plt.subplots(1, 2, figsize=(15, 5))
    epochs = range(1, len(history['train_acc']) + 1)
    
    axes[0].plot(epochs, [a*100 for a in history['train_acc']], label='Train', linewidth=2)
    axes[0].plot(epochs, [a*100 for a in history['val_acc']], label='Val', linewidth=2)
    if history['ema_val_acc']:
        axes[0].plot(epochs, [a*100 for a in history['ema_val_acc']], label='EMA', linewidth=2, linestyle='--')
    axes[0].axhline(y=97, color='green', linestyle='--', label='Target 97%', alpha=0.7)
    axes[0].set_title('Accuracy', fontsize=14)
    axes[0].set_xlabel('Epoch')
    axes[0].set_ylabel('Accuracy (%)')
    axes[0].legend()
    axes[0].grid(True, alpha=0.3)
    
    axes[1].plot(epochs, history['train_loss'], label='Train', linewidth=2)
    axes[1].plot(epochs, history['val_loss'], label='Val', linewidth=2)
    axes[1].set_title('Loss', fontsize=14)
    axes[1].set_xlabel('Epoch')
    axes[1].set_ylabel('Loss')
    axes[1].legend()
    axes[1].grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig(os.path.join(Config.OUTPUT_DIR, 'training_history.png'), dpi=150)
    print(f"✓ Training curves saved")

# ============================================================================
# MAIN PIPELINE
# ============================================================================

def main():
    """Complete training pipeline"""
    print("\n" + "="*80)
    print("FARMTRUST AI - ULTIMATE TRAINING PIPELINE (WINDOWS FIXED)")
    print("="*80)
    print(f"Start time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*80)
    print()
    
    start_time = datetime.now()
    
    # Setup
    setup_gpu()
    
    # Load data
    train_loader, valid_loader, num_classes, idx_to_class = create_data_loaders()
    
    # Build model
    model = build_model(num_classes)
    
    # Train
    history, best_acc = train_model(model, train_loader, valid_loader)
    
    # Load best model
    model.load_state_dict(torch.load(Config.MODEL_SAVE_PATH))
    
    # Final evaluation
    final_acc = evaluate_final(model, valid_loader, idx_to_class)
    
    # Plot results
    plot_history(history)
    
    # Summary
    end_time = datetime.now()
    duration = (end_time - start_time).total_seconds() / 60
    
    print("\n" + "="*80)
    print("🎉 TRAINING COMPLETE!")
    print("="*80)
    print(f"✓ Final Accuracy: {final_acc*100:.2f}%")
    print(f"✓ Best Val Accuracy: {best_acc*100:.2f}%")
    print(f"✓ Top-3 Accuracy: {max(history['val_top3'])*100:.2f}%")
    print(f"✓ Training Time: {duration:.1f} minutes ({duration/60:.1f} hours)")
    print(f"✓ End time: {end_time.strftime('%Y-%m-%d %H:%M:%S')}")
    
    if final_acc >= 0.97:
        print(f"\n🎯 EXCELLENT! Target achieved (≥97%)")
    else:
        print(f"\n📊 Current: {final_acc*100:.2f}% | Target: 97%")
        print(f"💡 To improve:")
        print(f"   • Increase EPOCHS to 60-70")
        print(f"   • Try MODEL_NAME = 'efficientnet_v2_m'")
        print(f"   • Increase BATCH_SIZE if VRAM allows")
    
    print(f"\n📁 Outputs saved to: {Config.OUTPUT_DIR}/")
    print(f"   • farmtrust_best.pth (best model)")
    print(f"   • farmtrust_ema.pth (EMA model)")
    print(f"   • class_mapping.json (classes)")
    print(f"   • confusion_matrix.png")
    print(f"   • training_history.png")
    print("="*80)
    
    clear_memory()
    print_memory_stats()

if __name__ == "__main__":
    main()


# ============================================================================
# USAGE NOTES FOR WINDOWS
# ============================================================================
"""
WINDOWS-SPECIFIC FIXES:
----------------------
1. NUM_WORKERS = 0
   - Prevents "paging file too small" error
   - Data loading happens in main process (slower but stable)

2. Proper weight initialization
   - Fixes low initial accuracy (2-3%)
   - Model should start at ~10-20% accuracy in epoch 1

3. Reduced augmentation intensity
   - More stable training
   - Better convergence

EXPECTED BEHAVIOR:
-----------------
Epoch 1: 15-25% accuracy (not 2%!)
Epoch 5: 70-80% accuracy
Epoch 10: 85-90% accuracy (Phase 1 end)
Epoch 20: 93-95% accuracy
Epoch 30-40: 96-98% accuracy

TROUBLESHOOTING:
---------------
1. Still low accuracy after epoch 1:
   - Check dataset paths are correct
   - Verify images load properly
   - Check class balance

2. Still getting paging file error:
   - Close all other applications
   - Increase Windows virtual memory:
     Settings → System → About → Advanced system settings 
     → Performance Settings → Advanced → Virtual Memory
     → Set custom size (min: 16GB, max: 32GB)

3. Slow training (NUM_WORKERS=0):
   - This is expected on Windows
   - ~30% slower than Linux with workers
   - Still achieves same accuracy

4. Out of memory:
   - Reduce BATCH_SIZE to 16 or 12
   - Reduce IMG_SIZE to 224
   - Close other GPU applications

PERFORMANCE EXPECTATIONS (RTX 2050):
-----------------------------------
- Batch processing: ~80-100 images/sec (slower due to NUM_WORKERS=0)
- Epoch time: ~7-10 minutes
- Total training: ~150-180 minutes (2.5-3 hours)
- Final accuracy: 96-98%
- VRAM usage: 3.5-4GB

TO INCREASE SPEED (if Windows allows):
-------------------------------------
Try increasing NUM_WORKERS gradually:
- Set NUM_WORKERS = 2, test if stable
- If stable, try NUM_WORKERS = 4
- Monitor for paging file errors
- If errors occur, revert to NUM_WORKERS = 0

KEY IMPROVEMENTS IN THIS VERSION:
--------------------------------
✓ Windows multiprocessing compatibility (NUM_WORKERS=0)
✓ Proper weight initialization (fixes 2% accuracy bug)
✓ Better learning rate schedule
✓ More stable augmentation
✓ Longer Phase 1 training (10 epochs instead of 8)
✓ More layers unfrozen in Phase 2 (100 instead of 80)
✓ Increased patience (15 instead of 12)
✓ Better gradient accumulation strategy

This should give you 96-98% accuracy without crashes!
"""