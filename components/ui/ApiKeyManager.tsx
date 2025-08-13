// components/ui/ApiKeyManager.tsx
// This component manages API keys for OpenAI and Claude, allowing users to input, validate, and store their keys securely.
'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Eye, EyeOff, Key, Settings, Check, X } from 'lucide-react';
import { Button } from './button';

interface ApiKeyManagerProps {
  onApiKeyChange: (provider: 'openai' | 'claude', key: string) => void;
}

export const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ onApiKeyChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [openaiKey, setOpenaiKey] = useState('');
  const [claudeKey, setClaudeKey] = useState('');
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);
  const [showClaudeKey, setShowClaudeKey] = useState(false);
  const [hasValidOpenai, setHasValidOpenai] = useState(false);
  const [hasValidClaude, setHasValidClaude] = useState(false);

  // Load keys from session storage on mount
  useEffect(() => {
    const savedOpenaiKey = sessionStorage.getItem('studioplore-openai-key');
    const savedClaudeKey = sessionStorage.getItem('studioplore-claude-key');
    
    if (savedOpenaiKey) {
      setOpenaiKey(savedOpenaiKey);
      setHasValidOpenai(true);
      onApiKeyChange('openai', savedOpenaiKey);
    }
    
    if (savedClaudeKey) {
      setClaudeKey(savedClaudeKey);
      setHasValidClaude(true);
      onApiKeyChange('claude', savedClaudeKey);
    }
  }, [onApiKeyChange]);

  // Validate API key format
  const validateApiKey = useCallback((key: string, provider: 'openai' | 'claude'): boolean => {
    if (!key) return false;
    
    if (provider === 'openai') {
      return key.startsWith('sk-') && key.length > 20;
    } else if (provider === 'claude') {
      return key.startsWith('sk-ant-') && key.length > 20;
    }
    
    return false;
  }, []);

  // Handle OpenAI key change
  const handleOpenaiKeyChange = useCallback((value: string) => {
    setOpenaiKey(value);
    const isValid = validateApiKey(value, 'openai');
    setHasValidOpenai(isValid);
    
    if (isValid) {
      sessionStorage.setItem('studioplore-openai-key', value);
      onApiKeyChange('openai', value);
    } else {
      sessionStorage.removeItem('studioplore-openai-key');
    }
  }, [validateApiKey, onApiKeyChange]);

  // Handle Claude key change
  const handleClaudeKeyChange = useCallback((value: string) => {
    setClaudeKey(value);
    const isValid = validateApiKey(value, 'claude');
    setHasValidClaude(isValid);
    
    if (isValid) {
      sessionStorage.setItem('studioplore-claude-key', value);
      onApiKeyChange('claude', value);
    } else {
      sessionStorage.removeItem('studioplore-claude-key');
    }
  }, [validateApiKey, onApiKeyChange]);

  // Clear all keys
  const handleClearKeys = useCallback(() => {
    setOpenaiKey('');
    setClaudeKey('');
    setHasValidOpenai(false);
    setHasValidClaude(false);
    sessionStorage.removeItem('studioplore-openai-key');
    sessionStorage.removeItem('studioplore-claude-key');
  }, []);

  const hasAnyValidKey = hasValidOpenai || hasValidClaude;

  return (
    <div className="relative">
      {/* Trigger Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="outline"
        size="sm"
        className={`flex items-center gap-2 ${hasAnyValidKey ? 'border-green-500 text-green-700' : 'border-orange-500 text-orange-700'}`}
      >
        <Key className="w-4 h-4" />
        API Keys
        {hasAnyValidKey && <Check className="w-3 h-3" />}
      </Button>

      {/* Dropdown Panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Panel */}
          <div className="absolute right-0 top-full mt-2 w-96 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                API Key Configuration
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {/* OpenAI API Key */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  OpenAI API Key
                  {hasValidOpenai && <Check className="inline w-4 h-4 ml-1 text-green-600" />}
                </label>
                <div className="relative">
                  <input
                    type={showOpenaiKey ? 'text' : 'password'}
                    value={openaiKey}
                    onChange={(e) => handleOpenaiKeyChange(e.target.value)}
                    placeholder="sk-..."
                    className={`w-full p-2 pr-10 border rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      openaiKey && !hasValidOpenai ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                    className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                  >
                    {showOpenaiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {openaiKey && !hasValidOpenai && (
                  <p className="text-xs text-red-600 mt-1">
                    Invalid OpenAI API key format. Should start with 'sk-'
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Required for GPT-4V vision capabilities
                </p>
              </div>

              {/* Claude API Key */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Claude API Key
                  {hasValidClaude && <Check className="inline w-4 h-4 ml-1 text-green-600" />}
                </label>
                <div className="relative">
                  <input
                    type={showClaudeKey ? 'text' : 'password'}
                    value={claudeKey}
                    onChange={(e) => handleClaudeKeyChange(e.target.value)}
                    placeholder="sk-ant-..."
                    className={`w-full p-2 pr-10 border rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      claudeKey && !hasValidClaude ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowClaudeKey(!showClaudeKey)}
                    className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                  >
                    {showClaudeKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {claudeKey && !hasValidClaude && (
                  <p className="text-xs text-red-600 mt-1">
                    Invalid Claude API key format. Should start with 'sk-ant-'
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Required for Claude 3 Opus vision capabilities
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <button
                  onClick={handleClearKeys}
                  className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
                  disabled={!hasAnyValidKey}
                >
                  Clear All Keys
                </button>

                <div className="text-sm text-gray-600">
                  {hasAnyValidKey ? (
                    <span className="text-green-600 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Ready to use
                    </span>
                  ) : (
                    <span className="text-orange-600">
                      Add at least one API key
                    </span>
                  )}
                </div>
              </div>

              {/* Security Notice */}
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <div className="flex items-start gap-2">
                  <Key className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-blue-800">
                    <p className="font-medium mb-1">Security Notice</p>
                    <p>
                      API keys are stored securely in your browser session and are never sent to our servers. 
                      They're only used to make direct API calls to OpenAI/Claude on your behalf.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};