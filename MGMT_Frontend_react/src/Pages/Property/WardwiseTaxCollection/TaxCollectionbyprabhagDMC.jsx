import React, { useState, useEffect, useRef } from "react";
import Table from "../../../Components/Table/Table";
import { useNavigate, useLocation } from "react-router-dom";
import { Table as TableIcon, PieChart, BarChart3 } from "lucide-react";
import PieChartComponent from "../Tax/PieChartComponent";
import { useLoader } from "../../../Context/LoaderContext";
import { useAuth } from "../../../Context/AuthContext";
import apiService from "../../../../apiService";
import StackedBarGraph from "../../../Components/StackedBarGraph";
import {
  PageHeader,
  SubHeaderCard,
  CustomButton,
} from "../../../Components/NewLayout";

const TaxCollectionbyprabhagDMC = () => {
  const { setLoading } = useLoader();
  const navigate = useNavigate();
  const { user } = useAuth();
  const userid = user?.userId || "";
  const orgId = user?.data?.OrgId;
  const [tableData, setTableData] = useState([]);
  const [pieChartData, setPieChartData] = useState([]);
  const [barGraphData, setBarGraphData] = useState([]);
  const [activeView, setActiveView] = useState("table");
  const tableRef = useRef(null);
  const pieRef = useRef(null);
  const barRef = useRef(null);
  const location = useLocation();
  const wardName = location.state?.wardName || "";
  const wardId = location.state?.wardId || "";
  const flag = import.meta.env.VITE_PROPFLAG || "MobApp";
  const handleGoBack = () => {
    navigate("/propertydashboard");
  };

  const headers = ["Zone", "Arrears", "Current", "Total"];

  const parseDmcZoneCollectionResponse = (responseBody) => {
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
      const rows = parsedData.jsondata.map((item) => ({
        zone: item.zone_name,
        mvalue: item.arrears,
        cvalue: item.current,
        tvalue: item.total,
        zoneId: item.zone_id,
      }));
      return { rows, errorMsg: null };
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
      for (let i = 0; i + 3 < tokens.length; i += 4) {
        const zoneToken = tokens[i].trim();
        const dashIndex = zoneToken.indexOf("-");
        const zoneId =
          dashIndex !== -1 ? zoneToken.slice(0, dashIndex).trim() : zoneToken;
        const zone =
          dashIndex !== -1
            ? zoneToken.slice(dashIndex + 1).trim()
            : zoneToken;

        rows.push({
          zone,
          mvalue: tokens[i + 1].trim(),
          cvalue: tokens[i + 2].trim(),
          tvalue: tokens[i + 3].trim(),
          zoneId,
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
    if (!userid || !wardId || !orgId) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await apiService.post("propDMCgeneric-call", {
          Request1: `${flag}$PrabhagWise_Collection$${userid}$${orgId}~${wardId}`,
          Request2: "",
          Request3: "",
          Request4: "",
          Request5: "",
          Request6: "",
          Request7: "",
        });

        const { rows: formattedData, errorMsg } = parseDmcZoneCollectionResponse(
          response?.data
        );

        if (formattedData.length > 0) {
          const totalRow = formattedData.reduce(
            (acc, cur) => {
              acc.mvalue += Number(cur.mvalue) || 0;
              acc.cvalue += Number(cur.cvalue) || 0;
              acc.tvalue += Number(cur.tvalue) || 0;
              return acc;
            },
            {
              zone: "Total",
              mvalue: 0,
              cvalue: 0,
              tvalue: 0,
            }
          );
          totalRow.mvalue = totalRow.mvalue.toFixed(2);
          totalRow.cvalue = totalRow.cvalue.toFixed(2);
          totalRow.tvalue = totalRow.tvalue.toFixed(2);
          setTableData([...formattedData, totalRow]);

          setPieChartData(
            formattedData.map((item) => ({
              name: item.zone,
              y: Number(item.tvalue) || 0,
            }))
          );

          setBarGraphData(
            formattedData.map((item) => ({
              category: item.zone,
              previous: Number(item.mvalue) || 0,
              current: Number(item.cvalue) || 0,
              total: Number(item.tvalue) || 0,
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
        console.error("Error fetching MIS data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userid, orgId, wardId]);

  return (
    <div className="min-h-screen bg-[#eef4ff] font-sans pb-6">
      <PageHeader
        title="Wardwise Tax Collection"
        subtitle="Property Tax"
        onBack={handleGoBack}
      />

      <SubHeaderCard
        subtitle="Zone"
        title={
          <span>
            <span
              className="text-white/80 cursor-pointer hover:underline"
              onClick={() => navigate("/TaxCollectionWardWiseDMC")}
            >
              All Wards
            </span>{" "}
            {wardName ? `/ ${wardName}` : ""}
          </span>
        }
        infoText="Yearly Collection (All amounts shown are in lakhs)"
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
              Zone: "zone",
              Arrears: "mvalue",
              Current: "cvalue",
              Total: "tvalue",
            }}
            pagination={true}
            rowsPerPage={10}
            customCellRenderer={{
              zone: (value, row) => {
                if (value === "Total") {
                  return <span style={{ fontWeight: "bold" }}>{value}</span>;
                }

                return (
                  <span
                    style={{
                      color: "#007bff",
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                    onClick={() =>
                      navigate("/TaxCollectionWardWiseinBlockDMC", {
                        state: { zoneId: row.zoneId, zoneName: row.zone, wardId, wardName },
                      })
                    }
                  >
                    {value}
                  </span>
                );
              },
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
              { name: "Arrears", key: "previous", color: "#3b82f6" },
              { name: "Current", key: "current", color: "#10b981" },
            ]}
          />
          {/* )} */}
        </div>
      </section>
    </div>
  );
};

export default TaxCollectionbyprabhagDMC;
