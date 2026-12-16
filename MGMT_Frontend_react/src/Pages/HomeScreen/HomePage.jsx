import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../HOC/Navbar/Navbar";
import TopHeader from "../../HOC/TopHeader/TopHeader";
import {
  BsPersonCircle,
  BsCashStack,
  BsFillHouseFill,
  BsExclamationCircleFill,
  BsBuildingFill,
  BsCashCoin,
  BsBoxArrowRight,
  BsCassetteFill,
  BsFire,
  BsCurrencyRupee,
  BsServer, BsBoxes, BsFillAwardFill, BsBoxSeam,
  BsBuildingFillCheck,
  BsMegaphoneFill,
  BsExclamationTriangleFill,
  BsArrowLeft,
  BsGridFill,
} from "react-icons/bs";
import {
  FaUserCircle,
  FaHome,
  FaTint,
  FaExclamationCircle,
  FaChevronRight,
  FaRing,
  FaNotesMedical,
  FaCampground,
  FaTools,
  FaChartPie,
} from "react-icons/fa";
import "./NewHomeScreenstyles.css";
import { useAuth } from "../../Context/AuthContext";
import HeaderUserButton from "../../Components/NewLayout/HeaderUserButton";
import CustomButton from "../../Components/NewLayout/CustomButton";
import apiService from "../../../apiService";

// const departments = [
//   // {
//   //   name: "मालमत्ता कर विभाग",
//   //   subtitle: "Property Tax",
//   //   icon: BsFillHouseFill,
//   //   border: "border-l-blue-500",
//   //   iconBg: "bg-gradient-to-br from-blue-500 to-cyan-400",
//   //   route: "property_tax",
//   // },
//   // {
//   //   name: "पाणीपट्टी विभाग",
//   //   subtitle: "Water Tax",
//   //   icon: FaTint,
//   //   border: "border-l-emerald-500",
//   //   iconBg: "bg-gradient-to-br from-emerald-500 to-emerald-300",
//   //   route: "water_tax",
//   // },
//   {
//     name: "तक्रारी व सूचना",
//     subtitle: "Complaint & Suggestion",
//     icon: BsExclamationCircleFill,
//     border: "border-l-orange-500",
//     iconBg: "bg-gradient-to-br from-orange-500 to-amber-400",
//     route: "complaints",
//   },
//   {
//     name: "विवाह नोंदणी",
//     subtitle: "Marriage Department",
//     icon: FaRing,
//     border: "border-l-orange-500",
//     iconBg: "bg-gradient-to-br from-orange-500 to-amber-400",
//     route: "marriage",
//   },
//   // {
//   //   name: "जन्म व मृत्यू नोंदणी",
//   //   subtitle: "Birth & Death Department",
//   //   icon: FaNotesMedical,
//   //   border: "border-l-orange-500",
//   //   iconBg: "bg-gradient-to-br from-orange-500 to-amber-400",
//   //   route: "brithDeath",
//   // },
//   // {
//   //   name: "आवक जावक विभाग",
//   //   subtitle: "Inward Outward Department",
//   //   icon: BsBuildingFill,
//   //   border: "border-l-green-700",
//   //   iconBg: "bg-gradient-to-br from-green-700 to-green-400",
//   //   route: "AvakJavak",
//   // },
//   {
//     name: "सी.फ.सी विभाग",
//     subtitle: "CFC Department",
//     icon: BsCashCoin,
//     border: "border-l-purple-700",
//     iconBg: "bg-gradient-to-br from-purple-700 to-purple-400",
//     route: "cfc",
//   },
//   {
//     name: "मार्केट विभाग",
//     subtitle: "Market Department",
//     icon: BsCashStack,
//     border: "border-l-purple-700",
//     iconBg: "bg-gradient-to-br from-purple-700 to-purple-400",
//     route: "market",
//   },
//   {
//     name: "इस्टेट विभाग",
//     subtitle: "Estate Department",
//     icon: BsCassetteFill,
//     border: "border-l-purple-700",
//     iconBg: "bg-gradient-to-br from-purple-700 to-purple-400",
//     route: "estate",
//   },
//   {
//     name: "फायर विभाग",
//     subtitle: "Fire Department",
//     icon: BsFire,
//     border: "border-l-orange-700",
//     iconBg: "bg-gradient-to-br from-orange-700 to-orange-400",
//     route: "Fire",
//   },
//   {
//     name: "RTS विभाग",
//     subtitle: "RTS Department",
//     icon: BsServer,
//     border: "border-l-purple-700",
//     iconBg: "bg-gradient-to-br from-purple-700 to-purple-400",
//     route: "rts",
//   },
//   {
//     name: "Accounts विभाग",
//     subtitle: "Accounts Department",
//     icon: BsCurrencyRupee,
//     border: "border-l-purple-700",
//     iconBg: "bg-gradient-to-br from-purple-700 to-purple-400",
//     route: "Accounts",
//   },
// ];

