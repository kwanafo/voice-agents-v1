const recordBtn = document.getElementById("recordBtn");
const statusText = document.getElementById("status");

let mediaRecorder;
let audioChunks = [];

recordBtn.addEventListener("click", async () => {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    recordBtn.textContent = "Start Recording";
    statusText.textContent = "Recording stopped. Sending to Make.com...";
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.ondataavailable = (event) => {
      audioChunks.push(event.data);
    };

    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, { type: "audio/wav" });
      const formData = new FormData();
      formData.append("file", audioBlob, "recording.wav");

      try {
        const response = await fetch(MAKE_WEBHOOK_URL, {
          method: "POST",
          body: formData,
        });
        if (response.ok) {
          statusText.textContent = "✅ Audio sent successfully!";
        } else {
          statusText.textContent = "⚠️ Failed to send audio.";
        }
      } catch (error) {
        statusText.textContent = "❌ Error sending file: " + error.message;
      }
    };

    mediaRecorder.start();
    recordBtn.textContent = "Stop Recording";
    statusText.textContent = "Recording...";
  } catch (error) {
    statusText.textContent = "🎤 Microphone access denied or error occurred.";
  }
});