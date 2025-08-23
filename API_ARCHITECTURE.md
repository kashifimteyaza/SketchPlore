# API Architecture - Implementation Guide

## Overview

SketchPlore's API architecture is a sophisticated multi-provider AI system that seamlessly integrates Anthropic Claude 3.5 Sonnet and OpenAI GPT-4 Vision for AI-powered physics generation. The system features intelligent provider switching, specialized physics prompts, comprehensive error handling, and advanced vision processing capabilities.

## API Architecture Overview

### Core API Components
```
app/api/
└── generate-design/
    └── route.ts                    # Main AI API endpoint

utils/ai/
├── agentSystem.ts                  # Dual-agent AI coordination
├── providers/
│   ├── anthropic.ts               # Claude 3.5 Sonnet integration
│   ├── openai.ts                  # GPT-4 Vision integration
│   └── types.ts                   # Provider type definitions
├── prompts/
│   ├── physicsDetection.ts        # Physics detection prompts
│   ├── codeGeneration.ts          # Code generation prompts
│   └── specializedPrompts.ts      # Domain-specific prompts
└── utils/
    ├── imageProcessing.ts         # Image analysis utilities
    ├── errorHandling.ts           # Comprehensive error management
    └── responseValidation.ts      # Response validation logic
```

## 1. Main API Endpoint

### route.ts - Multi-Provider AI Orchestrator

**Primary API Handler**:
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { PhysicsAgentCoordinator } from '@/utils/ai/agentSystem'
import { AnthropicProvider } from '@/utils/ai/providers/anthropic'
import { OpenAIProvider } from '@/utils/ai/providers/openai'
import { validateAPIRequest, APIError } from '@/utils/ai/utils/errorHandling'

export async function POST(request: NextRequest) {
  try {
    // Validate incoming request
    const requestData = await validateAPIRequest(request)
    const { image, prompt, provider: requestedProvider, options = {} } = requestData
    
    // Initialize AI providers
    const providers = {
      anthropic: new AnthropicProvider({
        apiKey: process.env.ANTHROPIC_API_KEY!,
        model: 'claude-3-5-sonnet-20241022',
        maxTokens: 4000
      }),
      openai: new OpenAIProvider({
        apiKey: process.env.OPENAI_API_KEY!,
        model: 'gpt-4-vision-preview',
        maxTokens: 4000
      })
    }
    
    // Intelligent provider selection
    const selectedProvider = selectOptimalProvider(requestedProvider, prompt, image, providers)
    
    // Initialize physics agent coordinator
    const coordinator = new PhysicsAgentCoordinator({
      provider: providers[selectedProvider],
      providerName: selectedProvider,
      enableConstraintIntelligence: options.enableConstraints || true,
      debugMode: options.debug || false
    })
    
    // Process the request through dual-agent system
    const result = await coordinator.processPhysicsRequest({
      image: image,
      prompt: prompt,
      context: options.context || {},
      preferences: {
        complexity: options.complexity || 'medium',
        physicsAccuracy: options.physicsAccuracy || 'realistic',
        codeStyle: options.codeStyle || 'modern',
        includeComments: options.includeComments !== false
      }
    })
    
    // Enhanced response with metadata
    const response = {
      success: true,
      data: {
        physicsCode: result.code,
        detectedElements: result.detectedElements,
        constraints: result.constraints,
        materialProperties: result.materialProperties,
        environmentalEffects: result.environmentalEffects
      },
      metadata: {
        provider: selectedProvider,
        model: providers[selectedProvider].model,
        tokensUsed: result.tokensUsed,
        processingTime: result.processingTime,
        confidence: result.confidence,
        timestamp: new Date().toISOString()
      },
      performance: {
        detectionTime: result.performance.detectionTime,
        codeGenerationTime: result.performance.codeGenerationTime,
        totalTime: result.performance.totalTime
      }
    }
    
    return NextResponse.json(response, { status: 200 })
    
  } catch (error) {
    return handleAPIError(error)
  }
}

