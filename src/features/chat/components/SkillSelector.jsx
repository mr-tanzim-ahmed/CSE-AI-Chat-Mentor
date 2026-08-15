/**
 * Skill Selector Component
 * 
 * Displays available skills and allows users to select them
 * Shows skill details and topics
 * 
 * @component SkillSelector
 */

import React, { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { getAllSkills, searchSkills } from '../../../services/skillsManager';
import './SkillSelector.css';

export function SkillSelector({ selectedSkillId, onSkillChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [displayedSkills, setDisplayedSkills] = useState(getAllSkills());

  const selectedSkill = displayedSkills.find(s => s.id === selectedSkillId);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      setDisplayedSkills(searchSkills(query));
    } else {
      setDisplayedSkills(getAllSkills());
    }
  };

  const handleSelectSkill = (skillId) => {
    onSkillChange(skillId);
    setIsOpen(false);
    setSearchQuery('');
    setDisplayedSkills(getAllSkills());
  };

  return (
    <div className="skill-selector">
      <button
        className="skill-selector-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        {selectedSkill ? (
          <>
            <span className="skill-icon">{selectedSkill.icon}</span>
            <span className="skill-name">{selectedSkill.name}</span>
          </>
        ) : (
          <span>Select a skill...</span>
        )}
        <ChevronDown size={18} className={`chevron ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <div className="skill-selector-dropdown">
          {/* Search */}
          <div className="skill-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search skills..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              autoFocus
            />
          </div>

          {/* Skills List */}
          <div className="skills-dropdown-list">
            {displayedSkills.length > 0 ? (
              displayedSkills.map(skill => (
                <button
                  key={skill.id}
                  className={`skill-option ${skill.id === selectedSkillId ? 'active' : ''}`}
                  onClick={() => handleSelectSkill(skill.id)}
                  style={{ '--skill-color': skill.color }}
                >
                  <div className="skill-option-header">
                    <span className="skill-option-icon">{skill.icon}</span>
                    <div className="skill-option-title">
                      <div className="skill-option-name">{skill.name}</div>
                      <div className="skill-option-desc">{skill.description}</div>
                    </div>
                  </div>
                  {skill.topics && skill.topics.length > 0 && (
                    <div className="skill-topics">
                      {skill.topics.slice(0, 3).map((topic, idx) => (
                        <span key={idx} className="topic-tag">{topic}</span>
                      ))}
                      {skill.topics.length > 3 && (
                        <span className="topic-tag">+{skill.topics.length - 3}</span>
                      )}
                    </div>
                  )}
                </button>
              ))
            ) : (
              <div className="no-skills">No skills found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SkillSelector;
