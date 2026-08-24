"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Home, ClipboardList, Bell, LogOut, LayoutDashboard, CalendarDays, Shield, BarChart3 } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-white/40 backdrop-blur-md border-b border-white/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Home className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900 tracking-tight">
                Society Tracker
              </span>
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            {session ? (
              <>
                <Link href={session.user.role === "ADMIN" ? "/admin" : "/resident"} className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 text-sm font-medium transition-colors">
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Link>
                <Link href={session.user.role === "ADMIN" ? "/admin/amenities" : "/resident/amenities"} className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 text-sm font-medium transition-colors">
                  <CalendarDays className="h-4 w-4" /> Amenities
                </Link>
                <Link href={session.user.role === "ADMIN" ? "/admin/dues" : "/resident/dues"} className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 text-sm font-medium transition-colors">
                  <ClipboardList className="h-4 w-4" /> Dues
                </Link>
                <Link href={session.user.role === "ADMIN" ? "/admin/visitors" : "/resident/visitors"} className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 text-sm font-medium transition-colors">
                  <Shield className="h-4 w-4" /> Visitors
                </Link>
                <Link href={session.user.role === "ADMIN" ? "/admin/polls" : "/resident/polls"} className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 text-sm font-medium transition-colors">
                  <BarChart3 className="h-4 w-4" /> Polls
                </Link>
                <Link href="/notices" className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 text-sm font-medium transition-colors">
                  <Bell className="h-4 w-4" /> Notices
                </Link>
                <div className="h-6 w-px bg-slate-300 mx-2"></div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-600 hidden sm:block">
                    {session.user.name}
                  </span>
                  <ThemeToggle />
                  <button
                    onClick={() => signOut()}
                    className="bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700/50 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-md text-sm font-medium transition-all shadow-sm flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:block">Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <ThemeToggle />
                <Link href="/login" className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 text-sm font-medium transition-colors">
                  Login
                </Link>
                <Link href="/register" className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm shadow-blue-900/20">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
