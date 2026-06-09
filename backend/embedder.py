# backend/embedder.py

from sentence_transformers import SentenceTransformer
from transformers import CLIPProcessor, CLIPModel
from PIL import Image
import torch

# ─────────────────────────────────────────────
# WHY TWO MODELS?
#
# sentence-transformers → best for text-to-text search
#   Model: all-MiniLM-L6-v2 (80MB, very fast, offline)
#   Produces: 384-dimensional vectors
#
# CLIP → for image-to-text AND text-to-image search
#   Model: openai/clip-vit-base-patch32 (600MB, offline)
#   Produces: 512-dimensional vectors
#   Magic: text and image vectors live in the SAME space
#   So "bar chart" query can retrieve an image of a bar chart
# ─────────────────────────────────────────────

print("Loading embedding models... (first time takes 1-2 min)")

# Text embedding model
text_model = SentenceTransformer("all-MiniLM-L6-v2")

# CLIP model for images
clip_model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
clip_processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")

print("Embedding models loaded ✓")


def embed_text(text: str) -> list[float]:
    """
    Converts a string of text into a 384-dimensional vector.
    
    Example:
        "The refund policy allows returns within 30 days"
        → [0.23, -0.11, 0.87, 0.04, ...] (384 numbers)
    
    Similar sentences produce similar vectors — this is how
    semantic search works instead of keyword matching.
    """
    # normalize_embeddings=True makes cosine similarity work correctly
    vector = text_model.encode(text, normalize_embeddings=True)
    return vector.tolist()


def embed_image(image: Image.Image) -> list[float]:
    """
    Converts a PIL Image into a 512-dimensional CLIP vector.
    
    CLIP was trained on 400 million image-text pairs, so it 
    understands visual content semantically — a photo of a dog
    and the text "dog" produce nearby vectors.
    
    This is what enables text-to-image search in our system.
    """
    inputs = clip_processor(images=image, return_tensors="pt")
    
    with torch.no_grad():  # no_grad saves memory — we're not training
        image_features = clip_model.get_image_features(**inputs)
    
    # Normalize so similarity scores are between 0 and 1
    image_features = image_features / image_features.norm(dim=-1, keepdim=True)
    return image_features.squeeze().tolist()


def embed_text_with_clip(text: str) -> list[float]:
    """
    Embeds text using CLIP (not sentence-transformers).
    
    WHY DO WE NEED THIS?
    When searching for images, the query must be embedded
    with CLIP (same model used to embed the images).
    You can't mix models — text and image vectors must come
    from the same model to be comparable.
    
    Used when: user types a query and we search image chunks.
    """
    inputs = clip_processor(text=[text], return_tensors="pt", padding=True)
    
    with torch.no_grad():
        text_features = clip_model.get_text_features(**inputs)
    
    text_features = text_features / text_features.norm(dim=-1, keepdim=True)
    return text_features.squeeze().tolist()