// GET endpoint for API status and capabilities
export async function GET() {
  try {
    const status = {
      status: 'operational',
      version: '2.0.0',
      capabilities: {
        providers: ['anthropic', 'openai'],
        models: {
          anthropic: 'claude-3-5-sonnet-20241022',
          openai: 'gpt-4-vision-preview'
        },
        features: [
          'dual-agent-physics-generation',
          'intelligent-provider-switching',
          'constraint-intelligence',
          'material-property-detection',
          'environmental-effects',
          'real-time-preview'
        ],
        supportedFormats: ['image/png', 'image/jpeg', 'image/webp'],
        maxImageSize: '10MB',
        maxTokens: 4000
      },
      limits: {
        requestsPerMinute: 60,
        maxConcurrentRequests: 10,
        maxImageResolution: '2048x2048'
      },
      health: await checkSystemHealth()
    }
    
    return NextResponse.json(status, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Health check failed', details: error.message },
      { status: 503 }
    )
  }
}
```

**Intelligent Provider Selection**:
```typescript
function selectOptimalProvider(
  requestedProvider: string | undefined,
  prompt: string,
  image: string | undefined,
  providers: any
): 'anthropic' | 'openai' {
  // If specifically requested, honor the request
  if (requestedProvider && providers[requestedProvider]) {
    return requestedProvider as 'anthropic' | 'openai'
  }
  
  // Analyze request characteristics for optimal provider selection
  const analysisResult = analyzeRequestCharacteristics(prompt, image)
  
  // Provider selection logic based on request analysis
  if (analysisResult.hasComplexPhysics && analysisResult.requiresDetailedReasoning) {
    return 'anthropic' // Claude excels at complex reasoning
  }
  
  if (analysisResult.hasHighDetailImage && analysisResult.requiresVisionProcessing) {
    return 'openai' // GPT-4 Vision has strong image analysis
  }
  
  if (analysisResult.requiresCreativeCode && analysisResult.hasArtisticElements) {
    return 'anthropic' // Claude tends to be more creative
  }
  
  // Default to anthropic for general physics tasks
  return 'anthropic'
}

function analyzeRequestCharacteristics(prompt: string, image?: string) {
  const characteristics = {
    hasComplexPhysics: false,
    requiresDetailedReasoning: false,
    hasHighDetailImage: false,
    requiresVisionProcessing: !!image,
    requiresCreativeCode: false,
    hasArtisticElements: false,
    complexityScore: 0
  }
  
  // Analyze prompt content
  const promptLower = prompt.toLowerCase()
  
  // Complex physics indicators
  const complexPhysicsKeywords = [
    'constraint', 'spring', 'hinge', 'pulley', 'gear', 'lever',
    'momentum', 'angular', 'torque', 'friction', 'buoyancy',
    'elastic', 'collision', 'joint', 'pendulum'
  ]
  
  characteristics.hasComplexPhysics = complexPhysicsKeywords.some(
    keyword => promptLower.includes(keyword)
  )
  
  // Detailed reasoning indicators
  const reasoningKeywords = [
    'analyze', 'determine', 'calculate', 'explain', 'complex',
    'sophisticated', 'advanced', 'detailed', 'precise'
  ]
  
  characteristics.requiresDetailedReasoning = reasoningKeywords.some(
    keyword => promptLower.includes(keyword)
  )
  
  // Creative code indicators
  const creativeKeywords = [
    'artistic', 'creative', 'beautiful', 'elegant', 'stylish',
    'animate', 'effects', 'visual', 'aesthetic'
  ]
  
  characteristics.requiresCreativeCode = creativeKeywords.some(
    keyword => promptLower.includes(keyword)
  )
  
  // Calculate complexity score
  characteristics.complexityScore = 
    (characteristics.hasComplexPhysics ? 2 : 0) +
    (characteristics.requiresDetailedReasoning ? 2 : 0) +
    (characteristics.requiresCreativeCode ? 1 : 0) +
    (characteristics.requiresVisionProcessing ? 1 : 0)
  
  return characteristics
}
```

## 2. Provider Implementations

### Anthropic Provider

**anthropic.ts - Claude 3.5 Sonnet Integration**:
```typescript
import Anthropic from '@anthropic-ai/sdk'
import { AIProvider, AIRequest, AIResponse } from './types'
import { processImage, validateImageFormat } from '../utils/imageProcessing'
import { APIError } from '../utils/errorHandling'

