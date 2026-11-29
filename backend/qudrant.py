import os
import uuid
import time
import numpy as np
from dotenv import load_dotenv
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
from google import genai
from google.genai import types


load_dotenv()

QDRANT_URL = os.getenv("QDRANT_URL", "http://localhost:6333")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")  # None for local

GEMINI_API_KEY = os.getenv("GEMINI_API")

COLLECTION_NAME = "resume_rag"
DATA_DIR = "."  # folder containing your .txt files


EMBED_MODEL = "gemini-embedding-001"
VECTOR_SIZE = 768          # 768 / 1536 / 3072 are the recommended sizes
EMBED_BATCH = 50           # texts per embedding request
UPSERT_BATCH = 64

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY missing in environment.")

client = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY)
gemini = genai.Client(api_key=GEMINI_API_KEY)




def create_collection():
    if client.collection_exists(COLLECTION_NAME):
        info = client.get_collection(COLLECTION_NAME)
        existing = info.config.params.vectors.size
        if existing != VECTOR_SIZE:
            raise RuntimeError(
                f"Collection '{COLLECTION_NAME}' has {existing}-dim vectors but "
                f"Gemini config is {VECTOR_SIZE}. Delete the old collection first."
            )
        return
    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=VectorParams(size=VECTOR_SIZE, distance=Distance.COSINE),
    )



def chunk_by_paragraph(text: str) -> list[str]:
    """Split on blank lines; drop empty chunks."""
    text = text.replace("\r\n", "\n")
    return [p.strip() for p in text.split("\n\n") if p.strip()]


# def load_chunks(data_dir: str):
#     """Yield (filename, chunk_index, chunk_text) for every paragraph."""
#     for filename in sorted(os.listdir(data_dir)):
#         if not filename.endswith(".txt"):
#             continue
#         with open(os.path.join(data_dir, filename), "r", encoding="utf-8") as f:
#             text = f.read()
#         for idx, chunk in enumerate(chunk_by_paragraph(text)):
#             yield filename, idx, chunk

def load_chunks(data_dir: str):
    """Yield (filename, chunk_index, chunk_text) for info.txt only."""
    filename = "info.txt"
    filepath = os.path.join(data_dir, filename)

    if not os.path.exists(filepath):
        return

    with open(filepath, "r", encoding="utf-8") as f:
        text = f.read()

    for idx, chunk in enumerate(chunk_by_paragraph(text)):
        yield filename, idx, chunk

def embed_documents(texts: list[str]) -> list[list[float]]:
    """Embed texts with Gemini in batches, with simple retry for rate limits."""
    vectors: list[list[float]] = []

    for i in range(0, len(texts), EMBED_BATCH):
        batch = texts[i : i + EMBED_BATCH]

        for attempt in range(5):
            try:
                result = gemini.models.embed_content(
                    model=EMBED_MODEL,
                    contents=batch,
                    config=types.EmbedContentConfig(
                        task_type="RETRIEVAL_DOCUMENT",
                        output_dimensionality=VECTOR_SIZE,
                    ),
                )
                break
            except Exception as e:
                wait = 2 ** attempt * 5
                print(f"Embedding failed ({e}); retrying in {wait}s...")
                time.sleep(wait)
        else:
            raise RuntimeError("Embedding failed after 5 attempts.")

        for emb in result.embeddings:
            v = np.array(emb.values, dtype=np.float32)
            # Gemini only returns normalized vectors at 3072 dims,
            # so normalize manually for smaller sizes.
            v = v / np.linalg.norm(v)
            vectors.append(v.tolist())

        print(f"Embedded {min(i + EMBED_BATCH, len(texts))}/{len(texts)}")
        time.sleep(1)  # be gentle with free-tier rate limits

    return vectors



def ingest():
    create_collection()

    records = list(load_chunks(DATA_DIR))
    if not records:
        print("No chunks found.")
        return

    texts = [r[2] for r in records]
    vectors =  embed_documents(texts)
    points = []
    for (filename, idx, chunk), vector in zip(records, vectors):
        # deterministic ID: re-running won't create duplicates
        point_id = str(uuid.uuid5(uuid.NAMESPACE_URL, f"{filename}:{idx}"))
        points.append(
            PointStruct(
                id=point_id,
                vector=vector,
                payload={
                    "text": chunk,
                    "source": filename,
                    "chunk_index": idx,
                },
            )
        )

    # upsert in batches
    for i in range(0, len(points), UPSERT_BATCH):
        client.upsert(collection_name=COLLECTION_NAME, points=points[i : i + UPSERT_BATCH])

    print(f"Inserted {len(points)} points into '{COLLECTION_NAME}'.")


if __name__ == "__main__":
    ingest()