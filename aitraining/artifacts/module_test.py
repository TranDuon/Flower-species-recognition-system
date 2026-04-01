import tensorflow as tf
import numpy as np


def quick_test(img_path, model_path):
    model = tf.keras.models.load_model(model_path)
    img = tf.keras.preprocessing.image.load_img(img_path, target_size=(128, 128))
    img_array = tf.keras.preprocessing.image.img_to_array(img) / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    pred = model.predict(img_array, verbose=0)
    print(f"Dự đoán Index: {np.argmax(pred)}")
    print(f"Độ tin cậy: {np.max(pred) * 100:.2f}%")

# quick_test('anh1.jpg', 'best_model.keras')