export class AnthropicProvider implements AIProvider {
  private client: Anthropic
  public readonly model: string
  private readonly maxTokens: number
  
  constructor(config: {
    apiKey: string
    model?: string
    maxTokens?: number
  }) {
    this.client = new Anthropic({
      apiKey: config.apiKey
    })
    
    this.model = config.model || 'claude-3-5-sonnet-20241022'
    this.maxTokens = config.maxTokens || 4000
  }
  
  async generateResponse(request: AIRequest): Promise<AIResponse> {
    const startTime = performance.now()
    
    try {
      // Prepare messages for Claude
      const messages = await this.prepareMessages(request)
      
      // Make API call with enhanced error handling
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: this.maxTokens,
        messages: messages,
        system: this.buildSystemPrompt(request.context),
        temperature: 0.1, // Low temperature for consistent physics code
        top_p: 0.9
      })
      
      const endTime = performance.now()
      
      // Extract and validate response
      const content = this.extractContent(response)
      const usage = this.extractUsage(response)
      
      return {
        content: content,
        usage: {
          promptTokens: usage.input_tokens,
          completionTokens: usage.output_tokens,
          totalTokens: usage.input_tokens + usage.output_tokens
        },
        model: this.model,
        provider: 'anthropic',
        processingTime: endTime - startTime,
        confidence: this.calculateConfidence(response)
      }
      
    } catch (error) {
      throw this.handleProviderError(error)
    }
  }
  
  private async prepareMessages(request: AIRequest): Promise<any[]> {
    const messages: any[] = []
    
    // Add image if provided
    if (request.image) {
      await validateImageFormat(request.image)
      const processedImage = await processImage(request.image, {
        maxWidth: 1024,
        maxHeight: 1024,
        quality: 0.9
      })
      
      messages.push({
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: this.detectImageMediaType(request.image),
              data: processedImage.split(',')[1] // Remove data URL prefix
            }
          },
          {
            type: 'text',
            text: request.prompt
          }
        ]
      })
    } else {
      messages.push({
        role: 'user',
        content: request.prompt
      })
    }
    
    return messages
  }
  
  private buildSystemPrompt(context: any): string {
    return `You are an expert physics simulation specialist working with Matter.js and Tldraw. 
Your expertise includes:

1. **Physics Analysis**: Accurately identifying physical objects, their properties, and interactions
2. **Code Generation**: Creating clean, efficient Matter.js code with proper physics properties
3. **Material Intelligence**: Understanding real-world material properties and their physics implications
4. **Constraint Recognition**: Identifying connections, joints, and constraints between objects
5. **Environmental Effects**: Recognizing and implementing friction zones, water effects, and other environmental factors

**Context Information**:
- Target Framework: ${context.framework || 'Matter.js'}
- Code Style: ${context.codeStyle || 'modern ES6+'}
- Physics Accuracy: ${context.physicsAccuracy || 'realistic'}
- Include Comments: ${context.includeComments !== false}

**Response Requirements**:
- Provide detailed physics analysis
- Generate clean, executable Matter.js code
- Include realistic material properties
- Identify constraints and connections
- Suggest environmental effects when appropriate
- Explain your reasoning for physics decisions

Focus on creating realistic, functional physics simulations that accurately represent the depicted scenario.`
  }
  
  private extractContent(response: any): string {
    if (response.content && response.content.length > 0) {
      return response.content[0].text || ''
    }
    throw new APIError('Invalid response format from Anthropic API', 'INVALID_RESPONSE')
  }
  
  private extractUsage(response: any) {
    return response.usage || { input_tokens: 0, output_tokens: 0 }
  }
  
  private calculateConfidence(response: any): number {
    // Calculate confidence based on response characteristics
    const content = this.extractContent(response)
    const usage = this.extractUsage(response)
    
    let confidence = 0.8 // Base confidence
    
    // Adjust based on response length (longer responses typically more detailed)
    if (usage.output_tokens > 1000) confidence += 0.1
    if (usage.output_tokens < 200) confidence -= 0.2
    
    // Adjust based on code presence
    if (content.includes('Bodies.') && content.includes('Composite.add')) {
      confidence += 0.1
    }
    
    // Adjust based on physics terminology
    const physicsTerms = ['friction', 'density', 'restitution', 'mass', 'velocity']
    const termCount = physicsTerms.filter(term => content.includes(term)).length
    confidence += (termCount / physicsTerms.length) * 0.1
    
    return Math.min(Math.max(confidence, 0.0), 1.0)
  }
  
  private detectImageMediaType(imageData: string): string {
    if (imageData.startsWith('data:image/png')) return 'image/png'
    if (imageData.startsWith('data:image/jpeg')) return 'image/jpeg'
    if (imageData.startsWith('data:image/webp')) return 'image/webp'
    return 'image/png' // Default
  }
  
  private handleProviderError(error: any): APIError {
    if (error.status === 401) {
      return new APIError('Invalid Anthropic API key', 'AUTHENTICATION_ERROR')
    }
    if (error.status === 429) {
      return new APIError('Anthropic API rate limit exceeded', 'RATE_LIMIT_ERROR')
    }
    if (error.status === 413) {
      return new APIError('Request too large for Anthropic API', 'REQUEST_TOO_LARGE')
    }
    
    return new APIError(`Anthropic API error: ${error.message}`, 'PROVIDER_ERROR')
  }
}
```

### OpenAI Provider

**openai.ts - GPT-4 Vision Integration**:
```typescript
import OpenAI from 'openai'
import { AIProvider, AIRequest, AIResponse } from './types'
import { processImage, validateImageFormat } from '../utils/imageProcessing'
import { APIError } from '../utils/errorHandling'

