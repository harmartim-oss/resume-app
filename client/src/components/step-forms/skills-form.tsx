import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";
import { ResumeData, Skills } from "@/types/resume";

interface SkillsFormProps {
  resumeData: ResumeData;
  onDataChange: (data: Partial<ResumeData>) => void;
}

export function SkillsForm({ resumeData, onDataChange }: SkillsFormProps) {
  const [skills, setSkills] = useState<Skills>(resumeData.skills);
  const [newSkill, setNewSkill] = useState("");

  const addSkill = () => {
    if (newSkill.trim() && !skills.coreCompetencies.includes(newSkill.trim())) {
      const updatedSkills = {
        ...skills,
        coreCompetencies: [...skills.coreCompetencies, newSkill.trim()],
      };
      setSkills(updatedSkills);
      onDataChange({ skills: updatedSkills });
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    const updatedSkills = {
      ...skills,
      coreCompetencies: skills.coreCompetencies.filter(skill => skill !== skillToRemove),
    };
    setSkills(updatedSkills);
    onDataChange({ skills: updatedSkills });
  };

  const updateField = (field: keyof Skills, value: string) => {
    const updatedSkills = { ...skills, [field]: value };
    setSkills(updatedSkills);
    onDataChange({ skills: updatedSkills });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-900 mb-6">Skills & Competencies</h3>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Core Competencies *
          </label>
          
          {/* Skills Display */}
          <div className="flex flex-wrap gap-2 mb-4">
            {skills.coreCompetencies.map((skill, index) => (
              <Badge key={index} variant="default" className="bg-blue-600 text-white">
                {skill}
                <button
                  onClick={() => removeSkill(skill)}
                  className="ml-2 text-white hover:text-gray-200"
                >
                  <X size={12} />
                </button>
              </Badge>
            ))}
          </div>
          
          {/* Add Skill Input */}
          <div className="flex gap-2">
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Add a skill..."
              className="flex-1"
            />
            <Button
              onClick={addSkill}
              disabled={!newSkill.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus size={16} />
            </Button>
          </div>
          
          {skills.coreCompetencies.length === 0 && (
            <p className="text-sm text-red-600 mt-1">Please add at least one core competency.</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Certifications
          </label>
          <Textarea
            rows={4}
            value={skills.certifications}
            onChange={(e) => updateField("certifications", e.target.value)}
            placeholder="List your certifications, one per line..."
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Languages
          </label>
          <Textarea
            rows={3}
            value={skills.languages}
            onChange={(e) => updateField("languages", e.target.value)}
            placeholder="English: Native&#10;Spanish: Conversational&#10;French: Basic"
          />
        </div>
      </div>
    </div>
  );
}
