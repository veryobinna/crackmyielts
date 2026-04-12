"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import {
  BookOpen,
  Clock,
  Home,
  ChevronLeft,
  ChevronRight,
  PenTool,
  Headphones,
  MessageSquare,
  BookOpenText,
  Settings,
  LogOut,
} from "lucide-react";
import { useCallback } from "react"; // Add this import
import ThemeToggle from "@/components/ThemeToggle";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const navigation = [
  { name: "Dashboard", href: "/app", icon: Home },
  {
    name: "Practice",
    icon: BookOpen,
    children: [
      { name: "Writing", href: "/app/practice/writing", icon: PenTool },
      { name: "Reading", href: "/app/practice/reading", icon: BookOpenText },
      { name: "Listening", href: "/app/practice/listening", icon: Headphones },
      { name: "Speaking", href: "/app/practice/speaking", icon: MessageSquare },
    ],
  },
  { name: "Exam Mode", href: "/app/exam-mode", icon: Clock },
  { name: "Settings", href: "/app/settings", icon: Settings },
];

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const pathname = usePathname();
  const handleMobileLinkClick = useCallback(() => {
    // Check if we're on mobile by checking window width
    if (window.innerWidth < 768) {
      // 768px is the standard md breakpoint in Tailwind
      setIsOpen(false);
    }
  }, [setIsOpen]);

  return (
    <>
      <aside
        className={`fixed top-0 left-0 h-screen bg-white border-r border-gray-200 dark:border-gray-800 dark:bg-gray-950 transition-all duration-300
          ${isOpen ? "md:w-64 w-64" : "md:w-20 w-0"} 
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="flex flex-col h-full relative">
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-800">
            <Link href="/app" className="flex items-center">
              {isOpen ? (
                <Image
                  src="/logo/crackmyielts-logo.png"
                  alt="CrackMyIELTS Logo"
                  width={150}
                  height={40}
                  className="h-8 w-auto"
                />
              ) : (
                <Image
                  src="/logo/crackmyielts-logo.png"
                  alt="CrackMyIELTS Logo"
                  width={32}
                  height={32}
                  className="h-8 w-8 md:block hidden"
                />
              )}
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {isOpen ? (
                <ChevronLeft className="w-5 h-5 text-gray-500 dark:text-gray-300" />
              ) : (
                <ChevronRight className="w-5 h-5 text-gray-500 dark:text-gray-300 hidden md:block" />
              )}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {navigation.map((item) =>
                item.children ? (
                  <li key={item.name} className="space-y-1">
                    <div
                      className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg
                        ${isOpen ? "justify-start" : "justify-center"}
                        text-gray-500`}
                    >
                      <item.icon className="w-5 h-5" />
                      {isOpen && <span className="ml-3">{item.name}</span>}
                    </div>
                    {isOpen && (
                      <ul className="space-y-1 pl-4">
                        {item.children.map((child) => (
                          <li key={child.name}>
                            <Link
                              href={child.href}
                              onClick={handleMobileLinkClick}
                              className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors
                                ${
                                  pathname === child.href
                                    ? "bg-primary/10 text-primary"
                                    : "text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                                }`}
                            >
                              <child.icon className="w-4 h-4" />
                              <span className="ml-3">{child.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ) : (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={handleMobileLinkClick}
                      className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors
                        ${isOpen ? "justify-start" : "justify-center"}
                        ${
                          pathname === item.href
                            ? "bg-primary/10 text-primary"
                            : "text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                    >
                      <item.icon className="w-5 h-5" />
                      {isOpen && <span className="ml-3">{item.name}</span>}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-3">
            {isOpen ? <ThemeToggle /> : <ThemeToggle compact />}
            <button
              onClick={() => {
                handleMobileLinkClick();
                signOut();
              }}
              className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors w-full
                ${isOpen ? "justify-start" : "justify-center"}`}
            >
              <LogOut className="w-5 h-5" />
              {isOpen && <span className="ml-3">Log out</span>}
            </button>
          </div>
        </div>
      </aside>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
