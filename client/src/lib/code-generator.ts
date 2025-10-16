import { ResumeData, CodeGenerationOptions } from "@/types/resume";
import { RESUME_TEMPLATES, TemplateKey } from "./templates";

export function generatePythonCode(
  data: ResumeData,
  template: TemplateKey = "professional",
  options: Partial<CodeGenerationOptions> = {}
): string {
  const templateConfig = RESUME_TEMPLATES[template];
  const opts: CodeGenerationOptions = {
    includeComments: true,
    addTypeHints: false,
    includeErrorHandling: false,
    ...options
  };

  const imports = generateImports(opts);
  const helperFunctions = generateHelperFunctions(templateConfig, opts);
  const mainFunction = generateMainFunction(data, templateConfig, opts);
  const ifMainBlock = generateIfMainBlock(data);

  return [imports, helperFunctions, mainFunction, ifMainBlock].join("\n\n");
}

function generateImports(options: CodeGenerationOptions): string {
  const baseImports = [
    "from docx import Document",
    "from docx.shared import Pt, Inches, RGBColor",
    "from docx.enum.text import WD_ALIGN_PARAGRAPH",
    "from docx.oxml.ns import qn"
  ];

  if (options.includeErrorHandling) {
    baseImports.push("import os");
    baseImports.push("import sys");
  }

  return baseImports.join("\n");
}

function generateHelperFunctions(templateConfig: any, options: CodeGenerationOptions): string {
  const typeHint = options.addTypeHints ? ": None" : "";
  const comment = options.includeComments ? "\n    \"\"\"\n    Helper function to set font and styling for a run.\n    \"\"\"" : "";

  return `def set_font(run, name="${templateConfig.fonts.header}", size=${templateConfig.fonts.size.body}, bold=False, color=${templateConfig.colors.accent})${typeHint}:${comment}
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    ${options.includeComments ? "# Ensure compatibility with East Asian fonts if needed." : ""}
    run._element.rPr.rFonts.set(qn('w:eastAsia'), name)

def add_heading(document, text, level=1, size=${templateConfig.fonts.size.subheader}, bold=True, color=${templateConfig.colors.primary}, spacing_before=Pt(12), spacing_after=Pt(6))${typeHint}:${options.includeComments ? "\n    \"\"\"\n    Adds a heading with custom spacing, size, and color.\n    \"\"\"" : ""}
    heading = document.add_heading(text, level=level)
    for run in heading.runs:
        set_font(run, size=size, bold=bold, color=color)
    heading.paragraph_format.space_before = spacing_before
    heading.paragraph_format.space_after = spacing_after
    return heading

def add_paragraph(document, text, size=${templateConfig.fonts.size.body}, bold=False, spacing_before=Pt(0), spacing_after=Pt(6))${typeHint}:${options.includeComments ? "\n    \"\"\"\n    Adds a normal paragraph with custom size and spacing.\n    \"\"\"" : ""}
    paragraph = document.add_paragraph(text)
    paragraph.paragraph_format.space_before = spacing_before
    paragraph.paragraph_format.space_after = spacing_after
    for run in paragraph.runs:
        set_font(run, size=size, bold=bold)
    return paragraph

def add_bullet(document, text, indent=Inches(0.25))${typeHint}:${options.includeComments ? "\n    \"\"\"\n    Adds a bullet (list item) with a small left indent.\n    \"\"\"" : ""}
    paragraph = document.add_paragraph(style='List Bullet')
    paragraph.paragraph_format.left_indent = indent
    paragraph.paragraph_format.space_after = Pt(3)
    run = paragraph.add_run(text)
    set_font(run)
    return paragraph`;
}

