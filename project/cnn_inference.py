import numpy as np
import torch
import torch.nn as nn
import cv2

CLASS_MAP  = {0: "asteroid", 1: "meteor", 2: "satellite", 3: "noise"}
MODEL_PATH = "models/astrocnn_v2.pth"


class AstroCNNv2(nn.Module):
    def __init__(self):
        super().__init__()
        # Indices must match checkpoint keys exactly:
        # 0=Conv2d, 1=BN, 2=ReLU, 3=MaxPool, 4=Dropout
        # 5=Conv2d, 6=BN, 7=ReLU, 8=MaxPool, 9=Dropout
        # 10=Conv2d, 11=BN, 12=ReLU, 13=MaxPool
        self.features = nn.Sequential(
            nn.Conv2d(1, 32, 3, padding=1),   # 0
            nn.BatchNorm2d(32),                # 1
            nn.ReLU(),                         # 2
            nn.MaxPool2d(2),                   # 3
            nn.Dropout2d(0.2),                 # 4
            nn.Conv2d(32, 64, 3, padding=1),   # 5
            nn.BatchNorm2d(64),                # 6
            nn.ReLU(),                         # 7
            nn.MaxPool2d(2),                   # 8
            nn.Dropout2d(0.2),                 # 9
            nn.Conv2d(64, 64, 3, padding=1),   # 10
            nn.BatchNorm2d(64),                # 11
            nn.ReLU(),                         # 12
            nn.MaxPool2d(2),                   # 13
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),                      # 0
            nn.Linear(64 * 8 * 8, 128),        # 1
            nn.ReLU(),                         # 2
            nn.Dropout(0.4),                   # 3
            nn.Linear(128, 4),                 # 4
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
    patch  = (patch - p_min) / (p_max - p_min)
    tensor = torch.tensor(patch, dtype=torch.float32).unsqueeze(0).unsqueeze(0).to(device)
    with torch.no_grad():
        probs = torch.softmax(model(tensor), dim=1).cpu().numpy()[0]
    idx = int(probs.argmax())
    return CLASS_MAP[idx], round(float(probs[idx]), 4)