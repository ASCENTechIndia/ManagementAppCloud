import { useRef, useState, useEffect } from "react";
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
    BsServer,
    BsCurrencyRupee,
    BsBoxes,
    BsFillAwardFill,
    BsBoxSeam,
    BsBuildingFillCheck,
    BsMegaphoneFill,
    BsExclamationTriangleFill,
} from "react-icons/bs";
import {
    FaTint,
    FaRing,
    FaNotesMedical,
    FaCampground,
    FaTools,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext";
import apiService from "../../../apiService";

const menuOptions = [
    {
        name: "Home",
        icon: BsFillHouseFill,
        link: "/home"
    },
    {
        name: "मालमत्ता कर विभाग",
        icon: BsFillHouseFill,
        link: "/propertydashboard"
    },
    {
        name: "पाणीपट्टी विभाग",
        icon: FaTint,
        link: "/waterdashboard"
    },
    {
        name: "तक्रारी व सूचना",
        icon: BsExclamationCircleFill,
        link: "/CADDashboard"
    },
    {
        name: "विवाह नोंदणी",
        icon: FaRing,
        link: "/Marriage"
    },
    {
        name: "जन्म व मृत्यू नोंदणी",
        icon: FaNotesMedical,
        link: "/BirthAndDeath"
    },
    {
        name: "आवक जावक विभाग",
        icon: BsBuildingFill,
        link: "/IncomeOutgoing"
    },
    {
        name: "सी.फ.सी विभाग",
        icon: BsCashCoin,
        link: "/CfcDashBoard"
    },
    {
        name: "मार्केट विभाग",
        icon: BsCashStack,
        link: "/market"
    },
    {
        name: "इस्टेट विभाग",
        icon: BsCassetteFill,
        link: "/Estate"
    },
    {
        name: "फायर विभाग",
        icon: BsFire,
        link: "/Fire"
    },
    {
        name: "RTS विभाग",
        icon: BsServer,
        link: "/Rts"
    },
    {
        name: "अकाऊंट विभाग",
        icon: BsCurrencyRupee,
        link: "/Accounts"
    },
    {
        name: "असेट विभाग",
        icon: BsBoxes,
        link: "/Asset"
    },
    {
        name: "लीगल विभाग",
        icon: BsFillAwardFill,
        link: "/Legal"
    },
    {
        name: "इन्व्हेंटरी विभाग",
        icon: BsBoxSeam,
        link: "/Inventory"
    },
    {
        name: "BNA विभाग",
        icon: BsBuildingFillCheck,
        link: "/BNA"
    },
    {
        name: "जाहिरात विभाग",
        icon: BsMegaphoneFill,
        link: "/Advertisement"
    },
    {
        name: "बेकायदेशीर होर्डिंग विभाग",
        icon: BsExclamationTriangleFill,
        link: "/IllegalHoarding"
    },
    {
        name: "मंडप विभाग",
        icon: FaCampground,
        link: "/Mandap"
    },
    {
        name: "Works विभाग",
        icon: FaTools,
        link: "/Works"
    },
];

const JCMC_LINKS = new Set([
    "/home",
    "/CADDashboard",
    "/Marriage",
    "/CfcDashBoard",
    "/market",
    "/Estate",
    "/Fire",
    "/Rts",
    "/Accounts",
]);

const HeaderUserButton = ({ logOut }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const ulbId = (() => {
        if (user?.data?.OrgId) return user.data.OrgId;
        try {
            const storedData = JSON.parse(localStorage.getItem("data") || "{}");
            return storedData?.OrgId || null;
        } catch {
            return null;
        }
    })();

    const [showDropdown, setShowDropdown] = useState(false);
    const [ulbCode, setUlbCode] = useState(null);
    const [ulbCodeLoading, setUlbCodeLoading] = useState(true);
    const dropdownRef = useRef(null);

    const getULBCode = async (ulbId) => {
        setUlbCodeLoading(true);
        try {
            const response = await apiService.post("getULBcode", { ulbid: ulbId });

            const rows = response?.data?.data;
            if (rows?.length > 0) {
                const code =
                    rows[0].VAR_CORPORATION_CODE ?? rows[0].var_corporation_code ?? null;
                setUlbCode(code);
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
        getULBCode(ulbId);
    }, [ulbId]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setShowDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () =>
            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );
    }, []);

    const isJcmc = ulbCode?.trim().toUpperCase() === "JCMC";
    const visibleMenuOptions = isJcmc
        ? menuOptions.filter((item) => JCMC_LINKS.has(item.link))
        : menuOptions;

    const handleNavigate = (link) => {
        setShowDropdown(false);
        navigate(link);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                className="flex h-[42px] w-[42px] items-center justify-center border-0 bg-white/20 text-white backdrop-blur-[10px]"
                style={{
                    borderRadius: "50%"
                }}
                onClick={() => setShowDropdown((prev) => !prev)}
            >
                <BsPersonCircle size={20} />
            </button>

            {showDropdown && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-gray-200 bg-white shadow-xl z-50 overflow-hidden">
                    <div className="px-4 py-3 bg-gradient-to-br from-blue-700 to-purple-400 text-white">
                        <div className="font-semibold text-sm truncate">{user?.data?.UserName || ""}</div>
                        <div className="text-xs text-white/80 truncate mt-0.5">{user?.data?.UlbName || ""}</div>
                    </div>
                    <div className="max-h-[60vh] overflow-y-auto">
                        {ulbCodeLoading ? (
                            <div className="flex justify-center py-6">
                                <div
                                    className="w-6 h-6 rounded-full border-4 border-[#e5edff] border-t-[#2155CD] animate-spin"
                                    aria-label="Loading modules"
                                />
                            </div>
                        ) : (
                            visibleMenuOptions.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <button
                                        key={item.link}
                                        onClick={() => handleNavigate(item.link)}
                                        className="flex w-full items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 text-left"
                                        style={{
                                            border: "none",
                                            cursor: "pointer",
                                            fontFamily: "sans-serif",
                                        }}
                                    >
                                        <Icon className="mr-3 shrink-0" size={16} />
                                        <span className="truncate">{item.name}</span>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    <div className="border-t border-gray-200" />

                    <button
                        onClick={() => {
                            setShowDropdown(false);
                            logOut();
                        }}
                        className="flex w-full items-center px-4 py-3 text-sm text-red-600 hover:bg-red-50"
                        style={{
                            border: "none",
                            cursor: "pointer",
                            fontFamily: "sans-serif",
                        }}
                    >
                        <BsBoxArrowRight className="mr-3" size={16} />
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
};

export default HeaderUserButton;