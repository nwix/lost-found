import cv2
import numpy as np
import os
import json
from modules.image_processor import ImageProcessor
from modules.text_processor import TextProcessor
from modules.matcher import Matcher

def create_dummy_image(filename, color):
    """
    Creates a simple colored image for testing.
    Color is (B, G, R)
    """
    img = np.zeros((224, 224, 3), dtype=np.uint8)
    img[:] = color
    cv2.imwrite(filename, img)

def setup_mock_data():
    """
    Creates dummy images and returns lists of lost and found objects.
    """
    data_dir = os.path.join("data", "images")
    if not os.path.exists(data_dir):
        os.makedirs(data_dir)

    # Define colors
    RED = (0, 0, 255)
    BLUE = (255, 0, 0)
    GREEN = (0, 255, 0)
    BLACK = (0, 0, 0)

    # Create images
    create_dummy_image(os.path.join(data_dir, "lost_iphone.jpg"), BLACK)
    create_dummy_image(os.path.join(data_dir, "found_iphone.jpg"), BLACK)
    create_dummy_image(os.path.join(data_dir, "found_wallet.jpg"), RED)
    create_dummy_image(os.path.join(data_dir, "lost_keys.jpg"), BLUE)
    
    # Lost Objects
    lost_objects = [
        {
            "id": "L1",
            "type": "lost",
            "image_path": os.path.join(data_dir, "lost_iphone.jpg"),
            "description": "iPhone 12 noir avec coque de protection noire. Ecran un peu rayé.",
            "zone": "A",
            "heure": "2026-10-10 14:00:00",
            "user_id": "u1"
        },
        {
            "id": "L2",
            "type": "lost",
            "image_path": os.path.join(data_dir, "lost_keys.jpg"),
            "description": "Trousseau de clés avec porte-clés bleu en forme de maison.",
            "zone": "B",
            "heure": "2026-10-11 09:00:00",
            "user_id": "u2"
        }
    ]

    # Found Objects
    found_objects = [
        {
            "id": "F1",
            "type": "found",
            "image_path": os.path.join(data_dir, "found_iphone.jpg"),
            "description": "Smartphone noir trouvé sur un banc. Semble être un iPhone.",
            "zone": "A",
            "heure": "2026-10-10 14:30:00", # Close time
            "user_id": "finder1"
        },
        {
            "id": "F2",
            "type": "found",
            "image_path": os.path.join(data_dir, "found_wallet.jpg"),
            "description": "Portefeuille rouge en cuir.",
            "zone": "C", # Different zone
            "heure": "2026-10-10 16:00:00",
            "user_id": "finder2"
        },
        {
            "id": "F3",
            "type": "found",
            "image_path": os.path.join(data_dir, "found_iphone.jpg"), # Same image as F1 (black)
            "description": "Téléphone noir",
            "zone": "A",
            "heure": "2026-10-12 10:00:00", # Different day
            "user_id": "finder3"
        }
    ]
    
    return lost_objects, found_objects

def main():
    print("=== Système de Matching Lost&Found - Initialisation ===")
    
    # Setup data
    lost_items, found_items = setup_mock_data()
    print(f"Chargé {len(lost_items)} objets perdus et {len(found_items)} objets trouvés.")
    
    # Initialize modules
    print("Initialisation des processeurs IA...")
    # Using basic features for speed and robust demo (no need for heavy tensorflow download if not present)
    # But code supports it if available.
    img_proc = ImageProcessor(use_deep_learning=False) 
    txt_proc = TextProcessor()
    
    matcher = Matcher(img_proc, txt_proc)
    
    print("\n=== Lancement du Matching ===")
    
    # Fit TF-IDF on all descriptions to have a shared vocabulary
    all_descriptions = [item["description"] for item in lost_items + found_items]
    txt_proc.fit_tfidf(all_descriptions)
    
    threshold = 0.4
    
    for lost in lost_items:
        print(f"\nRecherche de correspondances pour : {lost['description']} (ID: {lost['id']})")
        matches = matcher.find_matches(lost, found_items, threshold=threshold)
        
        if not matches:
            print("  Aucune correspondance trouvée.")
        else:
            for m in matches:
                cand = m["candidate"]
                score = m["score"]
                details = m["details"]
                print(f"  -> Match trouvé : {cand['description']} (ID: {cand['id']})")
                print(f"     Score Global: {score:.4f}")
                print(f"     Détails: Image={details['image_score']:.2f}, Texte={details['text_score']:.2f}, "
                      f"Zone={details['zone_score']}, Heure={details['time_score']:.2f}")

if __name__ == "__main__":
    main()
