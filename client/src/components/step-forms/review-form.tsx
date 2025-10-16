import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, Code } from "lucide-react";
import { ResumeData, CodeGenerationOptions } from "@/types/resume";
import { RESUME_TEMPLATES } from "@/lib/templates";

interface ReviewFormProps {
  resumeData: ResumeData;
  selectedTemplate: string;
  generationOptions: CodeGenerationOptions;
  onTemplateChange: (template: string) => void;
  onOptionsChange: (options: CodeGenerationOptions) => void;
  onGenerateCode: () => void;
  isGenerating: boolean;
}

export function ReviewForm({
  resumeData,
  selectedTemplate,
  generationOptions,
  onTemplateChange,
  onOptionsChange,
  onGenerateCode,
  isGenerating,
}: ReviewFormProps) {
  const updateOption = (key: keyof CodeGenerationOptions, value: boolean) => {
    onOptionsChange({ ...generationOptions, [key]: value });
  };

  const isFormComplete = () => {
    return (
      resumeData.personalInfo.fullName &&
      resumeData.personalInfo.email &&
      resumeData.personalInfo.phone &&
      resumeData.personalInfo.address &&
      resumeData.personalInfo.brandingStatement &&
      resumeData.skills.coreCompetencies.length > 0
    );
  };

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-900 mb-6">Review & Generate</h3>
      
      <Alert className="mb-6 bg-blue-50 border-blue-200">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          Review your information and click "Generate Code" to create your Python script. 
          The generated code will appear in the preview panel on the right.
        </AlertDescription>
      </Alert>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Template Selection */}
        <Card className="bg-gray-50">
          <CardContent className="p-4">
            <h4 className="font-medium text-gray-900 mb-3">Template Options</h4>
            <RadioGroup value={selectedTemplate} onValueChange={onTemplateChange}>
              {Object.entries(RESUME_TEMPLATES).map(([key, template]) => (
                <div key={key} className="flex items-center space-x-2">
                  <RadioGroupItem value={key} id={key} />
                  <Label htmlFor={key} className="text-sm cursor-pointer">
                    {template.name}
                  </Label>
                </div>
              ))}
            </RadioGroup>
            <p className="text-xs text-gray-600 mt-2">
              {RESUME_TEMPLATES[selectedTemplate as keyof typeof RESUME_TEMPLATES]?.description}
            </p>
          </CardContent>
        </Card>
        
        {/* Export Settings */}
        <Card className="bg-gray-50">
          <CardContent className="p-4">
            <h4 className="font-medium text-gray-900 mb-3">Export Settings</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="comments"
                  checked={generationOptions.includeComments}
                  onCheckedChange={(checked) => updateOption("includeComments", checked as boolean)}
                />
                <Label htmlFor="comments" className="text-sm cursor-pointer">
                  Include comments in code
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="typeHints"
                  checked={generationOptions.addTypeHints}
                  onCheckedChange={(checked) => updateOption("addTypeHints", checked as boolean)}
                />
                <Label htmlFor="typeHints" className="text-sm cursor-pointer">
                  Add type hints
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="errorHandling"
                  checked={generationOptions.includeErrorHandling}
                  onCheckedChange={(checked) => updateOption("includeErrorHandling", checked as boolean)}
                />
                <Label htmlFor="errorHandling" className="text-sm cursor-pointer">
                  Include error handling
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Form Validation Summary */}
      {!isFormComplete() && (
        <Alert className="mb-6 bg-yellow-50 border-yellow-200">
          <Info className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            Please complete all required fields before generating the code. 
            Missing: {!resumeData.personalInfo.fullName && "Full Name, "}
            {!resumeData.personalInfo.email && "Email, "}
            {!resumeData.personalInfo.phone && "Phone, "}
            {!resumeData.personalInfo.address && "Address, "}
            {!resumeData.personalInfo.brandingStatement && "Branding Statement, "}
            {resumeData.skills.coreCompetencies.length === 0 && "Core Competencies"}
          </AlertDescription>
        </Alert>
      )}
      
      <Button
        onClick={onGenerateCode}
        disabled={!isFormComplete() || isGenerating}
        className="w-full bg-green-600 hover:bg-green-700"
        size="lg"
      >
        <Code className="mr-2" size={16} />
        {isGenerating ? "Generating Python Code..." : "Generate Python Code"}
      </Button>
    </div>
  );
}
