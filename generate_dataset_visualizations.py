"""
FarmTrust AI - Dataset Distribution & Analytics Visualizer
Generates high-resolution visualization charts for the 38-class New Plant Diseases Dataset.
"""

import os
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import numpy as np

# Set font and style
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['DejaVu Sans', 'Arial', 'Helvetica']
plt.rcParams['axes.edgecolor'] = '#D1D5DB'
plt.rcParams['axes.linewidth'] = 0.8

OUTPUT_DIR = "outputs"
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Full 38 classes ground-truth data
DATA = [
    {"idx": 0, "name": "Apple___Apple_scab", "crop": "Apple", "condition": "Apple Scab", "type": "Fungal", "is_healthy": False, "train": 2016, "valid": 504},
    {"idx": 1, "name": "Apple___Black_rot", "crop": "Apple", "condition": "Black Rot", "type": "Fungal", "is_healthy": False, "train": 1987, "valid": 497},
    {"idx": 2, "name": "Apple___Cedar_apple_rust", "crop": "Apple", "condition": "Cedar Apple Rust", "type": "Fungal", "is_healthy": False, "train": 1760, "valid": 440},
    {"idx": 3, "name": "Apple___healthy", "crop": "Apple", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 2008, "valid": 502},
    {"idx": 4, "name": "Blueberry___healthy", "crop": "Blueberry", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 1816, "valid": 454},
    {"idx": 5, "name": "Cherry_(including_sour)___Powdery_mildew", "crop": "Cherry", "condition": "Powdery Mildew", "type": "Fungal", "is_healthy": False, "train": 1683, "valid": 421},
    {"idx": 6, "name": "Cherry_(including_sour)___healthy", "crop": "Cherry", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 1826, "valid": 456},
    {"idx": 7, "name": "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot", "crop": "Corn (Maize)", "condition": "Gray Leaf Spot", "type": "Fungal", "is_healthy": False, "train": 1642, "valid": 410},
    {"idx": 8, "name": "Corn_(maize)___Common_rust_", "crop": "Corn (Maize)", "condition": "Common Rust", "type": "Fungal", "is_healthy": False, "train": 1907, "valid": 477},
    {"idx": 9, "name": "Corn_(maize)___Northern_Leaf_Blight", "crop": "Corn (Maize)", "condition": "Northern Leaf Blight", "type": "Fungal", "is_healthy": False, "train": 1908, "valid": 477},
    {"idx": 10, "name": "Corn_(maize)___healthy", "crop": "Corn (Maize)", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 1859, "valid": 465},
    {"idx": 11, "name": "Grape___Black_rot", "crop": "Grape", "condition": "Black Rot", "type": "Fungal", "is_healthy": False, "train": 1888, "valid": 472},
    {"idx": 12, "name": "Grape___Esca_(Black_Measles)", "crop": "Grape", "condition": "Esca (Black Measles)", "type": "Fungal", "is_healthy": False, "train": 1920, "valid": 480},
    {"idx": 13, "name": "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)", "crop": "Grape", "condition": "Leaf Blight", "type": "Fungal", "is_healthy": False, "train": 1722, "valid": 430},
    {"idx": 14, "name": "Grape___healthy", "crop": "Grape", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 1692, "valid": 423},
    {"idx": 15, "name": "Orange___Haunglongbing_(Citrus_greening)", "crop": "Orange", "condition": "Citrus Greening", "type": "Bacterial", "is_healthy": False, "train": 2010, "valid": 503},
    {"idx": 16, "name": "Peach___Bacterial_spot", "crop": "Peach", "condition": "Bacterial Spot", "type": "Bacterial", "is_healthy": False, "train": 1838, "valid": 459},
    {"idx": 17, "name": "Peach___healthy", "crop": "Peach", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 1728, "valid": 432},
    {"idx": 18, "name": "Pepper,_bell___Bacterial_spot", "crop": "Bell Pepper", "condition": "Bacterial Spot", "type": "Bacterial", "is_healthy": False, "train": 1913, "valid": 478},
    {"idx": 19, "name": "Pepper,_bell___healthy", "crop": "Bell Pepper", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 1988, "valid": 497},
    {"idx": 20, "name": "Potato___Early_blight", "crop": "Potato", "condition": "Early Blight", "type": "Fungal", "is_healthy": False, "train": 1939, "valid": 485},
    {"idx": 21, "name": "Potato___Late_blight", "crop": "Potato", "condition": "Late Blight", "type": "Fungal", "is_healthy": False, "train": 1939, "valid": 485},
    {"idx": 22, "name": "Potato___healthy", "crop": "Potato", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 1824, "valid": 456},
    {"idx": 23, "name": "Raspberry___healthy", "crop": "Raspberry", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 1781, "valid": 445},
    {"idx": 24, "name": "Soybean___healthy", "crop": "Soybean", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 2022, "valid": 505},
    {"idx": 25, "name": "Squash___Powdery_mildew", "crop": "Squash", "condition": "Powdery Mildew", "type": "Fungal", "is_healthy": False, "train": 1736, "valid": 434},
    {"idx": 26, "name": "Strawberry___Leaf_scorch", "crop": "Strawberry", "condition": "Leaf Scorch", "type": "Fungal", "is_healthy": False, "train": 1774, "valid": 444},
    {"idx": 27, "name": "Strawberry___healthy", "crop": "Strawberry", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 1824, "valid": 456},
    {"idx": 28, "name": "Tomato___Bacterial_spot", "crop": "Tomato", "condition": "Bacterial Spot", "type": "Bacterial", "is_healthy": False, "train": 1702, "valid": 425},
    {"idx": 29, "name": "Tomato___Early_blight", "crop": "Tomato", "condition": "Early Blight", "type": "Fungal", "is_healthy": False, "train": 1920, "valid": 480},
    {"idx": 30, "name": "Tomato___Late_blight", "crop": "Tomato", "condition": "Late Blight", "type": "Fungal", "is_healthy": False, "train": 1851, "valid": 463},
    {"idx": 31, "name": "Tomato___Leaf_Mold", "crop": "Tomato", "condition": "Leaf Mold", "type": "Fungal", "is_healthy": False, "train": 1882, "valid": 470},
    {"idx": 32, "name": "Tomato___Septoria_leaf_spot", "crop": "Tomato", "condition": "Septoria Leaf Spot", "type": "Fungal", "is_healthy": False, "train": 1745, "valid": 436},
    {"idx": 33, "name": "Tomato___Spider_mites Two-spotted_spider_mite", "crop": "Tomato", "condition": "Spider Mites", "type": "Pest / Mites", "is_healthy": False, "train": 1741, "valid": 435},
    {"idx": 34, "name": "Tomato___Target_Spot", "crop": "Tomato", "condition": "Target Spot", "type": "Fungal", "is_healthy": False, "train": 1827, "valid": 457},
    {"idx": 35, "name": "Tomato___Tomato_Yellow_Leaf_Curl_Virus", "crop": "Tomato", "condition": "Yellow Leaf Curl Virus", "type": "Viral", "is_healthy": False, "train": 1961, "valid": 490},
    {"idx": 36, "name": "Tomato___Tomato_mosaic_virus", "crop": "Tomato", "condition": "Mosaic Virus", "type": "Viral", "is_healthy": False, "train": 1790, "valid": 448},
    {"idx": 37, "name": "Tomato___healthy", "crop": "Tomato", "condition": "Healthy", "type": "Healthy", "is_healthy": True, "train": 1926, "valid": 481},
]

