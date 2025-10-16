import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { ResumeData, Publications } from "@/types/resume";

interface PublicationsFormProps {
  resumeData: ResumeData;
  onDataChange: (data: Partial<ResumeData>) => void;
}

export function PublicationsForm({ resumeData, onDataChange }: PublicationsFormProps) {
  const [publications, setPublications] = useState<Publications>(resumeData.publications);

  const updateField = (field: keyof Publications, value: string) => {
    const updatedPublications = { ...publications, [field]: value };
    setPublications(updatedPublications);
    onDataChange({ publications: updatedPublications });
  };

  return (
    <div>
      <h3 className="text-lg font-medium text-gray-900 mb-6">Publications & Additional Information</h3>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Publications
          </label>
          <Textarea
            rows={4}
            value={publications.publications}
            onChange={(e) => updateField("publications", e.target.value)}
            placeholder="List your publications, research papers, articles, or book chapters..."
          />
          <p className="text-xs text-gray-500 mt-1">
            Include full citations with authors, titles, journals, and dates.
          </p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Professional Affiliations
          </label>
          <Textarea
            rows={3}
            value={publications.affiliations}
            onChange={(e) => updateField("affiliations", e.target.value)}
            placeholder="Professional organizations, bar associations, academic societies..."
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Awards & Recognition
          </label>
          <Textarea
            rows={3}
            value={publications.awards}
            onChange={(e) => updateField("awards", e.target.value)}
            placeholder="Awards, honors, recognition, scholarships..."
          />
        </div>
      </div>
    </div>
  );
}