export class OpenAIProvider implements AIProvider {
  private client: OpenAI
  public readonly model: string
  private readonly maxTokens: number
  
  constructor(config: {
    apiKey: string
    model?: string
    maxTokens?: number
  }) {
    this.client = new OpenAI({
      apiKey: config.apiKey
    })
    
    this.model = config.model || 'gpt-4-vision-preview'
    this.maxTokens = config.maxTokens || 4000
  }
  
  async generateResponse(request: AIRequest): Promise<AIResponse> {
    const startTime = performance.now()
    
    try {
      // Prepare messages for GPT-4 Vision
      const messages = await this.prepareMessages(request)
      
      // Make API call with enhanced configuration
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: messages,
        max_tokens: this.maxTokens,
        temperature: 0.1, // Consistent physics code generation
        top_p: 0.9,
        frequency_penalty: 0.0,
        presence_penalty: 0.0,
        stream: false
      })
      
      const endTime = performance.now()
      
      // Extract and validate response
      const content = this.extractContent(response)
      const usage = this.extractUsage(response)
      
      return {
        content: content,
        usage: {
          promptTokens: usage.prompt_tokens || 0,
          completionTokens: usage.completion_tokens || 0,
          totalTokens: usage.total_tokens || 0
        },
        model: this.model,
        provider: 'openai',
        processingTime: endTime - startTime,
        confidence: this.calculateConfidence(response)
      }
      
    } catch (error) {
      throw this.handleProviderError(error)
    }
  }
  
  private async prepareMessages(request: AIRequest): Promise<any[]> {
    const messages: any[] = []
    
    // System message with physics expertise
    messages.push({
      role: 'system',
      content: this.buildSystemPrompt(request.context)
    })
    
    // User message with image and prompt
    if (request.image) {
      await validateImageFormat(request.image)
      const processedImage = await processImage(request.image, {
        maxWidth: 1024,
        maxHeight: 1024,
        quality: 0.9
      })
      
      messages.push({
        role: 'user',
        content: [
          {
            type: 'text',
            text: request.prompt
          },
          {
            type: 'image_url',
            image_url: {
              url: processedImage,
              detail: 'high' // High detail for better physics analysis
            }
          }
        ]
      })
    } else {
      messages.push({
        role: 'user',
        content: request.prompt
      })
    }
    
    return messages
  }
  
  private buildSystemPrompt(context: any): string {
    return `You are an expert physics simulation specialist with deep knowledge of Matter.js and computer vision. Your capabilities include:

**Physics Expertise**:
- Accurate identification of physical objects and their material properties
- Understanding of real-world physics: mass, density, friction, elasticity, etc.
- Expert knowledge of Matter.js API and best practices
- Recognition of constraints, joints, and mechanical connections

**Vision Analysis**:
- Detailed analysis of sketches, drawings, and diagrams
- Identification of objects, their shapes, sizes, and spatial relationships
- Recognition of material indicators (texture, shading, labels)
- Understanding of engineering diagrams and physics illustrations

**Code Generation**:
- Clean, efficient Matter.js code with proper physics properties
- Modern ES6+ JavaScript with clear structure
- Comprehensive commenting and documentation
- Error handling and edge case consideration

**Context Parameters**:
- Framework: ${context.framework || 'Matter.js'}
- Style: ${context.codeStyle || 'modern'}
- Accuracy: ${context.physicsAccuracy || 'realistic'}
- Comments: ${context.includeComments !== false ? 'enabled' : 'minimal'}

**Response Format**:
1. Detailed analysis of visual elements
2. Physics property identification
3. Material and constraint recognition
4. Complete Matter.js implementation
5. Reasoning explanation for physics choices

Generate realistic, functional physics simulations based on accurate visual analysis.`
  }
  
  private extractContent(response: any): string {
    if (response.choices && response.choices.length > 0) {
      return response.choices[0].message?.content || ''
    }
    throw new APIError('Invalid response format from OpenAI API', 'INVALID_RESPONSE')
  }
  
  private extractUsage(response: any) {
    return response.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }
  }
  
  private calculateConfidence(response: any): number {
    const content = this.extractContent(response)
    const usage = this.extractUsage(response)
    
    let confidence = 0.75 // Base confidence for GPT-4
    
    // Adjust based on response characteristics
    if (usage.completion_tokens > 1000) confidence += 0.15
    if (usage.completion_tokens < 200) confidence -= 0.2
    
    // Code quality indicators
    if (content.includes('Bodies.') && content.includes('Engine.create')) {
      confidence += 0.1
    }
    
    // Physics accuracy indicators
    const accuracyIndicators = ['density', 'friction', 'restitution', 'constraint']
    const indicatorCount = accuracyIndicators.filter(term => content.includes(term)).length
    confidence += (indicatorCount / accuracyIndicators.length) * 0.1
    
    return Math.min(Math.max(confidence, 0.0), 1.0)
  }
  
  private handleProviderError(error: any): APIError {
    if (error.status === 401) {
      return new APIError('Invalid OpenAI API key', 'AUTHENTICATION_ERROR')
    }
    if (error.status === 429) {
      return new APIError('OpenAI API rate limit exceeded', 'RATE_LIMIT_ERROR')
    }
    if (error.status === 413) {
      return new APIError('Request too large for OpenAI API', 'REQUEST_TOO_LARGE')
    }
    if (error.code === 'context_length_exceeded') {
      return new APIError('Request exceeds OpenAI context length', 'CONTEXT_TOO_LARGE')
    }
    
    return new APIError(`OpenAI API error: ${error.message}`, 'PROVIDER_ERROR')
  }
}
```

## 3. Type Definitions

### types.ts - Provider Interface Definitions

**Comprehensive Type System**:
```typescript
export interface AIProvider {
  model: string
  generateResponse(request: AIRequest): Promise<AIResponse>
}