const departments = [
  {
    name: "मालमत्ता कर विभाग",
    subtitle: "Property Tax",
    icon: BsFillHouseFill,
    border: "border-l-blue-500",
    iconBg: "bg-gradient-to-br from-blue-500 to-cyan-400",
    route: "property_tax",
  },
  {
    name: "पाणीपट्टी विभाग",
    subtitle: "Water Tax",
    icon: FaTint,
    border: "border-l-emerald-500",
    iconBg: "bg-gradient-to-br from-emerald-500 to-emerald-300",
    route: "water_tax",
  },
  {
    name: "तक्रारी व सूचना",
    subtitle: "Complaint & Suggestion",
    icon: BsExclamationCircleFill,
    border: "border-l-orange-500",
    iconBg: "bg-gradient-to-br from-red-500 to-amber-400",
    route: "complaints",
  },
  {
    name: "विवाह नोंदणी",
    subtitle: "Marriage Department",
    icon: FaRing,
    border: "border-l-pink-500",
    iconBg: "bg-gradient-to-br from-purple-500 to-red-400",
    route: "marriage",
  },
  {
    name: "जन्म व मृत्यू नोंदणी",
    subtitle: "Birth & Death Department",
    icon: FaNotesMedical,
    border: "border-l-orange-500",
    iconBg: "bg-gradient-to-br from-orange-500 to-amber-400",
    route: "brithDeath",
  },
  {
    name: "आवक जावक विभाग",
    subtitle: "Inward Outward Department",
    icon: BsBuildingFill,
    border: "border-l-green-700",
    iconBg: "bg-gradient-to-br from-green-700 to-green-400",
    route: "AvakJavak",
  },
  {
    name: "सी.फ.सी विभाग",
    subtitle: "CFC Department",
    icon: BsCashCoin,
    border: "border-l-purple-700",
    iconBg: "bg-gradient-to-br from-purple-700 to-purple-400",
    route: "cfc",
  },
  {
    name: "मार्केट विभाग",
    subtitle: "Market Department",
    icon: BsCashStack,
    border: "border-l-orange-700",
    iconBg: "bg-gradient-to-br from-orange-700 to-red-400",
    route: "market",
  },
  {
    name: "इस्टेट विभाग",
    subtitle: "Estate Department",
    icon: BsCassetteFill,
    border: "border-l-green-700",
    iconBg: "bg-gradient-to-br from-green-700 to-yellow-400",
    route: "estate",
  },
  {
    name: "फायर विभाग",
    subtitle: "Fire Department",
    icon: BsFire,
    border: "border-l-orange-700",
    iconBg: "bg-gradient-to-br from-orange-700 to-orange-400",
    route: "Fire",
  },
  {
    name: "RTS विभाग",
    subtitle: "RTS Department",
    icon: BsServer,
    border: "border-l-purple-700",
    iconBg: "bg-gradient-to-br from-blue-700 to-purple-400",
    route: "rts",
  },
  {
    name: "अकाऊंट विभाग",
    subtitle: "Accounts Department",
    icon: BsCurrencyRupee,
    border: "border-l-purple-700",
    iconBg: "bg-gradient-to-br from-yellow-700 to-purple-400",
    route: "Accounts",
  },
  {
    name: "असेट विभाग",
    subtitle: "Asset Management Department",
    icon: BsBoxes,
    border: "border-l-teal-600",
    iconBg: "bg-gradient-to-br from-teal-600 to-cyan-500",
    route: "asset"
  },
  {
    name: "लीगल विभाग",
    subtitle: "Legal Department",
    icon: BsFillAwardFill,
    border: "border-l-amber-600",
    iconBg: "bg-gradient-to-br from-amber-600 to-yellow-400",
    route: "legal"
  },
  {
    name: "इन्व्हेंटरी विभाग",
    subtitle: "Inventory Department",
    icon: BsBoxSeam,
    border: "border-l-amber-700",
    iconBg: "bg-gradient-to-br from-amber-700 to-orange-400",
    route: "inventory"
  },
  {
    name: "BNA विभाग",
    subtitle: "BNA Department",
    icon: BsBuildingFillCheck,
    border: "border-l-indigo-600",
    iconBg: "bg-gradient-to-br from-indigo-600 to-blue-400",
    route: "bna"
  },
  {
    name: "जाहिरात विभाग",
    subtitle: "Advertisement Department",
    icon: BsMegaphoneFill,
    border: "border-l-pink-600",
    iconBg: "bg-gradient-to-br from-pink-600 to-rose-400",
    route: "advertisement"
  },
  {
    name: "बेकायदेशीर होर्डिंग विभाग",
    subtitle: "Illegal Hoarding Department",
    icon: BsExclamationTriangleFill,
    border: "border-l-red-600",
    iconBg: "bg-gradient-to-br from-red-600 to-rose-500",
    route: "IllegalHoarding"
  },
  {
    name: "मंडप विभाग",
    subtitle: "Mandap Department",
    icon: FaCampground,
    border: "border-l-violet-600",
    iconBg: "bg-gradient-to-br from-violet-600 to-fuchsia-400",
    route: "mandap"
  },
  {
    name: "Works विभाग",
    subtitle: "Works Department",
    icon: FaTools,
    border: "border-l-cyan-600",
    iconBg: "bg-gradient-to-br from-cyan-600 to-sky-400",
    route: "works"
  },
];