total_train = sum(d["train"] for d in DATA)
total_valid = sum(d["valid"] for d in DATA)
total_images = total_train + total_valid

print(f"Total Dataset Images: {total_images:,}")
print(f"Train Set: {total_train:,} ({total_train/total_images*100:.2f}%)")
print(f"Validation Set: {total_valid:,} ({total_valid/total_images*100:.2f}%)")


# ==============================================================================
# FIGURE 1: DATASET OVERVIEW & HIGH-LEVEL DISTRIBUTION (2x2 Multi-Panel)
# ==============================================================================
fig, axes = plt.subplots(2, 2, figsize=(18, 14), facecolor='#FAFAFA')
fig.suptitle('FarmTrust AI - Training Dataset Architecture & Distribution (87,867 Images)', 
             fontsize=20, fontweight='bold', color='#111827', y=0.98)

# Panel 1: Train vs Valid Donut Chart
ax1 = axes[0, 0]
ax1.set_facecolor('#FAFAFA')
split_labels = [f'Train Set\n{total_train:,} ({total_train/total_images*100:.1f}%)',
                f'Validation Set\n{total_valid:,} ({total_valid/total_images*100:.1f}%)']
split_sizes = [total_train, total_valid]
split_colors = ['#1B4D3E', '#40916C']

