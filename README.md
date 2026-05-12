# Audio Duration API

Simple Node.js API that receives 3 audio URLs and returns each duration in seconds and milliseconds.

## Endpoint

`POST /audio-duration`

Example body:

```json
{
  "Alert": "https://example.com/alert.mp3",
  "Announcement": "https://example.com/announcement.mp3",
  "Donation": "https://example.com/donation.mp3"
}
```

Example response:

```json
{
  "Alert": {
    "seconds": 3.264,
    "milliseconds": 3264
  },
  "Announcement": {
    "seconds": 5.4,
    "milliseconds": 5400
  },
  "Donation": {
    "seconds": 5.4,
    "milliseconds": 5400
  }
}
```

## Local run

```bash
npm install
npm start
```

## Render deploy

This project includes `render.yaml` for a free Render web service deploy.
