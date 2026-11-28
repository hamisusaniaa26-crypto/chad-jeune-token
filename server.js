
const express = require("express");
const { RtcTokenBuilder, RtcRole } = require("agora-token");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const APP_ID = process.env.AGORA_APP_ID;
const APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;

// Basic health check
app.get("/", (req, res) => {
  res.json({
    app: "CHAD JEUNE CONNECT",
    country: "TD",
    status: "Token server online"
  });
});

// Generate Agora RTC Token
app.post("/rtc-token", (req, res) => {
  try {
    if (!APP_ID || !APP_CERTIFICATE) {
      return res.status(500).json({
        error: "Agora server configuration missing"
      });
    }

    const { channelName, uid } = req.body;

    if (
      typeof channelName !== "string" ||
      !/^[a-zA-Z0-9_-]{1,64}$/.test(channelName) ||
      !Number.isInteger(Number(uid)) ||
      Number(uid) < 1 ||
      Number(uid) > 2147483647
    ) {
      return res.status(400).json({
        error: "Invalid channelName or uid"
      });
    }

    const numericUid = Number(uid);
    const role = RtcRole.PUBLISHER;

    // Token expires after 1 hour
    const expireTime = Math.floor(Date.now() / 1000) + 3600;

    const token = RtcTokenBuilder.buildTokenWithUid(
      APP_ID,
      APP_CERTIFICATE,
      channelName,
      numericUid,
      role,
      expireTime,
      expireTime
    );

    res.json({
      appId: APP_ID,
      channelName,
      uid: numericUid,
      token,
      expiresAt: expireTime
    });

  } catch (error) {
    console.error("Token generation failed");
    res.status(500).json({
      error: "Unable to generate Agora token"
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("CHAD JEUNE CONNECT Token Server started");
});
