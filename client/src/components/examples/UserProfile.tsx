import UserProfile from '../UserProfile';

const mockUser = {
  id: "user-123",
  name: "Alex Johnson",
  email: "alex.johnson@example.com",
  joinDate: "March 2024",
  totalDownloads: 47,
  favoriteModels: 12
};

export default function UserProfileExample() {
  return (
    <UserProfile
      user={mockUser}
      onEditProfile={() => console.log('Edit profile clicked')}
    />
  );
}