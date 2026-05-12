const express = require("express");
const { execFile } = require("child_process");
const ffprobe = require("ffprobe-static");

const app = express();
app.use(express.json({ limit: "1mb" }));
const ffprobePath = process.env.RENDER ? "ffprobe" : ffprobe.path;

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Audio Duration API is running",
    endpoint: "POST /audio-duration"
  });
});

function isValidHttpUrl(value) {
  return (
    typeof value === "string" &&
    (value.startsWith("http://") || value.startsWith("https://"))
  );
}

function getAudioDuration(url) {
  return new Promise((resolve, reject) => {
    execFile(
      ffprobePath,
      [
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        url
      ],
      { timeout: 20000 },
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error(stderr || error.message));
          return;
        }

        const seconds = parseFloat(stdout.trim());

        if (!Number.isFinite(seconds)) {
          reject(new Error(`Invalid duration returned by ffprobe: ${stdout.trim()}`));
          return;
        }

        resolve({
          seconds: Number(seconds.toFixed(3)),
          milliseconds: Math.round(seconds * 1000)
        });
      }
    );
  });
}

app.post("/audio-duration", (req, res) => {
  const { Alert, Announcement, Donation } = req.body || {};

  if (!Alert || !Announcement || !Donation) {
    return res.status(400).json({
      error: "Missing required audio URLs",
      example: {
        Alert: "https://example.com/alert.mp3",
        Announcement: "https://example.com/announcement.mp3",
        Donation: "https://example.com/donation.mp3"
      }
    });
  }

  if (
    !isValidHttpUrl(Alert) ||
    !isValidHttpUrl(Announcement) ||
    !isValidHttpUrl(Donation)
  ) {
    return res.status(400).json({
      error: "All URLs must start with http:// or https://"
    });
  }

  Promise.all([
    getAudioDuration(Alert),
    getAudioDuration(Announcement),
    getAudioDuration(Donation)
  ])
    .then(([alertDuration, announcementDuration, donationDuration]) => {
      return res.json({
        Alert: alertDuration,
        Announcement: announcementDuration,
        Donation: donationDuration
      });
    })
    .catch((error) => {
      return res.status(500).json({
        error: "Could not read one or more audio durations",
        details: error.message
      });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Audio Duration API running on port ${PORT}`);
});
