'use client'

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import UserProfile from "@/components/UserProfile";
import { useUser } from "@/hooks/use-api";

export default function ProfilePage() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();
  
  // Redirect to sign in if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  const userId = session?.user?.id;
  const { data: user, loading: userLoading, error: userError } = useUser(userId || "");

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  // Show loading while session is being checked
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  // Don't render anything if not authenticated (redirect will happen)
  if (status === "unauthenticated" || !userId) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        isAdmin={false}
        onSearch={(query) => console.log('Search:', query)}
      />
      
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Profile Header */}
        {userLoading ? (
          <div className="p-8 text-center">Loading profile...</div>
        ) : userError ? (
          <div className="p-8 text-center text-red-500">Error loading profile: {userError}</div>
        ) : user ? (
          <UserProfile
            user={{
              id: user.id,
              name: user.name,
              email: user.email,
              avatar: user.avatar || undefined,
              joinDate: user.joinDate instanceof Date ? user.joinDate.toISOString().split('T')[0] : String(user.joinDate),
              totalDownloads: 0, // This would come from API in real implementation
              favoriteModels: 0 // This would come from API in real implementation
            }}
            onEditProfile={() => console.log('Edit profile clicked')}
          />
        ) : (
          <div className="p-8 text-center">No user data available</div>
        )}
      </div>
      
      <Footer />
    </div>
  );
}