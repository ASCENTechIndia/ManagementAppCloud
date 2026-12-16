import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../Components/NewLayout";
import { FaWallet, FaMoneyBillAlt } from "react-icons/fa";
import { GiMoneyStack } from "react-icons/gi";
import { PiSealPercentFill } from "react-icons/pi";
import { BsGraphUp } from "react-icons/bs";
import DashboardCard from "../../Components/NewDashboardCard";

const tilesData = [
  {
    id: 1,
    title: "Tax Collection",
    icon: FaWallet,
    route: "Taxcollection",
    iconBg: "bg-gradient-to-br from-blue-500 to-cyan-400",
  },
  {
    id: 2,
    title: "Wardwise Tax Collection",
    icon: GiMoneyStack,
    route: "WardWiseTaxColl",
    iconBg: "bg-gradient-to-br from-purple-500 to-violet-400",
  },
  {
    id: 3,
    title: "Total Collection Percentage",
    icon: PiSealPercentFill,
    route: "TotalCollPercent",
    iconBg: "bg-gradient-to-br from-emerald-500 to-green-400",
  },
  {
    id: 4,
    title: "Zonewise Tax Collection",
    icon: BsGraphUp,
    route: "ZoneWiseTaxColl",
    iconBg: "bg-gradient-to-br from-orange-500 to-amber-400",
  },
];

export default function CFCDashboard() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const handleGoBack = () => {
    navigate("/departments");
  };

  const filteredTiles = tilesData.filter((t) =>
    t.title.toLowerCase().includes(query.toLowerCase())
  );

  const openFeature = (route) => {
    const payload = { type: "navigate", route };

    if (window.ToFlutter && window.ToFlutter.postMessage) {
      window.ToFlutter.postMessage(JSON.stringify(payload));
    } else {
      navigate(`/${route}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#eef4ff] font-sans pb-6">
      <PageHeader
        title="CFC Department"
        subtitle="Welcome"
        onBack={handleGoBack}
      />
      <div className="mx-auto w-[100%] lg:w-[40%]">
        <section className="container mx-auto md:-mt-3 px-4">
          <div className="grid grid-cols-2 gap-3">
            {tilesData.map((item) => (
              <DashboardCard
                key={item.id}
                onClick={() => openFeature(item.route)}
                icon={item.icon}
                title={item.title}
                iconBg={item.iconBg}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
