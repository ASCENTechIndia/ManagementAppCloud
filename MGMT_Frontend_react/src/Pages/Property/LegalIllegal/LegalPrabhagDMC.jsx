import React, { useState, useEffect, useRef } from "react";
import Table from "../../../Components/Table/Table";
import { useAuth } from "../../../Context/AuthContext";
import { Table as TableIcon, PieChart, BarChart3 } from "lucide-react";
import PieChartComponent from "../Tax/PieChartComponent";
import { useLoader } from "../../../Context/LoaderContext";
import apiService from "../../../../apiService";
import { useLocation, useNavigate } from "react-router-dom";
import StackedBarGraph from "../../../Components/StackedBarGraph";
import {
  PageHeader,
  SubHeaderCard,
  CustomButton,
} from "../../../Components/NewLayout";

const LegalPrabhagDMC = () => {
  const [activeView, setActiveView] = useState("table");
  const tableRef = useRef(null);
  const pieRef = useRef(null);
  const barRef = useRef(null);
  const [tableData, setTableData] = useState([]);
  const { setLoading } = useLoader();
  const [pieChartData, setPieChartData] = useState([]);
  const [barGraphData, setBarGraphData] = useState([]);
  const { user } = useAuth();
  const orgId = user?.data?.OrgId;
  const location = useLocation();
  const navigate = useNavigate();
  const flag = import.meta.env.VITE_PROPFLAG || import.meta.env.VITE_FLAG || "MobApp";
  const { wardId, wardName } = location.state || {};

  const handleGoBack = () => {
    navigate("/propertydashboard");
  };

  const parseDmcLegalZoneResponse = (responseBody) => {
    const { errorcode, message, data: rawData, raw } = responseBody || {};

    let parsedData = rawData;
    if (typeof parsedData === "string") {
      const trimmed = parsedData.trim();
      if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
          parsedData = JSON.parse(trimmed);
        } catch {
          parsedData = trimmed;
        }
      } else {
        parsedData = trimmed;
      }
    }

    if (Array.isArray(parsedData?.jsondata)) {
      return { rows: parsedData.jsondata, errorMsg: null };
    }

    const hashParts =
      typeof raw === "string" && raw.includes("#")
        ? raw.split("#").map((part) => part.trim())
        : [];
    const dataString =
      (typeof parsedData === "string" && parsedData) ||
      (hashParts.length >= 3 ? hashParts.slice(2).join("#") : "");

    if (dataString && (dataString.includes("~") || dataString.includes("$"))) {
      const tildeParts = dataString.split("~");
      const rowsString =
        tildeParts.length > 1 ? tildeParts.slice(1).join("~") : tildeParts[0];
      const tokens = rowsString.split("$").filter((token) => token.trim() !== "");

      const rows = [];
      for (let i = 0; i + 5 < tokens.length; i += 6) {
        rows.push({
          zone_id: tokens[i].trim(),
          ward_id: tokens[i + 1].trim(),
          zone_name: tokens[i + 2].trim(),
          legal_propcount: Number(tokens[i + 3]) || 0,
          illlegal_propcount: Number(tokens[i + 4]) || 0,
          total_propcount: Number(tokens[i + 5]) || 0,
        });
      }

      if (rows.length > 0) {
        return { rows, errorMsg: null };
      }
    }

    const dollarParts =
      typeof raw === "string" && !raw.includes("#")
        ? raw.split("$").map((part) => part.trim())
        : [];
    const [rawCode, rawMessage] = dollarParts;
    const hashMessage =
      hashParts.length >= 2 && !hashParts[1].toUpperCase().startsWith("SUCCESS")
        ? hashParts[1]
        : "";
    const bodyMessage =
      typeof message === "string" &&
        message.trim() &&
        !message.trim().toUpperCase().startsWith("SUCCESS")
        ? message.trim()
        : "";

    const errorMsg =
      rawMessage ||
      hashMessage ||
      bodyMessage ||
      (dollarParts.length === 1 && rawCode ? rawCode : "") ||
      (errorcode && errorcode !== 9999 ? `Error code: ${errorcode}` : "") ||
      "No data found";

    return { rows: [], errorMsg };
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.userId || !orgId || !wardId) return;

      try {
        setLoading(true);
        const payload = {
          Request1: `${flag}$MIS_legalillgal$${user.userId}$${orgId}~L~${wardId} ~`,
          Request2: "",
          Request3: "",
          Request4: "",
          Request5: "",
          Request6: "",
          Request7: "",
        };

        const response = await apiService.post("propDMCgeneric-call", payload);
        const { rows: jsonData, errorMsg } = parseDmcLegalZoneResponse(
          response?.data
        );

        if (jsonData.length > 0) {
          const totalRow = jsonData.reduce(
            (acc, cur) => {
              acc.legal_propcount += Number(cur.legal_propcount) || 0;
              acc.illlegal_propcount += Number(cur.illlegal_propcount) || 0;
              acc.total_propcount += Number(cur.total_propcount) || 0;
              return acc;
            },
            {
              zone_name: "एकूण",
              legal_propcount: 0,
              illlegal_propcount: 0,
              total_propcount: 0,
            }
          );

          setTableData([...jsonData, totalRow]);

          setPieChartData(
            jsonData.map((item) => ({
              name: item.zone_name,
              y: Number(item.total_propcount) || 0,
            }))
          );

          setBarGraphData(
            jsonData.map((item) => ({
              category: item.zone_name,
              previous: Number(item.legal_propcount) || 0,
              current: Number(item.illlegal_propcount) || 0,
              total: Number(item.total_propcount) || 0,
            }))
          );

          tableRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        } else {
          setTableData([]);
          setPieChartData([]);
          setBarGraphData([]);
          alert(errorMsg);
        }
      } catch (error) {
        console.error("Error fetching Legal/Illegal Zone data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, orgId, wardId]);

  const headers = ["Zone", "Legal", "Illegal", "Total"];

  return (
    <div className="min-h-screen bg-[#eef4ff] font-sans pb-6">
      <PageHeader
        title="Legal & Illegal"
        subtitle="Property Tax"
        onBack={handleGoBack}
      />

      <SubHeaderCard
        subtitle="Zone"
        title={
          <span>
            <span
              className="text-white/80 cursor-pointer hover:underline"
              onClick={() => navigate("/LegalIllegalDMC")}
            >
              All Wards
            </span>{" "}
            {wardName ? `/ ${wardName} ` : ""}
          </span>
        }
        infoText="All properties"
        className="mt-4"
      />

      <section className="container mx-auto mt-4 px-4">
        <div className="flex justify-center gap-4">
          <CustomButton
            variant="view-toggle"
            active={activeView === "table"}
            onClick={() => {
              setActiveView("table");
              tableRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center"
              })
            }}
            icon={<TableIcon className="w-6 h-6" />}
            title="Table View"
          />

          <CustomButton
            variant="view-toggle"
            active={activeView === "pie"}
            onClick={() => {
              setActiveView("pie");
              pieRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center"
              })
            }}
            icon={<PieChart className="w-6 h-6" />}
            title="Pie Chart View"
          />

          <CustomButton
            variant="view-toggle"
            active={activeView === "bar"}
            onClick={() => {
              setActiveView("bar");
              barRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center"
              })
            }}
            icon={<BarChart3 className="w-6 h-6" />}
            title="Bar Chart View"
          />
        </div>
      </section>

      <section className="container mx-auto mt-4 mb-5 px-4" ref={tableRef}>
        <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
          {/* {activeView === "table" && ( */}
          <Table
            headers={headers}
            data={tableData}
            keyMapping={{
              Zone: "zone_name",
              Legal: "legal_propcount",
              Illegal: "illlegal_propcount",
              Total: "total_propcount",
            }}
            pagination={true}
            rowsPerPage={10}
            customCellRenderer={{
              zone_name: (value, row) => (
                <span
                  style={{
                    color: row.zone_name !== "एकूण" ? "#007bff" : "black",
                    cursor: row.zone_name !== "एकूण" ? "pointer" : "default",
                    textDecoration:
                      row.zone_name !== "एकूण" ? "underline" : "none",
                  }}
                  onClick={() =>
                    row.zone_name !== "एकूण" &&
                    navigate("/LegalBlockDMC", {
                      state: {
                        wardId: wardId,
                        wardName: wardName,
                        zoneId: row.zone_id,
                        zoneName: row.zone_name,
                      },
                    })
                  }
                >
                  {value}
                </span>
              ),
            }}
          />
          {/* )} */}
        </div>
      </section>
      <section className="container mx-auto mt-4 mb-5 px-4" ref={pieRef}>
        <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
          {/* {activeView === "pie" && ( */}
          <PieChartComponent data={pieChartData} />
          {/* )} */}
        </div>
      </section>
      <section className="container mx-auto mt-4 mb-5 px-4" ref={barRef}>
        <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
          {/* {activeView === "bar" && ( */}
          <StackedBarGraph
            data={barGraphData}
            yAxisTitle="Amount"
            seriesConfig={[
              { name: "Legal", key: "previous", color: "#3b82f6" },
              { name: "Illegal", key: "current", color: "#f59e0b" },
            ]}
          />
          {/* )} */}
        </div>
      </section>
    </div>
  );
};

export default LegalPrabhagDMC;

