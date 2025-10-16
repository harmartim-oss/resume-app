export const RESUME_TEMPLATES = {
  professional: {
    name: "Professional Template",
    description: "Clean and traditional format suitable for most industries",
    colors: {
      primary: "RGBColor(21, 101, 192)",
      secondary: "RGBColor(64, 64, 64)",
      accent: "RGBColor(0, 0, 0)"
    },
    fonts: {
      header: "Calibri",
      body: "Calibri",
      size: {
        header: 16,
        subheader: 12,
        body: 11
      }
    }
  },
  academic: {
    name: "Academic Template",
    description: "Formal layout for academic and research positions",
    colors: {
      primary: "RGBColor(0, 48, 87)",
      secondary: "RGBColor(96, 96, 96)",
      accent: "RGBColor(0, 0, 0)"
    },
    fonts: {
      header: "Times New Roman",
      body: "Times New Roman",
      size: {
        header: 16,
        subheader: 14,
        body: 12
      }
    }
  },
  executive: {
    name: "Executive Template",
    description: "Modern and bold design for senior-level positions",
    colors: {
      primary: "RGBColor(26, 35, 126)",
      secondary: "RGBColor(117, 117, 117)",
      accent: "RGBColor(245, 124, 0)"
    },
    fonts: {
      header: "Arial",
      body: "Arial",
      size: {
        header: 18,
        subheader: 13,
        body: 11
      }
    }
  }
};

export type TemplateKey = keyof typeof RESUME_TEMPLATES;
