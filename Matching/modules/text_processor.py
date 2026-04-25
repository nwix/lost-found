import re
import string
import numpy as np
from sentence_transformers import SentenceTransformer, util

class TextProcessor:
    def __init__(self, model_name='sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2'):
        # Initialisation du modèle d'embedding multilingue
        print(f"Loading Text Embedding Model: {model_name}...")
        try:
            self.model = SentenceTransformer(model_name)
        except Exception as e:
            print(f"Error loading model {model_name}: {e}")
            self.model = None

        # Stopwords simples pour le nettoyage basique (conservé pour compatibilité legacy)
        self.stopwords = set([
            "le", "la", "les", "un", "une", "des", "du", "de", "d", "et", "est", "a", "il", "elle",
            "pour", "avec", "sans", "sur", "sous", "dans", "ce", "cette", "ces", "mon", "ma", "mes",
            "son", "sa", "ses", "notre", "votre", "leur", "qui", "que", "quoi", "dont", "ou", "mais",
            "donc", "or", "ni", "car", "je", "tu", "nous", "vous", "ils", "elles", "au", "aux"
        ])
        
        # Liste mock d'entités pour extraction simple
        self.colors = ["rouge", "bleu", "vert", "jaune", "noir", "blanc", "gris", "orange", "violet", "rose", "marron", "beige", "argent", "doré"]
        self.materials = ["cuir", "métal", "plastique", "bois", "verre", "tissu", "laine", "coton"]

    def clean_text(self, text):
        if not text:
            return ""
        # Basic cleaning - embeddings handle punctuation well, but normalizing helps
        text = text.lower()
        text = re.sub(r'\s+', ' ', text).strip()
        return text

    def tokenize(self, text):
        # Legacy method kept for interface compatibility
        clean = self.clean_text(text)
        text_without_punct = clean.translate(str.maketrans('', '', string.punctuation))
        tokens = [word for word in text_without_punct.split() if word not in self.stopwords]
        return tokens

    def extract_entities(self, text):
        """
        Extracts specific entities like colors and materials from text.
        """
        clean = self.clean_text(text)
        tokens = set(clean.translate(str.maketrans('', '', string.punctuation)).split())
        
        found_colors = [c for c in self.colors if c in tokens]
        found_materials = [m for m in self.materials if m in tokens]
        
        return {
            "colors": found_colors,
            "materials": found_materials
        }

    def compute_embedding(self, text):
        if not self.model or not text:
            return None
        return self.model.encode(text, convert_to_tensor=True)

    def compute_similarity(self, text1, text2):
        """
        Computes Semantic Similarity using Sentence Embeddings.
        Replaces previous TF-IDF + Jaccard logic.
        """
        if not text1 or not text2:
            return 0.0

        if not self.model:
            # Fallback if model failed to load (though unlikely with sentence-transformers)
            return 0.0

        # Compute embeddings
        embedding1 = self.model.encode(text1, convert_to_tensor=True)
        embedding2 = self.model.encode(text2, convert_to_tensor=True)

        # Compute cosine similarity
        cosine_scores = util.cos_sim(embedding1, embedding2)
        
        # Return scalar value
        return float(cosine_scores[0][0])

    # Legacy methods stubbed to prevent breakage if called elsewhere, 
    # but now redirecting to new logic or doing nothing relevant.
    def fit_tfidf(self, corpus):
        pass # No longer needed for embeddings

    def compute_tfidf_similarity(self, text1, text2):
        return self.compute_similarity(text1, text2)

    def compute_jaccard_similarity(self, text1, text2):
        # Kept for specific keyword checking if ever needed, but main match is embedding
        tokens1 = set(self.tokenize(text1))
        tokens2 = set(self.tokenize(text2))
        if not tokens1 or not tokens2: return 0.0
        intersection = tokens1.intersection(tokens2)
        union = tokens1.union(tokens2)
        if not union: return 0.0
        return len(intersection) / len(union)

if __name__ == "__main__":
    tp = TextProcessor()
    
    print("\n--- TEST SEMANTIC MATCHING ---")
    pairs = [
        ("écouteurs apple", "airpods"),
        ("smartphone pomme", "iPhone 13"),
        ("sac à dos rouge", "cartable scolaire couleur rubis"),
        ("chat perdu", "chien trouvé"), # Should be low
        ("téléphone samsung", "galaxy s21")
    ]
    
    for t1, t2 in pairs:
        score = tp.compute_similarity(t1, t2)
        print(f"'{t1}' vs '{t2}' => Score: {score:.4f}")

