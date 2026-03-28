import { NextRequest, NextResponse } from "next/server";

const FASTAPI_BASE_URL =
  process.env.FASTAPI_BASE_URL || "http://localhost:8000";

async function forwardToFastAPI(url: string, options: RequestInit) {
  const fastapiUrl = `${FASTAPI_BASE_URL}/video-solutions`;

  const response = await fetch(fastapiUrl, options);
  const data = await response.text();

  try {
    const json = JSON.parse(data);
    return NextResponse.json(json, { status: response.status });
  } catch (e) {
    return new NextResponse(data, { status: response.status });
  }
}

export async function POST(request: NextRequest) {
  if (!FASTAPI_BASE_URL) {
    return NextResponse.json(
      {
        error:
          "FASTAPI_BASE_URL environment variable is not configured. Set it in .env.local",
      },
      { status: 500 },
    );
  }

  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();

    const body = new FormData();
    const file = formData.get("file");
    const prompt = formData.get("prompt");

    if (file) {
      body.append("file", file as Blob);
    }

    if (prompt && typeof prompt === "string") {
      body.append("prompt", prompt);
    }

    try {
      return await forwardToFastAPI(`${FASTAPI_BASE_URL}/video-solutions`, {
        method: "POST",
        body,
      });
    } catch (error) {
      return NextResponse.json(
        { error: "Failed to forward multipart request to FastAPI" },
        { status: 502 },
      );
    }
  }

  // JSON content path
  try {
    const requestBody = await request.json();
    const body = JSON.stringify(requestBody);

    return await forwardToFastAPI(`${FASTAPI_BASE_URL}/video-solutions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid JSON body or unable to parse request" },
      { status: 400 },
    );
  }
}

export async function GET() {
  return NextResponse.json({ message: "Use POST to submit prompt or file." });
}