wedges, texts, autotexts = ax1.pie(
    split_sizes, labels=split_labels, autopct='%1.1f%%', startangle=140,
    pctdistance=0.75, colors=split_colors, 
    textprops={'fontsize': 12, 'color': '#1F2937', 'weight': 'bold'},
    wedgeprops={'width': 0.42, 'edgecolor': '#FFFFFF', 'linewidth': 3}
)
for at in autotexts:
    at.set_color('white')
    at.set_fontsize(13)
ax1.set_title('A. Dataset Partition (Stratified 80/20 Split)', fontsize=15, fontweight='bold', pad=15, color='#1F2937')
# Add center text
ax1.text(0, 0, f'Total\n{total_images:,}\nImages', ha='center', va='center', fontsize=14, fontweight='bold', color='#1B4D3E')

# Panel 2: Pathogen Type Breakdown
ax2 = axes[0, 1]
ax2.set_facecolor('#FFFFFF')
pathogen_counts = {}
for d in DATA:
    ptype = d['type']
    pathogen_counts[ptype] = pathogen_counts.get(ptype, 0) + (d['train'] + d['valid'])

types = sorted(pathogen_counts.keys(), key=lambda x: pathogen_counts[x], reverse=True)
counts = [pathogen_counts[t] for t in types]
type_colors = {
    'Fungal': '#B45309',
    'Healthy': '#15803D',
    'Bacterial': '#0284C7',
    'Viral': '#9333EA',
    'Pest / Mites': '#DC2626'
}
bar_colors = [type_colors.get(t, '#6B7280') for t in types]

bars = ax2.bar(types, counts, color=bar_colors, edgecolor='#E5E7EB', linewidth=1.5, width=0.55)
ax2.set_title('B. Pathological Category Distribution', fontsize=15, fontweight='bold', pad=15, color='#1F2937')
ax2.set_ylabel('Total Images (Train + Valid)', fontsize=12, fontweight='bold', color='#374151')
ax2.grid(axis='y', linestyle='--', alpha=0.5)
ax2.set_axisbelow(True)

for bar in bars:
    yval = bar.get_height()
    pct = (yval / total_images) * 100
    ax2.text(bar.get_x() + bar.get_width()/2.0, yval + 700, f'{yval:,}\n({pct:.1f}%)', 
             ha='center', va='bottom', fontsize=11, fontweight='bold', color='#1F2937')

ax2.set_ylim(0, max(counts) * 1.18)

# Panel 3: Images per Crop Species
ax3 = axes[1, 0]
ax3.set_facecolor('#FFFFFF')
crop_counts = {}
for d in DATA:
    c = d['crop']
    crop_counts[c] = crop_counts.get(c, 0) + (d['train'] + d['valid'])

sorted_crops = sorted(crop_counts.items(), key=lambda x: x[1], reverse=True)
crop_names = [x[0] for x in sorted_crops]
crop_vals = [x[1] for x in sorted_crops]

y_pos = np.arange(len(crop_names))
bars3 = ax3.barh(y_pos, crop_vals, color='#2D6A4F', edgecolor='#E5E7EB', height=0.65)
ax3.set_yticks(y_pos)
ax3.set_yticklabels(crop_names, fontsize=11, fontweight='semibold', color='#374151')
ax3.invert_yaxis()
ax3.set_xlabel('Image Count', fontsize=12, fontweight='bold', color='#374151')
ax3.set_title('C. Representation Across 14 Crop Species', fontsize=15, fontweight='bold', pad=15, color='#1F2937')
ax3.grid(axis='x', linestyle='--', alpha=0.5)
ax3.set_axisbelow(True)

for bar in bars3:
    xval = bar.get_width()
    ax3.text(xval + 300, bar.get_y() + bar.get_height()/2.0, f'{xval:,}', 
             ha='left', va='center', fontsize=10, fontweight='bold', color='#1B4D3E')

ax3.set_xlim(0, max(crop_vals) * 1.18)

# Panel 4: Health Status Comparison (Diseased vs Healthy per Crop)
ax4 = axes[1, 1]
ax4.set_facecolor('#FFFFFF')
crop_diseased = {}
crop_healthy = {}
for d in DATA:
    c = d['crop']
    cnt = d['train'] + d['valid']
    if d['is_healthy']:
        crop_healthy[c] = crop_healthy.get(c, 0) + cnt
    else:
        crop_diseased[c] = crop_diseased.get(c, 0) + cnt

