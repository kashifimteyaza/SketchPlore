/**
 * Deployment utilities for hosting generated animations
 */

/**
 * Deploy HTML content to Vercel hosting
 */
export async function deployHtmlToHosting(html: string): Promise<string> {
  const vercelToken = process.env.NEXT_PUBLIC_VERCEL_TOKEN?.trim()

  if (!vercelToken) {
    throw new Error("Vercel token is required for deployment")
  }

  const files = [
    {
      file: "index.html",
      data: html,
    },
  ]

  const payload = {
    name: "sketch-animation-deploy",
    files,
    projectSettings: { framework: null },
  }

  console.log("🚀 Deploying to Vercel...")

  const response = await fetch("https://api.vercel.com/v13/deployments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${vercelToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const errorData = await response.json()

    if (response.status === 403) {
      throw new Error("Forbidden: Check your Vercel token permissions")
    }

    throw new Error(`Deployment failed: ${errorData.error?.message || "Unknown error"}`)
  }

  const data = await response.json()

  if (!data?.url) {
    throw new Error("Deployment failed: Missing deployment URL")
  }

  const deploymentUrl = `https://${data.url}`
  console.log("✅ Deployed successfully:", deploymentUrl)

  return deploymentUrl
}
