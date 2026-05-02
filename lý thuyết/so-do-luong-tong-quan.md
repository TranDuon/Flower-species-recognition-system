# Sơ đồ luồng tổng quan (Mermaid)

Bản **Mermaid** tương đương `Khối/00-tong-quan.md` và `Luồng.drawio` (có thể dùng khi chưa kịp export PNG).

```mermaid
flowchart TB
  subgraph online["Online — Docker Compose"]
    U["Actor / User"]
    FE["Frontend Web UI"]
    FB["Flask Backend API"]
    MS["Models Service"]
    FA["flowers-api\n(Node + Mongoose)"]
    MAC["MongoDB\nflower_catalog.flowers"]
    ART["Model Artifacts\naitraining/artifacts"]
    subgraph mongo_other["MongoDB (khác DB)"]
      LOGS["deep_learning_app\noperational logs (tuỳ cấu hình)"]
    end
    U -->|"Webcam / Upload"| FE
    FE -->|"POST /api/predict · GET /api/models"| FB
    FE -->|"GET /flowers-api → nginx"| FA
    FB -->|"Predict request"| MS
    MS -->|"Load weights + class_names*"| ART
    FA -->|"findOne"| MAC
    FB -.->|"ghi log"| LOGS
    FB -->|"JSON top_k"| FE
    FA -->|"JSON chi tiết loài"| FE
  end

  subgraph offline["Offline — Training"]
    TR["CNN / ResNet Training"]
    TR -->|"Export weights + class_names*.json"| ART
    TR -->|"Metrics / figures"| REP["Report assets"]
  end
```

Xuất **PNG** từ Draw.io: [HUONG-DAN-export-Luong-PNG.md](./HUONG-DAN-export-Luong-PNG.md).