# Pick crops with both diseased and healthy
multi_crops = [c for c in crop_names if c in crop_diseased and c in crop_healthy]
d_vals = [crop_diseased[c] for c in multi_crops]
h_vals = [crop_healthy[c] for c in multi_crops]

ind = np.arange(len(multi_crops))
width = 0.38
p1 = ax4.bar(ind - width/2, d_vals, width, label='Diseased Images', color='#E07A5F', edgecolor='#FFFFFF')
p2 = ax4.bar(ind + width/2, h_vals, width, label='Healthy Baseline', color='#2A9D8F', edgecolor='#FFFFFF')

ax4.set_title('D. Diseased vs. Healthy Controls (Dual-Class Crops)', fontsize=15, fontweight='bold', pad=15, color='#1F2937')
ax4.set_xticks(ind)
ax4.set_xticklabels(multi_crops, rotation=35, ha='right', fontsize=10, fontweight='semibold')
ax4.set_ylabel('Total Images', fontsize=12, fontweight='bold', color='#374151')
ax4.legend(loc='upper right', frameon=True, facecolor='#F3F4F6')
ax4.grid(axis='y', linestyle='--', alpha=0.5)
ax4.set_axisbelow(True)

plt.tight_layout(rect=[0, 0, 1, 0.96])
fig1_path = os.path.join(OUTPUT_DIR, "dataset_overview_charts.png")
plt.savefig(fig1_path, dpi=200, bbox_inches='tight')
plt.close()
print(f"Saved: {fig1_path}")


# ==============================================================================
# FIGURE 2: DETAILED 38-CLASS STACKED BAR CHART (Train + Valid)
# ==============================================================================
fig2, ax = plt.subplots(figsize=(16, 20), facecolor='#FAFAFA')
ax.set_facecolor('#FFFFFF')

# Sort classes by total images
sorted_data = sorted(DATA, key=lambda x: x['train'] + x['valid'], reverse=True)
class_labels = [f"#{d['idx']:02d} {d['crop']} - {d['condition']} ({d['type']})" for d in sorted_data]
train_values = [d['train'] for d in sorted_data]
valid_values = [d['valid'] for d in sorted_data]
total_values = [d['train'] + d['valid'] for d in sorted_data]

y_pos2 = np.arange(len(class_labels))

bars_train = ax.barh(y_pos2, train_values, height=0.68, label='Training Set (~80%)', color='#1B4D3E', edgecolor='#FFFFFF')
bars_valid = ax.barh(y_pos2, valid_values, height=0.68, left=train_values, label='Validation Set (~20%)', color='#52B788', edgecolor='#FFFFFF')

ax.set_yticks(y_pos2)
ax.set_yticklabels(class_labels, fontsize=10.5, fontweight='semibold', color='#1F2937')
ax.invert_yaxis()
ax.set_xlabel('Image Count', fontsize=13, fontweight='bold', color='#374151')
ax.set_title('FarmTrust AI: Complete 38-Class Dataset Distribution\n(Augmented PlantVillage: 70,295 Train + 17,572 Valid = 87,867 Total Images)', 
             fontsize=17, fontweight='bold', pad=20, color='#111827')

# Add class count annotations
for i, tot in enumerate(total_values):
    ax.text(tot + 25, i, f'{tot:,}  ({train_values[i]:,} / {valid_values[i]:,})', 
            va='center', ha='left', fontsize=9.5, fontweight='bold', color='#1F2937')

ax.set_xlim(0, max(total_values) * 1.18)
ax.axvline(2000, color='#9CA3AF', linestyle=':', alpha=0.7, label='Reference 2,000 Level')
ax.axvline(2500, color='#4B5563', linestyle='--', alpha=0.7, label='Reference 2,500 Level')
ax.legend(loc='lower right', fontsize=12, frameon=True, facecolor='#F3F4F6')
ax.grid(axis='x', linestyle='--', alpha=0.5)
ax.set_axisbelow(True)

plt.tight_layout()
fig2_path = os.path.join(OUTPUT_DIR, "class_distribution_38.png")
plt.savefig(fig2_path, dpi=200, bbox_inches='tight')
plt.close()
print(f"Saved: {fig2_path}")


# ==============================================================================
# FIGURE 3: DATA AUGMENTATION PIPELINE FLOWCHART
# ==============================================================================
fig3, ax3 = plt.subplots(figsize=(16, 7), facecolor='#FAFAFA')
ax3.set_facecolor('#FAFAFA')
ax3.axis('off')

