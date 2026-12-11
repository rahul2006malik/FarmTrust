"""
FarmTrust AI - Agricultural Simulation Engine
=============================================
Generates realistic, agronomic cadastral farm plots, epidemic contagion
clusters, wind-driven spore dispersion data, and 7-day outbreak timelines.
"""

import math
import random
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional

# Indian Agrarian Personas and Farm Holdings
FARM_NAMES = [
    ("Kisan Samriddhi Agro", "Rajesh Patil", "Black Cotton Soil"),
    ("Sahyadri Valley Farms", "Suresh Deshmukh", "Clay Loam"),
    ("Balaji Krishi Kendra", "Rameshwar Gaikwad", "Red Loamy Soil"),
    ("Annapurna Organics", "Sunita Shinde", "Sandy Loam"),
    ("Godavari Green Orchards", "Ganesh Kadam", "Alluvial Soil"),
    ("Shree Ram Agro Estate", "Vikas Jadhav", "Medium Black Soil"),
    ("Panchavati Farm Trust", "Kavita Pawar", "Loamy Clay"),
    ("Navnath Krishi Plot", "Babanrao Shingte", "Deep Black Soil"),
    ("Vasant Krishi Vikas", "Pandurang Solanke", "Clay Loam"),
    ("Sai Krupa Plantation", "Mahesh Thite", "Red Sandy Soil"),
    ("Chhatrapati Agro Basin", "Anand Rao", "Alluvial Loam"),
    ("Jai Kisan Cooperative #4", "Tukaram Bhise", "Black Soil"),
    ("Himalayan Crest Orchards", "Devendra Negi", "Brown Forest Soil"),
    ("Kaveri Delta Farmlands", "M. Murugan", "Riverine Alluvium"),
    ("Malwa Agro Holdings", "Dharmendra Chouhan", "Black Heavy Clay"),
    ("Surya Kiran Krishi Plot", "Harishankar Yadav", "Silt Loam")
]

CROPS_CONFIG = [
    {
        "crop": "Tomato (Arka Vikas)",
        "category": "tomato",
        "stages": ["Fruiting (45 DAT)", "Flowering (30 DAT)", "Early Vegetative (18 DAT)"],
        "diseases": [
            ("Tomato Early Blight", "Fungal", 0.78, "SW Monsoon Winds (14 km/h)"),
            ("Tomato Late Blight", "Fungal", 0.91, "Rain Splash & Saturated Soil"),
            ("Tomato Bacterial Spot", "Bacterial", 0.65, "Water Splash & Wet Pruning"),
            ("Tomato Yellow Leaf Curl Virus", "Viral", 0.82, "Whitefly Vector (Bemisia tabaci)"),
            ("Healthy", "None", 0.0, "N/A")
        ]
    },
    {
        "crop": "Potato (Kufri Jyoti)",
        "category": "potato",
        "stages": ["Tuber Bulking (60 DAP)", "Canopy Closure (40 DAP)", "Sprouting (20 DAP)"],
        "diseases": [
            ("Potato Late Blight", "Fungal", 0.94, "Cold Humid Dew & Airborne Spores"),
            ("Potato Early Blight", "Fungal", 0.58, "Soil-borne Inoculum & Rain Splash"),
            ("Healthy", "None", 0.0, "N/A")
        ]
    },
    {
        "crop": "Corn / Maize (HQPM-1)",
        "category": "corn",
        "stages": ["Tasseling Stage (55 DAS)", "Silking Stage (65 DAS)", "Knee-High Stage (30 DAS)"],
        "diseases": [
            ("Corn Common Rust", "Fungal", 0.72, "Long-distance Windborne Urediniospores"),
            ("Corn Northern Leaf Blight", "Fungal", 0.68, "Airborne Conidia & Crop Residue"),
            ("Healthy", "None", 0.0, "N/A")
        ]
    },
    {
        "crop": "Peach (Flordastar)",
        "category": "peach",
        "stages": ["Fruit Development (Stage II)", "Petal Fall", "Post-Harvest Flush"],
        "diseases": [
            ("Peach Bacterial Spot", "Bacterial", 0.75, "Wind-driven Rain Splash onto Leaves"),
            ("Healthy", "None", 0.0, "N/A")
        ]
    },
    {
        "crop": "Grape (Thompson Seedless)",
        "category": "grape",
        "stages": ["Berry Pea Stage", "Berry Touch Stage", "Veraison (Color Break)"],
        "diseases": [
            ("Grape Black Rot", "Fungal", 0.80, "Splashing Rain onto Unsprayed Clusters"),
            ("Grape Esca Black Measles", "Fungal", 0.62, "Pruning Wounds & Vascular Fungi"),
            ("Healthy", "None", 0.0, "N/A")
        ]
    },
    {
        "crop": "Bell Pepper / Capsicum (Indam 3)",
        "category": "pepper",
        "stages": ["Active Fruiting", "First Flowering", "Vegetative Growth"],
        "diseases": [
            ("Pepper Bell Bacterial Spot", "Bacterial", 0.69, "Contaminated Splashing Rain"),
            ("Healthy", "None", 0.0, "N/A")
        ]
    }
]

