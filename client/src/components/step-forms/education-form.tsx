import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { ResumeData, EducationEntry } from "@/types/resume";

interface EducationFormProps {
  resumeData: ResumeData;
  onDataChange: (data: Partial<ResumeData>) => void;
}

export function EducationForm({ resumeData, onDataChange }: EducationFormProps) {
  const [educationEntries, setEducationEntries] = useState<EducationEntry[]>(
    resumeData.education.length > 0 ? resumeData.education : [createNewEducation()]
  );

  function createNewEducation(): EducationEntry {
    return {
      id: Date.now().toString(),
      degree: "",
      institution: "",
      year: "",
      gpa: "",
      details: "",
    };
  }

  const addEducation = () => {
    const newEducation = [...educationEntries, createNewEducation()];
    setEducationEntries(newEducation);
    updateResumeData(newEducation);
  };

  const removeEducation = (id: string) => {
    const newEducation = educationEntries.filter(edu => edu.id !== id);
    setEducationEntries(newEducation);
    updateResumeData(newEducation);
  };

  const updateEducation = (id: string, field: keyof EducationEntry, value: string) => {
    const newEducation = educationEntries.map(edu =>
      edu.id === id ? { ...edu, [field]: value } : edu
    );
    setEducationEntries(newEducation);
    updateResumeData(newEducation);
  };

  const updateResumeData = (newEducation: EducationEntry[]) => {
    onDataChange({ education: newEducation });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-medium text-gray-900">Education</h3>
        <Button onClick={addEducation} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2" size={16} />
          Add Education
        </Button>
      </div>

      <div className="space-y-6">
        {educationEntries.map((education) => (
          <Card key={education.id} className="bg-gray-50">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Degree *
                  </label>
                  <Input
                    value={education.degree}
                    onChange={(e) => updateEducation(education.id, "degree", e.target.value)}
                    placeholder="Bachelor of Science, Master of Arts, etc."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Institution *
                  </label>
                  <Input
                    value={education.institution}
                    onChange={(e) => updateEducation(education.id, "institution", e.target.value)}
                    placeholder="University or school name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year *
                  </label>
                  <Input
                    value={education.year}
                    onChange={(e) => updateEducation(education.id, "year", e.target.value)}
                    placeholder="2020 or 2018-2022"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    GPA (Optional)
                  </label>
                  <Input
                    value={education.gpa}
                    onChange={(e) => updateEducation(education.id, "gpa", e.target.value)}
                    placeholder="3.8/4.0"
                  />
                </div>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specialization, Awards, or Additional Details
                </label>
                <Textarea
                  rows={2}
                  value={education.details}
                  onChange={(e) => updateEducation(education.id, "details", e.target.value)}
                  placeholder="Magna Cum Laude, Dean's List, relevant coursework, honors, etc."
                />
              </div>
              
              {educationEntries.length > 1 && (
                <Button
                  onClick={() => removeEducation(education.id)}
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
