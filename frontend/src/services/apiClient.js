import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";

export async function getModels() {
  const response = await axios.get(`${API_BASE_URL}/models`);
  return response.data;
}

export async function predict(file, modelName, topK) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("model_name", modelName);
  formData.append("top_k", topK);

  const response = await axios.post(`${API_BASE_URL}/predict`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}
