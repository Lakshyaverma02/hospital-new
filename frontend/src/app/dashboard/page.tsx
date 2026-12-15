"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DashboardIndexPage() {
  const router = useRouter();

  useEffect(() => {
    const userStr = localStorage.getItem("medicore_user") || localStorage.getItem("mediflow_user");
    if (!userStr) {
      router.push("/dashboard/admin");
      return;
    }

    try {
      const user = JSON.parse(userStr);
      switch (user.role) {
        case "SUPER_ADMIN":
          router.push("/dashboard/super-admin");
          break;
        case "HOSPITAL_ADMIN":
          router.push("/dashboard/admin");
          break;
        case "DOCTOR":
          router.push("/dashboard/doctor");
          break;
        case "NURSE":
          router.push("/dashboard/nurse");
          break;
        case "RECEPTIONIST":
          router.push("/dashboard/reception");
          break;
        case "PATIENT":
          router.push("/dashboard/patient");
          break;
        case "PHARMACIST":
          router.push("/dashboard/pharmacy");
          break;
        case "LAB_TECHNICIAN":
          router.push("/dashboard/laboratory");
          break;
        case "BILLING_ACCOUNTANT":
          router.push("/dashboard/billing");
          break;
        case "HR_MANAGER":
          router.push("/dashboard/hr");
          break;
        default:
          router.push("/dashboard/admin");
      }
    } catch (e) {
      router.push("/dashboard/admin");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-[#102A43] flex items-center justify-center text-white font-sans">
      <div className="flex items-center gap-3 animate-pulse">
        <div className="w-4 h-4 bg-teal-400 rounded-full" />
        <span className="text-sm font-bold tracking-tight">Routing to MediCore Role Dashboard...</span>
      </div>
    </div>
  );
}