export interface AIRequest {
  prompt: string
  image?: string
  context?: {
    framework?: string
    codeStyle?: string
    physicsAccuracy?: 'arcade' | 'realistic' | 'scientific'
    includeComments?: boolean
    complexity?: 'simple' | 'medium' | 'complex'
    [key: string]: any
  }
}

export interface AIResponse {
  content: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  model: string
  provider: 'anthropic' | 'openai'
  processingTime: number
  confidence: number
}

export interface PhysicsRequest {
  image: string
  prompt: string
  context?: any
  preferences?: {
    complexity?: 'simple' | 'medium' | 'complex'
    physicsAccuracy?: 'arcade' | 'realistic' | 'scientific'
    codeStyle?: 'minimal' | 'modern' | 'verbose'
    includeComments?: boolean
  }
}

export interface PhysicsResponse {
  code: string
  detectedElements: DetectedElement[]
  constraints: ConstraintInfo[]
  materialProperties: MaterialProperty[]
  environmentalEffects: EnvironmentalEffect[]
  tokensUsed: number
  processingTime: number
  confidence: number
  performance: {
    detectionTime: number
    codeGenerationTime: number
    totalTime: number
  }
}

export interface DetectedElement {
  id: string
  type: 'circle' | 'rectangle' | 'polygon' | 'path'
  bounds: {
    x: number
    y: number
    width: number
    height: number
  }
  material?: string
  properties: {
    mass?: number
    density?: number
    friction?: number
    restitution?: number
  }
  confidence: number
}

