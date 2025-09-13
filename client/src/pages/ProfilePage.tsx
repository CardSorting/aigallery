import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import UserProfile from "@/components/UserProfile";

const mockUser = {
  id: "user-123",
  name: "Alex Johnson",
  email: "alex.johnson@example.com",
  joinDate: "March 2024",
  totalDownloads: 47,
  favoriteModels: 12
};

export default function ProfilePage() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        isAdmin={false}
        onSearch={(query) => console.log('Search:', query)}
      />
      
      <UserProfile
        user={mockUser}
        onEditProfile={() => console.log('Edit profile clicked')}
      />
      
      <Footer />
    </div>
  );
}