import { useState } from "react";
import Header from '../Header';

export default function HeaderExample() {
  const [isDark, setIsDark] = useState(false);
  
  return (
    <Header 
      isDarkMode={isDark}
      onToggleDarkMode={() => setIsDark(!isDark)}
      isAdmin={true}
      onSearch={(query) => console.log('Search:', query)}
    />
  );
}