export interface ConstraintInfo {
  id: string
  type: 'rope' | 'chain' | 'spring' | 'hinge' | 'pin'
  bodyA: string
  bodyB: string
  properties: {
    length?: number
    stiffness?: number
    damping?: number
  }
  anchor?: {
    x: number
    y: number
  }
}

export interface MaterialProperty {
  material: string
  density: number
  friction: number
  restitution: number
  color: string
  texture?: string
}

export interface EnvironmentalEffect {
  type: 'friction_zone' | 'water_zone' | 'gravity_zone'
  bounds: {
    x: number
    y: number
    width: number
    height: number
  }
  properties: any
}
```

## 4. Error Handling System

### errorHandling.ts - Comprehensive Error Management

**Advanced Error Handling**:
```typescript
export class APIError extends Error {
  public readonly code: string
  public readonly statusCode: number
  public readonly provider?: string
  public readonly retryable: boolean
  
  constructor(
    message: string, 
    code: string, 
    statusCode: number = 500,
    provider?: string,
    retryable: boolean = false
  ) {
    super(message)
    this.name = 'APIError'
    this.code = code
    this.statusCode = statusCode
    this.provider = provider
    this.retryable = retryable
  }
}

export async function validateAPIRequest(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Required fields validation
    if (!body.prompt || typeof body.prompt !== 'string') {
      throw new APIError('Prompt is required and must be a string', 'INVALID_PROMPT', 400)
    }
    
    if (body.prompt.length > 10000) {
      throw new APIError('Prompt too long (max 10,000 characters)', 'PROMPT_TOO_LONG', 400)
    }
    
    // Image validation
    if (body.image) {
      if (typeof body.image !== 'string') {
        throw new APIError('Image must be a base64 string', 'INVALID_IMAGE_FORMAT', 400)
      }
      
      await validateImageFormat(body.image)
      await validateImageSize(body.image)
    }
    
    // Provider validation
    if (body.provider && !['anthropic', 'openai'].includes(body.provider)) {
      throw new APIError('Invalid provider. Must be "anthropic" or "openai"', 'INVALID_PROVIDER', 400)
    }
    
    // Options validation
    if (body.options) {
      validateOptions(body.options)
    }
    
    return body
    
  } catch (error) {
    if (error instanceof APIError) {
      throw error
    }
    throw new APIError('Invalid request format', 'INVALID_REQUEST', 400)
  }
}

