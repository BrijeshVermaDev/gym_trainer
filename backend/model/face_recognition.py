from models import User
from functools import lru_cache
import dlib
import face_recognition_models
import numpy as np
from PIL import Image
import io
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import LabelEncoder
from schemas.face_recognition import FaceRecognitionResponse
from schemas.user import UserResponse
from fastapi import HTTPException


@lru_cache(maxsize=1)
def load_dlib_model() -> (
    tuple[
        dlib.frontal_face_detector, dlib.shape_predictor, dlib.face_recognition_model_v1
    ]
):
    detector = dlib.get_frontal_face_detector()
    sp = dlib.shape_predictor(face_recognition_models.pose_predictor_model_location())
    face_rec = dlib.face_recognition_model_v1(
        face_recognition_models.face_recognition_model_location()
    )
    return detector, sp, face_rec


def face_image_to_embedding(image: bytes) -> np.ndarray:
    image = Image.open(io.BytesIO(image))
    image = image.convert("RGB")
    image = np.asarray(image)
    detector, sp, face_rec = load_dlib_model()
    faces = detector(image, 1)
    if len(faces) == 0:
        raise HTTPException(status_code=400, detail="No faces found in the image")
    if len(faces) > 1:
        raise HTTPException(status_code=400, detail="Multiple faces found in the image")
    embeddings = []
    for face in faces:
        shape = sp(image, face)
        embedding = face_rec.compute_face_descriptor(image, shape, 1)
        embeddings.append(np.array(embedding))
    return np.array(embeddings)


def get_train_model(users: list[User]) -> dict:
    X = []
    y = []

    for user in users:
        emb = np.array(user.face_embedding).squeeze().reshape(-1)
        X.append(emb)
        y.append(user.user_id)

    X = np.array(X)
    y = np.array(y)

    le = LabelEncoder()
    y_encoded = le.fit_transform(y)
    model = KNeighborsClassifier(n_neighbors=1)
    try:
        model.fit(X, y_encoded)
        return {"model": model, "X": X, "y": y_encoded, "label_encoder": le}
    except Exception as e:
        raise ValueError(f"Error training face recognition model: {e}")


def predict_face(users: list[User], image: bytes) -> list[FaceRecognitionResponse]:
    # if len(users) < 2:
    # return []
    user_map = {user.user_id: user for user in users}

    embeddings = face_image_to_embedding(image)

    if embeddings is None or len(embeddings) == 0:
        return []

    model_data = get_train_model(users)

    attendance: list[FaceRecognitionResponse] = []

    if not model_data:
        return attendance
    model = model_data["model"]
    X = model_data["X"]
    y = model_data["y"]
    le = model_data["label_encoder"]
    identified_users: dict[str, float] = {}

    for embedding in embeddings:
        embedding = embedding.reshape(1, -1)
        pred = model.predict(embedding)[0]
        user_id = le.inverse_transform([pred])[0]
        class_indices = np.where(y == pred)[0]
        class_embeddings = X[class_indices]
        distances = np.linalg.norm(class_embeddings - embedding, axis=1)
        best_match = distances.min()
        if best_match < 0.6:
            if (
                user_id not in identified_users
                or best_match < identified_users[user_id]
            ):
                identified_users[user_id] = best_match

    return [
        FaceRecognitionResponse(
            user=UserResponse(
                user_id=user_map[user_id].user_id,
                name=user_map[user_id].name,
                username=user_map[user_id].username,
            ),
            confidence=best_match,
        )
        for user_id, best_match in identified_users.items()
    ]
