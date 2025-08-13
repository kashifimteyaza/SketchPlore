// components/ui/api-key-input.tsx

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Key, Eye, EyeOff } from "lucide-react"

interface ApiKeyInputProps {
  onApiKeyChange: (key: string, provider: string) => void
}

export function ApiKeyInput({ onApiKeyChange }: ApiKeyInputProps) {
  const [mounted, setMounted] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [apiKey, setApiKey] = useState("")
  const [provider, setProvider] = useState("openai")
  const [showKey, setShowKey] = useState(false)
  const [hasKey, setHasKey] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Check if API key exists in localStorage
    try {
      const savedKey = localStorage.getItem("ai-api-key")
      const savedProvider = localStorage.getItem("ai-provider") || "openai"
      if (savedKey) {
        setApiKey(savedKey)
        setProvider(savedProvider)
        setHasKey(true)
        onApiKeyChange(savedKey, savedProvider)
      }
    } catch (error) {
      console.warn("Failed to load API key from localStorage:", error)
    }
  }, []) // Run only once on mount

  const handleSave = () => {
    if (apiKey.trim()) {
      try {
        localStorage.setItem("ai-api-key", apiKey.trim())
        localStorage.setItem("ai-provider", provider)
        setHasKey(true)
        onApiKeyChange(apiKey.trim(), provider)
        setIsOpen(false)
        console.log(`[API] ${provider.toUpperCase()} API key saved`)
      } catch (error) {
        console.error("Failed to save API key:", error)
      }
    }
  }

  const handleClear = () => {
    try {
      localStorage.removeItem("ai-api-key")
      localStorage.removeItem("ai-provider")
      setApiKey("")
      setHasKey(false)
      onApiKeyChange("", provider)
      console.log("[API] API key cleared")
    } catch (error) {
      console.error("Failed to clear API key:", error)
    }
  }

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <Button variant="outline" size="sm" disabled>
        <Key className="w-4 h-4 mr-2" />
        API Key
      </Button>
    )
  }

  return (
    <>
      {mounted && (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              variant={hasKey ? "default" : "outline"}
              size="sm"
              className={hasKey ? "bg-green-600 hover:bg-green-700" : ""}
            >
              <Key className="w-4 h-4 mr-2" />
              {hasKey ? "API ✓" : "API Key"}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto z-[1000]">
            <DialogHeader>
              <DialogTitle>AI API Configuration</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="provider">AI Provider</Label>
                <select
                  id="provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                >
                  <option value="openai">OpenAI</option>
                  <option value="anthropic">Anthropic (Claude)</option>
                  <option value="google">Google (Gemini)</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="apikey">API Key</Label>
                <div className="relative">
                  <Input
                    id="apikey"
                    type={showKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={`Enter your ${provider.toUpperCase()} API key...`}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowKey(!showKey)}
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Your API key is stored locally and never sent to our servers.
                </p>
              </div>

              <div className="flex justify-between gap-2">
                {hasKey && (
                  <Button onClick={handleClear} variant="outline" size="sm">
                    Clear Key
                  </Button>
                )}
                <Button onClick={handleSave} disabled={!apiKey.trim()} className="ml-auto">
                  Save API Key
                </Button>
              </div>

              {hasKey && (
                <div className="text-sm text-green-600 bg-green-50 p-2 rounded">
                  ✓ API key configured for {provider.toUpperCase()}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}