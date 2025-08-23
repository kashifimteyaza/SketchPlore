# SketchPlore

> **AI-powered physics simulation platform that transforms sketches into interactive Physics Simulation**

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://typescriptlang.org/)
[![Matter.js](https://img.shields.io/badge/Matter.js-Physics-green)](https://brm.io/matter-js/)
[![Claude](https://img.shields.io/badge/Claude-3.5_Sonnet-orange)](https://anthropic.com/)

## What is SketchPlore?

An interactive design tool that converts hand-drawn sketches into physics-based simulations. Supporting iterative design workflows, any edits made to your sketch automatically update the underlying code, while a live, resizable preview lets you see your physics simulation in action in real-time

**Perfect for:** Game developers, educators, physics enthusiasts, and anyone who wants to quickly prototype physics interactions.

## Key Features

### **Multi-Tool Physics Environment**
- **Material Brush**: Create objects with realistic materials (Steel, Aluminum, Copper, Iron, Wood)
- **Friction Brush**: Paint environmental friction zones with different resistance levels
- **Water Brush**: Add buoyancy zones with depth-based physics effects
- **Constraint Tool**: Connect objects with physics constraints and anchors

### **Advanced Dual-Agent AI System**
- **Detection Agent**: Analyzes sketches for physics patterns and environmental effects
- **Code Agent**: Generates optimized Matter.js code with realistic physics properties
- **Multi-Provider Support**: Works with both Anthropic Claude and OpenAI APIs
- **Intelligent Fallbacks**: Automatic error recovery and provider switching

### **Real-Time Physics Simulation**
- Live Matter.js integration with realistic material properties
- Environmental effects (friction zones, water buoyancy)
- Constraint systems with visual feedback
- One-click deployment to Vercel

## Quick Demo

```bash
# Clone and run locally
git clone https://github.com/kashifimteyaza/SketchPlore.git
cd SketchPlore
npm install
npm run dev
```

1. **Draw** your physics objects on the canvas
2. **Paint** friction or water zones for environmental effects  
3. **Connect** objects with constraint tools
4. **Click "Animate"** and watch AI generate your physics simulation!

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Dual-Agent AI System
- **Canvas**: Tldraw with custom physics shape utilities  
- **AI Providers**: Anthropic Claude 3.5 Sonnet, OpenAI GPT-4 Vision
- **Physics Engine**: Matter.js with advanced material properties
- **Architecture**: Server-side AI orchestration with client-side physics
- **Deployment**: Vercel with one-click publishing

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure API keys** (choose one or both)
   ```bash
   # .env.local
   CLAUDE_API_KEY=your_claude_api_key              # Recommended
   OPENAI_API_KEY=your_openai_api_key              # Alternative
   NEXT_PUBLIC_VERCEL_TOKEN=your_vercel_token      # Optional
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Open** [http://localhost:3000](http://localhost:3000)

> **Tip**: API keys can also be configured securely through the in-app API Key Manager

## Use Cases

- **Game Prototyping**: Quickly test physics interactions for game mechanics
- **Education**: Visualize physics concepts with interactive simulations  
- **Research**: Prototype physics experiments and visualizations
- **Creative Coding**: Generate physics art and interactive animations
- **Engineering**: Test structural concepts and material behaviors

## Documentation

**Quick Reference**: This README covers the essentials to get you started.

**Complete Documentation**: See [DOCUMENTATION.md](./DOCUMENTATION.md) for:
- Comprehensive technical architecture
- Advanced AI system details  
- Complete API reference
- Detailed workflows and troubleshooting
- Physics system implementation details

## Contributing

We welcome contributions! Whether it's:
- Bug fixes and improvements
- New physics tools and features  
- Documentation enhancements
- UI/UX improvements

## License

MIT License - see [LICENSE](LICENSE) for details.

## Show Your Support

If SketchPlore helps your projects, please give it a star on GitHub!

---


