import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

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

export async function negotiate(req: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const endpoint = getSignalREndpoint();
    const key = getAccessKey();
    const clientUrl = `${endpoint}/client/?hub=${hubName}`;

    //  SIGN TOKEN FOR CLIENT
    const token = jwt.sign({}, key, {
      algorithm: "HS256",
      expiresIn: "1h",
      audience: clientUrl,
    });

    return {
      status: 200,
      jsonBody: {
        url: clientUrl,
        accessToken: token, //  return signed JWT
      },
    };
  } catch (err: any) {
    context.error("Negotiate ERROR:", err);
    return { status: 500, jsonBody: { error: err.message } };
  }
}

app.http("negotiate", {
  route: "v1/signalr/negotiate",
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: negotiate,
});