def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in kilometers between two GPS points."""
    R = 6371.0 # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)

def generate_cadastral_polygon(center_lat: float, center_lon: float, acreage: float, seed_val: int) -> List[List[float]]:
    """Generates a realistic 4-5 vertex polygon representing a farm plot of given acreage."""
    # Visually scale to 200m-360m so parcel boundaries are distinctly visible on satellite imagery
    side_meters = max(200.0, math.sqrt(acreage * 4046.86) * 2.0)
    d_lat = (side_meters / 111000.0) / 2.0
    cos_lat = max(0.2, math.cos(math.radians(center_lat)))
    d_lon = (side_meters / (111000.0 * cos_lat)) / 2.0

    rng = random.Random(seed_val)
    # Realistic irregular surveyor parcel boundary angles
    v1 = [center_lat - d_lat * rng.uniform(0.85, 1.15), center_lon - d_lon * rng.uniform(0.85, 1.15)]
    v2 = [center_lat - d_lat * rng.uniform(0.85, 1.15), center_lon + d_lon * rng.uniform(0.85, 1.15)]
    v3 = [center_lat + d_lat * rng.uniform(0.85, 1.15), center_lon + d_lon * rng.uniform(0.85, 1.15)]
    v4 = [center_lat + d_lat * rng.uniform(0.85, 1.15), center_lon - d_lon * rng.uniform(0.85, 1.15)]
    
    return [v1, v2, v3, v4, v1] # Closed polygon loop

def generate_farm_clusters(
    base_lat: float, 
    base_lon: float, 
    user_lat: Optional[float] = None, 
    user_lon: Optional[float] = None,
    num_farms: int = 42
) -> Dict[str, Any]:
    """
    Generates rich, spatially coherent agrarian farm plots around the target region.
    Arranges farms into 4 ecological micro-zones with real contagion paths.
    """
    user_c_lat = user_lat if user_lat is not None else base_lat
    user_c_lon = user_lon if user_lon is not None else base_lon

    # Stable pseudo-randomness based on rounded coordinates so map stays consistent upon pan
    seed_str = int((round(base_lat, 3) * 1000) + (round(base_lon, 3) * 100000))
    rng = random.Random(seed_str)

    # Simulated micro-climatic wind direction: Southwest monsoon winds blowing towards Northeast
    wind_vector = {
        "speed_kmh": 14.5,
        "direction_deg": 48, # 48 degrees (NE)
        "heading_label": "Northeast (SW Monsoon flow)",
        "spore_hazard_risk": "High (Airborne transport active)"
    }

    farms = []
    
    # 4 Agricultural Geographic Clusters (Offsets from center in degrees ~ within 12km)
    cluster_centers = [
        {"name": "River Basin Vegetable Belt", "d_lat": -0.025, "d_lon": -0.035, "crop_idx": 0, "spread_type": "river_basin"},
        {"name": "Upland Potato Tract", "d_lat": 0.035, "d_lon": -0.020, "crop_idx": 1, "spread_type": "highland"},
        {"name": "Eastern Grain Plateau", "d_lat": 0.015, "d_lon": 0.040, "crop_idx": 2, "spread_type": "windward"},
        {"name": "Southern Fruit Valley", "d_lat": -0.040, "d_lon": 0.025, "crop_idx": 3, "spread_type": "valley"}
    ]

    farm_counter = 101

    for c_idx, cluster in enumerate(cluster_centers):
        c_lat = base_lat + cluster["d_lat"]
        c_lon = base_lon + cluster["d_lon"]
        c_crop_cfg = CROPS_CONFIG[cluster["crop_idx"]]
        
        # Primary infection epicenter for this cluster (Day 7 origin)
        epicenter_lat = c_lat
        epicenter_lon = c_lon

        farms_in_cluster = num_farms // len(cluster_centers)
        if c_idx == 0:
            farms_in_cluster += (num_farms % len(cluster_centers)) # Add remainder to main cluster

        for i in range(farms_in_cluster):
            # Spatial distribution: farms cluster with slight scatter around cluster center
            offset_r = rng.gauss(0, 0.018) # ~1.5 - 2.5 km variance
            offset_angle = rng.uniform(0, 2 * math.pi)
            
            f_lat = c_lat + offset_r * math.cos(offset_angle)
            f_lon = c_lon + offset_r * math.sin(offset_angle)
            
            # Distance from cluster epicenter determines timeline of infection
            dist_to_epicenter_km = haversine_distance_km(epicenter_lat, epicenter_lon, f_lat, f_lon)
            
            # Determine timeline (Days ago): epicenter was infected 6-7 days ago, outer farms 1-3 days ago
            if i == 0:
                days_ago = 7
                is_epicenter = True
            else:
                is_epicenter = False
                # Contagion wave calculation
                days_ago = max(0, min(7, int(7 - (dist_to_epicenter_km * 1.8) + rng.uniform(-1, 1))))

            # Pick persona
            name_tuple = rng.choice(FARM_NAMES)
            farm_name = f"{name_tuple[0]} #{farm_counter}"
            farmer_name = name_tuple[1]
            soil_type = name_tuple[2]
            acreage = round(rng.uniform(1.5, 6.5), 1)

            # Disease selection: 75% infected, 25% healthy
            is_healthy_pick = (rng.random() < 0.25)
            
            if is_healthy_pick:
                disease_name = "Healthy"
                pathogen_type = "None"
                severity = 0.0
                status = "healthy"
                treatment = "Regular scouting; preventive bio-organic tonic"
                vector = "None (Healthy Crop)"
            else:
                # Pick a non-healthy disease from config
                disease_options = [d for d in c_crop_cfg["diseases"] if d[0] != "Healthy"]
                d_pick = rng.choice(disease_options)
                disease_name = d_pick[0]
                pathogen_type = d_pick[1]
                
                # Base severity scales down as distance increases or days_ago is low
                base_sev = d_pick[2]
                severity = round(max(0.15, min(0.98, base_sev - (dist_to_epicenter_km * 0.06) + rng.uniform(-0.08, 0.08))), 2)
                
                if severity > 0.70:
                    status = "active_outbreak"
                    treatment = "Emergency Contact Bactericide/Fungicide Cover Spray"
                elif severity > 0.40:
                    status = "under_treatment"
                    treatment = "Biological Spray (Bacillus subtilis / Trichoderma) + Sanitation"
                else:
                    status = "monitored"
                    treatment = "Preventive Copper Soap + Overhead Irrigation Suspended"
                vector = d_pick[3]

            dist_from_user_km = haversine_distance_km(user_c_lat, user_c_lon, f_lat, f_lon)
            
            # Threat level relative to user's location
            if is_healthy_pick:
                threat_level = "safe"
            elif dist_from_user_km < 2.0:
                threat_level = "critical"
            elif dist_from_user_km < 5.0:
                threat_level = "elevated"
            else:
                threat_level = "monitoring"

            # Generate cadastral polygon coordinates
            polygon = generate_cadastral_polygon(f_lat, f_lon, acreage, seed_val=farm_counter)

            # Format timestamp
            report_dt = datetime.now() - timedelta(days=days_ago, hours=rng.randint(1, 12))
            time_display = "Today (Live)" if days_ago == 0 else "Yesterday" if days_ago == 1 else f"{days_ago} days ago"

            farms.append({
                "id": f"FARM-IN-{farm_counter}",
                "farm_name": farm_name,
                "farmer_name": farmer_name,
                "crop": c_crop_cfg["crop"],
                "crop_category": c_crop_cfg["category"],
                "growth_stage": rng.choice(c_crop_cfg["stages"]),
                "acreage": acreage,
                "soil_type": soil_type,
                "cluster_name": cluster["name"],
                "lat": round(f_lat, 6),
                "lon": round(f_lon, 6),
                "polygon": polygon,
                "disease": disease_name,
                "pathogen_type": pathogen_type,
                "is_healthy": is_healthy_pick,
                "is_epicenter": is_epicenter,
                "severity": severity, # 0.0 to 1.0
                "status": status, # active_outbreak, under_treatment, monitored, healthy
                "treatment": treatment,
                "contagion_vector": vector,
                "days_ago": days_ago,
                "timestamp_str": time_display,
                "reported_at": report_dt.isoformat(),
                "distance_km": dist_from_user_km,
                "threat_level": threat_level, # critical, elevated, monitoring, safe
                "confidence": "96%" if not is_healthy_pick else "99%"
            })

            farm_counter += 1

    # Sort so nearest farms appear first
    farms.sort(key=lambda x: x["distance_km"])

    # Summary statistics for the area
    total_count = len(farms)
    outbreak_count = sum(1 for f in farms if f["status"] == "active_outbreak")
    treatment_count = sum(1 for f in farms if f["status"] == "under_treatment")
    healthy_count = sum(1 for f in farms if f["is_healthy"])

    summary = {
        "region_center": {"lat": base_lat, "lon": base_lon},
        "user_location": {"lat": user_c_lat, "lon": user_c_lon},
        "total_farms": total_count,
        "active_outbreaks": outbreak_count,
        "under_treatment": treatment_count,
        "healthy_farms": healthy_count,
        "wind_vector": wind_vector,
        "highest_risk_pathogen": "Tomato Early Blight (Airborne Conidia)",
        "generated_at": datetime.now().isoformat()
    }

    return {
        "summary": summary,
        "farms": farms
    }