function validateOptions(options: any) {
  const validComplexities = ['simple', 'medium', 'complex']
  const validAccuracies = ['arcade', 'realistic', 'scientific']
  const validCodeStyles = ['minimal', 'modern', 'verbose']
  
  if (options.complexity && !validComplexities.includes(options.complexity)) {
    throw new APIError(`Invalid complexity. Must be one of: ${validComplexities.join(', ')}`, 'INVALID_COMPLEXITY', 400)
  }
  
  if (options.physicsAccuracy && !validAccuracies.includes(options.physicsAccuracy)) {
    throw new APIError(`Invalid physics accuracy. Must be one of: ${validAccuracies.join(', ')}`, 'INVALID_ACCURACY', 400)
  }
  
  if (options.codeStyle && !validCodeStyles.includes(options.codeStyle)) {
    throw new APIError(`Invalid code style. Must be one of: ${validCodeStyles.join(', ')}`, 'INVALID_CODE_STYLE', 400)
  }
}

export function handleAPIError(error: any): NextResponse {
  console.error('API Error:', error)
  
  if (error instanceof APIError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error.message,
          code: error.code,
          provider: error.provider,
          retryable: error.retryable
        }
      },
      { status: error.statusCode }
    )
  }
  
  // Unknown error
  return NextResponse.json(
    {
      success: false,
      error: {
        message: 'An unexpected error occurred',
        code: 'INTERNAL_ERROR',
        retryable: false
      }
    },
    { status: 500 }
  )
}

// Retry mechanism for transient errors
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error
      
      // Don't retry if it's not a retryable error
      if (error instanceof APIError && !error.retryable) {
        throw error
      }
      
      // Don't retry on the last attempt
      if (attempt === maxRetries) {
        throw error
      }
      
      // Calculate delay with exponential backoff
      const delay = baseDelay * Math.pow(2, attempt)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  
  throw lastError!
}
```

## 5. Image Processing Utilities

### imageProcessing.ts - Advanced Image Handling

**Image Processing Pipeline**:
```typescript
export async function processImage(
  imageData: string, 
  options: {
    maxWidth?: number
    maxHeight?: number
    quality?: number
    format?: 'png' | 'jpeg' | 'webp'
  } = {}
): Promise<string> {
  const { maxWidth = 1024, maxHeight = 1024, quality = 0.9, format = 'png' } = options
  
  return new Promise((resolve, reject) => {
    const img = new Image()
    
    img.onload = () => {
      try {
        // Calculate new dimensions
        const { width, height } = calculateOptimalDimensions(
          img.width, 
          img.height, 
          maxWidth, 
          maxHeight
        )
        
        // Create canvas for resizing
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')!
        
        canvas.width = width
        canvas.height = height
        
        // Apply image smoothing for better quality
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        
        // Draw resized image
        ctx.drawImage(img, 0, 0, width, height)
        
        // Convert to data URL with specified format and quality
        const mimeType = `image/${format}`
        const processedImage = canvas.toDataURL(mimeType, quality)
        
        resolve(processedImage)
      } catch (error) {
        reject(new APIError('Failed to process image', 'IMAGE_PROCESSING_ERROR', 500))
      }
    }
    
    img.onerror = () => {
      reject(new APIError('Failed to load image', 'IMAGE_LOAD_ERROR', 400))
    }
    
    img.src = imageData
  })
}

function calculateOptimalDimensions(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  const aspectRatio = originalWidth / originalHeight
  
  let width = originalWidth
  let height = originalHeight
  
  // Scale down if necessary
  if (width > maxWidth) {
    width = maxWidth
    height = width / aspectRatio
  }
  
  if (height > maxHeight) {
    height = maxHeight
    width = height * aspectRatio
  }
  
  return {
    width: Math.round(width),
    height: Math.round(height)
  }
}

export async function validateImageFormat(imageData: string): Promise<void> {
  if (!imageData.startsWith('data:image/')) {
    throw new APIError('Invalid image format. Must be a data URL', 'INVALID_IMAGE_FORMAT', 400)
  }
  
  const supportedFormats = ['image/png', 'image/jpeg', 'image/webp']
  const isSupported = supportedFormats.some(format => imageData.startsWith(`data:${format}`))
  
  if (!isSupported) {
    throw new APIError(
      `Unsupported image format. Supported formats: ${supportedFormats.join(', ')}`,
      'UNSUPPORTED_IMAGE_FORMAT',
      400
    )
  }
}

