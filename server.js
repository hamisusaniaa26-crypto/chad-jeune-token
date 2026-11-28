
const express = require("express");
const cors = require("cors");
const { RtcTokenBuilder, RtcRole } = require("agora-token");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const APP_ID = process.env.AGORA_APP_ID;
const APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;

// Home route
app.get("/", (req, res) => {
  res.json({
    app: "CHAD JEUNE CONNECT",
    country: "TD",
    status: "Token server online"
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "healthy" });
});

// Generate Agora RTC Token
app.get("/rtc/:channelName/:uid", (req, res) => {
  try {
    if (!APP_ID || !APP_CERTIFICATE) {
      return res.status(500).json({
        error: "Agora credentials are not configured"
      });
    }

    const { channelName, uid } = req.params;

    if (
      !/^[a-zA-Z0-9!#$%&()+\-:;<>@[\]^_{}|~,]+$/.test(channelName) ||
      Buffer.byteLength(channelName, "utf8") > 63
    ) {
      return res.status(400).json({
        error: "Invalid channel name"
      });
    }

    if (!/^[1-9][0-9]*$/.test(uid)) {
      return res.status(400).json({
        error: "UID must be a positive integer"
      });
    }

    const userId = Number(uid);

    if (!Number.isSafeInteger(userId) || userId > 2147483647) {
      return res.status(400).json({
        error: "UID is outside the supported range"
      });
    }

    const role = RtcRole.PUBLISHER;

    // Token expires after one hour
    const expiration = 3600;
    const privilegeExpiration = 3600;

    const token = RtcTokenBuilder.buildTokenWithUid(
      APP_ID,
      APP_CERTIFICATE,
      channelName,
      userId,
      role,
      expiration,
      privilegeExpiration
    );

    return res.json({
      appId: APP_ID,
      channelName,
      uid: userId,
      token,
      expiresIn: expiration
    });

  } catch (error) {
    console.error("Token generation failed:", error.message);

    return res.status(500).json({
      error: "Unable to generate Agora token"
    });
  }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`CHAD JEUNE CONNECT running on port ${PORT}`);
});
      
