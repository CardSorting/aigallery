# DreamBeesArt - AI Model Gallery

A modern, full-stack web application for discovering, browsing, and downloading AI image generation models. Built with React, Express, and PostgreSQL, featuring a beautiful, responsive interface inspired by CivitAI and Mac App Store design patterns.

![DreamBeesArt](https://img.shields.io/badge/DreamBeesArt-AI%20Gallery-blue?style=for-the-badge&logo=react)

## ✨ Features

### 🎨 **Model Discovery**
- **Browse Models**: Explore a curated collection of AI image generation models
- **Featured Models**: Highlighted premium models with special placement
- **Category Filtering**: Filter by portrait, landscape, anime, artistic styles, and more
- **Advanced Search**: Find models by name, creator, or tags
- **Rating System**: Community-driven ratings and reviews

### 👤 **User Experience**
- **User Profiles**: Track downloads, favorites, and personal collections
- **Favorites System**: Save and organize your preferred models
- **Download Tracking**: Keep track of your downloaded models
- **Dark/Light Mode**: Seamless theme switching
- **Responsive Design**: Optimized for desktop, tablet, and mobile

### 🔧 **Admin Features**
- **Model Management**: Upload, edit, and manage AI models
- **Analytics Dashboard**: Track downloads, user engagement, and platform metrics
- **Featured Model Controls**: Promote models to featured status
- **Content Moderation**: Manage model visibility and quality

### 🎯 **Technical Features**
- **Modern UI Components**: Built with Radix UI and Tailwind CSS
- **Type Safety**: Full TypeScript implementation
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Real-time Updates**: Live data synchronization
- **File Storage**: Secure model file handling

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd aigallery
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Configure your `.env` file:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/dreambeesart"
   NODE_ENV="development"
   PORT=5000
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5000`

## 📁 Project Structure

```
aigallery/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── ui/        # Base UI components (shadcn/ui)
│   │   │   ├── Header.tsx # Navigation header
│   │   │   ├── Footer.tsx # Site footer
│   │   │   ├── ModelCard.tsx
│   │   │   └── ...
│   │   ├── pages/         # Route components
│   │   │   ├── HomePage.tsx
│   │   │   ├── AdminPage.tsx
│   │   │   ├── ProfilePage.tsx
│   │   │   └── ...
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/          # Utilities and configurations
│   │   └── main.tsx      # Application entry point
├── server/                # Express backend
│   ├── index.ts          # Server setup
│   ├── routes.ts         # API routes
│   ├── db.ts            # Database connection
│   └── storage.ts       # File storage handling
├── shared/               # Shared types and schemas
│   └── schema.ts        # Database schema definitions
├── attached_assets/      # Static assets and generated images
└── dist/                # Production build output
```

## 🎨 Design System

DreamBeesArt follows a carefully crafted design system inspired by modern app stores:

### **Color Palette**
- **Primary**: Indigo (#6366F1) - Used for CTAs and brand elements
- **Secondary**: Purple (#8B5CF6) - Accent colors and highlights  
- **Background**: Light grey (#F8FAFC) / Dark slate (dark mode)
- **Cards**: White / Dark grey with subtle shadows
- **Text**: Slate (#1E293B) / Light text (dark mode)

### **Typography**
- **Primary Font**: Inter for body text and UI elements
- **Secondary Font**: Poppins for headings and emphasis
- **Responsive Scale**: 14px → 16px → 18px → 24px → 32px

### **Components**
- **Cards**: Rounded corners (8px), subtle shadows, hover effects
- **Buttons**: Primary (indigo), secondary (outline), ghost (minimal)
- **Navigation**: Clean top bar with search and user actions
- **Grid Layouts**: Responsive 1-3 column layouts with 24px gaps

## 🛠️ Tech Stack

### **Frontend**
- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Full type safety and better developer experience
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Accessible, unstyled UI components
- **Wouter** - Lightweight client-side routing
- **TanStack Query** - Server state management and caching

### **Backend**
- **Express.js** - Fast, unopinionated web framework
- **TypeScript** - Type-safe server-side development
- **Drizzle ORM** - Type-safe database queries and migrations
- **PostgreSQL** - Robust relational database
- **Zod** - Schema validation and type inference

### **Development Tools**
- **ESBuild** - Fast JavaScript bundler
- **PostCSS** - CSS processing with Tailwind
- **Drizzle Kit** - Database migration and introspection

## 📊 Database Schema

### **Models Table**
```sql
- id: UUID (Primary Key)
- title: Text (Model name)
- creator: Text (Creator name)
- description: Text (Model description)
- category: Text (Model category)
- tags: Text[] (Searchable tags)
- imageUrl: Text (Preview image)
- sampleImages: Text[] (Gallery images)
- fileSize: Text (Download size)
- format: Text (File format)
- version: Text (Model version)
- downloads: Integer (Download count)
- rating: Decimal (Average rating)
- reviewCount: Integer (Number of reviews)
- isFeatured: Boolean (Featured status)
- createdAt: Timestamp
- updatedAt: Timestamp
```

### **Users Table**
```sql
- id: UUID (Primary Key)
- username: Text (Unique username)
- email: Text (Unique email)
- password: Text (Hashed password)
- name: Text (Display name)
- avatar: Text (Avatar URL)
- isAdmin: Boolean (Admin status)
- joinDate: Timestamp
```

### **Relationships**
- **User Favorites**: Many-to-many relationship between users and models
- **Download History**: Track user download activity
- **Reviews**: Future feature for model ratings and comments

## 🚀 Deployment

### **Production Build**
```bash
npm run build
npm start
```

### **Environment Variables**
```env
NODE_ENV=production
DATABASE_URL=postgresql://...
PORT=5000
```

### **Docker Support** (Coming Soon)
```bash
docker build -t dreambeesart .
docker run -p 5000:5000 dreambeesart
```

## 🤝 Contributing

We welcome contributions to DreamBeesArt! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes**: Follow our coding standards and add tests
4. **Commit your changes**: `git commit -m 'Add amazing feature'`
5. **Push to the branch**: `git push origin feature/amazing-feature`
6. **Open a Pull Request**: Describe your changes and link any issues

### **Development Guidelines**
- Follow TypeScript best practices
- Use meaningful commit messages
- Add JSDoc comments for complex functions
- Ensure responsive design for all new components
- Test on multiple browsers and devices

## 📝 API Documentation

### **Models API**
- `GET /api/models` - List all models with filtering
- `GET /api/models/:id` - Get model details
- `POST /api/models` - Create new model (admin only)
- `PUT /api/models/:id` - Update model (admin only)
- `DELETE /api/models/:id` - Delete model (admin only)

### **Categories API**
- `GET /api/categories` - List all categories
- `GET /api/categories/:name` - Get models in category

### **User API**
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile
- `GET /api/favorites` - Get user's favorite models
- `POST /api/favorites` - Add model to favorites

### **Admin API**
- `GET /api/stats` - Get platform statistics
- `GET /api/admin/models` - Admin model management
- `POST /api/admin/upload` - Upload new model files

## 🐛 Troubleshooting

### **Common Issues**

**Database Connection Errors**
```bash
# Check PostgreSQL is running
sudo service postgresql status

# Verify connection string in .env
DATABASE_URL="postgresql://user:pass@localhost:5432/db"
```

**Build Errors**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check TypeScript errors
npm run check
```

**Port Already in Use**
```bash
# Find process using port 5000
lsof -ti:5000
kill -9 <PID>
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **CivitAI** - Design inspiration for model browsing experience
- **Mac App Store** - UI/UX patterns for app-like interface
- **shadcn/ui** - Beautiful, accessible UI components
- **Radix UI** - Unstyled, accessible component primitives
- **Tailwind CSS** - Utility-first CSS framework

## 📞 Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Open a GitHub issue for bugs or feature requests
- **Discussions**: Use GitHub Discussions for questions and ideas

---

**Made with ❤️ for the AI community**

*DreamBeesArt - Where AI creativity meets beautiful design*
