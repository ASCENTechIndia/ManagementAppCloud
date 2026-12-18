import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import TopHeader from "../../HOC/TopHeader/TopHeader";
import { Button } from "react-bootstrap";
import { PageHeader } from "../../Components/NewLayout";
import {
  FaBuilding,
  FaWallet,
  FaChartPie,
  FaChartBar,
  FaUniversity,
  FaHome,
  FaCheckCircle,
  FaMoneyBillAlt,
} from "react-icons/fa";
import { GiMoneyStack } from "react-icons/gi";
import { TbMoneybag } from "react-icons/tb";
import { PiSealPercentFill } from "react-icons/pi";
import { BsGraphUp } from "react-icons/bs";
import DashboardCard from "../../Components/NewDashboardCard";
import { useAuth } from "../../Context/AuthContext";
import apiService from "../../../apiService";

// console.log("ulbcode", ulbCode);
const ULB_CODES = new Set(["DMC", "MMC", "LMC", "LCMC"]);

export default function PropertyDashboard() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const { user } = useAuth();
  const orgId = user?.data?.OrgId;
  const [ulbCode, setUlbCode] = useState(null);
  const ulbCodeFetchedRef = useRef(false);

  const fetchUlbCode = useCallback(async (ulbId) => {
    if (!ulbId) {
      ulbCodeFetchedRef.current = true;
      setUlbCode(null);
      return null;
    }

    try {
      const response = await apiService.post("getULBcode", { ulbid: ulbId });
      const rows = response?.data?.data;
      const code =
        rows?.length > 0
          ? (rows[0].VAR_CORPORATION_CODE ?? rows[0].var_corporation_code ?? null)
          : null;
      ulbCodeFetchedRef.current = true;
      setUlbCode(code);
      return code;
    } catch (error) {
      console.error("Error fetching ULB code:", error);
      ulbCodeFetchedRef.current = true;
      setUlbCode(null);
      return null;
    }
  }, []);

  useEffect(() => {
    ulbCodeFetchedRef.current = false;
    fetchUlbCode(orgId);
  }, [orgId, fetchUlbCode]);

  const isUlb = ULB_CODES.has(ulbCode?.trim().toUpperCase());

  const tilesData = [
    {
      id: 1,
      title: "Daily & Weekly Tax Collection",
      // hint: "",MGMT_Frontend_react\public\assets\dailytaxcollection.png
      icon: FaWallet,
      route: isUlb ? "dailycollectionDMC" : "dailycollection",
      iconBg: "bg-gradient-to-br from-blue-500 to-cyan-400",
    },
    {
      id: 2,
      title: "Wardwise Tax Demand",
      // hint: "",
      icon: FaMoneyBillAlt,
      route: isUlb ? "TaxCollectionDemandDMC" : "TaxCollectionDemand",
      iconBg: "bg-gradient-to-br from-emerald-500 to-green-400",
    },
    {
      id: 3,
      title: "Wardwise Tax Collection",
      // hint: "New property demand",
      icon: GiMoneyStack,
      route: isUlb ? "TaxCollectionWardWiseDMC" : "TaxCollectionWardWise",
      iconBg: "bg-gradient-to-br from-purple-500 to-violet-400",
    },
    {
      id: 4,
      title: "Defaulter list",
      // hint: "Recent transactions",
      icon: TbMoneybag,
      route: isUlb ? "DefaulterListPropDMC" : "DefaulterListProp",
      iconBg: "bg-gradient-to-br from-orange-500 to-amber-400",
    },
    {
      id: 5,
      title: "Division wise Percentage Report",
      // hint: "",
      icon: PiSealPercentFill,
      route: isUlb
        ? "DivisionWisePrecentRptDMC"
        : "DivisionWisePrecentRpt",
      iconBg: "bg-gradient-to-br from-pink-500 to-rose-400",
    },
    {
      id: 6,
      title: "Wardwise Daily Collection",
      // hint: "",
      icon: BsGraphUp,
      route: isUlb ? "collection_graphDMC" : "collection_graph",
      iconBg: "bg-gradient-to-br from-red-500 to-orange-400",
    },
    {
      id: 7,
      title: "Legal / Illegal",
      // hint: "",
      icon: FaUniversity,
      route: isUlb ? "LegalIllegalDMC" : "LegalIllegal",
      iconBg: "bg-gradient-to-br from-indigo-500 to-blue-400",
    },
    {
      id: 8,
      title: "Resident / Commercial",
      // hint: "",
      icon: FaHome,
      route: isUlb ? "ResidentCommericalDMC" : "ResidentCommerical",
      iconBg: "bg-gradient-to-br from-teal-500 to-cyan-400",
    },
  ];
  const handleGoBack = () => {
    navigate("/home");
  };

  const filteredTiles = tilesData.filter((t) =>
    t.title.toLowerCase().includes(query.toLowerCase()),
  );

  const openFeature = (route) => {
    const payload = { type: "navigate", route };

    // ✅ If running inside Flutter
    if (window.ToFlutter && window.ToFlutter.postMessage) {
      window.ToFlutter.postMessage(JSON.stringify(payload));
    }
    // ✅ Otherwise, navigate using React Router
    else {
      navigate(`/${route}`);
    }
  };
  return (
    <div className="min-h-screen bg-[#eef4ff] font-sans pb-6">
      <PageHeader
        title="Property Dashboard"
        subtitle="Welcome"
        onBack={handleGoBack}
      />
      <div className="mx-auto w-[100%] lg:w-[40%]">
        <section class="container mx-auto md:-mt-3 px-4">
          <div class="grid grid-cols-2 gap-3">
            {tilesData.map((item) => (
              <DashboardCard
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
