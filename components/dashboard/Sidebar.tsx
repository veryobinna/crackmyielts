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

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 z-50 
        ${isOpen ? "w-64" : "w-20"}`}
    >
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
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
                className="h-8 w-8"
              />
            )}
          </Link>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {isOpen ? (
              <ChevronLeft className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronRight className="w-5 h-5 text-gray-500" />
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
                            className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors
                              ${
                                pathname === child.href
                                  ? "bg-primary/10 text-primary"
                                  : "text-gray-500 hover:bg-gray-100"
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
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors
                      ${isOpen ? "justify-start" : "justify-center"}
                      ${
                        pathname === item.href
                          ? "bg-primary/10 text-primary"
                          : "text-gray-500 hover:bg-gray-100"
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
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={() => signOut()}
            className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg text-gray-500 hover:bg-gray-100 transition-colors w-full
              ${isOpen ? "justify-start" : "justify-center"}`}
          >
            <LogOut className="w-5 h-5" />
            {isOpen && <span className="ml-3">Log out</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}
