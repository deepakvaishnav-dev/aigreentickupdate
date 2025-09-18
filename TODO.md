# TemplateForm Refactoring TODO

## Overview
Refactor the large TemplateForm.tsx component by breaking it into multiple smaller, reusable components. Ensure all components are mobile responsive.

## Steps
- [ ] Create TemplateFormParts subfolder under src/components/campaigns/
- [ ] Extract TemplateDetailsSection component (name, category, language inputs)
- [ ] Extract TemplateTypeSelector component (standard/carousel toggle)
- [ ] Extract CarouselCardsSection component (carousel cards management)
- [ ] Extract StandardTemplateBodySection component (body text, formatting, variables for standard templates)
- [ ] Extract AuthenticationTemplateBodySection component (authentication-specific body and settings)
- [ ] Extract HeaderSection component (header media/text selection)
- [ ] Extract FooterSection component (footer text input)
- [ ] Extract ButtonsSection component (buttons management)
- [ ] Update TemplateForm.tsx to import and use all new components
- [ ] Ensure mobile responsiveness across all components (use responsive Tailwind classes)
- [ ] Test the refactored TemplateForm functionality
