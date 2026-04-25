import cv2
import numpy as np
import os

# Try importing TensorFlow for MobileNetV2
try:
    import tensorflow as tf
    from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input
    from tensorflow.keras.preprocessing import image as keras_image
    from tensorflow.keras.models import Model
    TF_AVAILABLE = True
except ImportError:
    TF_AVAILABLE = False
    print("TensorFlow not found. Using OpenCV for basic feature extraction.")

class ImageProcessor:
    def __init__(self, use_deep_learning=True):
        self.use_deep_learning = use_deep_learning and TF_AVAILABLE
        self.model = None
        
        if self.use_deep_learning:
            try:
                # Load MobileNetV2 pre-trained on ImageNet, exclude top layers
                base_model = MobileNetV2(weights='imagenet', include_top=False, pooling='avg')
                self.model = Model(inputs=base_model.input, outputs=base_model.output)
                print("MobileNetV2 loaded successfully.")
            except Exception as e:
                print(f"Error loading MobileNetV2: {e}. Falling back to OpenCV.")
                self.use_deep_learning = False

    def extract_features(self, image_path):
        """
        Extracts features from an image.
        Returns a numpy array representing the feature vector.
        """
        if not os.path.exists(image_path):
            # Return a dummy zero vector if file doesn't exist (for mock data scenarios)
            # MobileNetV2 output size is 1280
            # Histogram size depends on bins, let's say 512 for now
            size = 1280 if self.use_deep_learning else 512
            return np.zeros(size)

        if self.use_deep_learning:
            return self._extract_deep_features(image_path)
        else:
            return self._extract_basic_features(image_path)

    def _extract_deep_features(self, image_path):
        try:
            img = keras_image.load_img(image_path, target_size=(224, 224))
            x = keras_image.img_to_array(img)
            x = np.expand_dims(x, axis=0)
            x = preprocess_input(x)
            features = self.model.predict(x, verbose=0)
            return features.flatten()
        except Exception as e:
            print(f"Error extracting deep features: {e}")
            return np.zeros(1280)

    def _extract_basic_features(self, image_path):
        """
        Extracts color histogram as features using OpenCV.
        """
        try:
            img = cv2.imread(image_path)
            if img is None:
                return np.zeros(512)
            
            # Convert to HSV
            hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
            
            # Compute color histogram
            # 8 bins for Hue, 8 for Saturation, 8 for Value -> 8*8*8 = 512 dimensions
            hist = cv2.calcHist([hsv], [0, 1, 2], None, [8, 8, 8], [0, 180, 0, 256, 0, 256])
            
            # Normalize the histogram
            cv2.normalize(hist, hist)
            
            return hist.flatten()
        except Exception as e:
            print(f"Error extracting basic features: {e}")
            return np.zeros(512)

    def compute_similarity(self, feature1, feature2):
        """
        Computes Cosine Similarity between two feature vectors.
        """
        if feature1 is None or feature2 is None:
            return 0.0
            
        # Ensure they are numpy arrays
        v1 = np.array(feature1)
        v2 = np.array(feature2)
        
        # Check for zero vectors (missing images)
        if np.all(v1 == 0) or np.all(v2 == 0):
            return 0.0
            
        # Compute Cosine Similarity: (A . B) / (||A|| * ||B||)
        dot_product = np.dot(v1, v2)
        norm_v1 = np.linalg.norm(v1)
        norm_v2 = np.linalg.norm(v2)
        
        if norm_v1 == 0 or norm_v2 == 0:
            return 0.0
            
        return dot_product / (norm_v1 * norm_v2)

# Simple test if run directly
if __name__ == "__main__":
    processor = ImageProcessor(use_deep_learning=False) # Force basic for test without images
    print("ImageProcessor initialized.")
