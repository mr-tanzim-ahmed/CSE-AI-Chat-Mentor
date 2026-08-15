/**
 * Settings Panel Component
 * 
 * Comprehensive settings management UI including:
 * - Theme selection (light/dark)
 * - AI Provider selection
 * - Model selection
 * - API key management
 * - Custom model configuration
 * - Skill management
 * - Settings import/export
 * 
 * @component SettingsPanel
 */

import React, { useState } from 'react';
import {
  Settings,
  Moon,
  Sun,
  Save,
  RotateCcw,
  Download,
  Upload,
  X,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  AlertCircle,
  Check
} from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { getProviderConfigs, validateApiKey } from '../../../services/aiService';
import {
  getAllSkills,
  addCustomSkill,
  deleteCustomSkill,
  getActiveSkills,
  setActiveSkills
} from '../../../services/skillsManager';
import './SettingsPanel.css';

// Provider configurations constant
const PROVIDER_CONFIGS = {
  gemini: {
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
    models: [
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Fast)', tier: 'free' },
      { id: 'gemini-pro', name: 'Gemini Pro', tier: 'free' },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Advanced)', tier: 'pro' }
    ],
  },
  claude: {
    name: 'Anthropic Claude',
    baseUrl: 'https://api.anthropic.com/v1',
    models: [
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku (Fast)', tier: 'free' },
      { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet', tier: 'pro' },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus (Advanced)', tier: 'pro' }
    ],
  },
  chatgpt: {
    name: 'OpenAI ChatGPT',
    baseUrl: 'https://api.openai.com/v1',
    models: [
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo (Fast)', tier: 'free' },
      { id: 'gpt-4', name: 'GPT-4 (Advanced)', tier: 'pro' },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo (Latest)', tier: 'pro' }
    ],
  },
  custom: {
    name: 'Custom Model',
    baseUrl: '',
    models: [],
  }
};