# Title
ax3.text(0.5, 0.92, 'FarmTrust AI: Training Data Augmentation & Regularization Pipeline', 
         ha='center', va='top', fontsize=18, fontweight='bold', color='#111827')
ax3.text(0.5, 0.85, 'Engineering pipeline configured in train_model_ultimate.py for RTX 2050 4GB GPU', 
         ha='center', va='top', fontsize=12, color='#4B5563', fontstyle='italic')

stages = [
    {
        "step": "1. Input Images",
        "title": "Raw Dataset Loading",
        "details": ["• 256x256 RGB Images", "• 38 Target Classes", "• ImageFolder Loader", "• Windows Pin-Memory"],
        "color": "#E0E7FF",
        "border": "#4338CA"
    },
    {
        "step": "2. Geometric Augment",
        "title": "Spatial Invariance",
        "details": ["• Resize to 288x288", "• RandomCrop (256x256)", "• Horizontal / Vertical Flip", "• Rotation (±25°)", "• RandomAffine translation"],
        "color": "#FEF3C7",
        "border": "#D97706"
    },
    {
        "step": "3. Photometric Jitter",
        "title": "Lighting Invariance",
        "details": ["• Brightness Jitter (0.3)", "• Contrast Jitter (0.3)", "• Saturation Jitter (0.3)", "• Hue Variation (0.15)", "• RandomErasing (p=0.2)"],
        "color": "#DCFCE7",
        "border": "#16A34A"
    },
    {
        "step": "4. Multi-Sample Regularize",
        "title": "Boundary Smoothing",
        "details": ["• MixUp Augmentation (α=0.3)", "• CutMix Patches (α=1.0)", "• Label Smoothing (ε=0.1)", "• Simulates Co-infections"],
        "color": "#FEE2E2",
        "border": "#DC2626"
    },
    {
        "step": "5. Training Pipeline",
        "title": "GPU Execution",
        "details": ["• EfficientNet-B3 Backbone", "• AMP Mixed Precision", "• Grad Accumulation (3x)", "• EMA Shadows (0.9995)"],
        "color": "#F3E8FF",
        "border": "#7E22CE"
    }
]

box_width = 0.165
box_height = 0.58
spacing = 0.035
start_x = 0.03
start_y = 0.20

for i, stage in enumerate(stages):
    bx = start_x + i * (box_width + spacing)
    # Draw box
    rect = patches.FancyBboxPatch(
        (bx, start_y), box_width, box_height,
        boxstyle="round,pad=0.015,rounding_size=0.03",
        facecolor=stage["color"], edgecolor=stage["border"], linewidth=2, zorder=2
    )
    ax3.add_patch(rect)
    
    # Step header
    ax3.text(bx + box_width/2, start_y + box_height - 0.05, stage["step"], 
             ha='center', va='top', fontsize=12, fontweight='bold', color=stage["border"], zorder=3)
    ax3.text(bx + box_width/2, start_y + box_height - 0.12, stage["title"], 
             ha='center', va='top', fontsize=11, fontweight='bold', color='#111827', zorder=3)
    
    # Divider line
    ax3.plot([bx + 0.015, bx + box_width - 0.015], [start_y + box_height - 0.16, start_y + box_height - 0.16], 
             color=stage["border"], linewidth=1, alpha=0.5, zorder=3)
    
    # Bullet points
    for idx, bullet in enumerate(stage["details"]):
        ax3.text(bx + 0.012, start_y + box_height - 0.22 - (idx * 0.075), bullet, 
                 ha='left', va='top', fontsize=9.5, color='#1F2937', zorder=3)
        
    # Draw connector arrow to next stage
    if i < len(stages) - 1:
        arrow_x = bx + box_width + 0.005
        ax3.annotate('', xy=(arrow_x + spacing - 0.01, start_y + box_height/2), 
                     xytext=(arrow_x, start_y + box_height/2),
                     arrowprops=dict(facecolor='#4B5563', edgecolor='#4B5563', width=2.5, headwidth=8, shrink=0.05),
                     zorder=4)

ax3.set_xlim(0, 1)
ax3.set_ylim(0, 1)

plt.tight_layout()
fig3_path = os.path.join(OUTPUT_DIR, "augmentation_pipeline.png")
plt.savefig(fig3_path, dpi=200, bbox_inches='tight')
plt.close()
print(f"Saved: {fig3_path}")
