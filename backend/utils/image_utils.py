"""Đọc ảnh từ upload Flask → PIL RGB."""
from PIL import Image
from werkzeug.datastructures import FileStorage


def read_image_rgb(file_storage: FileStorage) -> Image.Image:
    stream = file_storage.stream
    stream.seek(0)
    img = Image.open(stream).convert("RGB")
    return img
