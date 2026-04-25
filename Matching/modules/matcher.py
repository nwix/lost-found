from datetime import datetime
import math
from .image_processor import ImageProcessor
from .text_processor import TextProcessor

class Matcher:
    def __init__(self, image_processor, text_processor):
        self.img_proc = image_processor
        self.txt_proc = text_processor
        self.weights = {
            "image": 0.40,
            "text": 0.35,
            "zone": 0.15,
            "time": 0.10
        }

    def compute_time_score(self, time1_str, time2_str):
        """
        Computes score based on time difference.
        Format: YYYY-MM-DD HH:MM:SS
        Score = 1 / (1 + abs(hours_difference))
        """
        try:
            fmt = "%Y-%m-%d %H:%M:%S"
            t1 = datetime.strptime(time1_str, fmt)
            t2 = datetime.strptime(time2_str, fmt)
            
            diff_seconds = abs((t1 - t2).total_seconds())
            diff_hours = diff_seconds / 3600
            
            # Score decreases as time difference increases
            # 0 diff -> 1.0
            # 1 hour -> 0.5
            # 24 hours -> ~0.04
            # Maybe too harsh? Let's use a smoother decay or a larger denominator.
            # Let's say if within 24 hours, score should be decent.
            # Score = 1 - (diff_hours / (24 * 7)) clipped at 0?
            # Or exponential decay: exp(-k * hours).
            # Let's stick to the prompt's implied "matching".
            # If they are close, it matches.
            # Let's use: 1.0 if < 1 hour.
            # Then linear decay over 7 days.
            
            if diff_hours < 1:
                return 1.0
            
            max_hours = 24 * 7 # 1 week
            if diff_hours > max_hours:
                return 0.0
            
            return 1.0 - (diff_hours / max_hours)
            
        except ValueError:
            return 0.0

    def compute_zone_score(self, zone1, zone2):
        """
        Binary match for static zones.
        """
        if zone1 == zone2:
            return 1.0
        return 0.0

    def match(self, lost_item, found_item):
        """
        Computes the matching score between a lost item and a found item.
        """
        # 1. Image Similarity
        img_score = 0.0
        if lost_item.get("image_path") and found_item.get("image_path"):
            # Note: Features should ideally be pre-computed to avoid re-computing every time.
            # Here we compute on the fly for simplicity of the API.
            # In a real app, we would cache features.
            f1 = self.img_proc.extract_features(lost_item["image_path"])
            f2 = self.img_proc.extract_features(found_item["image_path"])
            img_score = self.img_proc.compute_similarity(f1, f2)
        
        # 2. Text Similarity
        txt_score = self.txt_proc.compute_similarity(lost_item.get("description", ""), found_item.get("description", ""))
        
        # 3. Zone Score
        zone_score = self.compute_zone_score(lost_item.get("zone"), found_item.get("zone"))
        
        # 4. Time Score
        time_score = self.compute_time_score(lost_item.get("heure"), found_item.get("heure"))
        
        # Weighted Sum
        total_score = (
            self.weights["image"] * img_score +
            self.weights["text"] * txt_score +
            self.weights["zone"] * zone_score +
            self.weights["time"] * time_score
        )
        
        # Ensure standard Python floats
        img_score = float(img_score)
        txt_score = float(txt_score)
        zone_score = float(zone_score)
        time_score = float(time_score)
        total_score = float(total_score)

        details = {
            "image_score": img_score,
            "text_score": txt_score,
            "zone_score": zone_score,
            "time_score": time_score,
            "total_score": total_score
        }
        
        return total_score, details

    def find_matches(self, target_item, candidates, threshold=0.5):
        """
        Finds matches for a target item (lost) in a list of candidates (found).
        Returns sorted list of matches.
        """
        results = []
        
        # Pre-compute features for target if possible to optimize (omitted for simplicity)
        # Assuming caching is handled inside ImageProcessor or we just re-compute.
        # Ideally:
        # target_features = self.img_proc.extract_features(target_item["image_path"])
        
        for candidate in candidates:
            score, details = self.match(target_item, candidate)
            if score >= threshold:
                results.append({
                    "candidate": candidate,
                    "score": score,
                    "details": details
                })
        
        # Sort by score descending
        results.sort(key=lambda x: x["score"], reverse=True)
        return results

def build_default_matcher(use_deep_learning=False):
    img_proc = ImageProcessor(use_deep_learning=use_deep_learning)
    txt_proc = TextProcessor()
    return Matcher(img_proc, txt_proc)

def match_items(lost_item, candidates, threshold=0.5, use_deep_learning=False):
    matcher = build_default_matcher(use_deep_learning=use_deep_learning)
    corpus = [lost_item.get("description", "")] + [c.get("description", "") for c in candidates]
    matcher.txt_proc.fit_tfidf(corpus)
    return matcher.find_matches(lost_item, candidates, threshold=threshold)
