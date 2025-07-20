import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { imageBase64, contextualPrompt } = await request.json()

    const apiKey = process.env.CLAUDE_API_KEY

    if (!apiKey || apiKey.trim() === "") {
      return NextResponse.json(
        { error: "Claude API key not configured" },
        { status: 500 }
      )
    }

    console.log("🎨 Making API call to Claude...")

    // Make the API call to Claude
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 4096,
        temperature: 0.5,
        system: "You are a highly skilled full-stack engineer and UI/UX architect. You generate clean, modular, and production-ready code for interactive designs based on sketches. Always respond only with valid JSON.",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: contextualPrompt },
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/png",
                  data: imageBase64,
                },
              },
            ],
          },
        ],
      }),
    })

    console.log("🎭 Claude API response status:", response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error("Claude API error:", errorText)
      return NextResponse.json(
        { error: `Claude API failed: ${response.status} - ${errorText}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    const content = data.content?.[0]?.text

    if (!content) {
      return NextResponse.json(
        { error: "No content received from Claude" },
        { status: 500 }
      )
    }

    return NextResponse.json({ content })

  } catch (error) {
    console.error("API route error:", error)
    return NextResponse.json(
      { error: `Server error: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    )
  }
}
