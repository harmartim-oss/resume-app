import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { experienceEntrySchema } from "@shared/schema";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { ResumeData, ExperienceEntry } from "@/types/resume";

interface ExperienceFormProps {
  resumeData: ResumeData;
  onDataChange: (data: Partial<ResumeData>) => void;
}

export function ExperienceForm({ resumeData, onDataChange }: ExperienceFormProps) {
  const [experiences, setExperiences] = useState<ExperienceEntry[]>(
    resumeData.experience.length > 0 ? resumeData.experience : [createNewExperience()]
  );

  function createNewExperience(): ExperienceEntry {
    return {
      id: Date.now().toString(),
      title: "",
      company: "",
      startDate: "",
      endDate: "",
      responsibilities: "",
    };
  }

  const addExperience = () => {
    const newExperiences = [...experiences, createNewExperience()];
    setExperiences(newExperiences);
    updateResumeData(newExperiences);
  };

  const removeExperience = (id: string) => {
    const newExperiences = experiences.filter(exp => exp.id !== id);
    setExperiences(newExperiences);
    updateResumeData(newExperiences);
  };

  const updateExperience = (id: string, field: keyof ExperienceEntry, value: string) => {
    const newExperiences = experiences.map(exp =>
      exp.id === id ? { ...exp, [field]: value } : exp
    );
    setExperiences(newExperiences);
    updateResumeData(newExperiences);
  };

  const updateResumeData = (newExperiences: ExperienceEntry[]) => {
    onDataChange({ experience: newExperiences });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-medium text-gray-900">Professional Experience</h3>
        <Button onClick={addExperience} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2" size={16} />
          Add Experience
        </Button>
      </div>

      <div className="space-y-6">
        {experiences.map((experience, index) => (
          <Card key={experience.id} className="bg-gray-50">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title *
                  </label>
                  <Input
                    value={experience.title}
                    onChange={(e) => updateExperience(experience.id, "title", e.target.value)}
                    placeholder="Your job title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company *
                  </label>
                  <Input
                    value={experience.company}
                    onChange={(e) => updateExperience(experience.id, "company", e.target.value)}
                    placeholder="Company name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <Input
                    value={experience.startDate}
                    onChange={(e) => updateExperience(experience.id, "startDate", e.target.value)}
                    placeholder="January 2020"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date *
                  </label>
                  <Input
                    value={experience.endDate}
                    onChange={(e) => updateExperience(experience.id, "endDate", e.target.value)}
                    placeholder="Present or December 2023"
                  />
                </div>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Key Responsibilities & Achievements *
                </label>
                <Textarea
                  rows={4}
                  value={experience.responsibilities}
                  onChange={(e) => updateExperience(experience.id, "responsibilities", e.target.value)}
                  placeholder="• Led cross-functional teams to deliver projects on time and under budget&#10;• Increased sales by 25% through strategic market analysis&#10;• Developed and implemented new processes that improved efficiency by 30%"
                />
              </div>
              
              {experiences.length > 1 && (
                <Button
                  onClick={() => removeExperience(experience.id)}
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="mr-1" size={14} />
                  Remove
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
