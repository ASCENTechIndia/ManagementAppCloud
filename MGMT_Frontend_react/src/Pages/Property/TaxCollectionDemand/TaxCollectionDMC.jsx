import React, { useState, useEffect, useRef } from "react";
import Table from "../../../Components/Table/Table";
import {
  Table as TableIcon,
  PieChart,
  BarChart3,
} from "lucide-react";
import PieChartComponent from "../../Property/Tax/PieChartComponent";
import StackedBarGraph from "../../../Components/StackedBarGraph";
import apiService from "../../../../apiService";
import { formatDateForAPI } from "../../../utils/dateUtils";
import { useNavigate } from "react-router-dom";
import { useLoader } from "../../../Context/LoaderContext";
import { useAuth } from "../../../Context/AuthContext";
import {
  PageHeader,
  SubHeaderCard,
  CustomButton,
} from "../../../Components/NewLayout";

const TaxCollectionDMC = () => {
  const { setLoading } = useLoader();
  const { user } = useAuth();
  const userid = user?.userId || "";
  const orgId = user?.data?.OrgId;
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate("/propertydashboard");
  };

  const [tableHeader, setTableHeader] = useState([
    "प्रभाग",
    "मागील",
    "चालू",
    "एकूण",
  ]);
  const tableRef = useRef(null);
  const pieRef = useRef(null);
  const barRef = useRef(null);
  const [tableData, setTableData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [barData, setBarData] = useState([]);
  const [activeView, setActiveView] = useState("table");
  const flag = import.meta.env.VITE_PROPFLAG || "MobApp";
  const parseDmcDemandResponse = (responseBody) => {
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
        prabhag: item.ward_name,
        mvalue: item.arrears,
        cvalue: item.current,
        tvalue: item.total,
        wardId: item.ward_id,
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
        const wardToken = tokens[i].trim();
        const dashIndex = wardToken.indexOf("-");
        const wardId =
          dashIndex !== -1 ? wardToken.slice(0, dashIndex).trim() : wardToken;
        const prabhag =
          dashIndex !== -1
            ? wardToken.slice(dashIndex + 1).trim()
            : wardToken;

        rows.push({
          prabhag,
          mvalue: tokens[i + 1].trim(),
          cvalue: tokens[i + 2].trim(),
          tvalue: tokens[i + 3].trim(),
          wardId,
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

  const fetchData = async () => {
    try {
      setLoading(true);
    //   const today = formatDateForAPI(new Date());

      const response = await apiService.post("propDMCgeneric-call", {
        Request1: `${flag}$PrabhagZonewise_Demand$${userid}$~~~`,
        Request2: "",
        Request3: "",
        Request4: "",
        Request5: "",
        Request6: "",
        Request7: "",
      });

      const { rows: result, errorMsg } = parseDmcDemandResponse(response?.data);

      if (result.length > 0) {
        const totalAcc = result.reduce(
          (acc, cur) => {
            acc.mvalue += Number(cur.mvalue) || 0;
            acc.cvalue += Number(cur.cvalue) || 0;
            acc.tvalue += Number(cur.tvalue) || 0;
            return acc;
          },
          {
            mvalue: 0,
            cvalue: 0,
            tvalue: 0,
          }
        );

        const totalRow = {
          prabhag: "एकूण",
          mvalue: totalAcc.mvalue.toFixed(2),
          cvalue: totalAcc.cvalue.toFixed(2),
          tvalue: totalAcc.tvalue.toFixed(2),
        };

        setTableData([...result, totalRow]);

        setPieData(
          result.map((item) => ({
            name: item.prabhag,
            y: Number(item.tvalue) || 0,
          }))
        );

        setBarData(
          result.map((item) => ({
            category: item.prabhag,
            previous: Number(item.mvalue) || 0,
            current: Number(item.cvalue) || 0,
          }))
        );
        tableRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      } else {
        setTableData([]);
        setPieData([]);
        setBarData([]);
        alert(errorMsg);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userid) return;
    fetchData();
  }, [userid]);

  return (
    <div className="min-h-screen bg-[#eef4ff] font-sans pb-6">
      <PageHeader
        title="Wardwise Tax Demand"
        subtitle="Property Tax"
        onBack={handleGoBack}
      />

      <SubHeaderCard
        subtitle="Ward"
        title="All Wards"
        infoText="Yearly Demand (All amounts are shown in lakhs.)"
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
            headers={tableHeader}
            data={tableData}
            keyMapping={{
              प्रभाग: "prabhag",
              मागील: "mvalue",
              चालू: "cvalue",
              एकूण: "tvalue",
            }}
            pagination={true}
            rowsPerPage={10}
            customCellRenderer={{
              prabhag: (value, row) => {
                if (value === "एकूण") {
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
                      navigate("/TCDPrabhagDMC", {
                        state: { ward_id: row.wardId, wardName: row.prabhag },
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
          {/* {activeView === "pie" &&  */}
          <PieChartComponent data={pieData} />
          {/* // } */}
        </div>
      </section>

      <section className="container mx-auto mt-4 mb-5 px-4" ref={barRef}>
        <div className="rounded-[24px] bg-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
          {/* {activeView === "bar" && ( */}
          <StackedBarGraph
            data={barData}
            yAxisTitle="Amount"
            seriesConfig={[
              { name: "मागील", key: "previous", color: "#3b82f6" },
              { name: "चालू", key: "current", color: "#10b981" },
            ]}
          />
          {/* )} */}
        </div>
      </section>

    </div>
  );
};

export default TaxCollectionDMC;

