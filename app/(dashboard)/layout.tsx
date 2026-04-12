"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import Sidebar from "@/components/dashboard/Sidebar";
import { useState, useEffect } from "react";
import Image from "next/image";
import { Menu } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status } = useSession();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    const setInitialSidebarState = () => {
      setIsSidebarOpen(window.innerWidth >= 768); // 768px is the md breakpoint
    };

    // Set initial state
    setInitialSidebarState();

    // Update state when window is resized
    window.addEventListener('resize', setInitialSidebarState);

    // Cleanup
    return () => {
      window.removeEventListener('resize', setInitialSidebarState);
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">
          <Image
            src="/logo/crackmyielts-logo.png"
            alt="CrackMyIELTS Logo"
            width={150}
            height={40}
            className="h-10 w-auto"
          />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    redirect("/auth/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 dark:border-gray-800 dark:bg-gray-950 flex items-center px-4 md:hidden z-50">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <Menu className="w-5 h-5 text-gray-500 dark:text-gray-300" />
        </button>
        <Image
          src="/logo/crackmyielts-logo.png"
          alt="CrackMyIELTS Logo"
          width={150}
          height={40}
          className="h-8 w-auto ml-4"
        />
        <div className="ml-auto">
          <ThemeToggle compact />
        </div>
      </div>
      <main
        className={`transition-all duration-300 
        ${isSidebarOpen ? "md:ml-64" : "md:ml-20"} 
        ${isSidebarOpen ? "ml-0" : "ml-0"}
        md:pt-6 pt-20`}
      >
        <div className="px-4 md:px-6">{children}</div>
      </main>
    </div>
  );
}