function generateMainFunction(data: ResumeData, templateConfig: any, options: CodeGenerationOptions): string {
  const typeHint = options.addTypeHints ? ": None" : "";
  const docstring = options.includeComments ? '\n    """\n    Generates a professional resume document using python-docx\n    """' : "";
  
  let errorHandling = "";
  if (options.includeErrorHandling) {
    errorHandling = `
    try:
        ${generateDocumentContent(data, templateConfig, options).split('\n').join('\n        ')}
    except Exception as e:
        print(f"Error generating resume: {e}")
        sys.exit(1)`;
  } else {
    errorHandling = generateDocumentContent(data, templateConfig, options);
  }

  return `def create_resume(filename="${sanitizeFilename(data.personalInfo.fullName)}_Resume.docx")${typeHint}:${docstring}
    doc = Document()

    ${options.includeComments ? "# Set 1-inch margins on all sides." : ""}
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
    
${errorHandling.split('\n').map(line => '    ' + line).join('\n')}

    ${options.includeComments ? "# Save the final document" : ""}
    doc.save(filename)
    print(f"Resume saved as '{filename}'")`;
}

function generateDocumentContent(data: ResumeData, templateConfig: any, options: CodeGenerationOptions): string {
  const sections = [];

  // Header section
  sections.push(generateHeaderSection(data.personalInfo, options));

  // Professional branding statement
  if (data.personalInfo.brandingStatement) {
    sections.push(generateBrandingSection(data.personalInfo.brandingStatement, options));
  }

  // Experience section
  if (data.experience.length > 0) {
    sections.push(generateExperienceSection(data.experience, options));
  }

  // Education section
  if (data.education.length > 0) {
    sections.push(generateEducationSection(data.education, options));
  }

  // Skills section
  if (data.skills.coreCompetencies.length > 0 || data.skills.certifications || data.skills.languages) {
    sections.push(generateSkillsSection(data.skills, options));
  }

  // Publications section
  if (data.publications.publications || data.publications.affiliations || data.publications.awards) {
    sections.push(generatePublicationsSection(data.publications, options));
  }

  return sections.join('\n\n    ');
}

function generateHeaderSection(personalInfo: any, options: CodeGenerationOptions): string {
  const comment = options.includeComments ? "# --- Header (Name and Contact Information) ---\n    " : "";
  const credentials = personalInfo.credentials ? ` ${personalInfo.credentials}` : "";
  
  let contactInfo = `${personalInfo.address}    •    Phone: ${personalInfo.phone}    •    Email: ${personalInfo.email}`;
  if (personalInfo.website) {
    contactInfo += `\\nWebsite: ${personalInfo.website}`;
  }

  return `${comment}header = doc.add_paragraph()
    header.alignment = WD_ALIGN_PARAGRAPH.CENTER
    header_run = header.add_run("${personalInfo.fullName.toUpperCase()}${credentials}")
    set_font(header_run, size=16, bold=True)
    
    contact_info = "${contactInfo}"
    contact_para = doc.add_paragraph()
    contact_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    contact_run = contact_para.add_run(contact_info)
    set_font(contact_run, size=10)

    doc.add_paragraph()  # spacer`;
}

function generateBrandingSection(brandingStatement: string, options: CodeGenerationOptions): string {
  const comment = options.includeComments ? "# --- Professional Branding Statement ---\n    " : "";
  
  return `${comment}add_heading(doc, "Professional Branding Statement", level=1)
    branding_text = "${escapeString(brandingStatement)}"
    add_paragraph(doc, branding_text)`;
}

function generateExperienceSection(experience: any[], options: CodeGenerationOptions): string {
  const comment = options.includeComments ? "# --- Professional Experience ---\n    " : "";
  
  let experienceCode = `${comment}add_heading(doc, "Professional Experience", level=1)
    experience_entries = [`;

  experience.forEach(exp => {
    const responsibilities = exp.responsibilities.split('\n').filter(r => r.trim());
    const responsibilitiesArray = responsibilities.map(r => `"${escapeString(r.trim())}"`).join(',\n                ');
    
    experienceCode += `
        {
            "title": "${escapeString(exp.title)}",
            "company": "${escapeString(exp.company)} | ${escapeString(exp.startDate)} – ${escapeString(exp.endDate)}",
            "duties": [
                ${responsibilitiesArray}
            ]
        },`;
  });

  experienceCode += `
    ]
    for exp in experience_entries:
        exp_para = doc.add_paragraph()
        run_title = exp_para.add_run(exp["title"])
        set_font(run_title, bold=True)
        exp_para.add_run("\\n" + exp["company"])
        for duty in exp["duties"]:
            add_bullet(doc, duty)`;

  return experienceCode;
}

