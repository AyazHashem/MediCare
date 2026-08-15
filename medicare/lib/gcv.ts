import vision from "@google-cloud/vision"

const client = new vision.ImageAnnotatorClient({
  keyFilename: process.env.GOOGLE_CLOUD_KEYFILE_PATH,
})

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