export function SettingsPanel({ isOpen, onClose }) {
  const {
    settings,
    setTheme,
    setProvider,
    setApiKey,
    setCustomModel,
    resetSettings,
    exportSettings,
    importSettings
  } = useSettings();

  const [activeTab, setActiveTab] = useState('general'); // general, api, skills, custom
  const [showApiKey, setShowApiKey] = useState({});
  const [validationMessage, setValidationMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showAddSkillForm, setShowAddSkillForm] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: '', icon: '', description: '' });
  const [skills, setSkills] = useState(getAllSkills());
  const [activeSkills, setActiveSkillsState] = useState(getActiveSkills());

  const providerConfigs = getProviderConfigs();

  // ============================================================================
  // API Key Management
  // ============================================================================

  const handleApiKeyChange = async (provider, value) => {
    setApiKey(provider, value);
    
    // Validate API key format
    const validation = await validateApiKey(provider, value);
    setValidationMessage(`${provider}: ${validation.message}`);
    
    setTimeout(() => setValidationMessage(''), 3000);
  };

  const getCurrentModelsForProvider = () => {
    const config = providerConfigs[settings.provider];
    return config?.models || [];
  };

  // ============================================================================
  // Skill Management
  // ============================================================================

  const handleAddSkill = () => {
    if (!newSkill.name.trim()) {
      alert('Skill name is required');
      return;
    }

    const skill = addCustomSkill(newSkill);
    setSkills([...skills, skill]);
    setNewSkill({ name: '', icon: '', description: '' });
    setValidationMessage('Skill added successfully!');
    setTimeout(() => setValidationMessage(''), 2000);
  };

  const handleDeleteSkill = (skillId) => {
    if (window.confirm('Delete this skill?')) {
      deleteCustomSkill(skillId);
      setSkills(skills.filter(s => s.id !== skillId));
    }
  };

  const handleToggleSkill = (skillId) => {
    const updated = activeSkills.includes(skillId)
      ? activeSkills.filter(id => id !== skillId)
      : [...activeSkills, skillId];
    
    setActiveSkillsState(updated);
    setActiveSkills(updated);
  };

  // ============================================================================
  // Import/Export
  // ============================================================================

  const handleExportSettings = () => {
    const data = exportSettings();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cse-mentor-settings-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImportSettings = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        const result = importSettings(json);
        setValidationMessage(result.message);
        if (result.success) {
          setTimeout(() => window.location.reload(), 1500);
        }
      } catch (error) {
        setValidationMessage('Error: Invalid JSON file');
      }
    };
    reader.readAsText(file);
  };

  if (!isOpen) return null;

  return (
    <div className="settings-overlay">
      <div className="settings-panel">
        {/* Header */}
        <div className="settings-header">
          <div className="settings-title">
            <Settings size={24} />
            <h2>Settings & Configuration</h2>
          </div>
          <button className="settings-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="settings-tabs">
          <button
            className={`settings-tab ${activeTab === 'general' ? 'active' : ''}`}
            onClick={() => setActiveTab('general')}
          >
            General
          </button>
          <button
            className={`settings-tab ${activeTab === 'api' ? 'active' : ''}`}
            onClick={() => setActiveTab('api')}
          >
            API Configuration
          </button>
          <button
            className={`settings-tab ${activeTab === 'skills' ? 'active' : ''}`}
            onClick={() => setActiveTab('skills')}
          >
            Skills
          </button>
          <button
            className={`settings-tab ${activeTab === 'custom' ? 'active' : ''}`}
            onClick={() => setActiveTab('custom')}
          >
            Custom Model
          </button>
        </div>

        {/* Content */}
        <div className="settings-content">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="settings-section">
              <h3>General Settings</h3>

              {/* Theme Selection */}
              <div className="settings-item">
                <label>Theme</label>
                <div className="theme-selector">
                  <button
                    className={`theme-btn ${settings.theme === 'light' ? 'active' : ''}`}
                    onClick={() => setTheme('light')}
                  >
                    <Sun size={18} />
                    Light
                  </button>
                  <button
                    className={`theme-btn ${settings.theme === 'dark' ? 'active' : ''}`}
                    onClick={() => setTheme('dark')}
                  >
                    <Moon size={18} />
                    Dark
                  </button>
                </div>
              </div>

              {/* Language Selection */}
              <div className="settings-item">
                <label>Language</label>
                <select
                  value={settings.language}
                  onChange={(e) => alert('Language change will be applied after page reload')}
                  className="settings-select"
                >
                  <option value="en">English</option>
                  <option value="bn">বাংলা (Bengali)</option>
                </select>
              </div>

              {/* Voice Settings */}
              <div className="settings-item">
                <label>
                  <input
                    type="checkbox"
                    checked={settings.voiceInputEnabled}
                    onChange={(e) => alert('Voice settings update not fully implemented')}
                  />
                  Enable Voice Input
                </label>
              </div>

              <div className="settings-item">
                <label>
                  <input
                    type="checkbox"
                    checked={settings.voiceOutputEnabled}
                    onChange={(e) => alert('Voice settings update not fully implemented')}
                  />
                  Enable Voice Output
                </label>
              </div>

              {/* Import/Export */}
              <div className="settings-section">
                <h4>Backup & Restore</h4>
                
                <div className="settings-buttons">
                  <button className="settings-btn primary" onClick={handleExportSettings}>
                    <Download size={16} />
                    Export Settings
                  </button>
                  
                  <label className="settings-btn secondary">
                    <Upload size={16} />
                    Import Settings
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportSettings}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              </div>

              {/* Reset */}
              <div className="settings-danger-zone">
                <button className="settings-btn danger" onClick={resetSettings}>
                  <RotateCcw size={16} />
                  Reset All Settings to Default
                </button>
              </div>
            </div>
          )}

          {/* API Configuration */}
          {activeTab === 'api' && (
            <div className="settings-section">
              <h3>API Provider Configuration</h3>

              {/* Provider Selection */}
              <div className="settings-item">
                <label>Select AI Provider</label>
                <div className="provider-grid">
                  {Object.entries(providerConfigs).map(([key, config]) => (
                    <button
                      key={key}
                      className={`provider-card ${settings.provider === key ? 'active' : ''}`}
                      onClick={() => setProvider(key, null)}
                    >
                      <div className="provider-name">{config.name}</div>
                      <div className="provider-models">{config.models.length} models</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Model Selection for current provider */}
              <div className="settings-item">
                <label>Select Model</label>
                <select
                  value={settings.model}
                  onChange={(e) => setProvider(settings.provider, e.target.value)}
                  className="settings-select"
                >
                  {getCurrentModelsForProvider().map(model => (
                    <option key={model.id} value={model.id}>
                      {model.name} ({model.tier})
                    </option>
                  ))}
                </select>
              </div>

              {/* API Keys */}
              <div className="settings-section">
                <h4>API Keys</h4>
                
                {Object.entries(providerConfigs).map(([provider, config]) => (
                  <div key={provider} className="api-key-item">
                    <label>{config.name} API Key</label>
                    <div className="api-key-input">
                      <input
                        type={showApiKey[provider] ? 'text' : 'password'}
                        value={settings.apiKeys?.[provider] || ''}
                        onChange={(e) => handleApiKeyChange(provider, e.target.value)}
                        placeholder={`Enter your ${config.name} API key`}
                        className="settings-input"
                      />
                      <button
                        onClick={() => setShowApiKey(prev => ({
                          ...prev,
                          [provider]: !prev[provider]
                        }))}
                        className="toggle-visibility"
                      >
                        {showApiKey[provider] ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <small>Get your key from {config.name} dashboard</small>
                  </div>
                ))}
              </div>

              {validationMessage && (
                <div className="validation-message">
                  {validationMessage.includes('valid') ? <Check size={16} /> : <AlertCircle size={16} />}
                  {validationMessage}
                </div>
              )}
            </div>
          )}

          {/* Skills Management */}
          {activeTab === 'skills' && (
            <div className="settings-section">
              <h3>Manage Your Skills</h3>

              {/* Add New Skill Button / Form */}
              {showAddSkillForm ? (
                <div className="add-skill-form">
                  <h4>Add Custom Skill</h4>
                  <input
                    type="text"
                    placeholder="Skill name (e.g., Machine Learning)"
                    value={newSkill.name}
                    onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                    className="settings-input"
                  />
                  <input
                    type="text"
                    placeholder="Icon emoji (e.g., 🤖)"
                    value={newSkill.icon}
                    onChange={(e) => setNewSkill({ ...newSkill, icon: e.target.value })}
                    className="settings-input"
                    maxLength="2"
                  />
                  <textarea
                    placeholder="Description"
                    value={newSkill.description}
                    onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })}
                    className="settings-textarea"
                  />
                  <div className="settings-buttons">
                    <button className="settings-btn primary" onClick={handleAddSkill}>
                      <Plus size={16} />
                      Add Skill
                    </button>
                    <button className="settings-btn" onClick={() => setShowAddSkillForm(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button className="settings-btn" onClick={() => setShowAddSkillForm(true)}>
                  <Plus size={16} />
                  Add New Skill
                </button>
              )}

              {/* Skills List */}
              <div className="skills-list">
                <h4>Available Skills</h4>
                {skills.map(skill => (
                  <div key={skill.id} className="skill-item">
                    <div className="skill-info">
                      <input
                        type="checkbox"
                        checked={activeSkills.includes(skill.id)}
                        onChange={() => handleToggleSkill(skill.id)}
                        className="skill-checkbox"
                      />
                      <span className="skill-icon">{skill.icon}</span>
                      <div className="skill-details">
                        <div className="skill-name">{skill.name}</div>
                        <div className="skill-desc">{skill.description}</div>
                      </div>
                    </div>
                    {skill.isCustom && (
                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteSkill(skill.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Custom Model */}
          {activeTab === 'custom' && (
            <div className="settings-section">
              <h3>Configure Custom AI Model</h3>

              <div className="settings-item">
                <label>
                  <input
                    type="checkbox"
                    checked={settings.customModel?.enabled}
                    onChange={(e) => setCustomModel({ enabled: e.target.checked })}
                  />
                  Enable Custom Model
                </label>
              </div>

              {settings.customModel?.enabled && (
                <>
                  <div className="settings-item">
                    <label>Model Name</label>
                    <input
                      type="text"
                      value={settings.customModel?.name || ''}
                      onChange={(e) => setCustomModel({ name: e.target.value })}
                      placeholder="e.g., My Custom GPT"
                      className="settings-input"
                    />
                  </div>

                  <div className="settings-item">
                    <label>API Endpoint</label>
                    <input
                      type="text"
                      value={settings.customModel?.endpoint || ''}
                      onChange={(e) => setCustomModel({ endpoint: e.target.value })}
                      placeholder="https://api.example.com/v1/chat"
                      className="settings-input"
                    />
                  </div>

                  <div className="settings-item">
                    <label>API Key</label>
                    <input
                      type="password"
                      value={settings.customModel?.apiKey || ''}
                      onChange={(e) => setCustomModel({ apiKey: e.target.value })}
                      placeholder="Your API key"
                      className="settings-input"
                    />
                  </div>

                  <div className="settings-item">
                    <label>Model Identifier</label>
                    <input
                      type="text"
                      value={settings.customModel?.model || ''}
                      onChange={(e) => setCustomModel({ model: e.target.value })}
                      placeholder="e.g., gpt-4"
                      className="settings-input"
                    />
                  </div>

                  <div className="settings-item">
                    <label>Custom Instructions (JSON)</label>
                    <textarea
                      value={settings.customModel?.instructions || ''}
                      onChange={(e) => setCustomModel({ instructions: e.target.value })}
                      placeholder='{"role": "teacher", "style": "friendly"}'
                      className="settings-textarea"
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {validationMessage && (
          <div className="settings-footer message">
            {validationMessage}
          </div>
        )}
      </div>
    </div>
  );
}

export default SettingsPanel;
