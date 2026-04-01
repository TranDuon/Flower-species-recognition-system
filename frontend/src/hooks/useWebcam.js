import { useState, useRef, useCallback } from "react";

export default function useWebcam() {
  const [isActive, setIsActive]   = useState(false);
  const [error,    setError]      = useState(null);
  const streamRef = useRef(null);

  const startStream = useCallback(async (videoEl) => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current    = stream;
      videoEl.srcObject    = stream;
      await videoEl.play();
      setIsActive(true);
    } catch (err) {
      const msg =
        err.name === "NotAllowedError"
          ? "Bạn chưa cấp quyền truy cập camera."
          : err.name === "NotFoundError"
          ? "Không tìm thấy thiết bị camera."
          : `Lỗi camera: ${err.message}`;
      setError(msg);
    }
  }, []);

  const stopStream = useCallback((videoEl) => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoEl) {
      videoEl.srcObject = null;
    }
    setIsActive(false);
    setError(null);
  }, []);

  // chup anh
  const captureFrame = useCallback((videoEl) => {
    const canvas = document.createElement("canvas");
    canvas.width  = videoEl.videoWidth  || 640;
    canvas.height = videoEl.videoHeight || 480;
    canvas.getContext("2d").drawImage(videoEl, 0, 0, canvas.width, canvas.height);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(new File([blob], "webcam-capture.png", { type: "image/png" }));
      }, "image/png");
    });
  }, []);

  return { isActive, error, startStream, stopStream, captureFrame };
}