export async function validateImageSize(imageData: string): Promise<void> {
  // Calculate approximate size from base64 data
  const base64Data = imageData.split(',')[1]
  const sizeInBytes = (base64Data.length * 3) / 4
  const maxSizeInBytes = 10 * 1024 * 1024 // 10MB
  
  if (sizeInBytes > maxSizeInBytes) {
    throw new APIError(
      `Image too large. Maximum size: ${maxSizeInBytes / (1024 * 1024)}MB`,
      'IMAGE_TOO_LARGE',
      400
    )
  }
}

export function extractImageMetadata(imageData: string) {
  return {
    format: detectImageFormat(imageData),
    size: calculateImageSize(imageData),
    isBase64: imageData.startsWith('data:')
  }
}

function detectImageFormat(imageData: string): string {
  if (imageData.startsWith('data:image/png')) return 'png'
  if (imageData.startsWith('data:image/jpeg')) return 'jpeg'
  if (imageData.startsWith('data:image/webp')) return 'webp'
  return 'unknown'
}

function calculateImageSize(imageData: string): number {
  const base64Data = imageData.split(',')[1] || imageData
  return (base64Data.length * 3) / 4
}
```

## 6. System Health Monitoring

### Health Check System

**Comprehensive Health Monitoring**:
```typescript
export async function checkSystemHealth() {
  const healthChecks = {
    anthropic: false,
    openai: false,
    database: false,
    memory: false,
    performance: false
  }
  
  try {
    // Check Anthropic API availability
    if (process.env.ANTHROPIC_API_KEY) {
      healthChecks.anthropic = await checkAnthropicHealth()
    }
    
    // Check OpenAI API availability
    if (process.env.OPENAI_API_KEY) {
      healthChecks.openai = await checkOpenAIHealth()
    }
    
    // Check memory usage
    healthChecks.memory = await checkMemoryHealth()
    
    // Check performance metrics
    healthChecks.performance = await checkPerformanceHealth()
    
  } catch (error) {
    console.error('Health check error:', error)
  }
  
  const overallHealth = Object.values(healthChecks).every(Boolean)
  
  return {
    status: overallHealth ? 'healthy' : 'degraded',
    checks: healthChecks,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.version
  }
}

async function checkAnthropicHealth(): Promise<boolean> {
  try {
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY!
    })
    
    // Simple test request
    await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 10,
      messages: [{ role: 'user', content: 'test' }]
    })
    
    return true
  } catch (error) {
    console.error('Anthropic health check failed:', error)
    return false
  }
}

async function checkOpenAIHealth(): Promise<boolean> {
  try {
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY!
    })
    
    // Simple test request
    await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      max_tokens: 10,
      messages: [{ role: 'user', content: 'test' }]
    })
    
    return true
  } catch (error) {
    console.error('OpenAI health check failed:', error)
    return false
  }
}

async function checkMemoryHealth(): Promise<boolean> {
  const usage = process.memoryUsage()
  const maxHeapSize = 1024 * 1024 * 1024 // 1GB
  
  return usage.heapUsed < maxHeapSize * 0.8 // Alert if using more than 80%
}

async function checkPerformanceHealth(): Promise<boolean> {
  const startTime = process.hrtime.bigint()
  
  // Simple CPU-bound operation
  let sum = 0
  for (let i = 0; i < 100000; i++) {
    sum += Math.random()
  }
  
  const endTime = process.hrtime.bigint()
  const duration = Number(endTime - startTime) / 1000000 // Convert to milliseconds
  
  return duration < 100 // Should complete in less than 100ms
}
```

This comprehensive API architecture provides a robust, scalable foundation for SketchPlore's AI-powered physics generation system, with intelligent provider switching, comprehensive error handling, and advanced monitoring capabilities.
