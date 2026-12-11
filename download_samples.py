import os
import sys
import shutil
import json
import zipfile

if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

def main():
    print("==================================================")
    print("🌾 FarmTrust AI - Demo Sample Images Downloader")
    print("==================================================")
    
    import kaggle
    
    dataset_name = "javaidahmadwani/new-plant-village-dataset-test-set"
    temp_dir = "temp_dataset_download"
    dest_dir = "sample_images"
    
    os.makedirs(temp_dir, exist_ok=True)
    os.makedirs(dest_dir, exist_ok=True)
    
    print(f"[*] Downloading test set ({dataset_name})...")
    kaggle.api.dataset_download_files(dataset_name, path=temp_dir, unzip=True, quiet=False)
    print("[+] Download & extraction complete!")
    
    # Locate extracted images folder
    # Looking for 'test 38' directory
    source_root = None
    for root, dirs, files in os.walk(temp_dir):
        if "test 38" in dirs:
            source_root = os.path.join(root, "test 38")
            break
        # Or check if any directory has subdirectories matching categories
        for d in dirs:
            if "Apple___Apple_scab" in d:
                source_root = root
                break
        if source_root:
            break
            
    if not source_root:
        # Fallback check
        for root, dirs, files in os.walk(temp_dir):
            if any("Apple___" in d for d in dirs):
                source_root = root
                break
                
    if not source_root:
        print("[!] Could not locate extracted categories directory!")
        return
        
    print(f"[*] Copying and organizing images from: {source_root}")
    
    # Load class mapping
    class_mapping_path = os.path.join("outputs", "class_mapping.json")
    with open(class_mapping_path, "r") as f:
        class_mapping = json.load(f)
    expected_classes = set(class_mapping.values())
    
    summary = {}
    total_copied = 0
    
    for category in os.listdir(source_root):
        cat_path = os.path.join(source_root, category)
        if os.path.isdir(cat_path):
            target_cat_dir = os.path.join(dest_dir, category)
            os.makedirs(target_cat_dir, exist_ok=True)
            
            img_files = [f for f in os.listdir(cat_path) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
            for img in img_files:
                src_file = os.path.join(cat_path, img)
                dst_file = os.path.join(target_cat_dir, img)
                shutil.copy2(src_file, dst_file)
                total_copied += 1
                
            summary[category] = len(img_files)
            
    # Cleanup temp directory
    shutil.rmtree(temp_dir, ignore_errors=True)
    
    print("\n--------------------------------------------------")
    print(f"✅ Successfully organized {total_copied} images across {len(summary)} categories in '{dest_dir}'!")
    print("--------------------------------------------------")
    
    missing = expected_classes - set(summary.keys())
    if missing:
        print(f"⚠️ Warning: Missing {len(missing)} categories from model class mapping: {missing}")
    else:
        print("🎯 All 38 model categories are covered with demo images!")
        
    print(f"\nSample breakdown (first 10 categories):")
    for cat in sorted(list(summary.keys()))[:10]:
        print(f"  - {cat}: {summary[cat]} images")
    print(f"  ... and {len(summary) - 10} more categories.")
    print("==================================================")

if __name__ == "__main__":
    main()
