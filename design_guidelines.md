# AI Model Marketplace Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from CivitAI and Mac App Store for their clean model showcases and intuitive browsing experience. This is an experience-focused application where visual appeal drives engagement with AI models.

## Core Design Elements

### Color Palette
**Light Mode:**
- Primary: 231 70% 58% (indigo #6366F1)
- Secondary: 258 90% 66% (purple #8B5CF6) 
- Background: 210 40% 98% (light grey #F8FAFC)
- Cards: 0 0% 100% (white #FFFFFF)
- Text: 215 25% 27% (slate #1E293B)
- Accent: 38 92% 50% (amber #F59E0B)

**Dark Mode:**
- Primary: 231 70% 65% (lighter indigo)
- Secondary: 258 85% 72% (lighter purple)
- Background: 222 84% 5% (dark slate)
- Cards: 215 28% 17% (dark grey cards)
- Text: 210 40% 98% (light text)
- Accent: 38 92% 55% (brighter amber)

### Typography
- **Primary Font**: Inter for body text and UI elements
- **Secondary Font**: Poppins for headings and emphasis
- **Hierarchy**: Large headings (32px), section titles (24px), body text (16px), captions (14px)
- **Weight Distribution**: Regular (400) for body, Medium (500) for labels, SemiBold (600) for headings

### Layout System
**Spacing**: Tailwind units of 4, 6, and 8 (16px, 24px, 32px) as primary spacing rhythm
- Container max-width: 1200px with responsive padding
- Card-based grid layouts with consistent 24px gaps
- Mobile-first responsive breakpoints

### Component Library

**Navigation**
- Top navigation bar with logo, search, and user actions
- Category sidebar with collapsible sections
- Breadcrumb navigation for deep browsing

**Model Cards**
- Large preview image (aspect ratio 16:9)
- Model name, creator, rating stars
- Download count and category tags
- Prominent download button with indigo background

**Discovery Sections**
- Featured models carousel with large cards
- Trending section with compact grid
- Category browsing with visual category cards
- Search results with filterable sidebar

**Model Detail Pages**
- Hero section with large model preview gallery
- Metadata sidebar (file size, format, ratings)
- Description and sample images grid
- Download/install prominent CTA button

**Admin Interface**
- Clean dashboard with model management table
- Upload form with drag-drop file handling
- Metadata editing with rich text descriptions
- Model status controls (featured, trending, hidden)

### Visual Treatments
**Gradients**: Subtle gradients from indigo to purple for hero backgrounds and featured content cards. Use sparingly on primary CTA buttons and accent elements.

**Cards**: White backgrounds with subtle shadows (0 1px 3px rgba(0,0,0,0.1)) and rounded corners (8px radius)

**Interactive States**: Hover effects with slight elevation increase and color brightening. Focus states with indigo outline rings.

### Images
**Hero Section**: Large banner showcasing featured AI models with sample generations in a mosaic layout
**Model Previews**: High-quality sample images in gallery format on listing pages
**Category Icons**: Clean, minimal icons representing different AI model types (portraits, landscapes, art styles)
**Placeholder Images**: Subtle branded placeholders for models without preview images

The design emphasizes visual discovery through rich imagery while maintaining clean, app store-like navigation patterns that make browsing and finding models intuitive for users.