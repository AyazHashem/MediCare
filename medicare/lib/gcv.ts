import vision from "@google-cloud/vision"

// Prefer a JSON-encoded service account (GOOGLE_CLOUD_CREDENTIALS_JSON) —
// the only way to supply credentials on a serverless filesystem like
// Vercel's, where there's no local file for keyFilename to point at. Falls
// back to keyFilename for local dev, where .env.local already sets
// GOOGLE_CLOUD_KEYFILE_PATH to a file on disk.
const credentialsJson = process.env.GOOGLE_CLOUD_CREDENTIALS_JSON
const clientOptions = credentialsJson
  ? { credentials: JSON.parse(credentialsJson) as { client_email: string; private_key: string } }
  : { keyFilename: process.env.GOOGLE_CLOUD_KEYFILE_PATH }

const client = new vision.ImageAnnotatorClient(clientOptions)

export async function extractTextFromImage(imageBuffer: Buffer): Promise<string> {
  const [result] = await client.textDetection({
    image: { content: imageBuffer.toString("base64") },
  })

  const detections = result.textAnnotations
  if (!detections || detections.length === 0) {
    return ""
  }

  // First annotation is always the full extracted text
  return detections[0].description ?? ""
}