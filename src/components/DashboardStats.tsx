"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getWhatsAppStats, type Stats } from "@/utils/stats";
import { RefreshCw, Send, Clock, Users, LayoutDashboard } from "lucide-react"; // Removed POS-specific icons
import { showSuccess } from "@/utils/toast";
// Removed Chart imports as they are no longer needed for POS daily sales

const StatTile = ({
  icon,
  label,
  value,
  trend,
  color = "blue",
  currency = false, // New prop for currency formatting
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  trend?: string;
  color?: "blue" | "green" | "orange" | "purple" | "red" | "cyan"; // Added more colors
  currency?: boolean;
}) => {
  const colorClasses = {
    blue: {
      bg: "bg-blue-50",
      icon: "text-blue-600",
      text: "text-blue-700",
    },
    green: {
      bg: "bg-green-50",
      icon: "text-green-600",
      text: "text-green-700",
    },
    orange: {
      bg: "bg-orange-50",
      icon: "text-orange-600",
      text: "text-orange-700",
    },
    purple: {
      bg: "bg-purple-50",
      icon: "text-purple-600",
      text: "text-purple-700",
    },
    red: {
      bg: "bg-red-50",
      icon: "text-red-600",
      text: "text-red-700",
    },
    cyan: {
      bg: "bg-cyan-50",
      icon: "text-cyan-600",
      text: "text-cyan-700",
    },
  };

  const currentColor = colorClasses[color];
  const formattedValue = currency ? `R ${Number(value).toFixed(2)}` : value.toLocaleString();

  return (
    <Card className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <div
              className={`p-3 rounded-lg ${currentColor.bg} ${currentColor.icon}`}> {/* Smaller padding */}
              {icon}
            </div>
          </div>
          <div className="text-base font-semibold text-gray-600 mb-1"> {/* Smaller font */}
            {label}
          </div>
          <div className={`text-3xl font-bold ${currentColor.text} mb-2`}> {/* Smaller font */}
            {formattedValue}
          </div>
          {trend && (
            <div className="text-xs font-medium text-green-600 mt-2 bg-green-50 px-2 py-0.5 rounded-full inline-block"> {/* Smaller font/padding */}
              {trend}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

const DashboardStats: React.FC = () => {
  const [whatsAppStats, setWhatsAppStats] = React.useState<Stats>(getWhatsAppStats());
  // Removed posStats state and import
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const refresh = async () => {
    setIsRefreshing(true);
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    setWhatsAppStats(getWhatsAppStats());
    // Removed refresh for POS stats
    setIsRefreshing(false);
    showSuccess("Dashboard updated successfully");
  };

  // Removed chartConfig as it's no longer needed

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Overview</h2>
          <p className="text-gray-600 text-lg mt-2">
            Your application statistics at a glance
          </p>
        </div>
        <Button
          variant="outline"
          size="lg"
          onClick={refresh}
          disabled={isRefreshing}
          className="flex m-2 items-center gap-3 border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-3 text-base font-medium">
          <RefreshCw
            className={`size-5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          {isRefreshing ? "Refreshing..." : "Refresh Stats"}
        </Button>
      </div>

      {/* WhatsApp Stats */}
      <h3 className="text-xl font-semibold text-gray-900 mt-6">WhatsApp Campaign Stats</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"> {/* Smaller gap */}
        <StatTile
          icon={<Send className="size-6" />}
          label="Messages Sent"
          value={whatsAppStats.sentCount}
          color="green"
        />
        <StatTile
          icon={<Clock className="size-6" />}
          label="Pending Messages"
          value={whatsAppStats.pendingCount}
          color="orange"
        />
        <StatTile
          icon={<Users className="size-6" />}
          label="Total Contacts"
          value={whatsAppStats.contactCount}
          color="blue"
        />
        <StatTile
          icon={<LayoutDashboard className="size-6" />}
          label="Active Groups"
          value={whatsAppStats.groupCount}
          color="purple"
        />
      </div>

      {/* Removed Store POS Analytical Data */}
      {/* Removed Daily Sales Graph */}
    </div>
  );
};

export default DashboardStats;