function generateEducationSection(education: any[], options: CodeGenerationOptions): string {
  const comment = options.includeComments ? "# --- Education ---\n    " : "";
  
  let educationCode = `${comment}add_heading(doc, "Education", level=1)
    education_entries = [`;

  education.forEach(edu => {
    educationCode += `
        {
            "degree": "${escapeString(edu.degree)}",
            "institution": "${escapeString(edu.institution)} | ${escapeString(edu.year)}",
            "details": "${escapeString(edu.details || '')}"
        },`;
  });

  educationCode += `
    ]
    for entry in education_entries:
        para_degree = doc.add_paragraph()
        run_degree = para_degree.add_run(entry["degree"])
        set_font(run_degree, bold=True)
        para_institution = doc.add_paragraph(entry["institution"])
        set_font(para_institution.runs[0])
        if entry["details"]:
            para_details = doc.add_paragraph(entry["details"])
            set_font(para_details.runs[0])
        doc.add_paragraph()  # extra spacing`;

  return educationCode;
}

function generateSkillsSection(skills: any, options: CodeGenerationOptions): string {
  const comment = options.includeComments ? "# --- Core Competencies ---\n    " : "";
  const competenciesArray = skills.coreCompetencies.map(skill => `"${escapeString(skill)}"`).join(',\n        ');
  
  let skillsCode = `${comment}add_heading(doc, "Core Competencies", level=1)
    competencies = [
        ${competenciesArray}
    ]
    for competency in competencies:
        add_bullet(doc, competency)`;

  if (skills.certifications) {
    skillsCode += `\n\n    add_heading(doc, "Certifications", level=1)
    certifications_text = "${escapeString(skills.certifications)}"
    for cert in certifications_text.split('\\n'):
        if cert.strip():
            add_bullet(doc, cert.strip())`;
  }

  if (skills.languages) {
    skillsCode += `\n\n    add_heading(doc, "Languages", level=1)
    languages_text = "${escapeString(skills.languages)}"
    for lang in languages_text.split('\\n'):
        if lang.strip():
            add_bullet(doc, lang.strip())`;
  }

  return skillsCode;
}

function generatePublicationsSection(publications: any, options: CodeGenerationOptions): string {
  const comment = options.includeComments ? "# --- Publications & Additional Information ---\n    " : "";
  let pubCode = comment;

  if (publications.publications) {
    pubCode += `add_heading(doc, "Publications", level=1)
    publications_text = "${escapeString(publications.publications)}"
    for pub in publications_text.split('\\n'):
        if pub.strip():
            add_bullet(doc, pub.strip())`;
  }

  if (publications.affiliations) {
    if (publications.publications) pubCode += '\n\n    ';
    pubCode += `add_heading(doc, "Professional Affiliations", level=1)
    affiliations_text = "${escapeString(publications.affiliations)}"
    for affiliation in affiliations_text.split('\\n'):
        if affiliation.strip():
            add_bullet(doc, affiliation.strip())`;
  }

  if (publications.awards) {
    if (publications.publications || publications.affiliations) pubCode += '\n\n    ';
    pubCode += `add_heading(doc, "Awards & Recognition", level=1)
    awards_text = "${escapeString(publications.awards)}"
    for award in awards_text.split('\\n'):
        if award.strip():
            add_bullet(doc, award.strip())`;
  }

  return pubCode;
}

function generateIfMainBlock(data: ResumeData): string {
  const filename = `${sanitizeFilename(data.personalInfo.fullName)}_Resume.docx`;
  return `if __name__ == "__main__":
    create_resume("${filename}")`;
}

function escapeString(str: string): string {
  return str.replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9]/g, '_');
}

// Export for server-side usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { generatePythonCode };
}
