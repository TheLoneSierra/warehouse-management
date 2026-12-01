import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-[#090711] text-slate-100">
      <div className="hidden shrink-0 lg:block"><Sidebar /></div>
      <main className="min-w-0 flex-1">
        <Header />
        <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}