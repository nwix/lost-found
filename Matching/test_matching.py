import cv2
import numpy as np
import os
import sys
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
    print(f"   [INFO] Image créée: {filename}")

def setup_test_data():
    """
    Creates dummy images and returns lists of lost and found objects.
    """
    print("\n[1] GÉNÉRATION DES DONNÉES DE TEST...")
    data_dir = os.path.join("data", "images")
    if not os.path.exists(data_dir):
        os.makedirs(data_dir)

    # Define colors
    RED = (0, 0, 255)
    BLUE = (255, 0, 0)
    BLACK = (0, 0, 0)

    # Create images
    create_dummy_image(os.path.join(data_dir, "lost_iphone.jpg"), BLACK)
    create_dummy_image(os.path.join(data_dir, "found_iphone.jpg"), BLACK)
    create_dummy_image(os.path.join(data_dir, "found_wallet.jpg"), RED)
    
    # Lost Object (Target)
    lost_object = {
        "id": "L1",
        "type": "lost",
        "image_path": os.path.join(data_dir, "lost_iphone.jpg"),
        "description": "iPhone 12 noir avec coque de protection noire.",
        "zone": "A",
        "heure": "2026-10-10 14:00:00",
        "user_id": "u1"
    }

    # Found Objects (Candidates)
    found_objects = [
        {
            "id": "F1",
            "type": "found",
            "image_path": os.path.join(data_dir, "found_iphone.jpg"),
            "description": "Smartphone noir trouvé sur un banc.",
            "zone": "A", # Same zone
            "heure": "2026-10-10 14:30:00", # Close time (+30min)
            "user_id": "finder1"
        },
        {
            "id": "F2",
            "type": "found",
            "image_path": os.path.join(data_dir, "found_wallet.jpg"),
            "description": "Portefeuille rouge en cuir.",
            "zone": "C", # Different zone
            "heure": "2026-10-10 16:00:00", # Different time
            "user_id": "finder2"
        }
    ]
    
    return lost_object, found_objects

def run_test():
    print("=== TEST DU SYSTÈME DE MATCHING LOST&FOUND ===")
    
    # 1. Setup Data
    target, candidates = setup_test_data()
    
    # 2. Init Modules
    print("\n[2] INITIALISATION DES MODULES...")
    # Force basic for consistency in test env
    img_proc = ImageProcessor(use_deep_learning=False) 
    txt_proc = TextProcessor()
    matcher = Matcher(img_proc, txt_proc)
    print("   [OK] Modules initialisés.")
    
    # 3. Fit Text Model
    print("\n[3] PRÉPARATION DU MODÈLE TEXTUEL...")
    corpus = [target["description"]] + [c["description"] for c in candidates]
    txt_proc.fit_tfidf(corpus)
    print("   [OK] TF-IDF ajusté sur le corpus.")
    
    # 4. Run Matching
    print(f"\n[4] LANCEMENT DU MATCHING POUR : {target['description']} (Zone {target['zone']})")
    matches = matcher.find_matches(target, candidates, threshold=0.0)
    
    # 5. Display Results
    print("\n[5] RÉSULTATS DU TEST :")
    print("-" * 60)
    print(f"{'CANDIDAT':<30} | {'SCORE':<8} | {'DÉTAILS (Img/Txt/Zone/Time)'}")
    print("-" * 60)
    
    for m in matches:
        c = m["candidate"]
        s = m["score"]
        d = m["details"]
        desc = (c["description"][:27] + '..') if len(c["description"]) > 27 else c["description"]
        details_str = f"{d['image_score']:.2f}/{d['text_score']:.2f}/{d['zone_score']:.0f}/{d['time_score']:.2f}"
        
        print(f"{desc:<30} | {s:.4f}   | {details_str}")
        
    print("-" * 60)
    
    # Verification simple
    top_match = matches[0]
    if top_match["candidate"]["id"] == "F1" and top_match["score"] > 0.5:
        print("\n[SUCCÈS] Le système a correctement identifié le bon objet en première position.")
    else:
        print("\n[ÉCHEC] Le matching n'a pas donné le résultat attendu.")

if __name__ == "__main__":
    try:
        run_test()
    except Exception as e:
        print(f"\n[ERREUR CRITIQUE] {e}")
        import traceback
        traceback.print_exc()
