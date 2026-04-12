import numpy as np
import torch
import torch.nn as nn
import cv2

CLASS_MAP = {0: "asteroid", 1: "meteor", 2: "satellite", 3: "noise"}
MODEL_PATH = "models/astrocnn_v2.pth"


class AstroCNNv2(nn.Module):
    def __init__(self):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(1, 16, 3, padding=1), nn.BatchNorm2d(16), nn.ReLU(),
            nn.Conv2d(16, 16, 3, padding=1), nn.BatchNorm2d(16), nn.ReLU(),
            nn.MaxPool2d(2), nn.Dropout2d(0.2),

            nn.Conv2d(16, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(),
            nn.Conv2d(32, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(),
            nn.MaxPool2d(2), nn.Dropout2d(0.2),

            nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(),
            nn.MaxPool2d(2), nn.Dropout2d(0.2),
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(64 * 8 * 8, 128), nn.ReLU(), nn.Dropout(0.4),
            nn.Linear(128, 4)
        )

    def forward(self, x):
        return self.classifier(self.features(x))


def load_model(model_path=MODEL_PATH):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model  = AstroCNNv2().to(device)
    state  = torch.load(model_path, map_location=device)
    model.load_state_dict(state)
    model.eval()
    return model, device


def predict_patch(frame_array, cx, cy, model, device, patch_size=32):
    """
    Crop a 64x64 patch from frame_array centred on (cx, cy),
    normalize it, run CNN, return label string and confidence float.
    """
    h, w = frame_array.shape
    x1 = max(0, int(cx) - patch_size)
    x2 = min(w, int(cx) + patch_size)
    y1 = max(0, int(cy) - patch_size)
    y2 = min(h, int(cy) + patch_size)
    patch = frame_array[y1:y2, x1:x2]
    if patch.shape[0] < 4 or patch.shape[1] < 4:
        return "noise", 0.0
    patch = cv2.resize(patch, (64, 64))
    p_min, p_max = patch.min(), patch.max()
    if p_max - p_min < 1e-9:
        return "noise", 0.0
    patch = (patch - p_min) / (p_max - p_min)
    tensor = torch.tensor(patch, dtype=torch.float32).unsqueeze(0).unsqueeze(0).to(device)
    with torch.no_grad():
        logits = model(tensor)
        probs  = torch.softmax(logits, dim=1).cpu().numpy()[0]
    label_idx  = int(probs.argmax())
    return CLASS_MAP[label_idx], round(float(probs[label_idx]), 4)
