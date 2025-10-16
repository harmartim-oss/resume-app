import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, Code } from "lucide-react";
import { PersonalInfoForm } from "./step-forms/personal-info-form";
import { ExperienceForm } from "./step-forms/experience-form";
import { EducationForm } from "./step-forms/education-form";
import { SkillsForm } from "./step-forms/skills-form";
import { PublicationsForm } from "./step-forms/publications-form";
import { ReviewForm } from "./step-forms/review-form";
import { ResumeData, CodeGenerationOptions } from "@/types/resume";

interface FormWizardProps {
  resumeData: ResumeData;
  selectedTemplate: string;
  generationOptions: CodeGenerationOptions;
  onDataChange: (data: Partial<ResumeData>) => void;
  onTemplateChange: (template: string) => void;
  onOptionsChange: (options: CodeGenerationOptions) => void;
  onGenerateCode: () => void;
  isGenerating: boolean;
}

const STEPS = [
  { id: 1, label: "Personal", component: PersonalInfoForm },
  { id: 2, label: "Experience", component: ExperienceForm },
  { id: 3, label: "Education", component: EducationForm },
  { id: 4, label: "Skills", component: SkillsForm },
  { id: 5, label: "Publications", component: PublicationsForm },
  { id: 6, label: "Review", component: ReviewForm },
];

export function FormWizard({
  resumeData,
  selectedTemplate,
  generationOptions,
  onDataChange,
  onTemplateChange,
  onOptionsChange,
  onGenerateCode,
  isGenerating,
}: FormWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = STEPS.length;
  const progress = (currentStep / totalSteps) * 100;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const CurrentStepComponent = STEPS[currentStep - 1].component;

  return (
    <>
      {/* Progress Indicator */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Resume Information</h2>
          <span className="text-sm text-gray-500">Step {currentStep} of {totalSteps}</span>
        </div>
        <Progress value={progress} className="mb-3" />
        <div className="flex justify-between text-xs text-gray-500">
          {STEPS.map((step, index) => (
            <span
              key={step.id}
              className={`step-label ${index < currentStep ? 'text-blue-600 font-medium' : ''}`}
            >
              {step.label}
            </span>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <CardContent className="p-6">
        <CurrentStepComponent
          resumeData={resumeData}
          selectedTemplate={selectedTemplate}
          generationOptions={generationOptions}
          onDataChange={onDataChange}
          onTemplateChange={onTemplateChange}
          onOptionsChange={onOptionsChange}
          onGenerateCode={onGenerateCode}
          isGenerating={isGenerating}
        />
      </CardContent>

      {/* Navigation */}
      <div className="p-6 border-t border-gray-200 flex justify-between">
        <Button
          onClick={handlePrevious}
          disabled={currentStep === 1}
          variant="outline"
        >
          <ChevronLeft className="mr-2" size={16} />
          Previous
        </Button>
        
        {currentStep < totalSteps ? (
          <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700">
            Next
            <ChevronRight className="ml-2" size={16} />
          </Button>
        ) : (
          <Button
            onClick={onGenerateCode}
            disabled={isGenerating}
            className="bg-green-600 hover:bg-green-700"
          >
            <Code className="mr-2" size={16} />
            {isGenerating ? "Generating..." : "Generate Python Code"}
          </Button>
        )}
      </div>
    </>
  );
}
