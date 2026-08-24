import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ArrowRight, Building, CheckCircle2, ShieldCheck, Zap } from "lucide-react";
import Link from "next/link";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session) {
    if (session.user.role === "ADMIN") {
      redirect("/admin");
    } else {
      redirect("/resident");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Building className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-extrabold text-slate-900 tracking-tight">Society Tracker</span>
          </div>
          <div className="flex gap-4">
            <Link href="/login" className="text-slate-600 hover:text-slate-900 font-medium px-4 py-2">
              Log in
            </Link>
            <Link href="/register" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 rounded-lg transition-colors shadow-sm shadow-blue-900/20">
              Sign up
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-5xl font-extrabold text-slate-900 leading-tight tracking-tight mb-6">
            Smarter Society Maintenance <span className="text-blue-600">Starts Here.</span>
          </h1>
          <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-xl">
            A comprehensive platform for residents to report issues and for admins to track, prioritize, and resolve them efficiently. Stay informed with real-time notice boards and automated email updates.
          </p>
          <div className="flex gap-4">
            <Link href="/register" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-4 rounded-xl text-lg transition-colors shadow-lg shadow-blue-900/20 flex items-center gap-2">
              Get Started <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
          
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Track Progress</h3>
                <p className="text-sm text-slate-500 mt-1">Full history of your complaints</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 rounded-lg shrink-0">
                <Zap className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Overdue Alerts</h3>
                <p className="text-sm text-slate-500 mt-1">Admins are notified of old issues</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-100 to-emerald-50 rounded-[3rem] transform rotate-3 scale-105 -z-10"></div>
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 to-emerald-400"></div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg text-slate-900">Recent Notices</h3>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">LIVE</span>
            </div>
            
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">Important</span>
                </div>
                <p className="text-sm font-bold text-slate-900">Water Supply Maintenance</p>
                <p className="text-xs text-slate-600 mt-1">Water supply will be interrupted between 2 PM to 4 PM.</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                <p className="text-sm font-bold text-slate-900">Upcoming Society Meeting</p>
                <p className="text-xs text-slate-600 mt-1">Join us this Sunday at the clubhouse.</p>
              </div>
            </div>
            
            <div className="mt-8 border-t border-slate-100 pt-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Secure & Private</p>
                  <p className="text-xs text-slate-500">Only verified residents have access</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
