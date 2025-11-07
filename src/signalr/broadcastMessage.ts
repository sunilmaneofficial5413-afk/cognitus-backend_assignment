import axios from "axios";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.AZURE_SIGNALR_CONNECTION_STRING!;
const hubName = process.env.SIGNALR_HUB || "notifications";

function getSignalREndpoint(): string {
  const match = connectionString.match(/Endpoint=(.*?);/i);
  return match ? match[1].replace(/\/$/, "") : "";
}

function getAccessKey(): string {
  const match = connectionString.match(/AccessKey=(.*?);/i);
  return match ? match[1] : "";
}

function generateRestJwt(uri: string, accessKey: string) {
  return jwt.sign({}, accessKey, {
    algorithm: "HS256",
    expiresIn: "1h",
    audience: uri,
  });
}

export async function broadcastMessage(target: string, message: any) {
  const endpoint = getSignalREndpoint();
  const key = getAccessKey();
  const broadcastUrl = `${endpoint}/api/v1/hubs/${hubName}`;

  const token = generateRestJwt(broadcastUrl, key); //  FIXED

  await axios.post(
    broadcastUrl,
    { target, arguments: [message] },
    {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`, //  now signed JWT
      },
    }
  );
}