const JCMC_ROUTES = new Set([
  "complaints",
  "marriage",
  "cfc",
  "market",
  "estate",
  "Fire",
  "rts",
  "Accounts",
]);

const DASHBOARD_BASE_URL = "https://dmadashboard.nagarkaryavalinew.com/";

const homeTiles = [
  {
    name: "Dashboard",
    subtitle: "",
    icon: FaChartPie,
    border: "border-l-blue-500",
    iconBg: "bg-gradient-to-br from-blue-500 to-cyan-400",
    isDashboardTile: true,
  },
  {
    name: "Department",
    subtitle: "All Departments & Services",
    icon: BsGridFill,
    border: "border-l-indigo-600",
    iconBg: "bg-gradient-to-br from-indigo-600 to-purple-500",
    isDepartmentTile: true,
  },
];

const ServiceTile = ({ item, onClick }) => {
  const Icon = item.icon;

  return (
    <a
      href={item.href}
      className={`group flex items-center justify-between rounded-[18px] border-l-[5px] ${item.border} text-black bg-white px-3 py-3.5 shadow-md transition duration-200 hover:-translate-y-1 cursor-pointer tile-section`}
      style={{
        textDecoration: "none",
      }}
      onClick={onClick}
    >
      <div className="flex items-center">
        <div
          className={`mr-3 flex h-[52px] w-[52px] items-center justify-center rounded-full text-white ${item.iconBg}`}
        >
          <Icon size={22} />
        </div>

        <div>
          <h4 className="tile-title">{item.name}</h4>
          <span
            className="block text-sm text-gray-500 tile-subtitle"
            style={{
              fontFamily: "sans-serif",
              fontSize: "0.75rem",
            }}
          >
            {item.subtitle}
          </span>
        </div>
      </div>

      <div className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-indigo-50 text-[#2155CD] transition group-hover:bg-[#2155CD] group-hover:text-white">
        <FaChevronRight size={14} />
      </div>
    </a>
  );
};

const HomeScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const showDepartments = location.pathname.toLowerCase() === "/departments";
  // const [menuOpen, setMenuOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const { user, logout } = useAuth();
  const ulbId = (() => {
    if (user?.data?.OrgId) return user.data.OrgId;
    try {
      const storedData = JSON.parse(localStorage.getItem("data") || "{}");
      return storedData?.OrgId || null;
    } catch {
      return null;
    }
  })();
  const [ulbCode, setUlbCode] = useState(null);
  const [ulbCodeLoading, setUlbCodeLoading] = useState(true);

  const getULBCode = async (ulbId) => {
    setUlbCodeLoading(true);
    try {
      const response = await apiService.post("getULBcode", { ulbid: ulbId });

      const rows = response?.data?.data;
      if (rows?.length > 0) {
        const code =
          rows[0].VAR_CORPORATION_CODE ?? rows[0].var_corporation_code ?? null; // e.g. "IMC"
        setUlbCode(code); // ✅ set it in state
        return code;
      }

      setUlbCode(null);
      return null;
    } catch (error) {
      console.error("Error fetching ULB code:", error);
      setUlbCode(null);
      return null;
    } finally {
      setUlbCodeLoading(false);
    }
  };

  useEffect(() => {
    if (!ulbId) {
      setUlbCodeLoading(false);
      return;
    }
    if (ulbId) {
      getULBCode(ulbId);
    }
  }, [ulbId]);

  const dashboardUrl = ulbId
    ? `${DASHBOARD_BASE_URL}?ulbId=${encodeURIComponent(ulbId)}`
    : DASHBOARD_BASE_URL;

  const isJcmc = ulbCode?.trim().toUpperCase() === "JCMC";
  const visibleDepartments = isJcmc
    ? departments.filter((dept) => JCMC_ROUTES.has(dept.route))
    : departments;

  const handleLogout = () => {
    logout();
  };

  const onTap = (route) => {
    const payload = { type: "navigate", route };

    // ✅ If running inside Flutter (hybrid app)
    if (window.ToFlutter && window.ToFlutter.postMessage) {
      window.ToFlutter.postMessage(JSON.stringify(payload));
    }
    // ✅ Otherwise, navigate using React Router (web case)
    else {
      if (route.startsWith("http://") || route.startsWith("https://")) {
        window.location.href = route;
      } else if (route === "property_tax") {
        navigate("/propertydashboard"); // 👈 go to Dashboard page
      } else if (route === "water_tax") {
        navigate("/waterdashboard");
      } else
        if (route === "complaints") {
          navigate("/CADDashboard");
        } else if (route === "marriage") {
          navigate("/Marriage");
        } else if (route === "brithDeath") {
          navigate("/BirthAndDeath");
        } else if (route === "admin") {
          navigate("/Administrative");
        } else if (route === "cfc") {
          navigate("/CfcDashBoard");
        } else if (route === "death") {
          navigate("/Death");
        } else if (route === "market") {
          navigate("/market");
        } else if (route === "estate") {
          navigate("/Estate");
        } else if (route === "rts") {
          navigate("/Rts")
        } else if (route === "AvakJavak") {
          navigate("/IncomeOutgoing")
        } else if (route === "Fire") {
          navigate("/Fire")
        } else if (route === "asset") {
          navigate("/Asset");
        } else if (route === "legal") {
          navigate("/Legal");
        } else if (route === "inventory") {
          navigate("/Inventory");
        } else if (route === "bna") {
          navigate("/BNA");
        } else if (route === "advertisement") {
          navigate("/Advertisement");
        } else if (route === "illegalhoarding") {
          navigate("/IllegalHoarding");
        } else if (route === "mandap") {
          navigate("/Mandap");
        } else if (route === "works") {
          navigate("/Works");
        } else {
          navigate(`/${route}`); // fallback if you want dynamic routes
        }
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (showDepartments) return;

    // Push an initial state to the history stack
    window.history.pushState(null, null, window.location.href);

    const handlePopState = (event) => {
      // Re-push the state to keep the user on the home page
      window.history.pushState(null, null, window.location.href);
      console.log("Browser back button click prevented on Home Page.");
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [showDepartments]);

  return (
    <div className="min-h-screen bg-[#eef4ff]">
      <header className="bg-gradient-to-br from-[#0F3FAE] to-[#3D71F5] rounded-b-[30px] text-white shadow-[0_12px_30px_rgba(0,0,0,0.12)] header-section">
        <div className="flex items-center justify-between">
          <div>
            <small
              className="text-white/50"
              style={{
                fontFamily: "sans-serif",
                fontSize: "0.9rem",
              }}
            >
              Welcome
            </small>

            <h2
              className="font-bold mt-1 md:mt-2"
              style={{
                fontFamily: "sans-serif",
              }}
            >
              Management App
            </h2>
          </div>

          <div className="flex items-center gap-[10px]">
            {showDepartments && (
              <CustomButton
                variant="icon-glass"
                onClick={() => navigate("/home")}
                title="Go back"
              >
                <BsArrowLeft color="blue" size={20} />
              </CustomButton>
            )}
            <HeaderUserButton logOut={logout} />
          </div>
        </div>
      </header>
      <div className="mx-auto card-div">
        <section className="mx-auto mt-[-25px] rounded-[20px] bg-white shadow-lg card-section">
          <h5
            className="mb-1"
            style={{
              fontFamily: "sans-serif",
              fontWeight: 600,
              fontSize: "1.2rem",
            }}
          >
            {showDepartments ? "Choose Department" : "Choose Option"}
          </h5>

          <p
            className="text-sm text-gray-500"
            style={{
              fontFamily: "sans-serif",
              marginBottom: "1.2rem",
            }}
          >
            {showDepartments
              ? "Select any service to continue"
              : "Select any option to continue"}
          </p>

          <div className="space-y-3.5 ">
            {!showDepartments ? (
              homeTiles.map((tile) => (
                <ServiceTile
                  key={tile.name}
                  item={
                    tile.isDashboardTile
                      ? { ...tile, href: dashboardUrl }
                      : tile
                  }
                  onClick={
                    tile.isDepartmentTile
                      ? () => navigate("/departments")
                      : (e) => {
                        e.preventDefault();
                        onTap(dashboardUrl);
                      }
                  }
                />
              ))
            ) : ulbCodeLoading ? (
              <div className="flex justify-center py-8">
                <div
                  className="w-8 h-8 rounded-full border-4 border-[#e5edff] border-t-[#2155CD] animate-spin"
                  aria-label="Loading departments"
                />
              </div>
            ) : (
              visibleDepartments.map((dept) => (
                <ServiceTile
                  key={dept.name}
                  item={dept}
                  onClick={() => onTap(dept.route)}
                />
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomeScreen;
