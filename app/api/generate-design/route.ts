import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { 
      imageBase64, 
      contextualPrompt, 
      provider = "anthropic", 
      apiKey,
      requestType = "generation" 
    } = await request.json()

    if (!apiKey || apiKey.trim() === "") {
      return NextResponse.json(
        { error: `${provider.toUpperCase()} API key not provided` },
        { status: 400 }
      )
    }

    console.log(`🎨 Making API call to ${provider.toUpperCase()}...`)

    const maxTokens = requestType === "analysis" ? 2000 : 4096

    let response: Response

    if (provider === "anthropic") {
      // Make the API call to Anthropic
      response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: maxTokens,
          temperature: requestType === "analysis" ? 0.3 : 0.5,
          system: requestType === "analysis" 
            ? "You are a physics detection specialist. Your role is to analyze sketches and detect physics patterns with high precision.\n\nCRITICAL CONSTRAINT RULES:\n- NEVER add Constraint.create() or rope/pendulum physics unless explicitly drawn\n- Circles and ellipses should be standalone physics bodies (NOT connected by constraints)\n- Only add constraints when you see actual drawn lines, ropes, or connections between objects\n- Do NOT assume circles need to be hanging or connected to anything\n\nAnalyze sketches for physics patterns and respond with valid JSON containing exact physics requirements."
            : "You are a highly skilled full-stack engineer and UI/UX architect. You generate clean, modular, and production-ready code for interactive designs based on sketches.\n\nCRITICAL CONSTRAINT RULES:\n- NEVER add Constraint.create() or rope/pendulum physics unless explicitly drawn\n- Circles and ellipses should be standalone physics bodies (NOT connected by constraints)\n- Only add constraints when you see actual drawn lines, ropes, or connections between objects\n- Do NOT assume circles need to be hanging or connected to anything\n\nAlways respond only with valid JSON.",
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
    } else if (provider === "openai") {
      // Make the API call to OpenAI
      response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4-vision-preview",
          max_tokens: maxTokens,
          temperature: requestType === "analysis" ? 0.3 : 0.5,
          messages: [
            {
              role: "system",
              content: requestType === "analysis" 
                ? "You are a physics detection specialist. Analyze sketches and detect physics patterns. Always respond with valid JSON."
                : "You are a highly skilled full-stack engineer and UI/UX architect. You generate clean, modular, and production-ready code for interactive designs based on sketches. Always respond only with valid JSON."
            },
            {
              role: "user",
              content: [
                { type: "text", text: contextualPrompt },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/png;base64,${imageBase64}`,
                    detail: "high",
                  },
                },
              ],
            },
          ],
        }),
      })
    } else {
      return NextResponse.json(
        { error: `Unsupported provider: ${provider}` },
        { status: 400 }
      )
    }

    console.log(`🎭 ${provider.toUpperCase()} API response status:`, response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`${provider.toUpperCase()} API error:`, errorText)
      return NextResponse.json(
        { error: `${provider.toUpperCase()} API failed: ${response.status} - ${errorText}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    
    // Extract content based on provider
    let content: string
    if (provider === "anthropic") {
      content = data.content?.[0]?.text
    } else if (provider === "openai") {
      content = data.choices?.[0]?.message?.content
    } else {
      throw new Error(`Unsupported provider: ${provider}`)
    }

    if (!content) {
      return NextResponse.json(
        { error: `No content received from ${provider.toUpperCase()}` },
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
